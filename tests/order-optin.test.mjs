import test from 'node:test';
import assert from 'node:assert/strict';
import {optInFromSession,addBusinessDays} from '../lib/order-optin.js';

const created=Date.UTC(2026,11,4,12)/1000; // Friday 4 Dec 2026
const base={payment_status:'paid',created,id:'cs_test_abc',payment_intent:'pi_123',customer_details:{email:'a@example.com'},collected_information:{shipping_details:{address:{country:'gb'}}},shipping_cost:{shipping_rate:{display_name:'UK Standard Delivery (3 business days)'}}};

test('business days skip weekends',()=>{
 assert.equal(addBusinessDays(new Date(created*1000),1),'2026-12-07');
 assert.equal(addBusinessDays(new Date(created*1000),4),'2026-12-10');
});
test('paid standard order gives Google opt-in fields',()=>{
 assert.deepEqual(optInFromSession(base,created*1000),{merchant_id:5921325917,order_id:'pi_123',email:'a@example.com',delivery_country:'GB',estimated_delivery_date:'2026-12-10',value:0,currency:'GBP',shipping:0,items:[]});
});
test('express delivery is one business day sooner',()=>{
 const s={...base,shipping_cost:{shipping_rate:{display_name:'UK Express Delivery (1–2 business days)'}}};
 assert.equal(optInFromSession(s,created*1000).estimated_delivery_date,'2026-12-09');
});
test('unpaid or old sessions are refused',()=>{
 assert.equal(optInFromSession({...base,payment_status:'unpaid'},created*1000),null);
 assert.equal(optInFromSession(base,(created+2*86400)*1000),null);
});
test('purchase totals come from the Stripe session in pounds',()=>{
 const s={...base,amount_total:2897,currency:'gbp',shipping_cost:{amount_total:299,shipping_rate:{display_name:'UK Standard Delivery'}},line_items:{data:[{description:'HALONAP Sleep Mask - Pink',quantity:2,amount_total:2598,price:{id:'price_x'}}]}};
 const o=optInFromSession(s,created*1000);
 assert.equal(o.value,28.97);assert.equal(o.currency,'GBP');assert.equal(o.shipping,2.99);
 assert.deepEqual(o.items,[{item_id:'HALONAP-MASK-PINK',item_name:'HALONAP Sleep Mask - Pink',item_variant:'Pink',price:12.99,quantity:2}]);
});

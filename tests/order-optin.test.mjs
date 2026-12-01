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
 assert.deepEqual(optInFromSession(base,created*1000),{merchant_id:5921325917,order_id:'pi_123',email:'a@example.com',delivery_country:'GB',estimated_delivery_date:'2026-12-10'});
});
test('express delivery is one business day sooner',()=>{
 const s={...base,shipping_cost:{shipping_rate:{display_name:'UK Express Delivery (1–2 business days)'}}};
 assert.equal(optInFromSession(s,created*1000).estimated_delivery_date,'2026-12-09');
});
test('unpaid or old sessions are refused',()=>{
 assert.equal(optInFromSession({...base,payment_status:'unpaid'},created*1000),null);
 assert.equal(optInFromSession(base,(created+2*86400)*1000),null);
});

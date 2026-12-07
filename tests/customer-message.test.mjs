import test from 'node:test';
import assert from 'node:assert/strict';
import orders from '../api/admin-orders.js';
import {customerMessageEmail} from '../lib/customer-emails.js';

const order={id:'11111111-1111-4111-8111-111111111111',order_ref:'HN-1001',customer_name:'Sam Lee',customer_email:'sam@example.com'};
process.env.SUPABASE_SERVICE_ROLE_KEY='test-service';
function res(){return {code:200,setHeader(){},status(c){this.code=c;return this},json(x){this.body=x;return this},end(){return this}}}
function reply(body,status=200){return new Response(JSON.stringify(body),{status});}
const admin=(handler)=>async(url,opt={})=>{if(url.includes('/auth/'))return reply({id:order.id});if(url.includes('review_admins'))return reply([{user_id:order.id}]);return handler(url,opt)};
const call=async body=>{const r=res();await orders({method:'POST',headers:{authorization:'Bearer admin'},body:{action:'email_customer',order_id:order.id,...body}},r);return r};

test('customer email rejects anonymous callers before any lookup',async()=>{
 global.fetch=()=>{throw Error('must not fetch')};
 const r=res();await orders({method:'POST',headers:{},body:{action:'email_customer',order_id:order.id,subject:'Hi',message:'Hello'}},r);
 assert.equal(r.code,401);
});

test('customer email needs a one-line subject and a message',async()=>{
 global.fetch=admin(()=>{throw Error('must not load the order')});
 assert.equal((await call({subject:'Hi\nBcc: x@y.z',message:'Hello'})).code,400);
 assert.equal((await call({subject:'Hi',message:'   '})).code,400);
 assert.equal((await call({subject:'x'.repeat(151),message:'Hello'})).code,400);
 assert.equal((await call({subject:'Hi',message:'x'.repeat(5001)})).code,400);
});

test('customer email stops when SMTP is not set up and writes nothing to the timeline',async()=>{
 delete process.env.SMTP_HOST;delete process.env.SMTP_USER;delete process.env.SMTP_PASSWORD;
 let posted=false;
 global.fetch=admin((url,opt)=>{if(opt.method==='POST')posted=true;return reply([order])});
 const r=await call({subject:'Back in stock',message:'Hello'});
 assert.equal(r.code,503);assert.equal(posted,false);
});

test('customer email refuses an order with no email address',async()=>{
 global.fetch=admin(()=>reply([{...order,customer_email:null}]));
 assert.equal((await call({subject:'Hi',message:'Hello'})).code,409);
});

test('customer message escapes the text, keeps paragraphs and links web addresses',()=>{
 const m=customerMessageEmail(order,'  Back in stock  ','Hi <b>Sam</b>,\n\nShop at https://halonap.com/#shop.\nThanks');
 assert.equal(m.subject,'Back in stock');
 assert.ok(m.html.includes('Hi &lt;b&gt;Sam&lt;/b&gt;,'));
 assert.ok(m.html.includes('<a href="https://halonap.com/#shop" style="color:#272724;">https://halonap.com/#shop</a>.'));
 assert.equal((m.html.match(/white-space:pre-line/g)||[]).length,2);
 assert.ok(!m.html.includes('The HALONAP team'));
 assert.match(m.text,/^Hi <b>Sam<\/b>,\n\nShop at https:\/\/halonap\.com\/#shop\.\nThanks\n\nhttps:\/\/halonap\.com$/);
});

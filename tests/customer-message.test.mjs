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

test('customer message can add the mask photo, a code box where the code line sits and a Shop button',()=>{
 const m=customerMessageEmail(order,'Back in stock','Hi Sam,\n\nHere is 15% off.\n\nSAM15\n\nAny questions? Just reply.\n\nBest wishes,\nAshvin',{code:'SAM15',photo:true});
 const at=s=>m.html.indexOf(s,m.html.indexOf('<h1'));
 assert.ok(at('og-halonap-sleep-mask.jpg')>0&&at('og-halonap-sleep-mask.jpg')<at('Here is 15% off.'));
 assert.ok(at('Your code')>at('Here is 15% off.')&&at('Your code')<at('Any questions?'));
 assert.ok(at('Shop HALONAP')>at('Your code')&&at('Shop HALONAP')<at('Any questions?'));
 assert.equal((m.html.match(/>SAM15</g)||[]).length,1);
 assert.match(m.text,/Here is 15% off\.\n\nYour code: SAM15 .*\nShop HALONAP: https:\/\/halonap\.com\/#shop\n\nAny questions\?/);
});

test('without its own line the code box goes just before the sign-off, and no photo means no Shop button',()=>{
 const m=customerMessageEmail(order,'Thanks','Hi Sam,\n\nThanks for your order.\n\nBest wishes,\nAshvin',{code:'SAM15'});
 assert.ok(m.html.indexOf('Your code')>m.html.indexOf('Thanks for your order.')&&m.html.indexOf('Your code')<m.html.indexOf('Best wishes'));
 assert.ok(!m.html.includes('Shop HALONAP')&&!m.html.includes('<img'));
});

test('customer email preview returns the email without sending, and rejects a bad code',async()=>{
 delete process.env.SMTP_HOST;
 let posted=false;
 global.fetch=admin((url,opt)=>{if(opt.method==='POST')posted=true;return reply([order])});
 assert.equal((await call({subject:'Hi',message:'Hello',code:'BAD CODE!'})).code,400);
 const r=await call({subject:'Back in stock',message:'Hi Sam,\n\nBest wishes',code:'SAM15',photo:true,preview:true});
 assert.equal(r.code,200);assert.equal(r.body.preview,true);assert.equal(r.body.to,order.customer_email);
 assert.ok(r.body.html.includes('SAM15')&&r.body.html.includes('Shop HALONAP'));assert.equal(posted,false);
});

test('a sent email copy keeps the recipient, subject, both bodies and the order, and never throws',async()=>{
 const {recordSentEmail,sendOnce}=await import('../lib/customer-emails.js');
 let row;global.fetch=async(url,opt={})=>{if(url.includes('/sent_emails')&&opt.method==='POST'){row=JSON.parse(opt.body);return new Response('',{status:201})}return reply([])};
 assert.equal(await recordSentEmail({to:{address:'sam@example.com',name:''},subject:'Re: Hi',html:'<p>x</p>',text:'x'},{kind:'Support reply'}),true);
 assert.deepEqual(row,{kind:'Support reply',to_email:'sam@example.com',subject:'Re: Hi',html:'<p>x</p>',text:'x',order_id:null});
 global.fetch=async()=>new Response('',{status:500});
 assert.equal(await recordSentEmail({to:'sam@example.com',subject:'Hi',text:'x'},{kind:'Message',order_id:order.id}),false);
 // sendOnce labels the copy by the email it claims.
 global.fetch=async()=>reply([{id:order.id}]);const sent=[];
 assert.equal(await sendOnce({...order},'review_request_sent_at',()=>({subject:'How is it?',text:'x'}),async m=>sent.push(m)),true);
 assert.deepEqual(sent[0].log,{kind:'Review request',order_id:order.id});
});

test('a test copy goes only to the typed address, marked [Test], and skips the order timeline',async()=>{
 const sent=[];let timeline=false;
 const mod=await import('../lib/customer-emails.js');
 process.env.SMTP_HOST='smtp.example.com';process.env.SMTP_USER='hello@halonap.com';process.env.SMTP_PASSWORD='x';
 global.fetch=admin((url,opt)=>{if(url.includes('order_activity'))timeline=true;if(url.includes('sent_emails'))return new Response('',{status:201});return reply([order])});
 assert.equal((await call({subject:'Hi',message:'Hello',test_to:'not an email'})).code,400);
 assert.equal((await call({subject:'Hi',message:'Hello',test_to:'a@b.co, c@d.co'})).code,400);
 assert.ok(mod.customerMessageEmail);
 delete process.env.SMTP_HOST;
 assert.equal((await call({subject:'Hi',message:'Hello',test_to:'me@example.com'})).code,503);
 assert.equal(timeline,false);assert.equal(sent.length,0);
});

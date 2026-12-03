import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
process.env.SUPABASE_SERVICE_ROLE_KEY='test-service';process.env.TRACK17_API_KEY='123456ABCDEF';
const {registerTracking,registerPendingTracking,validSignature,applyTrackingUpdate,CARRIER_CODES}=await import('../lib/tracking.js');
const {default:webhook}=await import('../api/tracking-webhook.js');
const {default:stripeWebhook}=await import('../api/stripe-webhook.js');
const id='11111111-1111-4111-8111-111111111111';
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status});
function res(){return {code:200,setHeader(){},status(c){this.code=c;return this},json(x){this.body=x;return this},send(x){this.body=x;return this},end(){return this}}}
// A fake Supabase + 17TRACK + push world. Returns what was sent where.
function world(order,{register}={}){
 const seen={patches:[],registered:[],pushes:0};
 global.fetch=async(url,opt={})=>{
  if(url.includes('api.17track.net')){seen.registered.push({headers:opt.headers,body:JSON.parse(opt.body)});return reply(register||{code:0,data:{accepted:[{number:JSON.parse(opt.body)[0].number}],rejected:[]}})}
  if(url.includes('order_push_devices')){seen.pushes++;return reply([])}
  if(url.includes('customer_orders')&&opt.method==='PATCH'){seen.patches.push(JSON.parse(opt.body));return new Response(null,{status:204})}
  if(url.includes('customer_orders'))return reply(order?[order]:[]);
  throw Error('unexpected fetch '+url);
 };
 return seen;
}
const push=(status,extra={})=>({event:'TRACKING_UPDATED',data:{number:'AB123456789GB',carrier:11031,tag:id,track_info:{latest_status:{status},latest_event:{time_utc:'2026-12-05T10:15:00Z',description:'Delivered to the customer'}},...extra}});

test('17TRACK signature matches the documented example and rejects forgeries',()=>{
 const raw='{"event":"TRACKING_UPDATED","data":{"number":"RR123456789CN","carrier":3011,"tag":null}}';
 const sign=crypto.createHash('sha256').update(raw+'/123456ABCDEF').digest('hex');
 assert.equal(validSignature(Buffer.from(raw),sign),true);
 assert.equal(validSignature(Buffer.from(raw+' '),sign),false);
 assert.equal(validSignature(Buffer.from(raw),'nope'),false);
 assert.equal(validSignature(Buffer.from(raw),undefined),false);
});
test('dispatch registers the tracking number with the courier code and order id',async()=>{
 const seen=world();
 assert.equal(await registerTracking({id,carrier:'royal_mail',tracking_number:'ab 1234 56789gb'}),true);
 assert.equal(seen.registered[0].headers['17token'],'123456ABCDEF');
 assert.deepEqual(seen.registered[0].body,[{number:'AB123456789GB',carrier:CARRIER_CODES.royal_mail,tag:id}]);
 assert.deepEqual(seen.patches,[{tracking_registered_number:'AB123456789GB'}]);
});
test('an already registered number is not registered again, and missing details skip 17TRACK',async()=>{
 const seen=world();
 assert.equal(await registerTracking({id,carrier:'evri',tracking_number:'H01',tracking_registered_number:'h01'}),true);
 assert.equal(await registerTracking({id,carrier:null,tracking_number:'H01'}),false);
 assert.equal(await registerTracking({id,carrier:'evri',tracking_number:''}),false);
 assert.equal(seen.registered.length,0);
});
test('17TRACK "already registered" counts as registered; quota exhaustion alerts admins',async()=>{
 let seen=world(null,{register:{code:0,data:{accepted:[],rejected:[{number:'X1',error:{code:-18019901}}]}}});
 assert.equal(await registerTracking({id,carrier:'dpd',tracking_number:'X1'}),true);
 seen=world(null,{register:{code:0,data:{accepted:[],rejected:[{number:'X2',error:{code:-18019908}}]}}});
 assert.equal(await registerTracking({id,carrier:'dpd',tracking_number:'X2'}),false);
 assert.equal(seen.patches.length,0);assert.equal(seen.pushes,1);
});
test('daily job registers only dispatched numbers that are not registered yet',async()=>{
 const rows=[{id,carrier:'royal_mail',tracking_number:'A1',tracking_registered_number:'A1'},{id:'22222222-2222-4222-8222-222222222222',carrier:'evri',tracking_number:'B2',tracking_registered_number:null}];
 const seen={registered:0};
 global.fetch=async(url,opt={})=>{if(url.includes('api.17track.net')){seen.registered++;return reply({code:0,data:{accepted:[{number:'B2'}]}})}if(opt.method==='PATCH')return new Response(null,{status:204});assert.match(url,/fulfillment_status=eq\.dispatched/);return reply(rows)};
 assert.deepEqual(await registerPendingTracking(),{registered:1,failed:0});assert.equal(seen.registered,1);
});
test('delivered scan marks a dispatched order delivered',async()=>{
 const seen=world({id,order_ref:'HN-1001',tracking_number:'AB123456789GB',fulfillment_status:'dispatched'});
 const r=await applyTrackingUpdate(push('Delivered'));
 assert.equal(r.delivered,true);
 assert.equal(seen.patches[0].fulfillment_status,'delivered');assert.equal(seen.patches[0].delivered_at,'2026-12-05T10:15:00.000Z');
 assert.equal(seen.patches[0].tracking_event,'Delivered to the customer');assert.equal(seen.pushes,0);
});
test('a problem scan alerts admins once, and repeats stay quiet',async()=>{
 let seen=world({id,order_ref:'HN-1001',tracking_number:'AB123456789GB',fulfillment_status:'dispatched'});
 assert.equal((await applyTrackingUpdate(push('DeliveryFailure'))).alert,'DeliveryFailure');
 assert.equal(seen.patches[0].tracking_alert_status,'DeliveryFailure');assert.equal(seen.patches[0].fulfillment_status,undefined);assert.equal(seen.pushes,1);
 seen=world({id,order_ref:'HN-1001',tracking_number:'AB123456789GB',fulfillment_status:'dispatched',tracking_alert_status:'DeliveryFailure'});
 assert.equal((await applyTrackingUpdate(push('DeliveryFailure'))).alert,null);assert.equal(seen.pushes,0);
});
test('pushes for another number, an unknown order or a cancelled order change nothing',async()=>{
 let seen=world({id,tracking_number:'NEW123',fulfillment_status:'dispatched'});
 assert.equal((await applyTrackingUpdate(push('Delivered'))).ignored,'unknown number');assert.equal(seen.patches.length,0);
 seen=world(null);
 assert.equal((await applyTrackingUpdate(push('Delivered',{tag:'not-a-uuid'}))).ignored,'no order tag');
 seen=world({id,tracking_number:'AB123456789GB',fulfillment_status:'cancelled'});
 const r=await applyTrackingUpdate(push('Delivered'));assert.equal(r.delivered,false);assert.equal(seen.patches[0].fulfillment_status,undefined);
});
test('tracking webhook rejects unsigned pushes and accepts signed ones',async()=>{
 global.fetch=()=>{throw Error('must not fetch')};
 const body=JSON.stringify(push('InTransit'));
 let r=res();await webhook({method:'POST',headers:{sign:'0'.repeat(64)},body},r);assert.equal(r.code,401);
 world({id,tracking_number:'AB123456789GB',fulfillment_status:'dispatched'});
 r=res();await webhook({method:'POST',headers:{sign:crypto.createHash('sha256').update(body+'/123456ABCDEF').digest('hex')},body},r);
 assert.equal(r.code,200);assert.equal(r.body.status,'InTransit');
});
test('Stripe test-mode webhook still runs at its old URL through the main webhook',async()=>{
 process.env.STRIPE_TEST_WEBHOOK_SECRET='whsec_test';global.fetch=()=>{throw Error('must not fetch')};
 const r=res();await stripeWebhook({method:'POST',query:{mode:'test'},headers:{'stripe-signature':'t=1,v1=bad'},body:'{}'},r);
 assert.equal(r.code,400);assert.equal(r.body,'Invalid signature');
});

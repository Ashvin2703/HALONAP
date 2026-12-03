// Parcel tracking through 17TRACK (https://api.17track.net/en/doc, API v2.4).
// On dispatch, an order's tracking number is registered with 17TRACK. 17TRACK then posts status
// changes to /api/tracking-webhook, which marks the order delivered or alerts the admins' phones.
import crypto from 'node:crypto';
import {database} from './commerce.js';
import {notifyAdmins} from './order-push.js';

const API='https://api.17track.net/track/v2.4';
// 17TRACK carrier codes (https://res.17track.net/asset/carrier/info/apicarrier.all.json).
export const CARRIER_CODES={royal_mail:11031,evri:100331,dpd:100010,parcelforce:11033};
// Statuses that need someone to look at the parcel, with the alert text.
const PROBLEMS={
 DeliveryFailure:'delivery failed',
 Exception:'has a delivery problem (it may be returned)',
 Expired:'has not moved for a long time',
 AvailableForPickup:'is waiting at a pickup point for the customer'
};
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const clean=n=>String(n||'').replace(/\s+/g,'').toUpperCase();
const key=()=>process.env.TRACK17_API_KEY;

// Registers the order's tracking number with 17TRACK unless that number is already registered.
// Returns true when the number is now registered. Never throws, so a 17TRACK outage cannot block a dispatch.
export async function registerTracking(order,fetcher=fetch){
 const number=clean(order?.tracking_number),carrier=CARRIER_CODES[order?.carrier];
 if(!key()||!number||!carrier||!uuid.test(order?.id||''))return false;
 if(clean(order.tracking_registered_number)===number)return true;
 try{
  const r=await fetcher(API+'/register',{method:'POST',headers:{'17token':key(),'Content-Type':'application/json'},
   body:JSON.stringify([{number,carrier,tag:order.id}]),signal:AbortSignal.timeout(8000)});
  const body=await r.json().catch(()=>({}));
  const accepted=body?.data?.accepted?.some(a=>clean(a.number)===number);
  // -18019901: this number is already registered on the account, which is fine.
  const already=body?.data?.rejected?.some(x=>clean(x.number)===number&&x.error?.code===-18019901);
  if(!r.ok||body.code!==0||!(accepted||already)){
   console.error('17TRACK register failed',order.id,r.status,JSON.stringify(body?.data?.rejected||body).slice(0,300));
   if(body?.data?.rejected?.some(x=>x.error?.code===-18019908))await notifyAdmins(order.id,'17TRACK tracking quota has run out, so new parcels are not being tracked. Buy more quota at api.17track.net.').catch(()=>{});
   return false;
  }
  await database('customer_orders?id=eq.'+order.id,{method:'PATCH',body:JSON.stringify({tracking_registered_number:number})});
  return true;
 }catch(err){console.error('17TRACK register error',order.id,err?.message);return false}
}

// Daily safety net: registers dispatched orders from the last 30 days whose number is not registered yet
// (17TRACK was down at dispatch, or the tracking number was added or changed afterwards).
export async function registerPendingTracking(now=Date.now(),fetcher=fetch){
 if(!key())return {registered:0,failed:0,skipped:'TRACK17_API_KEY is not set'};
 const since=new Date(now-30*86400000).toISOString();
 const rows=await database('customer_orders?select=id,carrier,tracking_number,tracking_registered_number&fulfillment_status=eq.dispatched&tracking_number=not.is.null&carrier=not.is.null&dispatched_at=gte.'+encodeURIComponent(since)+'&limit=40');
 let registered=0,failed=0;
 for(const o of rows){if(clean(o.tracking_registered_number)===clean(o.tracking_number))continue;if(await registerTracking(o,fetcher))registered++;else failed++}
 return {registered,failed};
}

// 17TRACK signs each push: sign = SHA256 hex of (raw body + "/" + API key).
export function validSignature(raw,sign,apiKey=key()){
 if(!apiKey||typeof sign!=='string'||!/^[0-9a-f]{64}$/i.test(sign))return false;
 const expected=crypto.createHash('sha256').update(Buffer.concat([Buffer.from(raw),Buffer.from('/'+apiKey)])).digest('hex');
 return crypto.timingSafeEqual(Buffer.from(expected),Buffer.from(sign.toLowerCase()));
}

// Applies one TRACKING_UPDATED push to its order. Returns what changed, for logs and tests.
export async function applyTrackingUpdate(event){
 if(event?.event!=='TRACKING_UPDATED')return {ignored:'event'};
 const d=event.data||{},id=d.tag,number=clean(d.number);
 if(!uuid.test(id||'')||!number)return {ignored:'no order tag'};
 const [order]=await database('customer_orders?select=id,order_ref,order_number,tracking_number,fulfillment_status,tracking_alert_status&id=eq.'+id);
 // Ignore pushes for a number the order no longer uses (the tracking number was corrected).
 if(!order||clean(order.tracking_number)!==number)return {ignored:'unknown number'};
 const status=d.track_info?.latest_status?.status||null,latest=d.track_info?.latest_event||{};
 const at=latest.time_utc&&!isNaN(Date.parse(latest.time_utc))?new Date(latest.time_utc).toISOString():null;
 const patch={tracking_status:status,tracking_event:typeof latest.description==='string'?latest.description.slice(0,300):null,tracking_event_at:at};
 let delivered=false,alert=null;
 if(status==='Delivered'&&order.fulfillment_status==='dispatched'){patch.fulfillment_status='delivered';patch.delivered_at=at||new Date().toISOString();delivered=true}
 // One alert per problem status, so 17TRACK's retries and repeat pushes don't ring the phone again.
 if(PROBLEMS[status]&&order.tracking_alert_status!==status&&['dispatched','delivered'].includes(order.fulfillment_status)){patch.tracking_alert_status=status;alert=status}
 await database('customer_orders?id=eq.'+order.id,{method:'PATCH',body:JSON.stringify(patch)});
 if(alert){
  const ref=order.order_ref||order.order_number;
  await notifyAdmins(order.id,'Parcel '+ref+' '+PROBLEMS[alert]+(patch.tracking_event?': '+patch.tracking_event:'')+'. Check the courier and contact the customer.').catch(err=>console.error('Tracking alert failed',err?.message));
 }
 return {status,delivered,alert};
}

import {database, syncOrderRefund} from '../lib/commerce.js';
import {notifyPaidOrder,notifyAdmins} from '../lib/order-push.js';
import {sendOrderConfirmation} from '../lib/customer-emails.js';
import {handleTestWebhook} from '../lib/stripe-test-webhook.js';
import {markWelcomeUsed} from '../lib/welcome.js';
export const config = { api: { bodyParser: false } };
import crypto from 'node:crypto';
const SUPABASE='https://ufhobvpuwhainuheewxb.supabase.co';
const PRICES={price_1URLHq24vjMaecFfE01eVMSh:'Black',price_1URNCd24vjMaecFfShkLBUKY:'Pink',price_1URNGr24vjMaecFfnovZJiLp:'Grey'};
// Prices change when the admin updates the price, so colours are also resolved from the Stripe product.
const PRODUCTS={prod_VSFnEph0uuMBdj:'Black',prod_VSHmKiUMfy7aJj:'Pink',prod_VSHqLuIAtpcaNz:'Grey'};
async function rawBody(req){if(Buffer.isBuffer(req.body))return req.body;if(typeof req.body==='string')return Buffer.from(req.body);const parts=[];for await(const chunk of req)parts.push(Buffer.from(chunk));return Buffer.concat(parts)}
function verified(payload,header,secret){const fields=Object.fromEntries((header||'').split(',').map(p=>p.split('=')));const t=Number(fields.t);if(!t||Math.abs(Date.now()/1000-t)>300)return false;const expected=crypto.createHmac('sha256',secret).update(t+'.'+payload.toString('utf8')).digest('hex');return (header||'').split(',').some(part=>{if(!part.startsWith('v1='))return false;const actual=part.slice(3);return actual.length===expected.length&&crypto.timingSafeEqual(Buffer.from(actual),Buffer.from(expected))})}
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).end();
 if(req.query?.mode==='test')return handleTestWebhook(req,res,await rawBody(req));
 const signing=process.env.STRIPE_WEBHOOK_SECRET,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!signing||!key||!process.env.STRIPE_SECRET_KEY)return res.status(503).send('Webhook not configured');
 const raw=await rawBody(req);if(!verified(raw,req.headers['stripe-signature'],signing))return res.status(400).send('Invalid signature');
 let event;try{event=JSON.parse(raw.toString('utf8'))}catch{return res.status(400).end()}
 if(event.livemode!==true)return res.status(400).send('Live endpoint requires a live event');
 const paymentIntent=obj=>typeof obj?.payment_intent==='string'?obj.payment_intent:obj?.payment_intent?.id;
 // Refunds: record them on the order. A fully refunded order that has not been dispatched is cancelled,
 // so it leaves the packing queue. (Dispatched orders keep their status: the parcel is already out.)
 if(['charge.refunded','refund.created','refund.updated','refund.failed'].includes(event.type)){try{const pi=paymentIntent(event.data?.object);if(pi){const rows=await database('customer_orders?select=id,order_number,total_pence,fulfillment_status&order_number=eq.'+encodeURIComponent(pi));for(const order of rows){const patch=await syncOrderRefund(order);if(patch.payment_status==='refunded'&&['pending','processing',null,undefined].includes(order.fulfillment_status))await database('customer_orders?id=eq.'+encodeURIComponent(order.id),{method:'PATCH',body:JSON.stringify({fulfillment_status:'cancelled'})});}}return res.status(200).json({received:true});}catch{return res.status(500).send('Retry later');}}
 // Chargebacks: alert every admin phone with the deadline, because an unanswered dispute is lost automatically.
 if(event.type==='charge.dispute.created'){try{const d=event.data?.object||{};const pi=paymentIntent(d);const rows=pi?await database('customer_orders?select=id,order_ref,order_number&order_number=eq.'+encodeURIComponent(pi)):[];const o=rows[0];const amount=new Intl.NumberFormat('en-GB',{style:'currency',currency:d.currency||'gbp'}).format((d.amount||0)/100);const due=d.evidence_details?.due_by?new Date(d.evidence_details.due_by*1000).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'Europe/London'}):null;await notifyAdmins(o?.id||null,'Chargeback opened'+(o?' on '+(o.order_ref||o.order_number):'')+' · '+amount+(due?' · respond in Stripe by '+due:'')+'.');return res.status(200).json({received:true});}catch(error){console.error('Dispute alert:',error.message);return res.status(500).send('Retry later');}}
 if(!['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type))return res.status(200).json({received:true});
 const session=event.data?.object;
 if(session?.payment_status!=='paid')return res.status(200).json({received:true});
 try{
  const request=await fetch('https://api.stripe.com/v1/checkout/sessions/'+encodeURIComponent(session.id)+'/line_items?limit=100',{headers:{Authorization:'Bearer '+process.env.STRIPE_SECRET_KEY}});
  if(!request.ok)throw Error('Stripe line items unavailable');
  const lines=(await request.json()).data||[];
  const items=lines.map(i=>({colour:PRICES[i.price?.id]||PRODUCTS[typeof i.price?.product==='string'?i.price.product:i.price?.product?.id]||i.price?.metadata?.colour||i.description||'Mask',quantity:i.quantity||1}));
  const address=session.collected_information?.shipping_details||session.shipping_details||{};
  const customer=session.customer_details||{};
  const userId=session.metadata?.supabase_user_id||session.client_reference_id;
  if(userId&&!/^[0-9a-f-]{36}$/i.test(userId))throw Error('Invalid customer reference');
  const row={user_id:userId||null,stripe_session_id:session.id,order_number:session.payment_intent||session.id,items,total_pence:session.amount_total||0,currency:session.currency||'gbp',payment_status:'paid',customer_name:address.name||customer.name||null,customer_email:customer.email||null,customer_phone:customer.phone||null,shipping_address:address.address||null,attribution:Object.fromEntries(['utm_source','utm_medium','utm_campaign'].map(k=>[k,session.metadata?.[k]||'']))};
  // Atomic, idempotent transaction: save paid order and deduct inventory once.
  const result=await fetch(SUPABASE+'/rest/v1/rpc/record_paid_halonap_order',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({p_order:row})});
  if(!result.ok){const detail=await result.text();console.error('Order transaction failed',result.status,detail.slice(0,300));throw Error('Paid order transaction failed: '+result.status)}
  // The order is saved; a confirmation email problem must not make Stripe retry the payment event.
  // Unsent confirmations show up in the daily brief.
  const saved=await result.json();
  // Welcome 10%: one use per email and device. A failure here must not make Stripe retry the payment event.
  if(session.metadata?.welcome_id){try{await markWelcomeUsed(session.metadata.welcome_id,row.order_number)}catch(err){console.error('Welcome discount not marked used',err?.message)}}
  try{if(saved?.order_id)await sendOrderConfirmation(saved.order_id)}catch(err){console.error('Order confirmation email failed',err?.code||err?.message)}
  if(saved?.order_id){try{const [o]=await database('customer_orders?select=order_ref&id=eq.'+encodeURIComponent(saved.order_id));if(o?.order_ref)row.order_ref=o.order_ref}catch{}}
  if(saved?.order_id)await notifyPaidOrder(saved.order_id,row,new Date(event.created*1000+999).toISOString());
  return res.status(200).json({received:true});
 }catch(error){console.error('Order webhook:',error.message);return res.status(500).send('Retry later')}
}
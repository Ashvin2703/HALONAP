// Google Customer Reviews opt-in: returns the details Google's survey opt-in needs for a paid
// Stripe Checkout session, so the order confirmation page (/?checkout=success) can show it.
// Served by GET /api/checkout?session_id=… (kept inside checkout.js: Hobby plan allows 12 functions).
// Only recent, paid sessions are answered, and only the fields the opt-in requires.
const MAX_AGE_SECONDS=24*60*60;

// Adds UK business days (Mon–Fri) to a date and returns YYYY-MM-DD.
export function addBusinessDays(date,days){
 const d=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()));
 let left=days;
 while(left>0){d.setUTCDate(d.getUTCDate()+1);const day=d.getUTCDay();if(day!==0&&day!==6)left--;}
 return d.toISOString().slice(0,10);
}

export function optInFromSession(session,now=Date.now()){
 if(!session||session.payment_status!=='paid')return null;
 if(!Number.isInteger(session.created)||now/1000-session.created>MAX_AGE_SECONDS)return null;
 const email=session.customer_details?.email;
 if(typeof email!=='string'||!email.includes('@'))return null;
 const shipping=session.collected_information?.shipping_details||session.shipping_details;
 const country=(shipping?.address?.country||session.customer_details?.address?.country||'GB').toUpperCase();
 const rateName=session.shipping_cost?.shipping_rate?.display_name||'';
 // Up to 1 business day handling, then 2 (Express) or 3 (Standard/Free) business days in transit.
 const transit=/express/i.test(rateName)?2:3;
 return {
  merchant_id:5921325917,
  // Same reference the Stripe webhook stores as the order number.
  order_id:String(session.payment_intent||session.id),
  email,
  delivery_country:country,
  estimated_delivery_date:addBusinessDays(new Date(session.created*1000),1+transit),
  // Order totals for the GA4 purchase event on the same page.
  ...purchaseFromSession(session)
 };
}

const pounds=pence=>Number.isInteger(pence)?Math.round(pence)/100:0;
export function purchaseFromSession(session){
 const items=(session.line_items?.data||[]).map(li=>{
  const name=String(li.description||li.price?.product?.name||'HALONAP 3D Sleep Mask');
  const variant=(name.match(/\b(Black|Pink|Grey)\b/i)||[])[1]||'';
  const quantity=Number.isInteger(li.quantity)&&li.quantity>0?li.quantity:1;
  return {item_id:variant?'HALONAP-MASK-'+variant.toUpperCase():String(li.price?.id||'HALONAP-MASK'),item_name:name,item_variant:variant,price:pounds(li.amount_total)/quantity,quantity};
 });
 return {value:pounds(session.amount_total),currency:String(session.currency||'gbp').toUpperCase(),shipping:pounds(session.shipping_cost?.amount_total),items};
}

export async function orderOptInHandler(req,res){
 res.setHeader('Cache-Control','no-store');
 const id=String(req.query?.session_id||'');
 if(!/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(id))return res.status(400).json({error:'Invalid session'});
 if(!process.env.STRIPE_SECRET_KEY)return res.status(503).json({error:'Unavailable'});
 try{
  const r=await fetch('https://api.stripe.com/v1/checkout/sessions/'+encodeURIComponent(id)+'?expand[]=shipping_cost.shipping_rate&expand[]=line_items',{headers:{Authorization:`Bearer ${process.env.STRIPE_SECRET_KEY}`}});
  if(!r.ok)return res.status(404).json({error:'Not found'});
  const optIn=optInFromSession(await r.json());
  if(!optIn)return res.status(404).json({error:'Not found'});
  return res.status(200).json(optIn);
 }catch(e){console.error('Opt-in lookup failed',e.message);return res.status(500).json({error:'Unavailable'});}
}

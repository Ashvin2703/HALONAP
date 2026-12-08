import {pushSettings,manageDevices} from '../lib/order-push.js';
import {requireAdmin,database,stripe} from '../lib/commerce.js';
import {dispatchEmail,customerMessageEmail,mailer} from '../lib/customer-emails.js';
import {registerTracking} from '../lib/tracking.js';


// Dispatch email shares the customer email design in lib/customer-emails.js.
export {dispatchEmail};

// Stripe Checkout sessions from the last 7 days, split into the last 24 hours and the full week.
export async function checkoutStats(now=Date.now()){
 const since=Math.floor(now/1000)-7*86400,dayAgo=Math.floor(now/1000)-86400,sessions=[];let after='';
 for(let page=0;page<5;page++){const list=await stripe('checkout/sessions?limit=100&created[gte]='+since+after);sessions.push(...list.data);if(!list.has_more)break;after='&starting_after='+encodeURIComponent(list.data.at(-1).id);}
 const sum=rows=>{const pick=s=>rows.filter(x=>x.status===s);return {started:rows.length,completed:pick('complete').length,abandoned:pick('expired').length,open:pick('open').length,abandoned_pence:pick('expired').reduce((n,x)=>n+(x.amount_total||0),0)}};
 return {last_24h:sum(sessions.filter(s=>s.created>=dayAgo)),last_7d:sum(sessions),truncated:sessions.length>=500};
}

// Admin Studio "Email customer": a one-off message to the order's customer, sent from the shop's mailbox
// (Neo SMTP, hello@halonap.com) and recorded on the order timeline.
// Sends a recorded email again, exactly as it was, to the same or a corrected address (Admin Studio → Sent emails).
async function resendEmail({id,to},res){
 if(!/^[-0-9a-f]{36}$/i.test(id||''))return res.status(400).json({error:'Invalid request'});
 const rows=await database('sent_emails?select=id,kind,to_email,subject,html,text,order_id&id=eq.'+encodeURIComponent(id));
 if(rows.length!==1)return res.status(404).json({error:'Email not found'});
 const m=rows[0];
 const address=typeof to==='string'&&to.trim()?to.trim():m.to_email;
 if(!/^[^\s@<>",]+@[^\s@<>",]+\.[^\s@<>",]+$/.test(address)||address.length>254)return res.status(400).json({error:'Enter one email address.'});
 if(!m.html&&!m.text)return res.status(409).json({error:'This email has no saved content to send.'});
 const send=mailer();
 if(!send)return res.status(503).json({error:'Email is not configured'});
 try{await send({to:address,subject:m.subject,html:m.html||undefined,text:m.text||undefined,log:{kind:m.kind,order_id:m.order_id,resent_from:m.id}})}
 catch(err){console.error('Resend failed',err?.code||err?.message);return res.status(502).json({error:'The email could not be sent. Try again.'})}
 if(m.order_id)await database('order_activity',{method:'POST',body:JSON.stringify({order_id:m.order_id,kind:'Email',detail:('Resent to '+address+': '+m.subject).slice(0,4000)})}).catch(err=>console.error('Timeline write failed',err?.message));
 return res.status(200).json({sent:true,to:address});
}
async function emailCustomer({order_id,subject,message,code,photo,preview,test_to},res){
 if(!/^[-0-9a-f]{36}$/i.test(order_id||''))return res.status(400).json({error:'Invalid request'});
 const s=typeof subject==='string'?subject.trim():'',m=typeof message==='string'?message.trim():'';
 if(!s||s.length>150||/[\r\n]/.test(s))return res.status(400).json({error:'Enter a subject of up to 150 characters.'});
 if(!m||m.length>5000)return res.status(400).json({error:'Enter a message of up to 5,000 characters.'});
 const promo=typeof code==='string'?code.trim():'';
 if(promo&&!/^[A-Za-z0-9_-]{3,40}$/.test(promo))return res.status(400).json({error:'A discount code can only use letters, numbers, - and _.'});
 const options={code:promo,photo:photo===true};
 const rows=await database('customer_orders?select=id,order_ref,order_number,customer_name,customer_email&id=eq.'+encodeURIComponent(order_id));
 if(rows.length!==1)return res.status(404).json({error:'Order not found'});
 const order=rows[0];
 if(!order.customer_email)return res.status(409).json({error:'Order has no customer email'});
 // Preview shows the finished email in Admin Studio without sending anything.
 if(preview===true)return res.status(200).json({preview:true,to:order.customer_email,...customerMessageEmail(order,s,m,options)});
 const send=mailer();
 if(!send)return res.status(503).json({error:'Email is not configured'});
 // A test copy goes to an address the admin types, never the customer, and stays off the order timeline.
 if(test_to!==undefined){
  const to=typeof test_to==='string'?test_to.trim():'';
  if(!/^[^\s@<>",]+@[^\s@<>",]+\.[^\s@<>",]+$/.test(to)||to.length>254)return res.status(400).json({error:'Enter one email address for the test.'});
  const mail=customerMessageEmail(order,s,m,options);
  try{await send({to,...mail,subject:'[Test] '+mail.subject,log:{kind:'Test',order_id:order.id}})}
  catch(err){console.error('Test email failed',err?.code||err?.message);return res.status(502).json({error:'The test email could not be sent. Try again.'})}
  return res.status(200).json({sent:true,test:true,to});
 }
 try{await send({to:order.customer_email,...customerMessageEmail(order,s,m,options),log:{kind:'Message',order_id:order.id}})}
 catch(err){console.error('Customer email failed',err?.code||err?.message);return res.status(502).json({error:'The email could not be sent. Try again.'})}
 // The email has gone; a timeline write failure must not make the admin send it twice.
 await database('order_activity',{method:'POST',body:JSON.stringify({order_id:order.id,kind:'Email',detail:('Sent to '+order.customer_email+': '+s+(promo?' (code '+promo+')':'')).slice(0,4000)})}).catch(err=>console.error('Timeline write failed',err?.message));
 return res.status(200).json({sent:true,to:order.customer_email});
}

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).end();}
 try{
  const user=await requireAdmin(req);
  const {action,order_id,resend,auto}=req.body||{};
  if(['push_devices','push_disconnect'].includes(action))return res.status(200).json(await manageDevices(action,req.body,user));
  if(['push_key','push_enable'].includes(action))return res.status(200).json(await pushSettings(action,req.body.subscription,user));
  if(action==='checkout_stats')return res.status(200).json(await checkoutStats());
  if(action==='email_customer')return await emailCustomer(req.body||{},res);
  if(action==='resend_email')return await resendEmail(req.body||{},res);
  if(action!=='notify_dispatch'||!/^[-0-9a-f]{36}$/i.test(order_id||''))return res.status(400).json({error:'Invalid request'});
  const rows=await database('customer_orders?select=id,order_ref,order_number,items,customer_name,customer_email,tracking_number,carrier,tracking_registered_number,fulfillment_status,dispatch_email_sent_at&id=eq.'+encodeURIComponent(order_id));
  if(rows.length!==1)return res.status(404).json({error:'Order not found'});
  const order=rows[0];
  if(order.fulfillment_status!=='dispatched')return res.status(409).json({error:'Order is not marked as dispatched'});
  // Start courier tracking (marks the order delivered later). Failures are retried by the daily cron.
  await registerTracking(order);
  if(!order.customer_email)return res.status(409).json({error:'Order has no customer email'});
  if(order.dispatch_email_sent_at&&resend!==true)return res.status(200).json({sent:false,already_sent_at:order.dispatch_email_sent_at});
  const settings=(await database('store_settings?select=dispatch_email_enabled,dispatch_email_note&id=eq.true'))?.[0]||{};
  // Automatic sends (from saving an order as dispatched) respect the on/off switch; the manual button always sends.
  if(auto===true&&settings.dispatch_email_enabled===false)return res.status(200).json({sent:false,disabled:true});
  const {SMTP_HOST,SMTP_USER,SMTP_PASSWORD}=process.env;
  if(!SMTP_HOST||!SMTP_USER||!SMTP_PASSWORD)return res.status(503).json({error:'Email is not configured'});
  // Claim the send first so double clicks or two admins cannot email the customer twice.
  const now=new Date().toISOString();
  // A resend only claims if nobody else has sent since this request read the order.
  const previous=order.dispatch_email_sent_at;
  const claimed=await database('customer_orders?id=eq.'+encodeURIComponent(order.id)+'&dispatch_email_sent_at='+(previous?'eq.'+encodeURIComponent(previous):'is.null'),{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({dispatch_email_sent_at:now})});
  if(!Array.isArray(claimed)||claimed.length!==1)return res.status(200).json({sent:false,already_sent:true});
  try{
   await mailer()({to:order.customer_email,...dispatchEmail(order,settings.dispatch_email_note),log:{kind:'Dispatch',order_id:order.id}});
  }catch(err){
   await database('customer_orders?id=eq.'+encodeURIComponent(order.id),{method:'PATCH',body:JSON.stringify({dispatch_email_sent_at:previous})}).catch(()=>{});
   console.error('Dispatch email failed',err?.code||err?.message);
   return res.status(502).json({error:'Dispatch email could not be sent. Try again.'});
  }
  return res.status(200).json({sent:true,sent_at:now});
 }catch(error){return res.status(error.status||502).json({error:error.message});}
}

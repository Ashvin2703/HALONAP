// Welcome discount: sign up with an email and get 10% off the first order.
// No code to type: the browser keeps a sign-up token and a device id, and checkout applies the
// discount when both match an unused sign-up (one per email, one per device; see db/welcome-discount.sql).
import {database} from './commerce.js';

export const WELCOME=Object.freeze({percent:10,coupon:'HALONAP-WELCOME-10'});
const EMAIL=/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const DEVICE=/^[A-Za-z0-9-]{16,64}$/;
const TOKEN=/^[0-9a-f]{64}$/;

export function welcomeSavingPence(subtotalPence){return Math.round(subtotalPence*WELCOME.percent/100)}

const MESSAGES={
 existing_customer:'This email has already ordered from us, so the welcome discount is for new customers only.',
 used:'This email has already used its welcome discount.',
 email_claimed:'This email has already claimed the welcome discount on another device.',
 device_claimed:'The welcome discount has already been claimed on this device.'
};

// POST /api/checkout?action=welcome {email, device, consent}
export async function welcomeSignup(req,res){
 res.setHeader('Cache-Control','no-store');
 const email=typeof req.body?.email==='string'?req.body.email.trim().toLowerCase():'';
 const device=req.body?.device;
 if(!EMAIL.test(email))return res.status(400).json({error:'Please enter a valid email address.'});
 if(typeof device!=='string'||!DEVICE.test(device))return res.status(400).json({error:'Please refresh the page and try again.'});
 try{
  const result=await database('rpc/claim_welcome_discount',{method:'POST',body:JSON.stringify({p_email:email,p_device:device,p_consent:req.body?.consent!==false})});
  if(result?.token)return res.status(200).json({token:result.token,percent:WELCOME.percent});
  return res.status(409).json({error:MESSAGES[result?.error]||'The welcome discount is not available.',code:result?.error||'unavailable'});
 }catch(err){console.error('Welcome sign-up failed',err.message);return res.status(503).json({error:'Sign-up is unavailable right now. Please try again.'})}
}

// Returns {id, email} when the token is valid for this device, otherwise null. Never throws.
export async function checkWelcome(welcome){
 const token=welcome?.token,device=welcome?.device;
 if(typeof token!=='string'||!TOKEN.test(token)||typeof device!=='string'||!DEVICE.test(device))return null;
 try{
  const row=await database('rpc/check_welcome_discount',{method:'POST',body:JSON.stringify({p_token:token,p_device:device})});
  return row&&typeof row.id==='string'&&typeof row.email==='string'?row:null;
 }catch(err){console.error('Welcome check failed',err.message);return null}
}

// Stripe Checkout only takes saved coupons; the 10% coupon is created the first time it is needed.
export async function welcomeCoupon(){
 const body=new URLSearchParams({id:WELCOME.coupon,percent_off:String(WELCOME.percent),duration:'once',name:'Welcome 10% off'});
 const response=await fetch('https://api.stripe.com/v1/coupons',{method:'POST',headers:{Authorization:`Bearer ${process.env.STRIPE_SECRET_KEY}`,'Content-Type':'application/x-www-form-urlencoded'},body:body.toString()});
 if(response.ok)return WELCOME.coupon;
 const data=await response.json().catch(()=>({}));
 if(data.error?.code==='resource_already_exists')return WELCOME.coupon;
 throw Error('Unable to apply the welcome discount');
}

// Called from the Stripe webhook once the order is paid.
export async function markWelcomeUsed(id,orderNumber){
 if(typeof id!=='string'||!/^[0-9a-f-]{36}$/i.test(id))return false;
 return !!(await database('rpc/use_welcome_discount',{method:'POST',body:JSON.stringify({p_id:id,p_order:String(orderNumber||'')})}));
}

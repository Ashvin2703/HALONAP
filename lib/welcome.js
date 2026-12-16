// Welcome discount: create a HALONAP account and get 10% off the first order. No code to type:
// checkout applies it when the customer is signed in with a confirmed email that has no earlier order.
// One discount per email and one per device (a random id the browser keeps); see db/welcome-discount.sql.
import {database} from './commerce.js';

export const WELCOME=Object.freeze({percent:10,coupon:'HALONAP-WELCOME-10'});
const DEVICE=/^[A-Za-z0-9-]{16,64}$/;

export function welcomeSavingPence(subtotalPence){return Math.round(subtotalPence*WELCOME.percent/100)}

// account is the Supabase user from /auth/v1/user. Returns {id, email} when the discount applies, otherwise null.
// The first checkout on a device ties the account email to that device; never throws.
export async function accountWelcome(account,device){
 const email=typeof account?.email==='string'?account.email.trim().toLowerCase():'';
 if(!email||!(account.email_confirmed_at||account.confirmed_at))return null;
 if(typeof device!=='string'||!DEVICE.test(device))return null;
 try{
  const claim=await database('rpc/claim_welcome_discount',{method:'POST',body:JSON.stringify({p_email:email,p_device:device,p_consent:false})});
  if(!claim?.token)return null;
  const row=await database('rpc/check_welcome_discount',{method:'POST',body:JSON.stringify({p_token:claim.token,p_device:device})});
  return row&&typeof row.id==='string'&&typeof row.email==='string'?row:null;
 }catch(err){console.error('Welcome discount check failed',err.message);return null}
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

import {orderOptInHandler} from '../lib/order-optin.js';
import {accountWelcome,welcomeCoupon,welcomeSavingPence} from '../lib/welcome.js';
const PRICES = Object.freeze({Black:'price_1URLHq24vjMaecFfE01eVMSh',Pink:'price_1URNCd24vjMaecFfShkLBUKY',Grey:'price_1URNGr24vjMaecFfnovZJiLp'});
const SETTINGS_URL='https://ufhobvpuwhainuheewxb.supabase.co/rest/v1/store_settings?select=free_delivery_threshold_pence,stripe_prices,shop_paused,pause_message,standard_delivery_pence,express_delivery_pence&id=eq.true';
// Christmas 2026 "Gift Duo": every 2 masks in one order cost £2.99 less (2 × £12.99 = £25.98 → £22.99).
// Runs until the end of Christmas Eve (UK time). seasonal/gift-duo.js shows the same offer on the site.
export const GIFT_DUO=Object.freeze({start:Date.parse('2026-12-15T00:00:00Z'),end:Date.parse('2026-12-25T00:00:00Z'),savePence:299});
export function giftDuoPairs(quantity,now=Date.now()){return now>=GIFT_DUO.start&&now<GIFT_DUO.end?Math.floor(quantity/2):0}
// Stripe Checkout only takes saved coupons, so one coupon per number of pairs is created the first time it is needed.
async function giftDuoCoupon(pairs){
 const id='HALONAP-GIFT-DUO-'+pairs;
 const body=new URLSearchParams({id,amount_off:String(pairs*GIFT_DUO.savePence),currency:'gbp',duration:'once',name:'Christmas Gift Duo'});
 const response=await fetch('https://api.stripe.com/v1/coupons',{method:'POST',headers:{Authorization:`Bearer ${process.env.STRIPE_SECRET_KEY}`,'Content-Type':'application/x-www-form-urlencoded'},body:body.toString()});
 if(response.ok)return id;
 const data=await response.json().catch(()=>({}));
 if(data.error?.code==='resource_already_exists')return id;
 throw Error('Unable to apply the Gift Duo saving');
}
async function storeSettings(){try{const r=await fetch(SETTINGS_URL,{headers:{apikey:'sb_publishable_upE73V2Ve1wcxj8gXZ9U0A_e5EmKhNy'},cache:'no-store'});if(!r.ok)return {};const rows=await r.json();return Array.isArray(rows)&&rows[0]&&typeof rows[0]==='object'?rows[0]:{};}catch{return {};}}
export default async function handler(req,res){
 if(req.method==='GET'&&req.query?.session_id)return orderOptInHandler(req,res);
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
 if(!process.env.STRIPE_SECRET_KEY){return res.status(503).json({error:'Checkout setup pending. Contact HALONAP.'});}
 try{
  const items=req.body?.items;
  if(!items||typeof items!=='object'||Array.isArray(items)||Object.keys(items).some(k=>!Object.hasOwn(PRICES,k)))return res.status(400).json({error:'Invalid basket'});
  const entries=Object.entries(PRICES).map(([colour,price])=>({colour,price,quantity:items[colour]??0}));
  if(entries.some(x=>!Number.isInteger(x.quantity)||x.quantity<0||x.quantity>99))return res.status(400).json({error:'Invalid quantity'});
  const selected=entries.filter(x=>x.quantity>0);
  if(!selected.length||selected.reduce((n,x)=>n+x.quantity,0)>99)return res.status(400).json({error:'Invalid basket size'});
  // Enforce admin-controlled availability and configured stock before starting payment.
  const inventoryResponse=await fetch('https://ufhobvpuwhainuheewxb.supabase.co/rest/v1/product_inventory?select=colour,stock_quantity,is_active',{headers:{apikey:'sb_publishable_upE73V2Ve1wcxj8gXZ9U0A_e5EmKhNy'},cache:'no-store'});
  if(!inventoryResponse.ok)return res.status(503).json({error:'Stock availability is temporarily unavailable. Please try again.'});
  const inventory=await inventoryResponse.json();
  // Shop pause, Stripe price IDs, delivery charges and the free-delivery threshold come from Admin Studio → Settings.
  // If settings are unreachable, checkout keeps working with the launch defaults.
  const s=await storeSettings();
  if(s.shop_paused===true)return res.status(409).json({error:(typeof s.pause_message==='string'&&s.pause_message.trim())||'HALONAP is not taking new orders right now. Please check back soon.'});
  const pick=(value,fallback,max)=>Number.isInteger(value)&&value>=0&&value<=max?value:fallback;
  const freeDeliveryFrom=pick(s.free_delivery_threshold_pence,2500,200000),standardPence=pick(s.standard_delivery_pence,299,2000),expressPence=pick(s.express_delivery_pence,399,3000);
  for(const item of selected){const id=s.stripe_prices?.[item.colour];if(typeof id==='string'&&/^price_[A-Za-z0-9]+$/.test(id))item.price=id;}
  for(const item of selected){const record=inventory.find(v=>v.colour===item.colour);if(!record||!record.is_active)return res.status(409).json({error:item.colour+' is currently unavailable.'});if(record.stock_quantity!==null&&record.stock_quantity<item.quantity)return res.status(409).json({error:'Only '+record.stock_quantity+' '+item.colour+' masks available.'});}
  let verifiedUserId=null,account=null;
  const bearer=(req.headers.authorization||'').match(/^Bearer (.+)$/i);
  if(bearer){const auth=await fetch('https://ufhobvpuwhainuheewxb.supabase.co/auth/v1/user',{headers:{apikey:'sb_publishable_upE73V2Ve1wcxj8gXZ9U0A_e5EmKhNy',Authorization:'Bearer '+bearer[1]}});if(auth.ok){account=await auth.json();verifiedUserId=account.id||null}}
  const params=new URLSearchParams();
  if(verifiedUserId)params.set('client_reference_id',verifiedUserId);
  params.set('mode','payment');
  params.set('allow_promotion_codes','true');
  // Do not set consent_collection[promotions] or after_expiration recovery here: Stripe only supports
  // promotional consent for US businesses, and this UK account rejected every checkout while it was set.
  for(const key of ['utm_source','utm_medium','utm_campaign']){const value=req.body?.attribution?.[key];if(typeof value==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(value))params.set('metadata['+key+']',value);}
  params.set('success_url','https://halonap.com/?checkout=success&session_id={CHECKOUT_SESSION_ID}');
  params.set('cancel_url','https://halonap.com/?checkout=cancelled#shop');
  params.set('billing_address_collection','required');
  params.set('shipping_address_collection[allowed_countries][0]','GB');
  // Stripe Checkout presents two UK shipping choices: Standard (or Free when eligible) and Express.
  const ukShipping=[{name:'UK Standard Delivery (2–3 business days)',amount:standardPence},{name:'UK Express Delivery (1–2 business days)',amount:expressPence}];
  // GBP product prices are resolved from Stripe so the free-delivery threshold cannot be spoofed by the browser.
  const prices=await Promise.all(selected.map(async item=>{const response=await fetch('https://api.stripe.com/v1/prices/'+encodeURIComponent(item.price),{headers:{Authorization:`Bearer ${process.env.STRIPE_SECRET_KEY}`}});const data=await response.json();if(!response.ok||data.currency!=='gbp'||!Number.isInteger(data.unit_amount))throw Error('Unable to verify product price');return data.unit_amount*item.quantity}));
  const subtotal=prices.reduce((sum,n)=>sum+n,0);
  // Eligible baskets get Free delivery in place of paid Standard (same speed), plus Express.
  if(subtotal>=freeDeliveryFrom)ukShipping[0]={name:'Free UK Delivery (2–3 business days)',amount:0};
  ukShipping.forEach((option,i)=>{params.set(`shipping_options[${i}][shipping_rate_data][type]`,'fixed_amount');params.set(`shipping_options[${i}][shipping_rate_data][display_name]`,option.name);params.set(`shipping_options[${i}][shipping_rate_data][fixed_amount][amount]`,String(option.amount));params.set(`shipping_options[${i}][shipping_rate_data][fixed_amount][currency]`,'gbp')});
  // One automatic discount per checkout (Stripe allows one, and then no promotion codes): the Gift Duo saving
  // or the welcome 10% for a signed-in account with a confirmed email and no earlier order, whichever saves more.
  // One welcome discount per email and per device. The checkout email is fixed to the account email,
  // and the webhook marks the discount used once the order is paid.
  const pairs=giftDuoPairs(selected.reduce((n,x)=>n+x.quantity,0));
  const welcome=await accountWelcome(account,req.body?.welcome?.device);
  if(welcome&&welcomeSavingPence(subtotal)>pairs*GIFT_DUO.savePence){params.delete('allow_promotion_codes');params.set('discounts[0][coupon]',await welcomeCoupon());params.set('customer_email',welcome.email);params.set('metadata[welcome_id]',welcome.id);}
  else if(pairs){params.delete('allow_promotion_codes');params.set('discounts[0][coupon]',await giftDuoCoupon(pairs));}
  params.set('phone_number_collection[enabled]','true');
  selected.forEach((item,i)=>{params.set(`line_items[${i}][price]`,item.price);params.set(`line_items[${i}][quantity]`,String(item.quantity));});
  const response=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',headers:{Authorization:`Bearer ${process.env.STRIPE_SECRET_KEY}`,'Content-Type':'application/x-www-form-urlencoded'},body:params.toString()});
  const data=await response.json();
  if(!response.ok||!data.url){console.error('Stripe checkout error',data.error?.type,data.error?.code);return res.status(502).json({error:'Unable to create checkout. Please try again.'});}
  res.setHeader('Cache-Control','no-store');return res.status(200).json({url:data.url});
 }catch(e){console.error('Checkout exception',e.message);return res.status(500).json({error:'Checkout unavailable. Please try again.'});}
}

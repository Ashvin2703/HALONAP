// Google Analytics 4 with Consent Mode v2.
// Load before /cookie-consent.js: consent starts denied and the banner grants it.
// Without the visitor's OK, GA only receives cookieless pings (no cookies are set).
(function(){
  'use strict';
  const GA_ID='G-4PL7S9Q3LS'; // GA4 measurement ID, e.g. 'G-XXXXXXXXXX'. Empty = analytics off.
  window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
  window.halonapTrackPurchase=function(){};
  if(!/^G-[A-Z0-9]{4,20}$/.test(GA_ID))return;
  const gtag=window.gtag;
  gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});
  gtag('set','url_passthrough',true);
  gtag('js',new Date());
  gtag('config',GA_ID);
  const s=document.createElement('script');
  s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;
  document.head.appendChild(s);

  // Funnel events: add_to_cart when the cart quantity goes up, begin_checkout when Stripe checkout starts.
  const PRICE=12.99;let lastQty=null;
  document.addEventListener('halonap:cart',e=>{
    const q=Number(e.detail?.quantity)||0;
    if(lastQty!==null&&q>lastQty)gtag('event','add_to_cart',{currency:'GBP',value:+((q-lastQty)*PRICE).toFixed(2),items:[{item_id:'halonap-3d-sleep-mask',item_name:'HALONAP 3D Sleep Mask',price:PRICE,quantity:q-lastQty}]});
    lastQty=q;
  });
  window.halonapTrackCheckout=function(items){
    const list=Object.entries(items||{}).map(([colour,n])=>({colour,quantity:Math.max(0,Math.floor(Number(n)||0))})).filter(i=>i.quantity>0);if(!list.length)return;
    const qty=list.reduce((n,i)=>n+i.quantity,0);
    gtag('event','begin_checkout',{currency:'GBP',value:+(qty*PRICE-(window.halonapGiftDuoSaving?.(qty)||0)).toFixed(2),items:list.map(i=>({item_id:'halonap-3d-sleep-mask',item_name:'HALONAP 3D Sleep Mask',item_variant:i.colour,price:PRICE,quantity:i.quantity}))});
  };

  // Sends one GA4 purchase event per order (reloading the success page does not count it twice).
  window.halonapTrackPurchase=function(order){
    if(!order||!order.order_id||typeof order.value!=='number')return;
    const key='halonap-ga-purchase-'+order.order_id;
    try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1')}catch(e){}
    gtag('event','purchase',{
      transaction_id:order.order_id,
      value:order.value,
      currency:order.currency||'GBP',
      shipping:order.shipping||0,
      items:(order.items||[]).map(i=>({item_id:i.item_id,item_name:i.item_name,item_variant:i.item_variant,price:i.price,quantity:i.quantity}))
    });
  };
})();

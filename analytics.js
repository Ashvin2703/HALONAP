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

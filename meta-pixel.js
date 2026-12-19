// Meta Pixel (Instagram and Facebook ads). Nothing loads from Meta until the visitor allows marketing cookies.
// Load after /analytics.js (it wraps the same checkout and purchase hooks) and before /cookie-consent.js.
(function(){
  'use strict';
  const PIXEL_ID=document.currentScript?.dataset.pixelId||''; // Set in index.html. Empty = off.
  if(!/^\d{10,20}$/.test(PIXEL_ID))return;
  const PRICE=12.99,ID='halonap-3d-sleep-mask';
  // Order and sign-in links carry private codes; Meta must never receive a page address that contains one.
  const PRIVATE=/[?&#](session_id|access_token|refresh_token|token_hash|code)=/;
  let allowed=false,loaded=false,timer=null,viewed=false,lastQty=null,purchase=null;

  function load(){
    if(loaded||!allowed)return;
    if(PRIVATE.test(location.href)){clearTimeout(timer);timer=setTimeout(load,500);return}
    loaded=true;
    if(!window.fbq){
      const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!window._fbq)window._fbq=n;
      n.push=n;n.loaded=true;n.version='2.0';n.queue=[];
      const s=document.createElement('script');s.async=true;s.src='https://connect.facebook.net/en_US/fbevents.js';document.head.appendChild(s);
    }
    window.fbq('set','autoConfig',false,PIXEL_ID); // only the events below, no automatic button or form tracking
    window.fbq('init',PIXEL_ID);
    window.fbq('track','PageView');
    view();
    if(purchase){const p=purchase;purchase=null;track('Purchase',p.data,p.id)}
  }
  function track(name,data,eventID){
    if(!allowed||!loaded||PRIVATE.test(location.href))return;
    window.fbq('track',name,data,eventID?{eventID:eventID}:undefined);
  }
  const basket=(qty,value)=>({content_ids:[ID],content_type:'product',num_items:qty,value:+value.toFixed(2),currency:'GBP'});
  function view(){
    if(viewed||!loaded||!allowed||!document.body.classList.contains('shop-open'))return;
    viewed=true;track('ViewContent',{content_ids:[ID],content_type:'product',value:PRICE,currency:'GBP'});
  }
  new MutationObserver(view).observe(document.body,{attributes:true,attributeFilter:['class']});

  document.addEventListener('halonap:cart',e=>{
    const q=Number(e.detail?.quantity)||0;
    if(lastQty!==null&&q>lastQty)track('AddToCart',basket(q-lastQty,(q-lastQty)*PRICE));
    lastQty=q;
  });
  const checkout=window.halonapTrackCheckout;
  window.halonapTrackCheckout=function(items){
    try{checkout?.(items)}catch(e){}
    const qty=Object.values(items||{}).reduce((n,v)=>n+Math.max(0,Math.floor(Number(v)||0)),0);
    if(qty)track('InitiateCheckout',basket(qty,qty*PRICE-(window.halonapGiftDuoSaving?.(qty)||0)));
  };
  const bought=window.halonapTrackPurchase;
  window.halonapTrackPurchase=function(order){
    try{bought?.(order)}catch(e){}
    if(!order||!order.order_id||typeof order.value!=='number')return;
    // script.js has read the order link by now, so the private code can leave the address bar.
    try{const u=new URL(location.href);u.searchParams.delete('session_id');history.replaceState(history.state,'',u)}catch(e){}
    const key='halonap-meta-purchase-'+order.order_id;
    if(!allowed)return;
    try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1')}catch(e){}
    const qty=(order.items||[]).reduce((n,i)=>n+(Number(i.quantity)||0),0)||1;
    const data=Object.assign(basket(qty,order.value),{currency:order.currency||'GBP'});
    if(loaded)track('Purchase',data,order.order_id);else{purchase={data:data,id:order.order_id};load()}
  };

  function consent(c){
    const was=allowed;allowed=!!(c&&c.marketing);
    if(allowed){if(loaded&&!was)window.fbq('consent','grant');load();return}
    clearTimeout(timer);purchase=null;
    if(loaded&&was)window.fbq('consent','revoke');
    if(was)for(const name of ['_fbp','_fbc'])for(const d of ['','; domain=.'+location.hostname.replace(/^www\./,'')])document.cookie=name+'=; Max-Age=0; path=/'+d;
  }
  window.addEventListener('halonap:consent',e=>consent(e.detail));
  consent(window.halonapCookieConsent);
})();

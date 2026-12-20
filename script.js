
// Shared customer feedback: compact, accessible, no browser alert boxes.

function halonapConfirm(message){
 return new Promise(resolve=>{
  const overlay=document.createElement('div');overlay.className='hn-confirm-overlay';
  const dialog=document.createElement('section');dialog.className='hn-confirm-dialog';dialog.setAttribute('role','alertdialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label','Confirm action');
  const heading=document.createElement('h2');heading.textContent='Confirm action';
  const detail=document.createElement('p');detail.textContent=message;
  const actions=document.createElement('div');actions.className='hn-confirm-actions';
  const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';
  const accept=document.createElement('button');accept.type='button';accept.textContent='Delete review';
  const previous=document.activeElement;
  const finish=value=>{document.removeEventListener('keydown',onKey);overlay.remove();previous?.focus?.();resolve(value)};
  const onKey=e=>{if(e.key==='Escape'){e.preventDefault();finish(false)}else if(e.key==='Tab'){const next=e.shiftKey?accept:cancel;if(document.activeElement===(e.shiftKey?cancel:accept)){e.preventDefault();next.focus()}}};
  cancel.addEventListener('click',()=>finish(false));accept.addEventListener('click',()=>finish(true));overlay.addEventListener('click',e=>{if(e.target===overlay)finish(false)});
  actions.append(cancel,accept);dialog.append(heading,detail,actions);overlay.append(dialog);document.body.append(overlay);document.addEventListener('keydown',onKey);cancel.focus();
 });
}

function halonapNotice(message,type='error'){
 let node=document.getElementById('hn-customer-notice');
 if(!node){node=document.createElement('div');node.id='hn-customer-notice';node.setAttribute('role','alert');node.setAttribute('aria-live','assertive');document.body.appendChild(node)}
 clearTimeout(halonapNotice.timer);node.textContent=String(message||'Please try again.');node.dataset.type=type;node.hidden=false;
 halonapNotice.timer=setTimeout(()=>{node.hidden=true},5000);
}
// Share one auth client across reviews, accounts, contact and order controls.
window.halonapGetClient=()=>{
 if(!window.halonapClient&&window.supabase?.createClient)
  window.halonapClient=window.supabase.createClient('https://ufhobvpuwhainuheewxb.supabase.co','sb_publishable_upE73V2Ve1wcxj8gXZ9U0A_e5EmKhNy');
 return window.halonapClient;
};
const paymentLinks = {"Black":"https://buy.stripe.com/9B6cMY9D10Ad7Xt1ezasg02","Pink":"https://buy.stripe.com/28E6oA3eD2Il2D9g9tasg06","Grey":"https://buy.stripe.com/cNi9AMg1p1EhgtZ0avasg05"};
// SHOP SETTINGS — replace these with your real details before accepting orders.
const SHOP = {
  productName: 'HALONAP Sleep Eye Mask',
  priceGBP: 12.99, // Current selling price.
  whatsappNumber: '447733967306', // Country code and digits only.
};
let quantity = 1;
let cartQuantity = 0;
let selectedColour = "Black";
const variantPhotos = {Grey:["images/shop/halonap-grey-01-cushion.webp","images/shop/halonap-grey-02-night.webp","images/shop/halonap-grey-03-product-film.webp","images/shop/halonap-grey-04-cups.webp","images/shop/halonap-grey-05-shape.webp","images/shop/halonap-grey-06-strap.webp","images/shop/halonap-grey-07-sleep.webp","images/shop/halonap-grey-08-blanket.webp","images/shop/halonap-grey-09-macro.webp"],Pink:["images/shop/halonap-pink-01-cushion.webp","images/shop/halonap-pink-02-night.webp","images/shop/halonap-pink-03-product-film.webp","images/shop/halonap-pink-04-cups.webp","images/shop/halonap-pink-05-shape.webp","images/shop/halonap-pink-06-strap.webp","images/shop/halonap-pink-07-sleep.webp","images/shop/halonap-pink-08-blanket.webp","images/shop/halonap-pink-09-macro.webp"],Black:["images/shop/halonap-black-01-cushion.webp","images/shop/halonap-black-02-night.webp","images/shop/halonap-black-03-product-film.webp","images/shop/halonap-black-04-cups.webp","images/shop/halonap-black-05-shape.webp","images/shop/halonap-black-06-strap.webp","images/shop/halonap-black-07-sleep.webp","images/shop/halonap-black-08-blanket.webp","images/shop/halonap-black-09-macro.webp"]};
const cartVariants = {Grey:0,Pink:0,Black:0};
const CART_STORAGE_KEY = 'halonap-cart-v1';
let cartCloudUser=null,cartSyncTimer=null,cartLoading=false;function saveCart(){try{localStorage.setItem(CART_STORAGE_KEY,JSON.stringify(cartVariants))}catch(e){}if(cartCloudUser&&!cartLoading){clearTimeout(cartSyncTimer);cartSyncTimer=setTimeout(()=>window.halonapSaveCustomerCart?.({...cartVariants}),450)}}window.halonapSetCustomerCart=(userId,items)=>{clearTimeout(cartSyncTimer);cartLoading=true;cartCloudUser=userId;for(const colour of ['Black','Pink','Grey']){const value=items?.[colour];cartVariants[colour]=Number.isInteger(value)&&value>=0&&value<=99?value:0}cartQuantity=Object.values(cartVariants).reduce((a,b)=>a+b,0);if(cartQuantity>99){cartQuantity=0;for(const colour of ['Black','Pink','Grey'])cartVariants[colour]=0}cartLoading=false;saveCart();if(typeof renderCart==='function')renderCart()};window.halonapDetachCustomerCart=()=>{clearTimeout(cartSyncTimer);cartCloudUser=null;for(const colour of ['Black','Pink','Grey'])cartVariants[colour]=0;cartQuantity=0;saveCart();if(typeof renderCart==='function')renderCart()};window.halonapReadLocalCart=()=>({...cartVariants});
function restoreCart(){try{const saved=JSON.parse(localStorage.getItem(CART_STORAGE_KEY));if(!saved||typeof saved!=='object')return;for(const colour of ['Black','Pink','Grey']){const n=saved[colour];if(Number.isInteger(n)&&n>=0&&n<=99)cartVariants[colour]=n;}cartQuantity=Object.values(cartVariants).reduce((a,b)=>a+b,0);if(cartQuantity>99){for(const colour of ['Black','Pink','Grey'])cartVariants[colour]=0;cartQuantity=0}}catch(e){}}
restoreCart();
// Stripe only sends customers back to ?checkout=success after they have paid, so the paid bag is emptied
// once per checkout session (a later reload keeps anything added since). auth.js reads
// __halonapCheckoutDone so a signed-in customer's saved cart does not bring the paid items back.
(()=>{const q=new URLSearchParams(location.search),sid=q.get('session_id');if(q.get('checkout')!=='success'||!/^cs_(live|test)_[A-Za-z0-9]+$/.test(sid||''))return;try{if(sessionStorage.getItem('halonap-paid-session')===sid)return;sessionStorage.setItem('halonap-paid-session',sid);sessionStorage.removeItem('halonap-pending-checkout-v1')}catch(e){}for(const colour of ['Black','Pink','Grey'])cartVariants[colour]=0;cartQuantity=0;window.__halonapCheckoutDone=true;try{localStorage.setItem(CART_STORAGE_KEY,JSON.stringify(cartVariants))}catch(e){}})();
let galleryIndex=0;
let gallerySwapToken=0;
function renderGallery(){
 const photos=variantPhotos[selectedColour]||[];
 if(!photos.length)return;
 galleryIndex=(galleryIndex+photos.length)%photos.length;
 const main=document.getElementById('mainProduct');
 const nextSrc=photos[galleryIndex];
 const label='HALONAP '+selectedColour+' sleep mask — photo '+(galleryIndex+1)+' of '+photos.length;
 const count=document.getElementById('galleryCount');
 if(count)count.textContent=(galleryIndex+1)+' / '+photos.length;
 const token=++gallerySwapToken;
 const changed=main.getAttribute('src')!==nextSrc;
 if(changed){
  // Update the displayed source and gallery indicators together, not after a slow preload.
  main.classList.remove('hn-photo-changing');
  main.src=nextSrc;
 }
 main.alt=label;
 showGalleryFilm(main,nextSrc);
 // The dot observer is triggered by the source change; sync the current selection as well.
 document.querySelectorAll('.gallery-dot').forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===galleryIndex)));
 if(changed && window.matchMedia('(prefers-reduced-motion: no-preference)').matches){
  main.classList.add('hn-photo-changing');
  const settle=()=>{if(token===gallerySwapToken)main.classList.remove('hn-photo-changing')};
  if(main.complete)requestAnimationFrame(settle);
  else {main.addEventListener('load',settle,{once:true});main.addEventListener('error',settle,{once:true})}
 }
}
// The "-film" slide is a short silent animation laid over its still picture, so swiping, the dots and
// the ribbon keep working on the picture itself. It only loads when that slide is opened.
let galleryFilm=null,galleryFilmButton=null;
function showGalleryFilm(main,src){
 const isFilm=/-film\.webp$/.test(src);
 if(!isFilm){if(galleryFilm){galleryFilm.pause();galleryFilm.hidden=true;galleryFilmButton.hidden=true}return}
 if(!galleryFilm){
  const box=main.parentElement;
  if(getComputedStyle(box).position==='static')box.style.position='relative';
  galleryFilm=document.createElement('video');
  Object.assign(galleryFilm,{muted:true,loop:true,playsInline:true,preload:'none',className:'gallery-film'});
  galleryFilm.setAttribute('muted','');galleryFilm.setAttribute('playsinline','');galleryFilm.setAttribute('aria-hidden','true');galleryFilm.tabIndex=-1;
  galleryFilmButton=document.createElement('button');
  galleryFilmButton.type='button';galleryFilmButton.className='gallery-film-toggle';
  const film=galleryFilm,button=galleryFilmButton;
  const label=()=>{button.setAttribute('aria-label',film.paused?'Play animation':'Pause animation');button.classList.toggle('is-paused',film.paused)};
  film.addEventListener('play',label);film.addEventListener('pause',label);
  film.addEventListener('playing',()=>film.classList.add('is-ready'));
  button.addEventListener('click',()=>{if(film.paused)film.play().catch(()=>{});else film.pause()});
  box.append(film,button);label();
  const place=()=>{const r=main.getBoundingClientRect(),b=box.getBoundingClientRect(),c=getComputedStyle(main);if(!r.width)return;
   Object.assign(film.style,{left:r.left-b.left+'px',top:r.top-b.top+'px',width:r.width+'px',height:r.height+'px',objectFit:c.objectFit,objectPosition:c.objectPosition,borderRadius:c.borderRadius});
   button.style.left=r.right-b.left-56+'px';button.style.top=r.bottom-b.top-56+'px'};
  film.place=place;new ResizeObserver(place).observe(main);window.addEventListener('resize',place);
  // Rest while the gallery is off screen or the shop is closed, and carry on when it is back.
  let resting=false;
  new IntersectionObserver(([e])=>{if(!e.isIntersecting){if(!film.paused){resting=true;film.pause()}}else if(resting){resting=false;if(!film.hidden)film.play().catch(()=>{})}}).observe(main);
 }
 const file=src.replace(/\.webp$/,'.mp4');
 if(galleryFilm.getAttribute('src')!==file){galleryFilm.classList.remove('is-ready');galleryFilm.src=file}
 galleryFilm.hidden=false;galleryFilmButton.hidden=false;galleryFilm.place();
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 galleryFilm.currentTime=0;galleryFilm.play().catch(()=>{});
}
function moveGallery(delta){galleryIndex+=delta;renderGallery()}
document.getElementById("galleryPrev")?.addEventListener("click",()=>moveGallery(-1));
document.getElementById("galleryNext")?.addEventListener("click",()=>moveGallery(1));
const galleryPhoto=document.getElementById("mainProduct");
let swipeStartX=null,swipeStartY=null;
galleryPhoto?.addEventListener("touchstart",e=>{if(e.touches.length!==1)return;swipeStartX=e.touches[0].clientX;swipeStartY=e.touches[0].clientY},{passive:true});
galleryPhoto?.addEventListener("touchend",e=>{if(swipeStartX===null||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-swipeStartX,dy=e.changedTouches[0].clientY-swipeStartY;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25)moveGallery(dx<0?1:-1);swipeStartX=null;swipeStartY=null},{passive:true});
function setVariant(colour){
 selectedColour=colour;
 document.getElementById("selectedColour").textContent=colour;
 const description=document.getElementById("variantDescription");
 if(description)description.querySelector("strong").textContent="HALONAP Sleep Eye Mask — Colour: "+colour;
 document.querySelectorAll(".colour-option").forEach(b=>{const active=b.dataset.colour===colour;b.classList.toggle("selected",active);b.setAttribute("aria-pressed",String(active))});
 galleryIndex=0;renderGallery();
}
document.querySelectorAll(".colour-option").forEach(b=>b.addEventListener("click",()=>setVariant(b.dataset.colour)));
// ?colour=Pink (used by the Google Merchant Center feed) opens the page on that colour.
setVariant((()=>{const c=new URLSearchParams(location.search).get("colour");return ["Black","Pink","Grey"].includes(c)?c:"Black"})());
const money = n => new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(n);
const $ = id => document.getElementById(id);
$('price').textContent=money(SHOP.priceGBP);
$('year').textContent=new Date().getFullYear();
function updateVariantSummary(){const q=$('variantQuantity'),t=$('variantTotal');if(q)q.textContent=quantity;if(t)t.textContent=money(quantity*SHOP.priceGBP-(window.halonapGiftDuoSaving?.(quantity)||0))}
$('minus').onclick=()=>{$('quantity').textContent=quantity=Math.max(1,quantity-1);updateVariantSummary()};
$('plus').onclick=()=>{$('quantity').textContent=quantity=Math.min(99,quantity+1);updateVariantSummary()};updateVariantSummary();
document.querySelectorAll('.thumb').forEach(b=>b.onclick=()=>{document.querySelectorAll('.thumb').forEach(x=>x.classList.remove('active'));b.classList.add('active');$('mainProduct').src=b.dataset.src});
let bagReturnFocus=null;
$('drawer').inert=true;
function openBag(){bagReturnFocus=document.activeElement;$('drawer').inert=false;$('drawer').classList.add('open');$('drawer').setAttribute('aria-hidden','false');$('overlay').hidden=false;renderCart();$('closeBag').focus()}
function closeBag(){const wasOpen=$('drawer').classList.contains('open');$('drawer').classList.remove('open');if(wasOpen&&bagReturnFocus?.isConnected)bagReturnFocus.focus();$('drawer').inert=true;$('drawer').setAttribute('aria-hidden','true');$('overlay').hidden=true}
$('bagButton').onclick=openBag;$('closeBag').onclick=closeBag;$('overlay').onclick=closeBag;
document.addEventListener('keydown',e=>{if(!$('drawer').classList.contains('open'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeBag()}else if(e.key==='Tab'){const controls=[...$('drawer').querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),[tabindex="0"]')];const first=controls[0],last=controls[controls.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}},true);
$('addToBag').onclick=()=>{if(cartQuantity+quantity>99){halonapNotice('Your bag can hold up to 99 masks. Please reduce the quantity before adding more.');return}cartQuantity+=quantity;cartVariants[selectedColour]+=quantity;saveCart();quantity=1;$('quantity').textContent='1';updateVariantSummary();renderCart();const btn=$('addToBag');btn.classList.remove('hn-added');void btn.offsetWidth;btn.classList.add('hn-added');setTimeout(()=>btn.classList.remove('hn-added'),400);const bag=$('bagButton');bag.classList.remove('hn-bag-bounce');void bag.offsetWidth;bag.classList.add('hn-bag-bounce');const badge=$('bagCount');badge.classList.remove('hn-badge-pop');void badge.offsetWidth;badge.classList.add('hn-badge-pop');const shopBag=document.getElementById('shopBagButton');const shopBadge=document.getElementById('shopBagCount');if(shopBag&&document.body.classList.contains('shop-open')){shopBag.classList.remove('hn-shop-bag-bounce');shopBadge?.classList.remove('hn-shop-badge-pop');void shopBag.offsetWidth;shopBag.classList.add('hn-shop-bag-bounce');shopBadge?.classList.add('hn-shop-badge-pop')}clearTimeout(window.halonapBagFeedbackTimer);btn.textContent='✓ Added to Bag';window.halonapBagFeedbackTimer=setTimeout(()=>{btn.textContent='Add to Bag';bag.classList.remove('hn-bag-bounce');badge.classList.remove('hn-badge-pop');shopBag?.classList.remove('hn-shop-bag-bounce');shopBadge?.classList.remove('hn-shop-badge-pop')},1500)};
function renderCart(){ $('bagCount').textContent=cartQuantity;const cartSaving=window.halonapGiftDuoSaving?.(cartQuantity)||0;$('subtotal').textContent=money(cartQuantity*SHOP.priceGBP-cartSaving);document.dispatchEvent(new CustomEvent('halonap:cart',{detail:{quantity:cartQuantity,saving:cartSaving}}));const host=$('cartContents');host.innerHTML='';for(const colour of ['Black','Pink','Grey']){const count=cartVariants[colour];if(!count)continue;const item=document.createElement('div');item.className='cart-item';item.style.marginBottom='20px';const img=document.createElement('img');img.src=variantPhotos[colour][0];img.alt='HALONAP '+colour+' eye mask';img.onerror=()=>{img.style.display="none"};const info=document.createElement('div');const title=document.createElement('h3');title.textContent='HALONAP Sleep Eye Mask — Colour: '+colour;const price=document.createElement('p');price.textContent='Quantity: '+count+' · Total: '+money(SHOP.priceGBP*count);const remove=document.createElement('button');remove.textContent='Remove';remove.onclick=()=>{cartQuantity-=cartVariants[colour];cartVariants[colour]=0;saveCart();renderCart()};const controls=document.createElement('div');controls.className='cart-qty';const dec=document.createElement('button');dec.type='button';dec.textContent='−';dec.setAttribute('aria-label','Decrease '+colour+' quantity');const amount=document.createElement('span');amount.textContent=String(count);amount.setAttribute('aria-live','polite');const inc=document.createElement('button');inc.type='button';inc.textContent='+';inc.setAttribute('aria-label','Increase '+colour+' quantity');const change=delta=>{const next=Math.max(0,Math.min(99,cartVariants[colour]+delta));if(cartQuantity+next-cartVariants[colour]>99)return;cartQuantity+=next-cartVariants[colour];cartVariants[colour]=next;saveCart();renderCart()};dec.onclick=()=>change(-1);inc.onclick=()=>change(1);controls.append(dec,amount,inc);info.append(title,price,controls,remove);item.append(img,info);host.appendChild(item)}if(!cartQuantity)host.innerHTML='<p class="empty">Your bag is waiting for something lovely ♡</p>';$('checkout').disabled=!cartQuantity;$('checkout').style.opacity=cartQuantity?'1':'.5'}

let checkoutBusy=false;
async function startStripeCheckout(items,btn){if(checkoutBusy)return;checkoutBusy=true;const label=btn.textContent;try{window.halonapTrackCheckout?.(items)}catch(e){}btn.disabled=true;btn.textContent='Preparing secure checkout…';try{const session=await window.halonapGetSession?.();const headers={'Content-Type':'application/json'};if(session?.access_token)headers.Authorization='Bearer '+session.access_token;const response=await fetch('/api/checkout',{method:'POST',headers,body:JSON.stringify({items,attribution:window.halonapAttribution||{},welcome:window.halonapWelcome?.()||undefined})});const data=await response.json().catch(()=>({}));if(!response.ok||!data.url)throw Error(data.error||'Checkout unavailable');window.location.assign(data.url)}catch(error){halonapNotice(error.message||'Unable to start checkout. Please try again.')}finally{checkoutBusy=false;btn.disabled=btn.id==='checkout'&&!cartQuantity;btn.textContent=label}}
const PENDING_CHECKOUT_KEY='halonap-pending-checkout-v1';let pendingCheckout=null;try{const saved=JSON.parse(sessionStorage.getItem(PENDING_CHECKOUT_KEY)||'null');if(saved&&saved.items&&!Array.isArray(saved.items)&&Object.keys(saved.items).every(k=>Object.hasOwn(cartVariants,k))&&Object.values(saved.items).every(v=>Number.isInteger(v)&&v>=0&&v<=99)&&Object.values(saved.items).reduce((a,b)=>a+b,0)>0&&Object.values(saved.items).reduce((a,b)=>a+b,0)<=99)pendingCheckout={items:saved.items,button:$('checkout')};}catch(e){}const checkoutChoice=$('checkoutChoice');function closeCheckoutChoice(){checkoutChoice.hidden=true}
function cancelPendingCheckout(){pendingCheckout=null;window.__halonapCheckoutLogin=false;try{sessionStorage.removeItem(PENDING_CHECKOUT_KEY);sessionStorage.removeItem('halonap-checkout-auth')}catch(e){}}
window.halonapCancelPendingCheckout=cancelPendingCheckout;
function dismissCheckoutChoice(){closeCheckoutChoice();cancelPendingCheckout()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!checkoutChoice.hidden){e.preventDefault();e.stopImmediatePropagation();dismissCheckoutChoice()}},true);
async function requestCheckout(items,button){const st=window.halonapSettings;if(st?.shop_paused===true){halonapNotice((typeof st.pause_message==='string'&&st.pause_message.trim())||'HALONAP is not taking new orders right now. Please check back soon.','info');return}if(window.halonapGetSession){try{const session=await window.halonapGetSession();if(session?.user){startStripeCheckout(items,button);return}}catch(e){}}pendingCheckout={items,button};try{sessionStorage.setItem(PENDING_CHECKOUT_KEY,JSON.stringify({items,attribution:window.halonapAttribution||{}}))}catch(e){}closeBag();checkoutChoice.hidden=false}function finishCheckout(){if(!pendingCheckout)return;const {items,button}=pendingCheckout;pendingCheckout=null;try{sessionStorage.removeItem(PENDING_CHECKOUT_KEY)}catch(e){}closeCheckoutChoice();startStripeCheckout(items,button)}$('checkoutChoiceClose').onclick=dismissCheckoutChoice;checkoutChoice.addEventListener('click',e=>{if(e.target===checkoutChoice)dismissCheckoutChoice()});$('checkoutChoiceGuest').onclick=finishCheckout;for(const [id,mode] of [['checkoutChoiceSignIn','signin'],['checkoutChoiceCreate','signup']])$(id).onclick=()=>{closeCheckoutChoice();if(typeof window.halonapOpenAccount==='function')window.halonapOpenAccount(mode,true);else{halonapNotice('Account sign in is unavailable right now. You can continue as guest.');checkoutChoice.hidden=false}};window.halonapCheckoutAfterAuth=()=>{if(pendingCheckout)finishCheckout()};window.halonapHasPendingCheckout=()=>!!pendingCheckout;$('checkout').onclick=()=>{if(cartQuantity)requestCheckout({...cartVariants},$('checkout'))};
$('buyNow').removeAttribute('href');$('buyNow').setAttribute('role','button');$('buyNow').addEventListener('click',event=>{event.preventDefault();requestCheckout({[selectedColour]:quantity},$('buyNow'))});renderCart();
// Returning from Stripe's Back button should preserve the basket and make editing easy.
// Google Customer Reviews opt-in on the order confirmation page (Merchant Center 5921325917).
(function(){const q=new URLSearchParams(location.search),sid=q.get('session_id');if(q.get('checkout')!=='success'||!sid||!/^cs_(live|test)_[A-Za-z0-9]+$/.test(sid))return;fetch('/api/checkout?session_id='+encodeURIComponent(sid),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(o=>{if(!o||!o.order_id)return;try{window.halonapTrackPurchase?.(o)}catch(e){}window.renderOptIn=function(){window.gapi.load('surveyoptin',function(){window.gapi.surveyoptin.render({merchant_id:o.merchant_id,order_id:o.order_id,email:o.email,delivery_country:o.delivery_country,estimated_delivery_date:o.estimated_delivery_date,opt_in_style:'CENTER_DIALOG'})})};const g=document.createElement('script');g.src='https://apis.google.com/js/platform.js?onload=renderOptIn';g.async=true;g.defer=true;document.head.appendChild(g)}).catch(()=>{})})();
if(new URLSearchParams(location.search).get('checkout')==='cancelled'){window.addEventListener('load',()=>{openBag();try{history.replaceState(null,'',location.pathname+'#shop')}catch(e){}})}

// Only display the confirmation after Supabase accepts the review.
let reviewThankYouTimer;
function showReviewThankYou(){
 const popup=document.getElementById('reviewThankYou');
 if(!popup)return;
 clearTimeout(reviewThankYouTimer);
 popup.hidden=false;
 requestAnimationFrame(()=>popup.classList.add('is-visible'));
 reviewThankYouTimer=setTimeout(()=>{popup.classList.remove('is-visible');setTimeout(()=>{if(!popup.classList.contains('is-visible'))popup.hidden=true},250)},5000);
}
// HALONAP review submissions and moderation (Supabase RLS enforces admin access).
(async function initReviews(){
 const client=window.halonapGetClient();
 const form=document.getElementById('reviewForm'),host=document.getElementById('approvedReviews'),admin=document.getElementById('reviewAdmin'),adminList=document.getElementById('reviewAdminList');
 if(!client||!form||!host)return;
 const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el};
 const card=(item,moderation=false)=>{
  const el=make('article',undefined,'review-card');
  el.append(make('div','★'.repeat(item.rating)+'☆'.repeat(5-item.rating),'review-stars'),make('strong',item.name));const body=make('p',item.review,'review-body');el.append(body);if(!moderation&&item.review.length>180){body.classList.add('review-collapsed');const more=make('button','Read more','review-more');more.type='button';more.setAttribute('aria-expanded','false');more.onclick=()=>{const expanded=body.classList.toggle('review-collapsed')===false;more.textContent=expanded?'Show less':'Read more';more.setAttribute('aria-expanded',String(expanded))};el.append(more)}
  const gallery=make('div',undefined,'review-gallery');
  for(const path of (item.media_paths||[])){
   const url=client.storage.from('review-media').getPublicUrl(path).data.publicUrl;
   const video=/\.(mp4|webm|mov)$/i.test(path);
   const media=document.createElement(video?'video':'img');media.src=url;if(video){media.controls=true;media.preload='metadata'}else {media.alt='Customer review photo';media.tabIndex=0;media.setAttribute('role','button');media.setAttribute('aria-label','View review photo full size');const open=()=>{const viewer=document.createElement('div');viewer.className='review-lightbox';viewer.setAttribute('role','dialog');viewer.setAttribute('aria-label','Review photo');const image=document.createElement('img');image.src=url;image.alt=media.alt;const close=make('button','×','review-lightbox-close');close.setAttribute('aria-label','Close photo');const onKey=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dismiss()}else if(e.key==='Tab'){e.preventDefault();close.focus()}};const dismiss=()=>{document.removeEventListener('keydown',onKey,true);viewer.remove();media.focus()};document.addEventListener('keydown',onKey,true);close.onclick=dismiss;viewer.onclick=e=>{if(e.target===viewer)dismiss()};viewer.append(image,close);document.body.append(viewer);close.focus()};media.onclick=open;media.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}}media.loading='lazy';gallery.append(media);
  }
  el.append(gallery);
  if(moderation){el.append(make('small','Status: '+item.status+' · '+new Date(item.created_at).toLocaleDateString()));const actions=make('div',undefined,'review-actions');for(const [label,status] of [['Approve','approved'],['Reject','rejected'],['Delete','delete']]){const btn=make('button',label);btn.type='button';btn.onclick=async()=>{if(status==='delete'&&!(await halonapConfirm('Delete this review permanently?')))return;btn.disabled=true;const result=status==='delete'?await client.from('product_reviews').delete().eq('id',item.id):await client.from('product_reviews').update({status}).eq('id',item.id);if(result.error)halonapNotice(result.error.message);await load();await loadAdmin()};actions.append(btn)}el.append(actions)}
  return el;
 };
 async function load(){const {data,error}=await client.from('product_reviews').select('*').eq('status','approved').order('created_at',{ascending:false}).limit(60);host.replaceChildren();if(!error){const ranked=[...(data||[])].sort((x,y)=>(Number(y.rating)||0)-(Number(x.rating)||0)||String(y.review||'').trim().length-String(x.review||'').trim().length);for(const item of ranked)host.append(card(item));const sum=document.getElementById('reviewSummary'),rated=ranked.filter(r=>Number(r.rating)>=1&&Number(r.rating)<=5);if(sum){if(rated.length){const avg=rated.reduce((t,r)=>t+Number(r.rating),0)/rated.length;sum.textContent='★ '+avg.toFixed(1)+' out of 5 · '+rated.length+(rated.length===1?' review':' reviews');sum.hidden=false}else sum.hidden=true}}
  // Keep product structured data aligned with the same approved reviews shown on this page.
  // Do not publish ratings if the review query fails or no valid approved reviews exist.
  if(!error){
   const schemaNode=document.querySelector('script[type="application/ld+json"]');
   if(schemaNode){
    try{
     const schema=JSON.parse(schemaNode.textContent);
     if(schema['@type']==='Product'){
      const valid=(data||[]).filter(item=>Number.isInteger(Number(item.rating))&&Number(item.rating)>=1&&Number(item.rating)<=5);
      if(valid.length){
       const mean=valid.reduce((sum,item)=>sum+Number(item.rating),0)/valid.length;
       schema.aggregateRating={'@type':'AggregateRating',ratingValue:Number(mean.toFixed(2)),reviewCount:valid.length,bestRating:5,worstRating:1};
       const withText=valid.filter(item=>typeof item.review==='string'&&item.review.trim()&&typeof item.name==='string'&&item.name.trim());
       if(withText.length)schema.review=withText.map(item=>({'@type':'Review',author:{'@type':'Person',name:item.name.trim()},reviewRating:{'@type':'Rating',ratingValue:Number(item.rating),bestRating:5,worstRating:1},reviewBody:item.review.trim()}));
       else delete schema.review;
      }else{delete schema.aggregateRating;delete schema.review;}
      schemaNode.textContent=JSON.stringify(schema);
     }
    }catch(e){console.warn('HALONAP review structured data unavailable',e);}
   }
  }
  const ratingBox=document.querySelector('#shop .hn-product-customer-ratings');
  if(ratingBox){
   const stars=ratingBox.querySelector('.hn-ratings-stars'),caption=ratingBox.querySelector('.hn-ratings-caption'),link=ratingBox.querySelector('#hnProductRatingsLink');
   if(error){if(caption)caption.textContent='Customer ratings & reviews';if(stars)stars.textContent='☆☆☆☆☆';if(link)link.textContent='Read reviews ↗';}
   else {
    const ratings=(data||[]).map(item=>Number(item.rating)).filter(n=>Number.isInteger(n)&&n>=1&&n<=5);
    const count=ratings.length;
    const average=count?ratings.reduce((a,b)=>a+b,0)/count:0;
    if(stars){stars.textContent=count?'★'.repeat(Math.round(average))+'☆'.repeat(5-Math.round(average)):'☆☆☆☆☆';stars.setAttribute('aria-label',count?average.toFixed(1)+' out of 5 stars':'No ratings yet');}
    if(caption)caption.textContent=count?average.toFixed(1)+' / 5 · '+count+' '+(count===1?'review':'reviews'):'No customer ratings yet';
    if(link)link.textContent=count?'Read '+count+' '+(count===1?'review':'reviews'):'Be the first to review';
   }
  }}
 async function loadAdmin(){if(!admin||!adminList)return;const {data:{user}}=await client.auth.getUser();if(!user){admin.hidden=true;return}const {data:membership}=await client.from('review_admins').select('user_id').eq('user_id',user.id).maybeSingle();admin.hidden=!membership;if(!membership)return;const {data,error}=await client.from('product_reviews').select('*').order('created_at',{ascending:false}).limit(100);adminList.replaceChildren();if(error){adminList.textContent=error.message;return}for(const item of data||[])adminList.append(card(item,true));if(!data?.length)adminList.textContent='No reviews yet.'}
 form.addEventListener('submit',async e=>{e.preventDefault();if(!form.reportValidity())return;const status=document.getElementById('reviewStatus'),btn=form.querySelector('button[type=submit]'),files=[...document.getElementById('reviewMedia').files];if(files.length>4){status.textContent='Choose up to 4 files.';return}const allowed=['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime'];if(files.some(f=>f.size>20*1024*1024||!allowed.includes(f.type))){status.textContent='Only JPG, PNG, WebP, MP4, WebM or MOV files up to 20 MB each.';return}btn.disabled=true;status.textContent='Uploading your review…';const paths=[];try{for(const file of files){const ext=({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov'})[file.type];const path='incoming/'+crypto.randomUUID()+'.'+ext;const {error}=await client.storage.from('review-media').upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;paths.push(path)}const {error}=await client.from('product_reviews').insert({name:document.getElementById('reviewName').value.trim(),rating:Number(document.getElementById('reviewRating').value),review:document.getElementById('reviewMessage').value.trim(),media_paths:paths,status:'pending'});if(error)throw error;form.reset();status.textContent='';showReviewThankYou();await loadAdmin()}catch(err){status.textContent='Submission failed: '+err.message}finally{btn.disabled=false}});
 await load();await loadAdmin();
 // Keep visible ratings current after moderation, on tab return and periodically.
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
 window.addEventListener('focus',()=>load());
 const reviewsRefresh=setInterval(()=>{if(!document.hidden)load()},60000);
 window.addEventListener('pagehide',()=>clearInterval(reviewsRefresh),{once:true});
 client.auth.onAuthStateChange(()=>setTimeout(loadAdmin,0));
})();


/* Accessible hamburger navigation for small screens. */
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const siteNav = document.getElementById('siteNav');
if (mobileMenuToggle && siteNav) {
  function setMobileMenu(open) {
    siteNav.classList.toggle('is-open', open);
    mobileMenuToggle.setAttribute('aria-expanded', String(open));
    mobileMenuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  }
  mobileMenuToggle.addEventListener('click', () => setMobileMenu(!siteNav.classList.contains('is-open')));
  siteNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMobileMenu(false)));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') setMobileMenu(false); });
  document.addEventListener('click', event => {
    if (!siteNav.contains(event.target) && !mobileMenuToggle.contains(event.target)) setMobileMenu(false);
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 750) setMobileMenu(false); });
}

/* HALONAP information and customer rights popups. */
const halonapPolicies={
fit:{title:'Fit & Comfort Guide',html:'<div class="hn-fit-guide"><div class="hn-fit-step"><span class="hn-fit-step-icon" aria-hidden="true">①</span><div><h3>Position the eye pockets</h3><p>Place the contoured mask gently over your eyes. The roomy pockets are designed to leave space around your eyelashes.</p></div></div><div class="hn-fit-step"><span class="hn-fit-step-icon" aria-hidden="true">②</span><div><h3>Adjust the strap</h3><p>Secure the adjustable strap until the mask sits comfortably. Avoid tightening it enough to cause pressure.</p></div></div><div class="hn-fit-step"><span class="hn-fit-step-icon" aria-hidden="true">③</span><div><h3>Check the light seal</h3><p>Adjust the position around your nose and cheeks to help reduce unwanted light. Fit and blackout performance vary by face shape.</p></div></div><p class="hn-fit-care">Care: Hand wash gently in cold water (up to 30°C), then air dry flat.</p></div>'},
faq:{title:'Frequently Asked Questions',html:''},
warranty:{title:'Warranty & Product Rights',html:'<p>HALONAP customers have legal rights if a product is faulty, damaged or not as described. These rights apply under UK consumer law and are not limited by any voluntary manufacturer warranty.</p><p>We have not advertised an additional fixed-term commercial warranty. If a separate warranty is offered with your product, its specific terms will be provided in writing.</p><p>For a problem with your sleep mask, contact HALONAP with your order details and a description of the issue. We will review the available remedies under applicable consumer law.</p>'},
refund:{title:'Refund & Returns',html:'<p>Unused masks in their original packaging can be returned within <strong>30 days of delivery</strong>. Faulty, damaged or wrong items are always covered, and we pay the return postage for those.</p><p>You also have a legal right to cancel within 14 days of receiving your order (this does not apply to hygiene-sealed masks once unsealed). For change-of-mind returns you pay the return postage.</p><p>Refunds go to your original payment method within 14 days of us receiving the item.</p><p><a href="returns.html">Read the full Refund &amp; Returns policy and how to return →</a></p>'},
cancellation:{title:'Cancellation Policy',html:'<p>Need to change or cancel an order? Contact HALONAP as soon as possible after ordering. If it has not been dispatched, we will try to stop it before shipping.</p><p>If your order has already been dispatched, your statutory cancellation rights for eligible online purchases still apply. Usually you have 14 days after delivery to notify us that you wish to cancel. Exceptions can apply to certain unsealed hygiene products.</p><p>Any refund will be processed according to applicable UK consumer law and our Refund & Returns policy.</p>'},
shipping:{title:'Delivery & Shipping',html:'<h3>Delivery and Returns</h3><h4>UK Delivery</h4><p><strong>Free UK standard delivery on every order.</strong></p><p>UK Standard Delivery: free, estimated 2–3 business days.</p><p>UK Express Delivery: <span data-ship="express">£3.99</span>, estimated 1–2 business days.</p><p>Delivery times are estimates and may vary by location, weekends, bank holidays and courier delays.</p><h4>Shipping Destination</h4><p>We currently ship within the United Kingdom only. US shipping is not available.</p><h4>Returns</h4><p>Eligible products can be returned within 30 days after delivery, subject to the returns policy and applicable hygiene exceptions. Your statutory UK consumer rights remain unaffected.</p>'},
privacy:{title:'Privacy Policy',html:'<p>We use your name, contact details, delivery address and order details to process your order, deliver it and look after you. Payments are handled by Stripe; we never see your full card details. We do not sell your information and we do not currently send marketing emails.</p><p>You can ask for a copy of your information, or ask us to correct or delete it, by emailing hello@halonap.com.</p><p><a href="privacy.html">Read the full Privacy Policy →</a></p>'},
terms:{title:'Terms & Conditions',html:'<p>HALONAP sells sleep eye masks to customers in the UK. Prices and delivery charges are shown before you pay, and payment is taken securely by Stripe. Your contract with us starts when your payment is confirmed.</p><p>You can cancel within 14 days of receiving your order, and faulty items are covered by the Consumer Rights Act 2015. Nothing in our terms affects your statutory rights.</p><p><a href="terms.html">Read the full Terms &amp; Conditions →</a></p>'}
};
(()=>{const modal=document.getElementById('policyModal');if(!modal)return;const close=()=>{modal.hidden=true};document.querySelectorAll('[data-policy]').forEach(button=>button.addEventListener('click',()=>{const policy=halonapPolicies[button.dataset.policy];if(!policy)return;document.getElementById('policyTitle').textContent=policy.title;document.getElementById('policyContent').innerHTML=button.dataset.policy==='faq'?(document.getElementById('faqContentTemplate')?.innerHTML||'<p>Contact us for assistance.</p>'):policy.html;modal.hidden=false;document.getElementById('policyClose').focus()}));document.getElementById('policyClose').onclick=close;document.getElementById('policyDone').onclick=close;modal.addEventListener('click',event=>{if(event.target===modal)close()});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!modal.hidden)close()})})();

/* Minimal scroll polish: no persistent invisible text and no mobile parallax. */
document.addEventListener('DOMContentLoaded',()=>{
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const headings=document.querySelectorAll('.comfort-panel h2,.everyday>h2,.specifications h2,.finish-section h2,.film-description');
 if('IntersectionObserver' in window){
  const obs=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(!entry.isIntersecting)return;
   entry.target.classList.add('hn-entering');
   entry.target.addEventListener('animationend',()=>entry.target.classList.remove('hn-entering'),{once:true});
   obs.unobserve(entry.target);
  }),{threshold:.18});
  headings.forEach(h=>{if(h.closest('.hn-reveal'))return;h.classList.add('hn-headline-reveal');obs.observe(h)});
 }
 const panel=document.querySelector('.comfort-panel');
 const desktop=window.matchMedia('(min-width:900px)');
 if(!panel||!desktop.matches)return;
 let ticking=false;
 const update=()=>{ticking=false;const rect=panel.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight)return;const ratio=(innerHeight-rect.top)/(innerHeight+rect.height);panel.style.setProperty('--hn-parallax',((ratio-.5)*12).toFixed(1)+'px')};
 const onScroll=()=>{if(!ticking){ticking=true;requestAnimationFrame(update)}};
 addEventListener('scroll',onScroll,{passive:true});update();
});

/* Admin Studio price: storefront-settings.js loads it, possibly before or after this script. */
function applyShopSettings(st){if(!st||!Number.isInteger(st.price_pence)||st.price_pence<=0)return;SHOP.priceGBP=st.price_pence/100;const el=$('price');if(el){el.textContent=money(SHOP.priceGBP);if(Number.isInteger(st.price_compare_at_pence)&&st.price_compare_at_pence>st.price_pence){const was=document.createElement('s');was.textContent=money(st.price_compare_at_pence/100);was.style.opacity='.6';el.prepend(was,' ')}}updateVariantSummary();renderCart()}
applyShopSettings(window.halonapSettings);addEventListener('halonap:settings',e=>applyShopSettings(e.detail));

// Welcome 10% off: create a HALONAP account (the existing Sign In → Create an account form) and the first
// order gets 10% off automatically at checkout, no code. One per email and one per device: the server checks
// the signed-in account (confirmed email, no earlier order) and this browser's random device id
// (lib/welcome.js, db/welcome-discount.sql).
(function(){
 'use strict';
 const DEVICE_KEY='halonap-device-id',SNOOZE_KEY='halonap-welcome-snooze';
 const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
 const device=()=>{let id=store.get(DEVICE_KEY);if(!/^[A-Za-z0-9-]{16,64}$/.test(id||'')){id=(crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''));store.set(DEVICE_KEY,id)}return id};

 // Read by script.js when it starts Stripe checkout (the account itself goes in the Authorization header).
 window.halonapWelcome=()=>({device:device()});

 const q=new URLSearchParams(location.search);
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
 let dialog,tab,lastFocus,signedIn=false;

 const openSignup=()=>{hide(false);if(window.halonapOpenAccount)window.halonapOpenAccount('signup');else document.getElementById('accountOpen')?.click()};

 function build(){
  dialog=el('div','wl-backdrop');dialog.hidden=true;
  const box=el('div','wl-box');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','wlTitle');
  const close=el('button','wl-close','×');close.type='button';close.setAttribute('aria-label','Close');close.onclick=()=>hide(true);
  const kicker=el('p','wl-kicker','Welcome to HALONAP');
  const title=el('h2','wl-title');title.id='wlTitle';title.append('Get ',el('em',null,'10% off'),' your first order');
  const lead=el('p','wl-lead','Create your free HALONAP account and 10% comes off your first order at checkout automatically. No code to remember.');
  const go=el('button','wl-submit','Create account & get 10% off');go.type='button';go.onclick=openSignup;
  const signin=el('button','wl-link wl-signin','Already have an account? Sign in');signin.type='button';signin.onclick=()=>{hide(false);window.halonapOpenAccount?.('signin')};
  const fine=el('p','wl-fine','First order only, one welcome discount per email and per device. Sign in before you check out. If another offer saves you more, we apply that one instead.');
  box.append(close,kicker,title,lead,go,signin,fine);dialog.append(box);
  dialog.addEventListener('click',e=>{if(e.target===dialog)hide(true)});
  dialog.addEventListener('keydown',e=>{if(e.key==='Escape')hide(true);if(e.key==='Tab'){const f=[...box.querySelectorAll('button,a')].filter(x=>x.offsetParent);if(!f.length)return;const first=f[0],last=f.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
  document.body.append(dialog);
  tab=el('button','wl-tab');tab.append(el('span','wl-tab-big','10% off'),el('span','wl-tab-sep'),el('span','wl-tab-small','First order'));tab.type='button';tab.setAttribute('aria-label','Get 10% off your first order');tab.onclick=()=>show();
  document.body.append(tab);
 }

 function show(){if(!dialog||signedIn)return;lastFocus=document.activeElement;dialog.hidden=false;document.documentElement.classList.add('wl-open');setTimeout(()=>dialog.querySelector('.wl-submit')?.focus(),30)}
 function hide(snooze){if(!dialog||dialog.hidden)return;dialog.hidden=true;document.documentElement.classList.remove('wl-open');if(snooze){store.set(SNOOZE_KEY,String(Date.now()+3*864e5));lastFocus?.focus?.()}}

 // The small tab and the bag note follow whether someone is signed in.
 function render(){
  if(tab)tab.hidden=signedIn||!!q.get('checkout');
  const host=document.getElementById('checkout');if(!host)return;
  let note=document.querySelector('.wl-bag-note');
  if(!note){note=el('p','wl-bag-note');host.before(note)}
  note.textContent='';
  if(signedIn)note.append('First order with your account? ',el('strong',null,'10% off'),' is added at checkout automatically.');
  else{const b=el('button','wl-link','Create an account for 10% off your first order');b.type='button';b.onclick=openSignup;note.append(b)}
 }

 function autoOpen(){
  if(signedIn||q.get('checkout')||Number(store.get(SNOOZE_KEY)||0)>Date.now())return;
  let fired=false;const fire=()=>{if(fired)return;fired=true;removeEventListener('scroll',onScroll);
   // One box at a time: while the cookie choice is open, wait for it and then a few seconds more.
   if(document.querySelector('#hn-cookie-panel.hn-visible')){addEventListener('halonap:consent',()=>setTimeout(()=>{fired=false;fire()},5000),{once:true});return}
   if(!signedIn&&!document.body.classList.contains('shop-open')&&!document.querySelector('.account-panel:not([hidden])'))show()};
  const onScroll=()=>{if(scrollY>innerHeight*1.5)fire()};
  setTimeout(fire,15000);addEventListener('scroll',onScroll,{passive:true});
 }

 async function init(){
  device();build();
  try{signedIn=!!(await window.halonapGetSession?.())?.user}catch(e){}
  render();autoOpen();
  document.addEventListener('halonap:cart',render);
  document.addEventListener('halonap:auth',e=>{signedIn=!!e.detail?.signedIn;if(signedIn)hide(false);render()});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

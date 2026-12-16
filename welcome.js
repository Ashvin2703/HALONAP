// Welcome 10% off: sign up with an email and the first order gets 10% off automatically (no code).
// One per email and one per device: the server checks both (lib/welcome.js, db/welcome-discount.sql).
// The browser keeps a random device id and the sign-up token in localStorage; checkout sends both.
(function(){
 'use strict';
 const DEVICE_KEY='halonap-device-id',TOKEN_KEY='halonap-welcome-v1',SNOOZE_KEY='halonap-welcome-snooze';
 const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
 const device=()=>{let id=store.get(DEVICE_KEY);if(!/^[A-Za-z0-9-]{16,64}$/.test(id||'')){id=(crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''));store.set(DEVICE_KEY,id)}return id};
 const saved=()=>{try{const v=JSON.parse(store.get(TOKEN_KEY)||'null');return v&&/^[0-9a-f]{64}$/.test(v.token)?v:null}catch(e){return null}};

 // Read by script.js when it starts Stripe checkout.
 window.halonapWelcome=()=>{const v=saved();return v?{token:v.token,device:device()}:null};

 const q=new URLSearchParams(location.search);
 // After a paid checkout the discount has been used (the server marks it), so forget it here too.
 if(q.get('checkout')==='success'&&saved()){store.del(TOKEN_KEY);store.set(SNOOZE_KEY,String(Date.now()+3650*864e5))}

 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
 let dialog,tab,lastFocus;

 function build(){
  dialog=el('div','wl-backdrop');dialog.hidden=true;
  const box=el('div','wl-box');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','wlTitle');
  const close=el('button','wl-close','×');close.type='button';close.setAttribute('aria-label','Close');close.onclick=()=>hide(true);
  const kicker=el('p','wl-kicker','Welcome to HALONAP');
  const title=el('h2','wl-title');title.id='wlTitle';title.append('Get ',el('em',null,'10% off'),' your first order');
  const lead=el('p','wl-lead','Join with your email and the discount is added at checkout automatically. No code to remember.');
  const form=el('form','wl-form');form.noValidate=true;
  const label=el('label','wl-sr','Email address');label.htmlFor='wlEmail';
  const input=el('input','wl-input');input.type='email';input.id='wlEmail';input.name='email';input.autocomplete='email';input.placeholder='you@example.com';input.required=true;
  const submit=el('button','wl-submit','Get 10% off');submit.type='submit';
  const status=el('p','wl-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const fine=el('p','wl-fine');
  fine.append('By signing up you agree to get HALONAP emails (sleep tips and offers). Unsubscribe any time. One welcome discount per email and per device, on your first order only. If another offer saves you more, we apply that one instead. ');
  const privacy=el('a',null,'Privacy');privacy.href='/privacy.html';fine.append(privacy,'.');
  form.append(label,input,submit);
  form.onsubmit=async e=>{
   e.preventDefault();const email=input.value.trim();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){status.textContent='Please enter a valid email address.';status.dataset.state='error';input.focus();return}
   submit.disabled=true;submit.textContent='Just a moment…';status.textContent='';
   try{
    const r=await fetch('/api/checkout?action=welcome',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,device:device(),consent:true})});
    const data=await r.json().catch(()=>({}));
    if(!r.ok||!data.token)throw Error(data.error||'Sign-up is unavailable right now. Please try again.');
    store.set(TOKEN_KEY,JSON.stringify({token:data.token,email}));
    try{window.gtag?.('event','sign_up',{method:'welcome_10'})}catch(err){}
    showDone(email);render();
   }catch(err){status.textContent=err.message;status.dataset.state='error';submit.disabled=false;submit.textContent='Get 10% off'}
  };
  box.append(close,kicker,title,lead,form,status,fine);dialog.append(box);
  dialog.addEventListener('click',e=>{if(e.target===dialog)hide(true)});
  dialog.addEventListener('keydown',e=>{if(e.key==='Escape')hide(true);if(e.key==='Tab'){const f=[...box.querySelectorAll('button,input,a')].filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;const first=f[0],last=f.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
  document.body.append(dialog);

  tab=el('button','wl-tab','10% off');tab.type='button';tab.setAttribute('aria-label','Get 10% off your first order');tab.onclick=()=>show();
  document.body.append(tab);
 }

 function showDone(email){
  const box=dialog.querySelector('.wl-box');
  const done=el('div','wl-done');
  done.append(el('p','wl-kicker','You’re in'),el('h2','wl-title','10% off is saved'),el('p','wl-lead','It is added automatically when you check out on this device with '+email+'.'));
  const go=el('a','wl-submit','Shop the masks');go.href='#shop';go.onclick=()=>hide(false);
  done.append(go);
  box.querySelectorAll('.wl-kicker,.wl-title,.wl-lead,.wl-form,.wl-status,.wl-fine').forEach(n=>n.remove());
  box.append(done);go.focus();
 }

 function show(){if(!dialog)return;lastFocus=document.activeElement;dialog.hidden=false;document.documentElement.classList.add('wl-open');setTimeout(()=>dialog.querySelector('input,.wl-submit')?.focus(),30)}
 function hide(snooze){if(!dialog||dialog.hidden)return;dialog.hidden=true;document.documentElement.classList.remove('wl-open');if(snooze&&!saved())store.set(SNOOZE_KEY,String(Date.now()+3*864e5));lastFocus?.focus?.();render()}

 // Bag note and the small tab reflect whether the discount is saved on this device.
 function render(){
  const v=saved();
  if(tab)tab.hidden=!!v||q.get('checkout')==='success';
  const host=document.getElementById('checkout');if(!host)return;
  let note=document.querySelector('.wl-bag-note');
  if(!note){note=el('p','wl-bag-note');host.before(note)}
  note.textContent='';
  if(v){note.append(el('strong',null,'Welcome 10% off'),' is added at checkout for '+v.email+'. If the Gift Duo saves you more, we apply that instead.')}
  else{const b=el('button','wl-link','Get 10% off your first order');b.type='button';b.onclick=()=>show();note.append(b)}
 }

 function autoOpen(){
  if(saved()||q.get('checkout'))return;
  if(Number(store.get(SNOOZE_KEY)||0)>Date.now())return;
  let fired=false;const fire=()=>{if(fired)return;fired=true;removeEventListener('scroll',onScroll);if(!document.querySelector('[role="dialog"]:not([hidden]):not(.wl-box)'))show()};
  const onScroll=()=>{if(scrollY>innerHeight*1.5)fire()};
  setTimeout(fire,15000);addEventListener('scroll',onScroll,{passive:true});
 }

 function init(){build();render();autoOpen();document.addEventListener('halonap:cart',render)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

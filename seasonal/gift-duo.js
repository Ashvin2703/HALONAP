/* HALONAP Christmas 2026 "Gift Duo": any 2 masks for £22.99 (£2.99 off each pair), until the end of Christmas Eve.
   The checkout applies the same saving (api/checkout.js, GIFT_DUO). Load before script.js so the bag total includes it.
   Also shows the Christmas delivery deadlines. Everything removes itself when the offer ends. Text only, no tracking. */
(()=>{
 'use strict';
 const START=Date.parse('2026-12-15T00:00:00Z');
 const END=Date.parse('2026-12-25T00:00:00Z');        // end of Christmas Eve, UK time
 const SAVE=2.99;                                    // per pair, in pounds; must match GIFT_DUO.savePence
 // Christmas delivery deadlines (UK time is UTC in December).
 const STANDARD_BY=Date.parse('2026-12-19T00:00:00Z'); // order by end of Fri 18 Dec with Standard
 const EXPRESS_BY=Date.parse('2026-12-20T00:00:00Z');  // order by end of Sat 19 Dec with Express
 const live=()=>Date.now()>=START&&Date.now()<END;
 if(!live())return;

 window.halonapGiftDuoSaving=q=>live()?Math.floor((Number(q)||0)/2)*SAVE:0;

 const money=n=>'£'+n.toFixed(2);
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
 const two=n=>String(n).padStart(2,'0');
 let price=12.99;
 const duoPrice=()=>money(price*2-SAVE);

 function phase(){
  const now=Date.now();
  if(now<STANDARD_BY)return {until:STANDARD_BY,label:'Order within ',text:'Order by Fri 18 Dec for Christmas delivery (Express until Sat 19 Dec)'};
  if(now<EXPRESS_BY)return {until:EXPRESS_BY,label:'Order within ',text:'Christmas delivery: choose Express by Sat 19 Dec'};
  return {until:END,label:'Ends in ',text:'Gift Duo ends on Christmas Eve'};
 }

 let barText,barDuo,count,countLabel;
 function bar(){
  const b=el('div','bf-bar gd-bar');b.setAttribute('role','region');b.setAttribute('aria-label','Christmas Gift Duo offer');
  b.append(el('span','bf-bar-tag','Christmas'));
  barText=el('span','bf-bar-text');barDuo=el('span','bf-bar-text gd-bar-duo');
  const c=el('span','bf-bar-count');countLabel=document.createTextNode('');count=el('b');c.append(countLabel,count);
  const a=el('a','bf-bar-cta','Shop the Gift Duo →');a.href='#shop';
  b.append(barText,barDuo,c,a);
  document.querySelector('.header')?.before(b);
  document.documentElement.classList.add('bf-on');
  const setH=()=>document.documentElement.style.setProperty('--bf-bar-h',b.offsetHeight+'px');setH();addEventListener('resize',setH);
  // The text is filled in (and wraps on phones) after this runs, so follow the bar's real height.
  if(window.ResizeObserver)new ResizeObserver(setH).observe(b);
 }

 let sticker;
 function heroSticker(){
  const hero=document.querySelector('.rest-hero');if(!hero)return;
  sticker=el('a','bf-sticker gd-sticker');sticker.href='#shop';
  hero.append(sticker);
 }

 let pill;
 function shopPill(){
  const p=document.getElementById('price');if(!p)return;
  pill=el('p','gd-pill');p.after(pill);
 }

 let note;
 function cartNote(){
  const sub=document.querySelector('.drawer .subtotal');if(!sub)return;
  note=el('p','gd-cart-note');note.setAttribute('aria-live','polite');sub.after(note);
 }
 function updateCart(q,saving){
  if(!note)return;
  if(saving>0){note.className='gd-cart-note gd-applied';note.textContent='🎁 Gift Duo saving −'+money(saving)+' included';}
  else if(q===1){note.className='gd-cart-note';note.textContent='🎁 Add 1 more mask: 2 for '+duoPrice()+' (save '+money(SAVE)+')';}
  else note.textContent='';
 }

 function render(){
  barText.textContent=phase().text;countLabel.textContent=phase().label;
  barDuo.textContent='🎁 Gift Duo: any 2 masks '+duoPrice()+' + free delivery';
  if(sticker){sticker.replaceChildren(el('span','bf-sticker-top','Gift Duo'),el('span','bf-sticker-pct','2 for'),el('span','bf-sticker-price',duoPrice()));sticker.setAttribute('aria-label','Gift Duo: any 2 masks for '+duoPrice()+'. Shop now');}
  if(boardPrice){boardPrice.textContent='Any 2 masks for '+duoPrice()+' · save '+money(SAVE)+' · free UK delivery · until Christmas Eve';document.querySelector('.gd-note-big').textContent=duoPrice();boardDeadline.textContent=phase().text.replace(' for Christmas delivery','');}
  if(pill)pill.textContent='🎁 Christmas Gift Duo: any 2 masks for '+duoPrice()+' (save '+money(SAVE)+') + free UK delivery';
 }

 function tick(){
  if(!live()){document.querySelectorAll('.gd-bar,.gd-sticker,.gd-pill,.gd-cart-note,.gd-board').forEach(n=>n.remove());document.documentElement.classList.remove('bf-on');clearInterval(timer);return}
  const ms=Math.max(0,phase().until-Date.now()),d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60,s=Math.floor(ms/1e3)%60;
  count.textContent=(d?d+'d ':'')+two(h)+'h '+two(m)+'m '+two(s)+'s';
  if(barText.textContent!==phase().text)render();
 }


 // Pinterest-style moodboard of pinned photos and paper notes, just above the shop.
 let boardPrice,boardDeadline;
 function board(){
  const shop=document.getElementById('shop');if(!shop)return;
  const sec=el('section','gd-board');sec.setAttribute('aria-labelledby','gdBoardTitle');
  const head=el('div','gd-board-head');
  head.append(el('p','gd-eyebrow','The Gift Duo · Christmas 2026'));
  const h=el('h2','gd-board-title');h.id='gdBoardTitle';h.append('Two masks, ',el('em',null,'two good nights.'));head.append(h);
  boardPrice=el('p','gd-board-sub');head.append(boardPrice);
  const cta=el('a','gd-board-cta','Shop the Gift Duo');cta.href='#shop';head.append(cta);
  sec.append(head);
  const grid=el('div','gd-masonry');
  const pin=(src,alt,caption,colour,tall)=>{
   const a=el('a','gd-pin'+(tall?' gd-tall':''));a.href='#shop';
   const fig=el('span','gd-pin-img');const img=el('img');img.src=src;img.alt=alt;img.loading='lazy';img.decoding='async';
   fig.append(img,el('span','gd-pin-save','Shop'));a.append(fig);
   if(caption)a.append(el('span','gd-pin-cap',caption));
   if(colour)a.addEventListener('click',()=>setTimeout(()=>document.querySelector('#shop [data-colour="'+colour+'"]')?.click(),60));
   grid.append(a);
  };
  const paper=(cls,kids)=>{const n=el('div','gd-note '+cls);n.append(el('span','gd-tape'),...kids);grid.append(n);return n};
  pin('images/life/halonap-christmas-eve.webp','Two friends on Christmas Eve, one asleep in a black HALONAP sleep mask','Christmas Eve, sorted 🤫','Black',true);
  pin('images/life/halonap-black-side-sleeper.webp','Man asleep on his side in a black HALONAP sleep mask','for the light sleeper','Black',true);
  const priceNote=paper('gd-note-price',[el('span','gd-note-kicker','any 2 colours'),el('span','gd-note-big'),el('span','gd-note-small','free UK delivery')]);
  pin('images/life/halonap-pink-front.webp','Pink HALONAP sleep mask with blue strap','Pink · the softest shade','Pink');
  pin('images/life/halonap-grey-side-sleeper.webp','Woman asleep in a grey HALONAP sleep mask','Grey · quiet simplicity','Grey',true);
  paper('gd-note-list',[el('span','gd-note-kicker','gift it to'),...['her 🤍','him','the frequent flyer ✈︎','the night-shift hero','yourself, honestly'].map(t=>el('span','gd-note-line',t))]);
  pin('images/life/halonap-three-colours.webp','HALONAP sleep masks in black, grey and pink','mix any two',null);
  pin('images/life/halonap-pink-eye-cups.webp','Inside of the pink mask showing its 3D eye cups','3D eye cups, no pressure','Pink',true);
  boardDeadline=paper('gd-note-date',[el('span','gd-note-kicker','for Christmas'),el('span','gd-note-line gd-deadline')]).querySelector('.gd-deadline');
  pin('images/life/halonap-pink-side-sleeper.webp','Woman asleep in a pink HALONAP sleep mask','for the lie-in','Pink');
  pin('images/sandal/mask-orange-cushion-tall.webp','Black HALONAP sleep mask on an orange velvet cushion','stocking-filler sized','Black');
  sec.append(grid);
  shop.before(sec);
  boardPrice.dataset.ready='1';
 }

 let timer;
 function build(){
  const p=window.halonapSettings?.price_pence;if(Number.isInteger(p)&&p>0)price=p/100;
  bar();heroSticker();shopPill();cartNote();board();render();
  timer=setInterval(tick,1000);tick();
 }
 document.addEventListener('halonap:cart',e=>updateCart(e.detail.quantity,e.detail.saving));
 // The live price comes from Admin Studio settings; keep "2 for £…" in step with it.
 window.addEventListener('halonap:settings',e=>{const p=e.detail?.price_pence;if(Number.isInteger(p)&&p>0){price=p/100;if(barText)render()}});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();

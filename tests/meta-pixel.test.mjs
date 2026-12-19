import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const {JSDOM}=createRequire(import.meta.url)('jsdom');
const code=readFileSync(new URL('../meta-pixel.js',import.meta.url),'utf8');
function setup({id='123456789012345',url='https://halonap.com/'}={}){
 const dom=new JSDOM('<!doctype html><html><head></head><body></body></html>',{url,runScripts:'dangerously'});
 const w=dom.window,ga=[];w.halonapTrackCheckout=i=>ga.push(['checkout',i]);w.halonapTrackPurchase=o=>ga.push(['purchase',o]);
 const s=w.document.createElement('script');s.dataset.pixelId=id;s.textContent=code;w.document.body.append(s);
 const consent=(marketing,analytics=true)=>w.dispatchEvent(new w.CustomEvent('halonap:consent',{detail:{necessary:true,analytics,marketing}}));
 const calls=()=>[...(w.fbq?.queue||[])].map(a=>[...a]);
 const names=()=>calls().filter(c=>c[0]==='track').map(c=>c[1]);
 const script=()=>w.document.querySelector('script[src*="facebook"]');
 const cart=q=>w.document.dispatchEvent(new w.CustomEvent('halonap:cart',{detail:{quantity:q}}));
 return {dom,w,ga,consent,calls,names,script,cart};
}
const order={order_id:'HN-1',value:22.99,currency:'GBP',items:[{quantity:2}]};
test('without a pixel ID nothing loads, even with consent',()=>{
 const t=setup({id:''});t.consent(true);assert.equal(t.script(),null);assert.equal(t.w.fbq,undefined);t.dom.window.close();
});
test('nothing loads before consent, after Reject All, or with analytics only',()=>{
 const t=setup();assert.equal(t.script(),null);t.consent(false,false);t.consent(false,true);
 t.cart(0);t.cart(1);t.w.halonapTrackCheckout({Black:1});t.w.halonapTrackPurchase(order);
 assert.equal(t.script(),null);assert.equal(t.w.fbq,undefined);
 assert.equal(t.ga.length,2,'Google Analytics hooks still run');t.dom.window.close();
});
test('with consent it sends page view, product view, add to cart and checkout',async()=>{
 const t=setup();t.cart(0);t.consent(true);assert.ok(t.script());
 t.w.document.body.classList.add('shop-open');await new Promise(r=>setTimeout(r,0));
 t.cart(2);t.cart(1);t.w.halonapGiftDuoSaving=()=>2.99;t.w.halonapTrackCheckout({Black:1,Pink:1});
 assert.deepEqual(t.names(),['PageView','ViewContent','AddToCart','InitiateCheckout']);
 assert.equal(t.calls().find(c=>c[1]==='InitiateCheckout')[2].value,22.99);t.dom.window.close();
});
test('purchase is sent once, after the private order code has left the address',()=>{
 const t=setup({url:'https://halonap.com/?checkout=success&session_id=cs_live_abc'});t.consent(true);
 assert.equal(t.script(),null,'must wait while the address holds the order code');
 t.w.halonapTrackPurchase(order);t.w.halonapTrackPurchase(order);
 assert.ok(!t.w.location.href.includes('session_id'));
 assert.deepEqual(t.names(),['PageView','Purchase']);
 const p=t.calls().find(c=>c[1]==='Purchase');assert.equal(p[2].value,22.99);assert.equal(p[2].num_items,2);assert.equal(p[3].eventID,'HN-1');
 assert.ok(!JSON.stringify(t.calls()).includes('cs_live'));t.dom.window.close();
});
test('sign-in tokens in the address hold the pixel back',()=>{
 const t=setup({url:'https://halonap.com/#access_token=secret'});t.consent(true);assert.equal(t.script(),null);t.dom.window.close();
});
test('withdrawing consent stops events',()=>{
 const t=setup();t.cart(0);t.consent(true);t.consent(false);t.cart(1);
 assert.deepEqual(t.names(),['PageView']);assert.ok(t.calls().some(c=>c[0]==='consent'&&c[1]==='revoke'));t.dom.window.close();
});

// Mobile menu: the header nav is hidden below 750px, so this toggle opens it as a dropdown.
(function(){
  var header=document.querySelector('.header'),btn=document.getElementById('navToggle'),nav=document.getElementById('siteNav');
  if(!header||!btn||!nav)return;
  function set(open){header.classList.toggle('nav-open',open);btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?'Close menu':'Open menu')}
  btn.addEventListener('click',function(){set(!header.classList.contains('nav-open'))});
  nav.addEventListener('click',function(e){if(e.target.closest('a'))set(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&header.classList.contains('nav-open')){set(false);btn.focus()}});
  document.addEventListener('click',function(e){if(header.classList.contains('nav-open')&&!header.contains(e.target))set(false)});
})();

// Phones: Buy Now sits below the first screen of the product page, so a small bar keeps it in reach
// until the real button is on screen. It shows the chosen colour and uses the same checkout.
(function(){
  var shop=document.getElementById('shop'),buy=document.getElementById('buyNow'),price=document.getElementById('price'),colour=document.getElementById('selectedColour');
  if(!shop||!buy||!price||!colour)return;
  var bar=document.createElement('div'),info=document.createElement('button'),go=document.createElement('button');
  bar.className='hn-buybar';bar.hidden=true;
  info.type='button';info.className='hn-buybar-info';go.type='button';go.className='hn-buybar-go';go.textContent='Buy Now';
  info.onclick=function(){document.querySelector('#shop .colour-options').scrollIntoView({block:'center',behavior:'smooth'})};
  go.onclick=function(){buy.click()};
  bar.append(info,go);shop.append(bar);
  function text(){
    var name=colour.textContent.trim(),cost=price.textContent.trim(),small=document.createElement('span');
    small.textContent='Change colour';info.replaceChildren(name+' · '+cost,small);
    info.setAttribute('aria-label',name+', '+cost+'. Change colour');go.disabled=buy.disabled;
  }
  text();
  var watch=new MutationObserver(text);[price,colour].forEach(function(n){watch.observe(n,{childList:true,characterData:true,subtree:true})});
  watch.observe(buy,{attributes:true,attributeFilter:['disabled']});
  // Only before the button is reached: once it has been on screen or scrolled past, the bar stays away.
  function place(){var r=buy.getBoundingClientRect();bar.hidden=!document.body.classList.contains('shop-open')||r.height===0||r.top<innerHeight-20}
  shop.addEventListener('scroll',place,{passive:true});addEventListener('scroll',place,{passive:true});addEventListener('resize',place);
  new MutationObserver(function(){requestAnimationFrame(place)}).observe(document.body,{attributes:true,attributeFilter:['class']});
  place();
})();

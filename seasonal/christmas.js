/* HALONAP Christmas 2026, "Velvet, Pine & Gold". Decoration only: no commerce, auth, data or analytics.
   Hero: warm fairy lights on a fine wire in soft swags, gold, champagne and navy baubles
         hanging on silk threads, and light snowfall ("Midnight & Gold").
   Page: pine sprigs with berries tucked into the film and comfort cards, a velvet bow on
         the FAQ photo, and a gift ribbon on the product photo in the shop.
   Footer: a gold greeting, twinkling stars and a quiet winter village along the bottom.
   Everything is drawn in code (SVG, CSS, canvas). */
(() => {
  'use strict';
  // Switches itself off after Twelfth Night (6 Jan 2027, UK time).
  if (Date.now() >= Date.parse('2027-01-07T00:00:00Z')) return;
  if (document.querySelector('.hnx')) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const small = () => innerWidth <= 750;
  let uid = 0;
  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; e.setAttribute('aria-hidden', 'true'); return e; };
  // Seeded random, so the pine sprigs look the same on every visit.
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const f1 = n => Math.round(n * 10) / 10;

  const PINE = ['#1f3a2c', '#2b4d39', '#3a6349', '#4f7a5b'];
  const star = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 0l2.2 9.8L24 12l-9.8 2.2L12 24l-2.2-9.8L0 12l9.8-2.2z"/></svg>';

  /* ---------- artwork ---------- */
  // Pine needles along a list of points [{x,y,a}] (a = direction of the branch).
  function needles(points, len, rand, spread = 1) {
    const paths = PINE.map(() => []);
    const frost = [];
    for (const p of points) {
      for (let layer = 0; layer < PINE.length; layer++) {
        const count = layer === 0 ? 5 : 3;
        const L = len * (1.15 - layer * .14);
        for (let k = 0; k < count; k++) {
          const side = rand() < .5 ? -1 : 1;
          const ang = p.a + side * (Math.PI / 2 - .25 + (rand() - .5) * 1.5 * spread) - .35;
          const l = L * (.55 + rand() * .45);
          const ox = p.x + (rand() - .5) * len * .35, oy = p.y + (rand() - .5) * len * .35;
          paths[layer].push(`M${f1(ox)} ${f1(oy)}l${f1(Math.cos(ang) * l)} ${f1(Math.sin(ang) * l)}`);
        }
      }
      if (rand() < .22) {
        const ang = p.a + (rand() - .5) * 3, l = len * .45;
        frost.push(`M${f1(p.x)} ${f1(p.y)}l${f1(Math.cos(ang) * l)} ${f1(Math.sin(ang) * l)}`);
      }
    }
    const w = Math.max(1.1, len / 8);
    return PINE.map((c, i) => `<path d="${paths[i].join('')}" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" fill="none"/>`).join('')
      + `<path d="${frost.join('')}" stroke="#e8efe9" stroke-opacity=".55" stroke-width="${f1(w * .8)}" stroke-linecap="round" fill="none"/>`;
  }
  const berries = (x, y, r, rand, n = 3) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const bx = x + (rand() - .5) * r * 3.2, by = y + (rand() - .5) * r * 2.6;
      s += `<circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(r)}" fill="#9e1f2c"/><circle cx="${f1(bx - r * .3)}" cy="${f1(by - r * .35)}" r="${f1(r * .32)}" fill="#ffd9d9" opacity=".7"/>`;
    }
    return s;
  };
  // Velvet bow with tails. viewBox 0 0 100 96.
  function bowSvg() {
    const id = 'hnxv' + (uid++);
    return `<svg viewBox="0 0 100 96"><defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b13a48"/><stop offset=".55" stop-color="#7c1d2a"/><stop offset="1" stop-color="#4e0f19"/></linearGradient>
      <linearGradient id="${id}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8e2533"/><stop offset="1" stop-color="#4a0d17"/></linearGradient></defs>
      <path d="M46 40C40 56 33 72 24 92l9-3 5 7c6-19 10-36 13-52z" fill="url(#${id}t)"/>
      <path d="M54 40c6 16 13 32 22 52l-9-3-5 7c-6-19-10-36-13-52z" fill="url(#${id}t)"/>
      <path d="M50 34C38 14 12 6 6 20c-5 13 8 26 24 24 9-1 15-5 20-10z" fill="url(#${id})"/>
      <path d="M50 34c12-20 38-28 44-14 5 13-8 26-24 24-9-1-15-5-20-10z" fill="url(#${id})"/>
      <path d="M48 33C38 22 24 18 16 22c8 1 20 5 30 13z" fill="#3e0a13" opacity=".55"/>
      <path d="M52 33c10-11 24-15 32-11-8 1-20 5-30 13z" fill="#3e0a13" opacity=".55"/>
      <path d="M12 18c4-6 14-6 22-1" stroke="#e98f9a" stroke-opacity=".45" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M66 17c8-5 18-5 22 1" stroke="#e98f9a" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="42" y="25" width="16" height="17" rx="6" fill="#8a2230"/><rect x="45" y="27" width="5" height="12" rx="2.5" fill="#c4505e" opacity=".5"/></svg>`;
  }


  function baubleSvg(kind) {
    const id = 'hnxb' + (uid++);
    const c = { gold: ['#fff3c9', '#f1bd2c', '#9c6b06'], champagne: ['#ffffff', '#efe3cc', '#a8936c'], midnight: ['#5b6c9c', '#1d2c5a', '#0b1330'] }[kind];
    return `<svg viewBox="0 0 60 70"><defs><radialGradient id="${id}" cx="36%" cy="40%" r="70%"><stop offset="0" stop-color="${c[0]}"/><stop offset=".45" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient></defs>
      <rect x="24" y="2" width="12" height="8" rx="1.5" fill="#c9a24a"/><circle cx="30" cy="38" r="27" fill="url(#${id})"/>
      ${kind === 'midnight' ? '<path d="M5 44Q30 51 55 44" fill="none" stroke="#e3b64a" stroke-width="2"/>' : ''}
      <ellipse cx="20" cy="27" rx="6.5" ry="4" fill="#fff" opacity=".45" transform="rotate(-35 20 27)"/></svg>`;
  }

  /* ---------- hero: "Midnight & Gold" fairy lights and hanging baubles ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const heroBauble = (id, kind) => {
    const fills = { gold: ['#fff3c9', '#f1bd2c', '#9c6b06'], champagne: ['#ffffff', '#efe3cc', '#a8936c'], midnight: ['#5b6c9c', '#1d2c5a', '#0b1330'] }[kind];
    const band = kind === 'midnight'
      ? '<path d="M6 51 Q30 58 54 51" fill="none" stroke="#e3b64a" stroke-width="2.2"/><path d="M8 57 Q30 63 52 57" fill="none" stroke="#e3b64a" stroke-width=".9" opacity=".8"/>'
      : '<path d="M7 50 Q30 56 53 50" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="1.2"/>';
    return `<svg viewBox="0 0 60 78"><defs><radialGradient id="${id}" cx="36%" cy="40%" r="70%"><stop offset="0" stop-color="${fills[0]}"/><stop offset=".45" stop-color="${fills[1]}"/><stop offset="1" stop-color="${fills[2]}"/></radialGradient><linearGradient id="${id}c" x1="0" x2="1"><stop offset="0" stop-color="#8a6a28"/><stop offset=".5" stop-color="#f3d98c"/><stop offset="1" stop-color="#8a6a28"/></linearGradient></defs>`
      + `<path d="M27 2a3 3 0 1 1 6 0" fill="none" stroke="#c9a24a" stroke-width="1.4"/>`
      + `<rect x="23" y="4" width="14" height="9" rx="1.5" fill="url(#${id}c)"/>`
      + `<circle cx="30" cy="44" r="29" fill="url(#${id})"/>${band}`
      + `<ellipse cx="20" cy="32" rx="7" ry="4.5" fill="#fff" opacity=".45" transform="rotate(-35 20 32)"/></svg>`;
  };
  const hero = document.querySelector('.rest-hero');
  if (hero) {
    if (getComputedStyle(hero).position === 'static') hero.style.position = 'relative';
    const layer = el('div', 'hnx hnx-layer');
    const canvas = el('canvas', 'hnx-snow');
    layer.append(canvas);

    // Fairy lights on a fine wire.
    const lights = el('div', 'hnx-lights');
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('preserveAspectRatio', 'none');
    const wire = document.createElementNS(NS, 'path');
    svg.append(wire); lights.append(svg); layer.append(lights);

    // Baubles: [left %, thread length, size, kind, sway seconds, desktop only]
    [[5, 70, 40, 'champagne', 6.5, true], [10, 128, 52, 'gold', 7.4, false], [86, 100, 48, 'midnight', 8.1, false], [93, 58, 36, 'gold', 6.9, true]]
      .forEach(([left, len, size, kind, dur, desktop], i) => {
        const b = el('div', 'hnx-bauble');
        b.style.left = `calc(${left}% - ${size / 2}px)`;
        b.style.setProperty('--l', len + 'px'); b.style.setProperty('--s', size + 'px');
        b.style.setProperty('--d', dur + 's'); b.style.setProperty('--delay', (-i * 1.7) + 's');
        if (desktop) b.dataset.desktop = '';
        b.innerHTML = '<i></i>' + heroBauble('hnxh' + i, kind);
        layer.append(b);
      });
    hero.append(layer);

    const drawLights = () => {
      const w = lights.clientWidth, h = lights.clientHeight;
      if (!w || !h) return;
      const swags = w > 750 ? 4 : 2, sag = h * .62, step = w / swags;
      let d = '';
      for (let s = 0; s < swags; s++) { const x0 = s * step; d += `M${x0} 2 Q${x0 + step / 2} ${2 + sag * 2} ${x0 + step} 2 `; }
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      wire.setAttribute('d', d);
      lights.querySelectorAll('.hnx-bulb').forEach(n => n.remove());
      const perSwag = w > 750 ? 9 : 6;
      for (let s = 0; s < swags; s++) for (let k = 1; k < perSwag; k++) {
        const t = k / perSwag, bulb = el('span', 'hnx-bulb');
        bulb.style.left = (s * step + t * step) + 'px'; bulb.style.top = (2 + 4 * (1 - t) * t * sag) + 'px';
        lights.append(bulb);
      }
    };

    // Snowfall: few, soft flakes; pauses off-screen, in hidden tabs and with reduced motion.
    const ctx = canvas.getContext('2d');
    let flakes = [], running = false, visible = true, raf = 0, last = 0, cw = 0, ch = 0;
    const size = () => {
      const r = hero.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      cw = r.width; ch = r.height;
      canvas.width = cw * dpr; canvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(60, Math.round(cw / 22));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * cw, y: Math.random() * ch, r: .8 + Math.random() * 2,
        v: 12 + Math.random() * 24, drift: Math.random() * 6.28, a: .3 + Math.random() * .5
      }));
    };
    const frame = now => {
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      ctx.clearRect(0, 0, cw, ch); ctx.fillStyle = '#fff';
      for (const f of flakes) {
        f.drift += dt * .6; f.y += f.v * dt; f.x += Math.sin(f.drift) * 8 * dt;
        if (f.y > ch + 4) { f.y = -4; f.x = Math.random() * cw; }
        ctx.globalAlpha = f.a; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    const update = () => {
      const should = visible && !document.hidden && !reduce.matches;
      if (should && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
      if (!should && running) { running = false; cancelAnimationFrame(raf); }
    };
    let lastW = 0;
    const onResize = () => { size(); if (hero.clientWidth !== lastW) { lastW = hero.clientWidth; drawLights(); } };
    onResize();
    new ResizeObserver(onResize).observe(hero);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(hero);
    document.addEventListener('visibilitychange', update);
    reduce.addEventListener('change', update);
    update();
  }

  /* ---------- page accents ---------- */
  // Pine sprig with berries and a small gold bauble, tucked into a card corner.
  function sprigSvg(seed, size) {
    const rand = rng(seed), s = size;
    const branches = [[.0, .08, .7, .04], [.02, .04, .62, .2], [.06, .06, .5, .44], [.04, .02, .22, .6], [.02, .02, .06, .74], [.1, .1, .36, .3]];
    let pts = [];
    for (const [x0, y0, x1, y1] of branches) {
      const a = Math.atan2((y1 - y0), (x1 - x0));
      for (let t = 0; t <= 1; t += .022) pts.push({ x: (x0 + (x1 - x0) * t) * s, y: (y0 + (y1 - y0) * t) * s, a, t });
    }
    let svg = `<svg viewBox="0 0 ${s} ${s}" width="${s}" height="${s}">` + needles(pts, s * .1, rand, .8);
    svg += berries(s * .2, s * .2, s * .03, rand, 6) + berries(s * .42, s * .1, s * .026, rand, 3) + berries(s * .12, s * .45, s * .026, rand, 3);
    svg += `<g transform="translate(${f1(s * .22)} ${f1(s * .2)}) scale(${f1(s / 520)})">${baubleSvg('gold').replace('<svg viewBox="0 0 60 70">', '').replace('</svg>', '')}</g></svg>`;
    return svg;
  }
  const sprig = (host, corner, seed) => {
    if (!host) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const sp = el('span', 'hnx hnx-sprig hnx-sprig--' + corner);
    sp.innerHTML = sprigSvg(seed, 220);
    host.append(sp);
  };
  sprig(document.querySelector('.film-card'), 'tl', 11);
  sprig(document.querySelector('.comfort-panel'), 'tr', 23);

  // Velvet bow on the FAQ photo, like a wrapped present.
  const faqFig = document.querySelector('#faq .hn-faq-visual') || document.querySelector('#faq figure');
  if (faqFig) {
    if (getComputedStyle(faqFig).position === 'static') faqFig.style.position = 'relative';
    const b = el('span', 'hnx hnx-bow hnx-bow--photo');
    b.innerHTML = bowSvg();
    faqFig.append(b);
  }

  // Gift ribbon across the corner of the shop's product photo.
  const gallery = document.querySelector('#shop .product-images');
  const mainImg = document.querySelector('#mainProduct');
  if (gallery && mainImg) {
    if (getComputedStyle(gallery).position === 'static') gallery.style.position = 'relative';
    const gift = el('span', 'hnx hnx-gift');
    gift.innerHTML = '<span class="hnx-gift-band"></span><span class="hnx-bow hnx-bow--gift">' + bowSvg() + '</span>';
    gallery.append(gift);
    const place = () => {
      const r = mainImg.getBoundingClientRect(), g = gallery.getBoundingClientRect();
      if (!r.width) return;
      gift.style.left = (r.right - g.left - gift.offsetWidth) + 'px';
      gift.style.top = (r.top - g.top) + 'px';
      gift.style.borderTopRightRadius = getComputedStyle(mainImg).borderTopRightRadius;
    };
    new ResizeObserver(place).observe(mainImg);
    new MutationObserver(place).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    place();
  }

  /* ---------- footer ---------- */
  const footer = document.querySelector('.halonap-reference-footer') || document.querySelector('footer');
  if (footer) {
    footer.classList.add('hnx-host');
    const greet = el('div', 'hnx hnx-greeting');
    greet.innerHTML = `<span>${star}Wishing you restful holidays${star}</span>`;
    greet.removeAttribute('aria-hidden'); greet.setAttribute('role', 'note');
    greet.querySelectorAll('svg').forEach(s => s.setAttribute('aria-hidden', 'true'));
    const main = footer.querySelector('.halonap-footer-main');
    footer.insertBefore(greet, main || footer.firstChild);

    const stars = el('div', 'hnx hnx-stars');
    [[6, 18, 7], [18, 64, 5], [33, 12, 6], [52, 80, 5], [64, 22, 8], [78, 58, 6], [91, 16, 7], [96, 72, 5]].forEach(([x, y, s], i) => {
      const st = el('span', 'hnx-star');
      st.style.left = x + '%'; st.style.top = y + '%';
      st.style.setProperty('--s', s + 'px'); st.style.setProperty('--d', (5 + (i % 3) * 1.4) + 's'); st.style.setProperty('--delay', (-i * 1.1) + 's');
      st.innerHTML = star; stars.append(st);
    });
    footer.prepend(stars);

    // A quiet winter village: snowy hills, pines, two cottages with warm windows and a moon.
    const village = el('div', 'hnx hnx-village');
    const bottom = footer.querySelector('.halonap-footer-bottom');
    footer.insertBefore(village, bottom || null);
    const drawVillage = () => {
      const w = village.clientWidth; if (!w) return;
      const h = small() ? 78 : 104, rand = rng(1225);
      const hill = (base, amp, f, ph) => { let d = `M0 ${h}`; for (let x = 0; x <= w; x += 8) d += `L${x} ${f1(base - amp * Math.sin(x / f + ph) - amp * .45 * Math.sin(x / (f * .43) + ph * 2))}`; return d + `L${w} ${h}Z`; };
      const yAt = (base, amp, f, ph, x) => base - amp * Math.sin(x / f + ph) - amp * .45 * Math.sin(x / (f * .43) + ph * 2);
      let s = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`;
      s += `<g transform="translate(${f1(w * .86)} ${f1(h * .2)})"><circle r="11" fill="#f0d590" opacity=".9"/><circle cx="5" cy="-3" r="10" fill="#30302f"/></g>`;
      s += `<path d="${hill(h * .55, h * .1, 160, 1)}" fill="#373834"/>`;
      // back pines
      for (let x = 10; x < w; x += 26 + rand() * 40) { const y = yAt(h * .55, h * .1, 160, 1, x), t = 14 + rand() * 14; s += `<path d="M${f1(x)} ${f1(y - t)}l${f1(t * .32)} ${f1(t)}h${f1(-t * .64)}z" fill="#3c4039"/>`; }
      s += `<path d="${hill(h * .75, h * .08, 230, 3)}" fill="#3f423d"/>`;
      // cottages
      for (const fx of [.3, .64]) {
        const x = w * fx, y = yAt(h * .75, h * .08, 230, 3, x), cw = small() ? 16 : 22, chh = cw * .7;
        s += `<g transform="translate(${f1(x)} ${f1(y - chh + 2)})"><rect width="${cw}" height="${chh}" fill="#45473f"/><path d="M-3 1L${f1(cw / 2)} ${f1(-cw * .5)}L${f1(cw + 3)} 1z" fill="#4b4d45"/><path d="M-3 1L${f1(cw / 2)} ${f1(-cw * .5)}L${f1(cw + 3)} 1" fill="none" stroke="#e9e6df" stroke-opacity=".7" stroke-width="2"/><rect x="${f1(cw * .3)}" y="${f1(chh * .3)}" width="${f1(cw * .4)}" height="${f1(chh * .38)}" fill="#ffc96b" class="hnx-window"/></g>`;
      }
      // front pines with snow tips
      for (let x = 4; x < w; x += 34 + rand() * 60) {
        if (Math.abs(x - w * .3) < 30 || Math.abs(x - w * .64) < 30) continue;
        const y = yAt(h * .75, h * .08, 230, 3, x) + 3, t = 22 + rand() * 20;
        s += `<path d="M${f1(x)} ${f1(y - t)}l${f1(t * .3)} ${f1(t * .45)}h${f1(-t * .12)}l${f1(t * .2)} ${f1(t * .55)}h${f1(-t * .76)}l${f1(t * .2)} ${f1(-t * .55)}h${f1(-t * .12)}z" fill="#48503f"/><path d="M${f1(x)} ${f1(y - t)}l${f1(t * .12)} ${f1(t * .18)}h${f1(-t * .24)}z" fill="#e9e6df" opacity=".75"/>`;
      }
      s += `<path d="${hill(h * .92, h * .04, 300, 5)}" fill="#e9e6df" opacity=".1"/></svg>`;
      village.innerHTML = s;
    };
    drawVillage();
    let vw = 0;
    new ResizeObserver(() => { if (village.clientWidth !== vw) { vw = village.clientWidth; drawVillage(); } }).observe(village);
  }
})();

/* HALONAP Christmas 2026, "Midnight & Gold". Decoration only: no commerce, auth, data or analytics.
   Hero: fairy lights in soft swags, three hanging baubles and light snowfall.
   Footer: a gold greeting line and a few twinkling stars. */
(() => {
  'use strict';
  // Switches itself off after Twelfth Night (6 Jan 2027, UK time).
  if (Date.now() >= Date.parse('2027-01-07T00:00:00Z')) return;
  if (document.querySelector('.hnx')) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; e.setAttribute('aria-hidden', 'true'); return e; };
  const star = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 0l2.2 9.8L24 12l-9.8 2.2L12 24l-2.2-9.8L0 12l9.8-2.2z"/></svg>';

  // Baubles: gold, champagne and midnight navy with a gold band.
  const baubleSvg = (id, kind) => {
    const fills = {
      gold: ['#fff3c9', '#f1bd2c', '#9c6b06'],
      champagne: ['#ffffff', '#efe3cc', '#a8936c'],
      midnight: ['#5b6c9c', '#1d2c5a', '#0b1330']
    }[kind];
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

    // Snow (canvas), behind the lights and baubles.
    const canvas = el('canvas', 'hnx-snow');
    layer.append(canvas);

    // Fairy lights.
    const lights = el('div', 'hnx-lights');
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('preserveAspectRatio', 'none');
    const wire = document.createElementNS(NS, 'path');
    svg.append(wire); lights.append(svg); layer.append(lights);

    // Baubles: [left %, thread length, size, kind, sway seconds, desktop only]
    const baubles = [
      [5, 70, 40, 'champagne', 6.5, true],
      [10, 128, 52, 'gold', 7.4, false],
      [86, 100, 48, 'midnight', 8.1, false],
      [93, 58, 36, 'gold', 6.9, true]
    ];
    baubles.forEach(([left, len, size, kind, dur, desktop], i) => {
      const b = el('div', 'hnx-bauble');
      b.style.left = `calc(${left}% - ${size / 2}px)`;
      b.style.setProperty('--l', len + 'px');
      b.style.setProperty('--s', size + 'px');
      b.style.setProperty('--d', dur + 's');
      b.style.setProperty('--delay', (-i * 1.7) + 's');
      if (desktop) b.dataset.desktop = '';
      b.innerHTML = '<i></i>' + baubleSvg('hnxb' + i, kind);
      layer.append(b);
    });
    hero.append(layer);

    // Lay the bulbs along the swags; recompute on resize.
    const drawLights = () => {
      const w = lights.clientWidth, h = lights.clientHeight;
      if (!w || !h) return;
      const swags = w > 750 ? 4 : 2, sag = h * .62, step = w / swags;
      let d = '';
      for (let s = 0; s < swags; s++) {
        const x0 = s * step, x1 = x0 + step;
        d += `M${x0} 2 Q${x0 + step / 2} ${2 + sag * 2} ${x1} 2 `;
      }
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      wire.setAttribute('d', d);
      lights.querySelectorAll('.hnx-bulb').forEach(n => n.remove());
      const perSwag = w > 750 ? 9 : 6;
      for (let s = 0; s < swags; s++) {
        for (let k = 1; k < perSwag; k++) {
          const t = k / perSwag, x = s * step + t * step;
          const y = 2 + 2 * (1 - t) * t * sag * 2; // point on the quadratic curve
          const bulb = el('span', 'hnx-bulb');
          bulb.style.left = x + 'px'; bulb.style.top = y + 'px';
          lights.append(bulb);
        }
      }
    };
    drawLights();
    new ResizeObserver(drawLights).observe(lights);

    // Snowfall: few, soft flakes; pauses off-screen, in hidden tabs and with reduced motion.
    const ctx = canvas.getContext('2d');
    let flakes = [], running = false, visible = true, raf = 0, last = 0;
    const size = () => {
      const r = hero.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = r.width * dpr; canvas.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(70, Math.round(r.width / 18));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * r.width, y: Math.random() * r.height,
        r: .8 + Math.random() * 2.1, v: 12 + Math.random() * 26,
        drift: Math.random() * Math.PI * 2, a: .35 + Math.random() * .5
      }));
    };
    const frame = now => {
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      const w = canvas.width / (Math.min(devicePixelRatio || 1, 2)), h = canvas.height / (Math.min(devicePixelRatio || 1, 2));
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.drift += dt * .6;
        f.y += f.v * dt; f.x += Math.sin(f.drift) * 8 * dt;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        ctx.globalAlpha = f.a;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fillStyle = '#fff'; ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    const update = () => {
      const should = visible && !document.hidden && !reduce.matches;
      if (should && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
      if (!should && running) { running = false; cancelAnimationFrame(raf); }
    };
    size();
    new ResizeObserver(() => size()).observe(hero);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(hero);
    document.addEventListener('visibilitychange', update);
    reduce.addEventListener('change', update);
    update();
  }

  // Footer: greeting line and a few twinkling stars.
  const footer = document.querySelector('.halonap-reference-footer') || document.querySelector('footer');
  if (footer) {
    footer.classList.add('hnx-host');
    const greet = el('div', 'hnx hnx-greeting');
    greet.innerHTML = `<span>${star}Wishing you restful holidays${star}</span>`;
    greet.removeAttribute('aria-hidden');
    greet.setAttribute('role', 'note');
    greet.querySelectorAll('svg').forEach(s => s.setAttribute('aria-hidden', 'true'));
    const main = footer.querySelector('.halonap-footer-main');
    footer.insertBefore(greet, main || footer.firstChild);

    const stars = el('div', 'hnx hnx-stars');
    [[6, 18, 7], [18, 64, 5], [33, 12, 6], [52, 80, 5], [64, 22, 8], [78, 58, 6], [91, 16, 7], [96, 72, 5]]
      .forEach(([x, y, s], i) => {
        const st = el('span', 'hnx-star');
        st.style.left = x + '%'; st.style.top = y + '%';
        st.style.setProperty('--s', s + 'px');
        st.style.setProperty('--d', (5 + (i % 3) * 1.4) + 's');
        st.style.setProperty('--delay', (-i * 1.1) + 's');
        st.innerHTML = star;
        stars.append(st);
      });
    footer.prepend(stars);
  }
})();

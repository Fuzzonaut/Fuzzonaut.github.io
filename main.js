(() => {
  'use strict';

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('sky');
  const ctx = canvas.getContext('2d');
  const stage = document.getElementById('stage');
  const orbitSvg = document.getElementById('orbits');
  const sun = document.getElementById('sun');
  const panel = document.getElementById('panel');
  const sections = [...panel.querySelectorAll('section[data-for]')];
  const hops = [...panel.querySelectorAll('[data-hop]')];
  const SVG_NS = 'http://www.w3.org/2000/svg';

  panel.hidden = false; // visibility is driven by .open from here on

  // ---------- planets ----------
  // Orbit is a fraction between the innermost and outermost orbit; size is a fraction of the short viewport side.
  // Periods in seconds. Start angles spread them around the sun on first load.
  const PLANETS = [
    { id: 'about',    orbit: 0,    size: 0.068, period: 46,  start: 0.6 },
    { id: 'blog',     orbit: 0.33, size: 0.062, period: 70,  start: 3.0 },
    { id: 'projects', orbit: 0.66, size: 0.078, period: 98,  start: 4.3 },
    { id: 'games',    orbit: 1,    size: 0.112, period: 136, start: 1.75 },
  ].map((p) => {
    const el = document.querySelector(`.planet[data-id="${p.id}"]`);
    const ring = document.createElementNS(SVG_NS, 'ellipse');
    ring.style.setProperty('--c', el.style.getPropertyValue('--c'));
    orbitSvg.appendChild(ring);
    return {
      ...p,
      el,
      ring,
      shade: el.querySelector('.shade'),
      moons: [...el.querySelectorAll('.moon')].map((m, i, all) => ({
        el: m,
        angle: (i / all.length) * Math.PI * 2,
        speed: 0.00055 - i * 0.00007,
      })),
      angle: p.start,
      x: 0, y: 0, px: 0, rx: 0, ry: 0,
    };
  });
  const byId = Object.fromEntries(PLANETS.map((p) => [p.id, p]));

  // ---------- stars (the incumbent starfield, kept as is) ----------
  const STAR_MAX = 700;
  const stars = Array.from({ length: STAR_MAX }, () => {
    const warm = Math.random() < 0.12;
    return {
      x: Math.random(),
      y: Math.random(),
      z: 0.15 + Math.random() ** 2 * 0.85,
      r: 0.3 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0006 + Math.random() * 0.0018,
      color: warm ? '255,205,160' : '215,225,255',
    };
  });

  // ---------- state ----------
  let W = 0, H = 0, dpr = 1, starCount = 0;
  let cx = 0, cy = 0, sunR = 0, tilt = 0.46, portrait = false;
  let pointer = null;
  const smoothPointer = { x: 0, y: 0 };
  let shooting = null;
  let nextShooting = 4000 + Math.random() * 6000;
  let timeScale = 1;          // eases toward the target below
  let hovering = 0;           // planets under the pointer or focus
  let focused = null;         // the planet the camera is on
  let lastOpener = null;

  function layout() {
    W = innerWidth;
    H = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    starCount = Math.min(STAR_MAX, Math.max(160, Math.round((W * H) / 2600)));

    const vmin = Math.min(W, H);
    portrait = H > W * 1.15;
    cx = W / 2;
    cy = H / 2 - (portrait ? H * 0.02 : 0);
    sunR = sun.offsetWidth / 2;

    for (const p of PLANETS) {
      p.px = Math.max(44, p.size * vmin * (portrait ? 1.35 : 1));
      p.el.style.setProperty('--size', `${p.px.toFixed(1)}px`);
    }

    // Tilted plane: wide ellipses on landscape, tall ones on portrait screens.
    // The innermost orbit clears the sun along the short axis so the planet only ducks behind it briefly.
    if (!portrait) {
      const outer = Math.min(W * 0.45, (H * 0.36) / tilt);
      const inner = Math.min(outer * 0.5, (sunR + byId.about.px * 0.45) / tilt);
      PLANETS.forEach((p) => { p.rx = inner + (outer - inner) * p.orbit; p.ry = p.rx * tilt; });
    } else {
      const outerY = H * 0.36;
      const outerX = W * 0.42;
      const innerX = Math.max(sunR + byId.about.px * 0.4, outerX * 0.42);
      const innerY = outerY * 0.42;
      PLANETS.forEach((p) => {
        p.rx = innerX + (outerX - innerX) * p.orbit;
        p.ry = innerY + (outerY - innerY) * p.orbit;
      });
    }

    for (const p of PLANETS) {
      p.ring.setAttribute('cx', cx);
      p.ring.setAttribute('cy', cy);
      p.ring.setAttribute('rx', p.rx);
      p.ring.setAttribute('ry', p.ry);
    }
    sun.style.left = `${cx}px`;
    sun.style.top = `${cy}px`;
    place();
    if (focused) aimCamera(focused, true);
  }

  // Depth runs along the short axis of the ellipse: nearer planets sit in front of the sun and look a touch larger.
  function place() {
    for (const p of PLANETS) {
      const s = Math.sin(p.angle), c = Math.cos(p.angle);
      p.x = cx + c * p.rx;
      p.y = cy + s * p.ry;
      const depth = portrait ? c : s;
      const scale = 0.86 + 0.14 * (depth + 1) / 2;
      p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      p.el.style.zIndex = depth > 0 ? 10 : 2;

      // Light comes from the sun: rotate the shadow crescent to the far side.
      const light = Math.atan2(p.y - cy, p.x - cx) * 180 / Math.PI;
      p.shade.setAttribute('transform', `rotate(${light.toFixed(1)})`);

      for (const m of p.moons) {
        const ms = Math.sin(m.angle), mc = Math.cos(m.angle);
        const orbitR = p.px * 0.92;
        m.el.style.transform =
          `translate(-50%, -50%) translate(${(mc * orbitR).toFixed(1)}px, ${(ms * orbitR * 0.38).toFixed(1)}px)`;
        m.el.style.zIndex = ms > 0 ? 1 : -1;
        m.el.style.setProperty('--moon-a', `${(light + 90).toFixed(0)}deg`);
      }
    }
  }

  // ---------- camera ----------
  function aimCamera(p, instant) {
    const vmin = Math.min(W, H);
    const narrow = W <= 760;
    const tx = narrow ? W / 2 : Math.max(W * 0.27, Math.min(W - panelWidth() - 64, W * 0.36) / 2 + 16);
    const ty = narrow ? Math.max(p.px, (H - panel.offsetHeight) / 2) : H / 2;
    const s = Math.min(3.2, Math.max(1.6, (narrow ? 0.34 : 0.3) * vmin / p.px));
    if (instant) stage.style.transition = 'none';
    stage.style.transform = `translate(${(tx - p.x * s).toFixed(1)}px, ${(ty - p.y * s).toFixed(1)}px) scale(${s.toFixed(3)})`;
    if (instant) { stage.offsetWidth; stage.style.transition = ''; }
  }
  const panelWidth = () => panel.offsetWidth || Math.min(480, W * 0.42);

  function show(id) {
    const p = byId[id] || null;
    if (p === focused) return;
    const wasFocused = focused;
    if (focused) focused.el.classList.remove('active');
    focused = p;

    if (!p) {
      document.body.classList.remove('focused');
      stage.style.transform = '';
      panel.classList.remove('open');
      PLANETS.forEach((q) => q.ring.classList.remove('lit'));
      if (lastOpener) lastOpener.focus({ preventScroll: true });
      return;
    }

    lastOpener = p.el;
    timeScale = 0; // stop the system so the camera lands on a still planet
    document.body.classList.add('focused');
    p.el.classList.add('active');
    PLANETS.forEach((q) => q.ring.classList.toggle('lit', q === p));
    sections.forEach((s) => { s.hidden = s.dataset.for !== id; });
    hops.forEach((h) => (h.dataset.hop === id ? h.setAttribute('aria-current', 'page') : h.removeAttribute('aria-current')));
    panel.scrollTop = 0;
    // The browser's own fragment scroll lands after this and would skip past "back to the sun"
    requestAnimationFrame(() => { panel.scrollTop = 0; });
    panel.classList.add('open');
    aimCamera(p, false);

    const heading = panel.querySelector(`section[data-for="${id}"] h2`);
    setTimeout(() => heading.focus({ preventScroll: true }), wasFocused || reduceMotion ? 0 : 600);
  }

  const route = () => show(location.hash.slice(1));
  addEventListener('hashchange', route);

  function goHome() {
    if (!focused) return;
    history.pushState(null, '', location.pathname + location.search);
    show('');
  }
  document.getElementById('panel-close').addEventListener('click', (e) => { e.preventDefault(); goHome(); });
  sun.addEventListener('click', goHome);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') goHome(); });
  addEventListener('popstate', route);

  // Slow the whole system while a planet is under the pointer or keyboard focus, so it's easy to catch.
  for (const p of PLANETS) {
    const on = () => { hovering++; p.ring.classList.add('lit'); };
    const off = () => { hovering = Math.max(0, hovering - 1); if (p !== focused) p.ring.classList.remove('lit'); };
    p.el.addEventListener('pointerenter', on);
    p.el.addEventListener('pointerleave', off);
    p.el.addEventListener('focus', on);
    p.el.addEventListener('blur', off);
  }

  // ---------- input ----------
  addEventListener('pointermove', (e) => { pointer = { x: e.clientX, y: e.clientY }; }, { passive: true });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pointer = null; }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer = null; });
  addEventListener('blur', () => { pointer = null; });
  addEventListener('resize', layout);

  // ---------- drawing ----------
  function drawStars(t, f) {
    smoothPointer.x += ((pointer ? pointer.x / W - 0.5 : 0) - smoothPointer.x) * 0.04 * f;
    smoothPointer.y += ((pointer ? pointer.y / H - 0.5 : 0) - smoothPointer.y) * 0.04 * f;
    for (let i = 0; i < starCount; i++) {
      const s = stars[i];
      if (!reduceMotion) s.x = (s.x + s.z * 0.000012 * f) % 1;
      let x = s.x * W - smoothPointer.x * 30 * s.z;
      let y = s.y * H - smoothPointer.y * 30 * s.z;
      x = ((x % W) + W) % W;
      y = ((y % H) + H) % H;
      const tw = reduceMotion ? 0.8 : 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
      ctx.fillStyle = `rgba(${s.color},${(0.25 + 0.75 * s.z) * tw})`;
      ctx.beginPath();
      ctx.arc(x, y, s.r * (0.6 + s.z * 0.7), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawShootingStar(t, f) {
    if (reduceMotion) return;
    if (!shooting && t > nextShooting) {
      const angle = Math.PI * (0.15 + Math.random() * 0.15);
      const speed = 9 + Math.random() * 6;
      shooting = { x: Math.random() * W * 0.7, y: Math.random() * H * 0.4, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1 };
      nextShooting = t + 6000 + Math.random() * 9000;
    }
    if (!shooting) return;
    const s = shooting;
    s.x += s.vx * f;
    s.y += s.vy * f;
    s.life -= 0.018 * f;
    if (s.life <= 0 || s.x > W + 50 || s.y > H + 50) { shooting = null; return; }
    const tail = 14;
    const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * tail, s.y - s.vy * tail);
    g.addColorStop(0, `rgba(255,236,210,${s.life})`);
    g.addColorStop(1, 'rgba(255,236,210,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - s.vx * tail, s.y - s.vy * tail);
    ctx.stroke();
  }

  // ---------- loop ----------
  let last = performance.now();
  const start = last;
  function frame(now) {
    const f = Math.min((now - last) / 16.667, 3);
    const dt = Math.min(now - last, 50) / 1000;
    last = now;
    const t = now - start;

    if (!reduceMotion) {
      const target = focused ? 0 : hovering ? 0.12 : 1;
      timeScale += (target - timeScale) * Math.min(1, 0.06 * f);
      // Moons never fully stop, so the projects planet stays alive even while the camera is parked on it.
      for (const p of PLANETS) {
        p.angle += (Math.PI * 2 / p.period) * dt * timeScale;
        for (const m of p.moons) m.angle += m.speed * 1000 * dt * Math.max(timeScale, 0.35);
      }
      place();
    }

    ctx.clearRect(0, 0, W, H);
    drawStars(t, f);
    drawShootingStar(t, f);
    requestAnimationFrame(frame);
  }

  layout();
  route();
  addEventListener('load', () => { if (focused) panel.scrollTop = 0; }); // deep links: the load-time fragment scroll too
  requestAnimationFrame(frame);
})();

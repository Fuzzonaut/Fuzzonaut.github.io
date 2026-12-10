(() => {
  'use strict';

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('sky');
  const ctx = canvas.getContext('2d');
  const wipBox = document.getElementById('wip');
  const astro = document.getElementById('astronaut');
  const root = document.documentElement;
  const hole = document.getElementById('blackhole');

  // ---------- name bitmap: blocky letters, each cell rendered as SUB x SUB dots ----------
  const GLYPHS = {
    F: [
      'XXXXXXXX',
      'XXXXXXXX',
      'XX......',
      'XX......',
      'XXXXXX..',
      'XXXXXX..',
      'XX......',
      'XX......',
      'XX......',
    ],
    U: [
      'XX.....XX',
      'XX.....XX',
      'XX.....XX',
      'XX.....XX',
      'XX.....XX',
      'XX.....XX',
      'XX.....XX',
      'XXXXXXXXX',
      '.XXXXXXX.',
    ],
    Z: [
      'XXXXXXXXX',
      'XXXXXXXXX',
      '......XX.',
      '.....XX..',
      '....XX...',
      '...XX....',
      '..XX.....',
      'XXXXXXXXX',
      'XXXXXXXXX',
    ],
    O: [
      '.XXXXXXX.',
      'XXXXXXXXX',
      'XX.....XX',
      'XX.....XX',
      'XX.....XX',
      'XX.....XX',
      'XX.....XX',
      'XXXXXXXXX',
      '.XXXXXXX.',
    ],
    N: [
      'XX.....XX',
      'XXX....XX',
      'XXXX...XX',
      'XX.XX..XX',
      'XX..XX.XX',
      'XX...XXXX',
      'XX....XXX',
      'XX.....XX',
      'XX.....XX',
    ],
    A: [
      '..XXXXX..',
      '.XXXXXXX.',
      'XX.....XX',
      'XX.....XX',
      'XXXXXXXXX',
      'XXXXXXXXX',
      'XX.....XX',
      'XX.....XX',
      'XX.....XX',
    ],
    T: [
      'XXXXXXXX',
      'XXXXXXXX',
      '...XX...',
      '...XX...',
      '...XX...',
      '...XX...',
      '...XX...',
      '...XX...',
      '...XX...',
    ],
  };
  const WORD = 'FUZZONAUT';
  const GAP = 2;
  const SUB = 1;
  const ROWS = GLYPHS.F.length;

  // Palette across the word: amber -> pink -> violet
  const STOPS = [[255, 174, 92], [255, 122, 168], [169, 139, 255]];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const paletteAt = (t) => (t < 0.5 ? mix(STOPS[0], STOPS[1], t * 2) : mix(STOPS[1], STOPS[2], (t - 0.5) * 2));

  const dots = [];
  let cols = 0;
  for (const ch of WORD) {
    const glyph = GLYPHS[ch];
    glyph.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        if (row[c] !== 'X') continue;
        for (let sy = 0; sy < SUB; sy++) {
          for (let sx = 0; sx < SUB; sx++) {
            dots.push({ gx: (cols + c) * SUB + sx, gy: r * SUB + sy });
          }
        }
      }
    });
    cols += glyph[0].length + GAP;
  }
  cols -= GAP;
  const GRID_W = cols * SUB;
  wipBox.style.aspectRatio = `${cols} / ${ROWS}`;

  for (const d of dots) {
    const [r, g, b] = paletteAt(d.gx / (GRID_W - 1));
    d.color = `rgb(${r},${g},${b})`;
    d.delay = reduceMotion ? 0 : 200 + Math.random() * 1400; // ms before it starts flying home
    d.x = d.y = d.vx = d.vy = 0;
    d.hx = d.hy = 0;
  }

  // ---------- stars ----------
  const STAR_MAX = 700;
  const stars = Array.from({ length: STAR_MAX }, () => {
    const warm = Math.random() < 0.12;
    return {
      x: Math.random(),
      y: Math.random(),
      z: 0.15 + Math.random() ** 2 * 0.85, // depth: most stars far away
      r: 0.3 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0006 + Math.random() * 0.0018,
      color: warm ? '255,205,160' : '215,225,255',
    };
  });

  // ---------- state ----------
  let W = 0, H = 0, dpr = 1;
  let step = 0, dotR = 0;
  let starCount = 0;
  let pointer = null;               // {x, y} in client coords, null when absent
  let smoothPointer = { x: 0, y: 0 }; // for star parallax
  let laidOut = false;
  let shooting = null;
  let nextShooting = 4000 + Math.random() * 6000;
  let portalOpen = false;
  let gravity = 0;                  // 0..1, how hard the black hole pulls on stars
  let bhX = 0, bhY = 0;             // black hole centre in client coords
  const BH_REACH = 320;

  // ---------- pixel-art astronaut in a Manned Maneuvering Unit ----------
  // One char per pixel; '.' is transparent. Nozzles (D) sit at rows 4 and 21 on both edges.
  const SPRITE = [
    '.........KKKKKKKK.........',
    '.......KKWWWWWWWWKK.......',
    '.......KWWWWWWWWWWK.......',
    '.KKKKKKWKKKKKKKKKKwKKKKKK.',
    'DKGGGgKWKVvvVVVVVKwKgGGGKD',
    'KKGGGgKWKVvVVVVVVKwKgGGGKK',
    '.KggGgKWKVVVVVVVVKwKgGggK.',
    '.KGGGgKWKVVVVVVpVKwKgGGGK.',
    '.KGGGgKWWKKKKKKKKwwKgGGGK.',
    '.KGGGgKwwwwwwwwwwwwKgGGGK.',
    '.KGGKKKKKGGGGGGGGKKKKKGGK.',
    '.KGGKWWwKWWWWWWWWKwWWKGGK.',
    '.KggKWWwKKKKKKKKKKwWWKggK.',
    '.KKKKWWwKKDDDDDGKKwWWKKKK.',
    '.KOKKWWwKKOBDpDDKKwWWKKOK.',
    '.KDKKGGgKKDDDDDGKKgGGKKDK.',
    '.KDKKGGgKKKKKKKKKKgGGKKDK.',
    '.KKKKKKKKWWWWWWWWKKKKKKKK.',
    '.KggggggKGGGGGGGGKggggggK.',
    '.KKKKKKKKwwwwwwwwKKKKKKKK.',
    'KKGGGgKwwwwwwwwwwwwKgGGGKK',
    'DKGGGgKKKKKKKKKKKKKKgGGGKD',
    '.KKKKKKKWWWwKKwWWWKKKKKKK.',
    '.......KOOOOKKOOOOK.......',
    '.......KWWWwKKwWWWK.......',
    '.......KWWWwKKwWWWK.......',
    '.......KGGGGKKGGGGK.......',
    '.......KDDDDKKDDDDK.......',
    '.......KDDDDKKDDDDK.......',
    '.......KKKKKKKKKKKK.......',
  ];
  const SPRITE_PALETTE = {
    K: '#14162a', W: '#f3f0ea', w: '#bdb8c9', G: '#8f94a8', g: '#5b6078', D: '#3a3f55',
    V: '#2a2350', v: '#ffae5c', p: '#ff7aa8', O: '#ffae5c', B: '#a98bff',
  };
  const NOZZLE_ROWS = [4, 21];
  const JET_PAD = 4; // transparent columns on each side for thruster puffs
  const SPRITE_W = SPRITE[0].length;

  const body = document.createElement('canvas');
  body.width = SPRITE_W;
  body.height = SPRITE.length;
  const bctx = body.getContext('2d');
  SPRITE.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '.') continue;
      bctx.fillStyle = SPRITE_PALETTE[row[x]];
      bctx.fillRect(x, y, 1, 1);
    }
  });

  const sprite = document.createElement('canvas');
  sprite.width = SPRITE_W + JET_PAD * 2;
  sprite.height = SPRITE.length;
  sprite.style.width = `calc(var(--px) * ${sprite.width})`;
  sprite.style.height = `calc(var(--px) * ${sprite.height})`;
  const sctx = sprite.getContext('2d');
  astro.appendChild(sprite);

  // Thrusters fire on the side opposite to travel; intensity 0..1
  function drawSprite(jetLeft, jetRight) {
    sctx.clearRect(0, 0, sprite.width, sprite.height);
    sctx.drawImage(body, JET_PAD, 0);
    for (const [power, nozzleX, dir] of [[jetLeft, JET_PAD, -1], [jetRight, JET_PAD + SPRITE_W - 1, 1]]) {
      if (power < 0.05) continue;
      for (const y of NOZZLE_ROWS) {
        sctx.fillStyle = `rgba(223,232,255,${power.toFixed(2)})`;
        sctx.fillRect(dir < 0 ? nozzleX - 2 : nozzleX + 1, y, 2, 1);
        if (power > 0.4) {
          sctx.fillStyle = `rgba(223,232,255,${(power * 0.45).toFixed(2)})`;
          sctx.fillRect(dir < 0 ? nozzleX - 4 : nozzleX + 3, y, 1, 1);
        }
      }
    }
  }
  drawSprite(0, 0);

  const astroState = { x: 0, y: 0, vx: 0, vy: 0, halfW: 0, halfH: 0 };

  function layout() {
    W = innerWidth;
    H = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    starCount = Math.min(STAR_MAX, Math.max(160, Math.round((W * H) / 2600)));

    const rect = wipBox.getBoundingClientRect();
    step = rect.width / GRID_W;
    dotR = step * 0.34;
    const ox = rect.left + step / 2;
    const oy = rect.top + scrollY + step / 2; // document coords
    for (const d of dots) {
      d.hx = ox + d.gx * step;
      d.hy = oy + d.gy * step;
      if (!laidOut) {
        if (reduceMotion) {
          d.x = d.hx;
          d.y = d.hy;
        } else {
          d.x = Math.random() * W;
          d.y = scrollY + Math.random() * H;
        }
      }
    }

    if (!laidOut) {
      astroState.x = reduceMotion ? W * 0.8 : W * 0.85;
      astroState.y = reduceMotion ? H * 0.22 : H * 0.2;
    }
    astroState.halfW = astro.offsetWidth / 2;
    astroState.halfH = astro.offsetHeight / 2;
    laidOut = true;
  }

  // ---------- input ----------
  addEventListener('pointermove', (e) => { pointer = { x: e.clientX, y: e.clientY }; }, { passive: true });
  addEventListener('pointerdown', (e) => { pointer = { x: e.clientX, y: e.clientY }; }, { passive: true });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pointer = null; }, { passive: true });
  addEventListener('pointercancel', () => { pointer = null; }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer = null; });
  addEventListener('blur', () => { pointer = null; });
  addEventListener('resize', layout);

  // ---------- drawing ----------
  function drawStars(t, f) {
    const sy = scrollY;
    smoothPointer.x += ((pointer ? pointer.x / W - 0.5 : 0) - smoothPointer.x) * 0.04 * f;
    smoothPointer.y += ((pointer ? pointer.y / H - 0.5 : 0) - smoothPointer.y) * 0.04 * f;
    const gravityTarget = portalOpen ? 1 : 0.15;
    gravity = reduceMotion ? gravityTarget : gravity + (gravityTarget - gravity) * 0.05 * f;
    if (gravity > 0.01) {
      // The black hole floats in the sky map and scrolls with the page, so find it every frame.
      const bh = hole.getBoundingClientRect();
      bhX = bh.left + bh.width / 2;
      bhY = bh.top + bh.height / 2;
    }

    for (let i = 0; i < starCount; i++) {
      const s = stars[i];
      if (!reduceMotion) s.x = (s.x + s.z * 0.000012 * f) % 1; // slow drift
      let x = s.x * W - smoothPointer.x * 30 * s.z;
      let y = s.y * H - sy * 0.25 * s.z - smoothPointer.y * 30 * s.z;
      x = ((x % W) + W) % W;
      y = ((y % H) + H) % H;
      if (gravity > 0.01) {
        // Stars near the black hole get dragged toward it (harder while it is hovered or focused)
        const dx = bhX - x;
        const dy = bhY - y;
        const d = Math.hypot(dx, dy);
        if (d < BH_REACH) {
          const k = (1 - d / BH_REACH) ** 2 * 0.85 * gravity;
          x += dx * k;
          y += dy * k;
        }
      }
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
      shooting = {
        x: Math.random() * W * 0.7,
        y: Math.random() * H * 0.4,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
      };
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

  function drawDots(t, f) {
    const sy = scrollY;
    const heroFade = Math.max(0, 1 - sy / (H * 0.75));
    root.style.setProperty('--hero', heroFade.toFixed(3));
    if (heroFade <= 0) return;

    const repelR = step * 9;
    const repelR2 = repelR * repelR;
    const push = step * 1.6;
    const k = 0.045;
    const damp = Math.pow(0.84, f);

    for (const d of dots) {
      const active = t > d.delay;
      if (!reduceMotion) {
        if (active) {
          d.vx += (d.hx - d.x) * k * f;
          d.vy += (d.hy - d.y) * k * f;
        }
        if (pointer) {
          const dx = d.x - pointer.x;
          const dy = d.y - sy - pointer.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < repelR2 && dist2 > 0.01) {
            const dist = Math.sqrt(dist2);
            const force = (1 - dist / repelR) ** 2 * push * f;
            d.vx += (dx / dist) * force;
            d.vy += (dy / dist) * force;
          }
        }
        d.vx *= damp;
        d.vy *= damp;
        d.x += d.vx * f;
        d.y += d.vy * f;
      }

      const x = d.x;
      const y = d.y - sy;
      if (y < -20 || y > H + 20) continue;

      // Gentle fuzz wave rippling through the grid
      const wave = reduceMotion ? 1 : 1 + 0.22 * Math.sin(t * 0.0022 - d.gx * 0.28 + d.gy * 0.18);
      const r = dotR * wave;
      const alpha = (active ? 1 : 0.35) * heroFade;

      ctx.fillStyle = d.color;
      ctx.globalAlpha = alpha * 0.12;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function moveAstronaut(t, f) {
    const a = astroState;
    if (!reduceMotion) {
      let tx, ty;
      if (pointer) {
        // Lazily trail the cursor, keeping a respectful distance
        tx = pointer.x + 70;
        ty = pointer.y + 60;
      } else {
        // Wander a slow Lissajous orbit
        tx = W * (0.5 + 0.38 * Math.sin(t * 0.00011));
        ty = H * (0.5 + 0.34 * Math.sin(t * 0.00017 + 1.3));
      }
      // Keep him on screen even when the cursor sits at an edge
      const mx = a.halfW, my = a.halfH;
      tx = Math.min(Math.max(tx, mx), W - mx);
      ty = Math.min(Math.max(ty, my), H - my);
      a.vx += (tx - a.x) * 0.0009 * f;
      a.vy += (ty - a.y) * 0.0009 * f;
      a.vx *= Math.pow(0.965, f);
      a.vy *= Math.pow(0.965, f);
      a.x += a.vx * f;
      a.y += a.vy * f;
    }
    const bob = reduceMotion ? 0 : Math.sin(t * 0.0012) * 6;
    const rot = reduceMotion ? -8 : Math.sin(t * 0.0004) * 10 + a.vx * 1.5;
    if (!reduceMotion) {
      const flicker = 0.7 + 0.3 * Math.random();
      const power = Math.min(1, Math.abs(a.vx) / 2.5) * flicker;
      drawSprite(a.vx > 0 ? power : 0, a.vx < 0 ? power : 0);
    }
    astro.style.transform =
      `translate3d(${(a.x - a.halfW).toFixed(1)}px, ${(a.y - a.halfH + bob).toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
  }

  // ---------- intro: a spiral galaxy, then the camera dives into one arm and the galaxy becomes this sky ----------
  // Plays once per browser session (the inline script in <head> decides and adds html.intro). Any input skips it.
  const INTRO_MS = 2600;
  let introOn = root.classList.contains('intro');
  let introEnd = 0; // ms since start when the intro finished; the WIP dots start flying from here
  const GALAXY = [];
  const ARMS = 3;
  const armAngle = (arm, r) => (arm * Math.PI * 2) / ARMS + Math.log(1 + r * 9) * 2.1;
  // The spot we fall into: out on an arm, not the core. Its neighbourhood gets extra stars so the dive has
  // something to rush past.
  const DIVE_R = 0.5;
  const DIVE = { x: Math.cos(armAngle(0, DIVE_R)) * DIVE_R, y: Math.sin(armAngle(0, DIVE_R)) * DIVE_R };
  const tint = (r) => (r < 0.12 ? '255,236,210' : r < 0.3 ? '255,190,120' : Math.random() < 0.18 ? '255,236,210' : Math.random() < 0.5 ? '255,122,168' : '169,139,255');
  if (introOn) {
    for (let i = 0; i < 4200; i++) {
      let x, y, r;
      if (i < 800) { // bulge
        r = Math.abs((Math.random() + Math.random() + Math.random()) / 3 - 0.5) * 0.34;
        const a = Math.random() * Math.PI * 2;
        x = Math.cos(a) * r; y = Math.sin(a) * r;
      } else if (i < 3400) { // arms, scatter widening outward
        r = 0.05 + Math.random() ** 0.75 * 0.95;
        const a = armAngle(i % ARMS, r) + (Math.random() - 0.5) * (0.45 + r * 0.45);
        x = Math.cos(a) * r; y = Math.sin(a) * r;
      } else { // our neighbourhood around the dive point
        const a = Math.random() * Math.PI * 2, d = Math.random() ** 0.5 * 0.12;
        x = DIVE.x + Math.cos(a) * d; y = DIVE.y + Math.sin(a) * d;
        r = DIVE_R;
      }
      GALAXY.push({ x, y, s: 0.7 + Math.random() * 1.6, c: tint(r), tw: Math.random() * 6.3, near: i >= 3400 });
    }
  }
  const smooth = (x) => x * x * (3 - 2 * x);
  const clamp01 = (x) => Math.min(1, Math.max(0, x));

  function drawGalaxy(t) {
    const p = Math.min(1, t / INTRO_MS);
    const zoomP = smooth(clamp01((p - 0.14) / 0.86));
    const base = Math.min(W, H) * 0.5;
    const scale = base * Math.exp(zoomP * 4.6); // ~100x by the end
    const spin = -t * 0.00012;
    const cs = Math.cos(spin), sn = Math.sin(spin), TILT = 0.58;
    // The dive point (spun with the disc) slides from where it sits to the screen centre while the scale grows
    // exponentially; solving for the camera keeps it on that smooth path instead of drifting off-screen.
    const follow = smooth(zoomP);
    const tx = DIVE.x * cs - DIVE.y * sn, ty = (DIVE.x * sn + DIVE.y * cs) * TILT;
    const cx = tx - (tx * base * (1 - follow)) / scale;
    const cy = ty - (ty * base * (1 - follow)) / scale;
    const alpha = clamp01(p / 0.1) * (1 - smooth(clamp01((p - 0.7) / 0.3)));
    if (alpha <= 0.001) return;

    // soft glow of the core, gone early in the dive
    const glow = alpha * (1 - clamp01(zoomP / 0.35));
    if (glow > 0.01) {
      const gx = W / 2 - cx * scale, gy = H / 2 - cy * scale, gr = scale * 0.32;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      g.addColorStop(0, `rgba(255,214,170,${(0.34 * glow).toFixed(3)})`);
      g.addColorStop(0.4, `rgba(255,122,168,${(0.1 * glow).toFixed(3)})`);
      g.addColorStop(1, 'rgba(169,139,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    const nearAlpha = clamp01((zoomP - 0.15) / 0.35); // the neighbourhood only shows up once we are heading for it
    for (const s of GALAXY) {
      const a = alpha * (s.near ? nearAlpha : 1);
      if (a <= 0.01) continue;
      // spin the disc, tilt it into a 3/4 view, then move the camera
      const rx = s.x * cs - s.y * sn, ry = (s.x * sn + s.y * cs) * TILT;
      const x = W / 2 + (rx - cx) * scale;
      const y = H / 2 + (ry - cy) * scale;
      if (x < -10 || y < -10 || x > W + 10 || y > H + 10) continue;
      const size = Math.min(3.4, s.s * (0.75 + zoomP * 2));
      ctx.fillStyle = `rgba(${s.c},${(a * (0.6 + 0.4 * Math.sin(t * 0.004 + s.tw))).toFixed(3)})`;
      if (size > 2) {
        ctx.beginPath();
        ctx.arc(x, y, size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }
  }

  function finishIntro(t) {
    if (!introOn) return;
    introOn = false;
    introEnd = t;
    try { sessionStorage.setItem('fz-intro', '1'); } catch (e) { /* private mode: it just plays again */ }
    root.classList.remove('intro');
    root.classList.add('intro-done');
    setTimeout(() => root.classList.remove('intro-done'), 1200);
  }
  const skipIntro = () => { if (introOn) finishIntro(performance.now() - start); };
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(type, skipIntro, { passive: true });

  // ---------- loop ----------
  let last = performance.now();
  const start = last;
  function frame(now) {
    const f = Math.min((now - last) / 16.667, 3); // normalise to 60fps steps
    last = now;
    const t = now - start;
    ctx.clearRect(0, 0, W, H);
    if (introOn) {
      // the real sky fades in underneath as the galaxy dissolves past the camera
      ctx.globalAlpha = smooth(clamp01((t / INTRO_MS - 0.62) / 0.38));
      drawStars(t, f);
      ctx.globalAlpha = 1;
      drawGalaxy(t);
      if (t >= INTRO_MS) finishIntro(t);
    } else {
      drawStars(t, f);
      drawShootingStar(t, f);
      drawDots(t - introEnd, f);
    }
    moveAstronaut(t, f);
    flyMenu(f);
    requestAnimationFrame(frame);
  }

  // ---------- the black hole pulls harder on the stars while you hover or focus it ----------
  const bhSlot = document.getElementById('slot-bh');
  bhSlot.addEventListener('pointerenter', () => { portalOpen = true; });
  bhSlot.addEventListener('pointerleave', () => { portalOpen = false; });
  hole.addEventListener('focus', () => { portalOpen = true; });
  hole.addEventListener('blur', () => { portalOpen = false; });

  // ---------- pixel-art satellite (bottom-left): solar panels, body, antenna with a blinking light ----------
  const SAT = [
    '............p............',
    '............K............',
    '...........KwK...........',
    'KKKKKKKK..KWWWK..KKKKKKKK',
    'KBbBbBbK..KWGWK..KBbBbBbK',
    'KbBbBbBKGGKWOWKGGKbBbBbBK',
    'KBbBbBbKGGKWWWKGGKBbBbBbK',
    'KbBbBbBK..KwGwK..KbBbBbBK',
    'KKKKKKKK..KWWWK..KKKKKKKK',
    '..........KKOKK..........',
    '...........KOK...........',
  ];
  const SAT_PALETTE = {
    K: '#14162a', W: '#f3f0ea', w: '#bdb8c9', G: '#8f94a8',
    B: '#a98bff', b: '#4a3a96', O: '#ffae5c', p: '#ff7aa8',
  };
  const satCanvas = document.createElement('canvas');
  satCanvas.width = SAT[0].length;
  satCanvas.height = SAT.length;
  satCanvas.style.width = `calc(var(--sat-px) * ${SAT[0].length})`;
  satCanvas.style.height = `calc(var(--sat-px) * ${SAT.length})`;
  const satCtx = satCanvas.getContext('2d');
  function drawSatellite(lightOn) {
    satCtx.clearRect(0, 0, satCanvas.width, satCanvas.height);
    SAT.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || (ch === 'p' && !lightOn)) continue;
        satCtx.fillStyle = SAT_PALETTE[ch];
        satCtx.fillRect(x, y, 1, 1);
      }
    });
  }
  document.getElementById('sat').appendChild(satCanvas);
  drawSatellite(true);
  if (!reduceMotion) {
    let blink = 0;
    setInterval(() => drawSatellite(++blink % 4 !== 0), 450); // on, on, on, off
  }

  // ---------- pocket solar system: grows out of its slot in the sky map to the centre of the screen ----------
  const system = document.getElementById('system');
  const sysSlot = document.getElementById('slot-sys');
  const sysBody = document.getElementById('sys-body');
  const sysOpenBtn = document.getElementById('sys-open');
  const sysSun = document.getElementById('sys-sun');
  const sysScrim = document.getElementById('sys-scrim');
  const SYS = 560; // the system's full-size box, matches --sys in style.css
  let sysOpen = false;
  function placeSystem() {
    const closed = sysSlot.offsetWidth / SYS; // fills its slot
    const open = Math.min(1, (Math.min(innerWidth, innerHeight) * 0.84) / SYS);
    // The slot is never transformed, so its corner is where the system's box (scaled from 0 0) starts.
    const r = sysSlot.getBoundingClientRect();
    system.style.setProperty('--closed', closed.toFixed(4));
    system.style.setProperty('--open', open.toFixed(4));
    system.style.setProperty('--tx', `${((innerWidth - SYS * open) / 2 - r.left).toFixed(1)}px`);
    system.style.setProperty('--ty', `${((innerHeight - SYS * open) / 2 - r.top - 12).toFixed(1)}px`);
  }
  function setSystem(open) {
    if (open) placeSystem(); // aim from wherever the slot is now (the page may have scrolled)
    sysOpen = open;
    system.classList.toggle('open', open);
    sysScrim.classList.toggle('open', open);
    sysBody.inert = !open;
    sysOpenBtn.setAttribute('aria-expanded', String(open));
    if (open) setTimeout(() => sysSun.focus({ preventScroll: true }), reduceMotion ? 0 : 500);
    else sysOpenBtn.focus({ preventScroll: true });
  }

  // Pixel-art planets and sun, shaded a pixel at a time: a lit sphere quantised to four tones with ordered
  // dithering, plus each planet's own surface (a spot, bands, craters, a ring) turning slowly.
  const PX = 3;                // screen pixels per art pixel, at full size
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((b) => (b + 0.5) / 16);
  const LIGHT = [-0.55, -0.6, 0.58].map((c, _, l) => c / Math.hypot(...l));
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mixRgb = (a, b, t) => a.map((c, i) => Math.round(c + (b[i] - c) * t));
  const wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function pixelCanvas(cols, rows, px) {
    const c = document.createElement('canvas');
    c.width = cols;
    c.height = rows;
    c.className = 'px-art';
    c.style.width = `${cols * px}px`;
    c.style.height = `${rows * px}px`;
    c.setAttribute('aria-hidden', 'true');
    return c;
  }
  function put(img, i, col, alpha = 255) {
    img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = alpha;
  }
  const CRATERS = [[0.4, 0.3, 0.32], [2.2, -0.35, 0.42], [3.9, 0.15, 0.26], [5.1, -0.1, 0.36], [1.3, -0.55, 0.22]];
  const pixelPlanets = [...system.querySelectorAll('.sys-planet')].map((el) => {
    const look = el.dataset.look;
    const v = (k) => el.style.getPropertyValue(k).trim();
    const [c1, c2, c3] = [rgb(v('--c1')), rgb(v('--c2')), rgb(v('--c3'))];
    const tones = [mixRgb(c3, [8, 8, 20], 0.35), c3, c2, mixRgb(c2, c1, 0.5), c1];
    const n = Math.round(parseFloat(v('--size')) / PX);
    const w = look === 'ring' ? Math.round(n * 2) : n;
    const h = look === 'ring' ? n + 4 : n;
    const canvas = pixelCanvas(w, h, PX);
    el.prepend(canvas);
    el.classList.add('px');
    return { look, tones, n, w, h, ctx: canvas.getContext('2d'), spin: 0.5 + Math.random() };
  });
  function drawPlanet(p, t) {
    const { n, w, h, tones, look } = p;
    const img = p.ctx.createImageData(w, h);
    const r = n / 2, turn = t * 0.25 * p.spin;
    const tilt = -0.28, ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const X = (x + 0.5 - w / 2) / r, Y = (y + 0.5 - h / 2) / r, d2 = X * X + Y * Y;
      const dither = BAYER[(y & 3) * 4 + (x & 3)];
      let ring = null;
      if (look === 'ring') {
        const rx = X * ct + Y * st, ry = (-X * st + Y * ct) / 0.38, e = Math.hypot(rx, ry);
        if (e > 1.3 && e < 1.95 && !(e > 1.6 && e < 1.68)) ring = { front: ry > 0, e };
      }
      const onPlanet = d2 <= 1;
      if (ring && (ring.front || !onPlanet)) {
        const shade = ring.e < 1.6 ? 3 : 2;
        put(img, i, tones[shade - (dither < 0.25 ? 1 : 0)]);
        continue;
      }
      if (!onPlanet) continue;
      const z = Math.sqrt(1 - d2);
      let lit = Math.max(0, X * LIGHT[0] + Y * LIGHT[1] + z * LIGHT[2]);
      let val = 0.1 + 0.95 * lit;
      const lat = Math.asin(Y), lon = Math.atan2(X, z) + turn;
      if (look === 'bands') val += 0.2 * Math.sin(lat * 8 + 0.7 * Math.sin(lon * 2));
      if (look === 'ring') val += 0.1 * Math.sin(lat * 6 + 1);
      if (look === 'spot') {
        const dl = wrapPi(lon - 1), dp = lat + 0.35;
        if (dl * dl + dp * dp * 3 < 0.18) val -= 0.3;
        if (lat < -0.95) val += 0.35; // polar cap
      }
      if (look === 'craters') for (const [cl, cp, cr] of CRATERS) {
        const dl = wrapPi(lon - cl) * Math.cos(lat), dp = lat - cp, dd = Math.hypot(dl, dp);
        if (dd < cr * 0.7) val -= 0.28; else if (dd < cr) val += 0.12;
      }
      if (ring && !ring.front && Y > 0) val -= 0.15;
      const level = Math.max(0, Math.min(4, Math.floor(val * 4.2 + dither - 0.5)));
      put(img, i, tones[level]);
    }
    p.ctx.putImageData(img, 0, 0);
  }
  // The sun: a dithered disc with boiling granules and short rays that flicker in turns.
  const SUN_R = 12.5, SUN_N = 38;
  const sunTones = ['#c24a5c', '#ff7a5c', '#ffae5c', '#ffd59a', '#fff3df'].map(rgb);
  const sunCanvas = pixelCanvas(SUN_N, SUN_N, 4);
  sysSun.append(sunCanvas);
  sysSun.classList.add('px');
  const sunCtx = sunCanvas.getContext('2d');
  const grain = (x, y, k) => { const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  function drawSun(t) {
    const img = sunCtx.createImageData(SUN_N, SUN_N);
    const k = Math.floor(t * 3);
    for (let y = 0; y < SUN_N; y++) for (let x = 0; x < SUN_N; x++) {
      const i = (y * SUN_N + x) * 4;
      const X = x + 0.5 - SUN_N / 2, Y = y + 0.5 - SUN_N / 2, d = Math.hypot(X, Y) / SUN_R;
      const dither = BAYER[(y & 3) * 4 + (x & 3)];
      if (d <= 1) {
        const val = 1.02 - 0.7 * d * d + 0.12 * (grain(x, y, k) - 0.5) - 0.12 * ((X + Y) / SUN_R / 2);
        put(img, i, sunTones[Math.max(0, Math.min(4, Math.floor(val * 4.4 + dither - 0.5)))]);
        continue;
      }
      if (d < 1.1 && dither < 0.55) { put(img, i, sunTones[1]); continue; }
      // rays: sixteen spokes, the long and short ones trading places
      const a = Math.atan2(Y, X), spoke = Math.round(a / (Math.PI / 8)), da = a - spoke * (Math.PI / 8);
      const across = Math.abs(Math.sin(da)) * Math.hypot(X, Y);
      const long = (spoke + k) % 2 === 0;
      const len = long ? 1.42 : 1.24;
      if (across < 0.55 && d < len) put(img, i, sunTones[d < 1.22 ? 2 : 1], d < 1.3 ? 255 : 190);
    }
    sunCtx.putImageData(img, 0, 0);
  }
  function drawPixelSystem(t) {
    for (const p of pixelPlanets) drawPlanet(p, t);
    drawSun(t);
  }
  drawPixelSystem(0);
  if (!reduceMotion) {
    const born = performance.now();
    setInterval(() => drawPixelSystem((performance.now() - born) / 1000), 160);
  }

  sysOpenBtn.addEventListener('click', () => setSystem(true));
  sysSlot.querySelector('.dest').addEventListener('click', () => setSystem(true));
  sysSun.addEventListener('click', () => setSystem(false));
  sysScrim.addEventListener('click', () => setSystem(false));
  // Planets without a destination yet do nothing; give one an href in index.html and it becomes a link.
  for (const p of system.querySelectorAll('.sys-planet:not([href])')) p.addEventListener('click', (e) => e.preventDefault());
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && sysOpen) setSystem(false); });
  addEventListener('resize', placeSystem);
  placeSystem();

  // ---------- the sky map's three destinations fly a three-body orbit ----------
  // Three equal masses chasing each other round a figure-eight, with nothing at the centre (Chenciner &
  // Montgomery's choreography). One period is integrated with Newtonian gravity at load time, so the speeding
  // up through the crossing and the slowing down at the far ends are real orbital mechanics; the three bodies
  // are the same path a third of a period apart. Time slows as the pointer nears a body and stops on hover,
  // focus, or while the solar system is open, so they stay easy to click.
  const ORBIT = (() => {
    const T = 6.32591398, N = 1200, SUB = 20, dt = T / (N * SUB);
    let p = [[0.97000436, -0.24308753], [-0.97000436, 0.24308753], [0, 0]];
    const v3 = [-0.93240737, -0.86473146];
    let v = [[-v3[0] / 2, -v3[1] / 2], [-v3[0] / 2, -v3[1] / 2], [v3[0], v3[1]]];
    const accel = (q) => q.map((a, i) => {
      let ax = 0, ay = 0;
      q.forEach((b, j) => {
        if (i === j) return;
        const dx = b[0] - a[0], dy = b[1] - a[1], r3 = Math.hypot(dx, dy) ** 3;
        ax += dx / r3;
        ay += dy / r3;
      });
      return [ax, ay];
    });
    const path = [];
    let a = accel(p);
    for (let n = 0; n < N * SUB; n++) { // velocity Verlet: closes the loop to ~1e-7
      if (n % SUB === 0) path.push([p[0][0], p[0][1]]);
      v = v.map((w, k) => [w[0] + (a[k][0] * dt) / 2, w[1] + (a[k][1] * dt) / 2]);
      p = p.map((w, k) => [w[0] + v[k][0] * dt, w[1] + v[k][1] * dt]);
      a = accel(p);
      v = v.map((w, k) => [w[0] + (a[k][0] * dt) / 2, w[1] + (a[k][1] * dt) / 2]);
    }
    return path;
  })();
  const ORBIT_SECONDS = 80;  // one lap of the eight
  const STRETCH = 1.5;       // fatten the eight a little so the bodies keep their distance on screen
  const field = document.getElementById('field');
  const chart = document.getElementById('constellation');
  const bodies = ['slot-sys', 'slot-bh', 'slot-sat'].map((id) => ({ el: document.getElementById(id), size: 0 }));
  let phase = 0.06;          // where the bodies start: spread out, nobody at the crossing
  let timeScale = reduceMotion ? 0 : 1;
  let fit = null;            // maps orbit units to px inside the field

  // The blog is a comet bound to the black hole: a Kepler ellipse (fast at periapsis, slow far out) lying in
  // the plane of the accretion disk, so it is seen squashed and tilted the same way. It is a destination like
  // the others, so it always passes in front of the hole, never behind. Its tail points away from the hole.
  const comet = { el: document.getElementById('slot-blog'), size: 0, M: 2.2 };
  const COMET_SECONDS = 24, COMET_E = 0.32, DISK_TILT = (-18 * Math.PI) / 180, DISK_FLAT = 0.32;
  function cometOffset() {
    const a = bodies[1].size * 1.18;
    let E = comet.M; // Kepler's equation, M = E - e sin E, by Newton's method
    for (let i = 0; i < 6; i++) E -= (E - COMET_E * Math.sin(E) - comet.M) / (1 - COMET_E * Math.cos(E));
    const x = a * (Math.cos(E) - COMET_E);
    const y = a * Math.sqrt(1 - COMET_E * COMET_E) * Math.sin(E);
    const sy = y * DISK_FLAT;
    return {
      dx: x * Math.cos(DISK_TILT) - sy * Math.sin(DISK_TILT),
      dy: x * Math.sin(DISK_TILT) + sy * Math.cos(DISK_TILT),
    };
  }

  const orbitAt = (ph) => {
    const x = (((ph % 1) + 1) % 1) * ORBIT.length;
    const k = Math.floor(x), u = x - k;
    const a = ORBIT[k], b = ORBIT[(k + 1) % ORBIT.length];
    return [a[0] + (b[0] - a[0]) * u, (a[1] + (b[1] - a[1]) * u) * STRETCH];
  };
  const toField = ([x, y]) => [fit.cx + (x * fit.c - y * fit.s) * fit.k, fit.cy + (x * fit.s + y * fit.c) * fit.k];

  // Turn the eight to whatever angle lets it fill the map best, leaving room for the objects and their labels.
  function fitOrbit() {
    const W = field.clientWidth, H = field.clientHeight;
    for (const b of bodies) b.size = b.el.offsetWidth;
    comet.size = comet.el.offsetWidth;
    const big = Math.max(...bodies.map((b) => b.size));
    const head = field.querySelector('.field-head');
    const top = head.offsetTop + head.offsetHeight + big / 2 + 16;
    const box = { l: big / 2 + 40, r: W - big / 2 - 40, t: top, b: H - big / 2 - 56 };
    let best = null;
    for (let deg = 0; deg < 180; deg += 3) {
      const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < ORBIT.length; i += 10) {
        const [x, y] = orbitAt(i / ORBIT.length);
        const rx = x * c - y * s, ry = x * s + y * c;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      const k = Math.min((box.r - box.l) / (x1 - x0), (box.b - box.t) / (y1 - y0));
      if (!best || k > best.k * 1.03) {
        best = { k, c, s, cx: (box.l + box.r) / 2 - ((x0 + x1) / 2) * k, cy: (box.t + box.b) / 2 - ((y0 + y1) / 2) * k };
      }
    }
    fit = best;
    // the path itself, drawn faintly like a star chart
    const pts = [];
    for (let i = 0; i <= ORBIT.length; i += 6) pts.push(toField(orbitAt(i / ORBIT.length)).map((n) => n.toFixed(1)).join(','));
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    line.setAttribute('points', pts.join(' '));
    chart.replaceChildren(line);
    placeBodies();
  }

  function placeBodies() {
    bodies.forEach((b, i) => {
      const [x, y] = toField(orbitAt(phase + i / 3));
      b.el.style.left = `${(x - b.size / 2).toFixed(1)}px`;
      b.el.style.top = `${(y - b.size / 2).toFixed(1)}px`;
    });
    const [hx, hy] = toField(orbitAt(phase + 1 / 3)); // the black hole
    const o = cometOffset();
    comet.el.style.left = `${(hx + o.dx - comet.size / 2).toFixed(1)}px`;
    comet.el.style.top = `${(hy + o.dy - comet.size / 2).toFixed(1)}px`;
    comet.el.style.setProperty('--tail', `${((Math.atan2(o.dy, o.dx) * 180) / Math.PI).toFixed(1)}deg`);
    comet.el.classList.toggle('left', o.dx < 0);
  }

  function flyMenu(f) {
    if (!fit || reduceMotion) return;
    // Hold still while the solar system is open or something is hovered or focused; otherwise slow down as the pointer closes in.
    let target = 1;
    const held = sysOpen || field.querySelector('.slot:hover') || field.contains(document.activeElement);
    if (held) target = 0;
    else if (pointer) {
      const fr = field.getBoundingClientRect();
      for (const b of [...bodies, comet]) {
        const r = b.el.getBoundingClientRect();
        const gap = Math.hypot(pointer.x - (r.left + r.width / 2), pointer.y - (r.top + r.height / 2)) - b.size / 2;
        target = Math.min(target, smooth(clamp01((gap - 10) / 220)));
      }
      if (pointer.y < fr.top - 40 || pointer.y > fr.bottom + 40) target = 1;
    }
    timeScale = held ? 0 : timeScale + (target - timeScale) * Math.min(1, 0.08 * f);
    if (timeScale < 0.002) return;
    phase += (timeScale * f) / (60 * ORBIT_SECONDS);
    comet.M = (comet.M + (timeScale * f * Math.PI * 2) / (60 * COMET_SECONDS)) % (Math.PI * 2);
    placeBodies();
  }
  addEventListener('resize', fitOrbit);
  fitOrbit();

  layout();
  requestAnimationFrame(frame);
})();

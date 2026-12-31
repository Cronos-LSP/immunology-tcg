/* FX2 (v58): macrophage and neutrophil attacks, cell and Pathogen deaths, painted from the card's own art. Hooks: FX2.atk, FX2.kill.
   Everything runs on one clock so slow motion and hit-stop work. Falls back to the old effects when animations are off or reduced. */
const FX2 = (() => {
  const S = {on: true, slow: 1};
  const st = () => document.getElementById('stage'), lay = () => document.getElementById('fx');
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
  const EO = k => 1 - Math.pow(1 - k, 3), EI = k => k * k * k, EIO = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), BACK = k => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
  let cv, x, dpr = 1, now = 0, last = 0, ts = 1, raf = 0, stopT = 0;
  let parts = [], draws = [], tws = [], dim = {v: 0, to: 0, a: null, b: null};
  /* ---------- clock ---------- */
  function wake() {
    if (!cv || !cv.isConnected) { cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;left:0;top:0;width:1440px;height:900px;pointer-events:none;z-index:0'; lay().prepend(cv); x = cv.getContext('2d'); }
    const s = Math.min(2, (window.STAGE ? STAGE.scale : 1) * (devicePixelRatio || 1)), w = Math.round(1440 * s);
    if (cv.width !== w) { cv.width = w; cv.height = Math.round(900 * s); } dpr = s;
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  function frame(t) {
    let dt = Math.min(40, t - last); last = t; if (stopT > 0) { stopT -= dt; dt *= 0.04; }
    dt *= ts / (S.slow * (FX.speed() || 1)); now += dt;
    for (const w of tws.slice()) { const k = cl((now - w.t0) / w.d); if (now >= w.t0) w.f(w.e ? w.e(k) : k); if (k >= 1) { tws.splice(tws.indexOf(w), 1); w.r(); } }
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, 1440, 900);
    dim.v += (dim.to - dim.v) * Math.min(1, dt / 90); if (dim.v > 0.01) paintDim();
    draws = draws.filter(d => !d.dead); draws.sort((a, b) => (a.z || 0) - (b.z || 0)); for (const d of draws) { x.save(); d.p(x, dt); x.restore(); }
    paintParts(dt);
    if (tws.length || parts.length || draws.length || dim.v > 0.01 || dim.to) raf = requestAnimationFrame(frame); else { raf = 0; x.clearRect(0, 0, 1440, 900); }
  }
  const tw = (d, f, e, delay = 0) => { wake(); return new Promise(r => tws.push({t0: now + delay, d: Math.max(1, d), f, e, r})); };
  const wait = ms => tw(ms, () => {});
  const stop = ms => { stopT = Math.max(stopT, ms * S.slow); };
  function paintDim() {
    x.save(); x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(3,6,18,' + 0.46 * dim.v + ')'; x.fillRect(0, 0, 1440, 900); x.globalCompositeOperation = 'destination-out';
    for (const c of [dim.a, dim.b]) if (c) { const g = x.createRadialGradient(c.x, c.y, 60, c.x, c.y, 210); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(c.x - 220, c.y - 220, 440, 440); }
    x.restore();
  }
  /* ---------- sprites, painted once ---------- */
  const C = {}, mkc = (n, w, h, f) => C[n] || (C[n] = (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; })());
  const glow = col => mkc('g' + col, 128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.16, col); r.addColorStop(0.45, hexA(col, 0.32)); r.addColorStop(1, hexA(col, 0)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const puff = col => mkc('p' + col, 128, 128, g => { for (let i = 0; i < 9; i++) { const a = rnd(0, TAU), d = rnd(0, 26), r = rnd(22, 38), X = 64 + Math.cos(a) * d, Y = 64 + Math.sin(a) * d, q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, hexA(col, 0.34)); q.addColorStop(1, hexA(col, 0)); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } });
  const INK = '#0b1024';
  const bead = (col, dark) => mkc('b' + col, 64, 64, g => { g.fillStyle = INK; g.beginPath(); g.arc(32, 32, 29, 0, TAU); g.fill(); const r = g.createRadialGradient(23, 21, 2, 32, 32, 27); r.addColorStop(0, '#fff'); r.addColorStop(0.22, col); r.addColorStop(0.75, col); r.addColorStop(1, dark || shade(col, 0.45)); g.fillStyle = r; g.beginPath(); g.arc(32, 32, 25, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(23, 20, 6, 4, -0.7, 0, TAU); g.fill(); });
  const abS = () => mkc('ab', 96, 96, g => { const P = w => { g.lineWidth = w; g.beginPath(); g.moveTo(48, 90); g.lineTo(48, 50); g.moveTo(48, 50); g.lineTo(22, 16); g.moveTo(48, 50); g.lineTo(74, 16); g.stroke(); }; g.lineCap = 'round'; g.strokeStyle = INK; P(25); const r = g.createLinearGradient(0, 8, 0, 92); r.addColorStop(0, '#ffe9a8'); r.addColorStop(0.28, '#d9bcff'); r.addColorStop(1, '#7a53c9'); g.strokeStyle = r; P(16); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(44, 84); g.lineTo(44, 54); g.moveTo(41, 46); g.lineTo(20, 18); g.moveTo(53, 44); g.lineTo(71, 20); g.stroke(); });
  function hexA(h, a) { if (h[0] !== '#') return h.replace(/rgba?\(([^,]+,[^,]+,[^,)]+).*/, 'rgba($1,' + a + ')'); const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function shade(h, k) { const n = parseInt(h.slice(1), 16), f = v => Math.round(cl(v * k, 0, 255)).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); }
  /* ---------- particles ---------- */
  function P(o) { wake(); parts.push(Object.assign({x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 0, t: 0, life: 500, s0: 20, s1: 0, r: rnd(0, TAU), vr: 0, a: 1, add: 1, delay: 0}, o)); }
  function paintParts(dt) {
    for (const p of parts) {
      if (p.delay > 0) { p.delay -= dt; continue; } p.t += dt; const h = dt / 1000, dr = Math.exp(-p.drag * h); p.vx *= dr; p.vy = p.vy * dr + p.g * h; p.x += p.vx * h; p.y += p.vy * h; p.r += p.vr * h;
      const k = cl(p.t / p.life), s = mix(p.s0, p.s1, p.e ? p.e(k) : k), al = p.a * (k < 0.08 ? k / 0.08 : Math.pow(1 - k, p.fp || 0.8)); if (s <= 0.4 || al <= 0.01) continue;
      x.globalAlpha = al; x.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.translate(p.x, p.y);
      if (p.streak) { const v = Math.hypot(p.vx, p.vy); x.rotate(Math.atan2(p.vy, p.vx)); x.drawImage(p.im, -s * (1 + v / 260) / 2, -s * 0.16, s * (1 + v / 260), s * 0.32); } else { x.rotate(p.r); x.drawImage(p.im, -s / 2, -s / 2, s, s); }
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; parts = parts.filter(p => p.t < p.life);
  }
  const sparks = (c, col, n, sp, dir, spread, o = {}) => { for (let i = 0; i < n; i++) { const a = (dir == null ? rnd(0, TAU) : dir + rnd(-spread, spread)), v = sp * rnd(0.35, 1.15); P(Object.assign({x: c.x, y: c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 4.2, g: 260, life: rnd(280, 620), s0: rnd(16, 34), s1: 3, im: glow(col), streak: 1}, o)); } };
  const flash = (c, col, s, life = 240, a = 1) => P({x: c.x, y: c.y, s0: s * 0.55, s1: s, e: EO, life, im: glow(col), a, fp: 1.4});
  function ring(c, col, r0, r1, life, w = 16, sq = 1) { const d = {z: 6, p: g => { g.globalCompositeOperation = 'lighter'; g.translate(c.x, c.y); g.scale(1, sq); g.globalAlpha = d.a; g.strokeStyle = col; g.lineWidth = d.w; g.shadowColor = col; g.shadowBlur = 18 * dpr; g.beginPath(); g.arc(0, 0, d.r, 0, TAU); g.stroke(); }}; d.r = r0; d.w = w; d.a = 1; draws.push(d); return tw(life, k => { d.r = mix(r0, r1, k); d.w = mix(w, 0.5, k); d.a = 1 - k * k; }, EO).then(() => { d.dead = 1; }); }
  /* ---------- the cell cut out of its card art ---------- */
  const CUT = {}, imgL = s => new Promise((r, n) => { const i = new Image(); i.onload = () => r(i); i.onerror = n; i.src = s; });
  async function cut(id) {
    if (CUT[id]) return CUT[id];
    return (CUT[id] = (async () => {
      const m = (SVGS[id] || '').match(/<image[^>]*href="(data:[^"]+)"/), im = await imgL(m ? m[1] : artURL(id)); const W = 300, H = Math.round((W * im.height) / im.width), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0, W, H);
      const D = g.getImageData(0, 0, W, H), d = D.data, N = W * H, bg = new Uint8Array(N), q = new Int32Array(N); let qh = 0, qt = 0;
      const push = i => { if (!bg[i]) { bg[i] = 1; q[qt++] = i; } }; for (let i = 0; i < W; i++) { push(i); push((H - 1) * W + i); } for (let j = 0; j < H; j++) { push(j * W); push(j * W + W - 1); }
      const lum = i => d[i * 4] * 0.35 + d[i * 4 + 1] * 0.45 + d[i * 4 + 2] * 0.2; /* backgrounds are flat and dark: grow while the colour changes slowly */
      while (qh < qt) { const i = q[qh++], X = i % W, Y = (i / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = X + a, v = Y + b; if (u < 0 || v < 0 || u >= W || v >= H) continue; const j = v * W + u; if (bg[j]) continue; const df = Math.abs(d[i * 4] - d[j * 4]) + Math.abs(d[i * 4 + 1] - d[j * 4 + 1]) + Math.abs(d[i * 4 + 2] - d[j * 4 + 2]); if (df < 26 && lum(j) < 62) push(j); } }
      const lab = new Int32Array(N); let best = 0, bn = 0, L = 0; /* keep the biggest shape: the cell */
      for (let s = 0; s < N; s++) { if (bg[s] || lab[s]) continue; L++; qh = 0; qt = 0; q[qt++] = s; lab[s] = L; while (qh < qt) { const i = q[qh++], X = i % W; for (const j of [X < W - 1 ? i + 1 : -1, X ? i - 1 : -1, i + W < N ? i + W : -1, i - W]) if (j >= 0 && !bg[j] && !lab[j]) { lab[j] = L; q[qt++] = j; } } if (qt > bn) { bn = qt; best = L; } }
      const row = new Int32Array(H), col = new Int32Array(W); for (let i = 0; i < N; i++) if (lab[i] === best) { row[(i / W) | 0]++; col[i % W]++; }
      const th = 0.10, lo = (a, m) => a.findIndex(v => v > m), hi = (a, m) => a.length - 1 - [...a].reverse().findIndex(v => v > m), mr = Math.max(...row) * th, mc = Math.max(...col) * th; let x0 = lo(col, mc), x1 = hi(col, mc), y0 = lo(row, mr), y1 = hi(row, mr); const ok = bn > N * 0.05 && x1 - x0 > 40 && y1 - y0 > 40 && x1 - x0 < W * 0.985;
      const o = document.createElement('canvas'); if (!ok) { const s = W * 0.8; o.width = o.height = 200; const k = o.getContext('2d'); k.drawImage(c, W * 0.1, H * 0.06, s, s, 0, 0, 200, 200); k.globalCompositeOperation = 'destination-in'; const r = k.createRadialGradient(100, 100, 70, 100, 100, 99); r.addColorStop(0, '#000'); r.addColorStop(1, 'transparent'); k.fillStyle = r; k.fillRect(0, 0, 200, 200); }
      else { for (let i = 0; i < N; i++) { const X = i % W, Y = (i / W) | 0; let n = 0, t = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const j = i + a + b * W; if (X + a < 0 || X + a >= W || j < 0 || j >= N) continue; t++; if (lab[j] === best) n++; } d[i * 4 + 3] = (n / t) * 255; } g.putImageData(D, 0, 0); const p = 5; x0 -= p; y0 -= p; x1 += p; y1 += p; const k0 = (im.width / W) > 1.4 ? 1 : 1; o.width = (x1 - x0) * k0; o.height = (y1 - y0) * k0; o.getContext('2d').drawImage(c, x0, y0, x1 - x0, y1 - y0, 0, 0, o.width, o.height); }
      let r = 0, G = 0, b = 0, n = 0; const e = o.getContext('2d').getImageData(0, 0, o.width, o.height).data; for (let i = 0; i < e.length; i += 28) if (e[i + 3] > 200) { const mx = Math.max(e[i], e[i + 1], e[i + 2]), mn = Math.min(e[i], e[i + 1], e[i + 2]), w = (mx - mn) * mx; r += e[i] * w; G += e[i + 1] * w; b += e[i + 2] * w; n += w; }
      const hx = v => Math.round(cl(v / (n || 1), 0, 255)).toString(16).padStart(2, '0'); return {im: o, col: '#' + hx(r) + hx(G) + hx(b), ok};
    })().catch(() => null));
  }
  function actor(ct, c, size) {
    const o = {z: 3, x: c.x, y: c.y, s: size, sx: 1, sy: 1, r: 0, a: 1, lift: 0, glow: 0, gh: [], ghost: 0, col: ct.col, ct};
    const k = () => o.s / Math.max(ct.im.width, ct.im.height);
    o.p = g => { const w = ct.im.width * k(), h = ct.im.height * k();
      if (o.lift > 0) { g.globalAlpha = 0.34 * o.a; const q = glowShadow(); g.drawImage(q, o.x - w * 0.6, o.y + o.lift * 0.8 - h * 0.35, w * 1.2, h * 1.1); }
      if (o.ghost) { o.gh.unshift({x: o.x, y: o.y, r: o.r, sx: o.sx, sy: o.sy}); if (o.gh.length > 5) o.gh.pop(); g.globalCompositeOperation = 'lighter'; o.gh.forEach((q, i) => { if (!i) return; g.save(); g.globalAlpha = 0.20 * (1 - i / 5) * o.a; g.translate(q.x, q.y); g.rotate(q.r); g.scale(q.sx, q.sy); g.drawImage(ct.im, -w / 2, -h / 2, w, h); g.restore(); }); g.globalCompositeOperation = 'source-over'; }
      if (o.glow > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = o.glow * 0.8 * o.a; g.drawImage(glow(o.gcol || o.col), o.x - w, o.y - h, w * 2, h * 2); g.globalCompositeOperation = 'source-over'; }
      g.globalAlpha = o.a; g.translate(o.x, o.y); g.rotate(o.r); g.scale(o.sx, o.sy); g.drawImage(ct.im, -w / 2, -h / 2, w, h); };
    draws.push(o); return o;
  }
  const glowShadow = () => mkc('shadow', 128, 128, g => { const r = g.createRadialGradient(64, 64, 6, 64, 64, 62); r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  function ribbon(col, w) { const pts = [], d = {z: 2, a: 1, p: g => { if (pts.length < 2) return; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (let i = 1; i < pts.length; i++) { const k = i / pts.length; g.globalAlpha = d.a * k * 0.75; g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); g.moveTo(pts[i - 1].x, pts[i - 1].y); g.lineTo(pts[i].x, pts[i].y); g.stroke(); g.globalAlpha = d.a * k * 0.6; g.strokeStyle = '#fff'; g.lineWidth = w * k * 0.3; g.stroke(); } }}; draws.push(d); return {add: (X, Y) => { pts.push({x: X, y: Y}); if (pts.length > 16) pts.shift(); }, end: () => tw(180, k => { d.a = 1 - k; if (pts.length > 2) pts.shift(); }).then(() => { d.dead = 1; })}; }
  const bez = (a, b, bend, k) => { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, X = mx - (dy / L) * bend, Y = my + (dx / L) * bend, u = 1 - k; return {x: u * u * a.x + 2 * u * k * X + k * k * b.x, y: u * u * a.y + 2 * u * k * Y + k * k * b.y}; };
  function shot(im, a, b, o = {}) { /* one flying object with a light trail */ const q = Object.assign({d: 300, bend: 0, s: 30, delay: 0, col: '#fff', w: 9, r: null, vr: 0, e: k => Math.pow(k, 1.6), add: 0, s1: null}, o), rb = q.w ? ribbon(q.col, q.w) : null, d = {z: 4, on: 0, p: g => { if (!d.on) return; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(glow(q.col), d.x - d.s, d.y - d.s, d.s * 2, d.s * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.translate(d.x, d.y); g.rotate(d.r); const h = (d.s * im.height) / im.width; g.drawImage(im, -d.s / 2, -h / 2, d.s, h); }}; d.s = q.s; draws.push(d);
    return tw(q.d, k => { const c = bez(a, b, q.bend, k); d.on = 1; d.x = c.x; d.y = c.y; d.s = q.s1 == null ? q.s : mix(q.s, q.s1, k); d.r = q.r == null ? q.vr * k : q.r === 'path' ? Math.atan2(bez(a, b, q.bend, Math.min(1, k + 0.03)).y - c.y, bez(a, b, q.bend, Math.min(1, k + 0.03)).x - c.x) : q.r; rb && rb.add(c.x, c.y); }, q.e, q.delay).then(() => { d.dead = 1; rb && rb.end(); }); }
  /* ---------- small helpers on the real cards ---------- */
  const tile = el => (el && el.querySelector && el.querySelector('.tile')) || el, art = el => el && el.querySelector && el.querySelector('.t-art img');
  const aM = (el, kf, d, o = {}) => el && el.animate(kf, Object.assign({duration: Math.max(1, d * S.slow * (FX.speed() || 1)), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'none'}, o));
  const artC = (el, r) => { const a = art(el); return a ? FX.R(a) : r; };
  const leave = (el, ms) => { const a = art(el); return a && aM(a, [{filter: 'none', opacity: 1}, {filter: 'brightness(.16) saturate(.6) blur(5px)', opacity: 1, offset: 0.16}, {filter: 'brightness(.16) saturate(.6) blur(5px)', opacity: 1, offset: 0.86}, {filter: 'none', opacity: 1}], ms, {easing: 'linear'}); };
  let dirV = {x: 0, y: -1}, lastCol = '#FF7A5C';
  const pre = (a, b, col) => { const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1; dirV = {x: dx / L, y: dy / L}; lastCol = col; dim.a = a; dim.b = b; dim.to = 1; };
  const post = () => { setTimeout(() => { if (dim.to) dim.to = 0; }, 260 * S.slow); };
  const edge = (a, b, k = 0.40) => { const v = dirV, m = Math.abs(v.y) > Math.abs(v.x) ? b.h * k : b.w * k; return {x: b.x - v.x * m, y: b.y - v.y * m}; };
  /* spheres in a row, inked like the card art: used for pseudopods */
  function tube(pts, r0, r1, col, g, upto) { const n = Math.max(1, Math.floor(pts.length * upto)); for (const [k, c, ox] of [[1.0, INK, 0], [0.80, shade(col, 0.72), 0], [0.66, col, -0.10], [0.26, 'rgba(255,255,255,.55)', -0.34]]) { g.fillStyle = c; for (let i = 0; i < n; i++) { const q = pts[i], r = mix(r0, r1, i / pts.length) * (i > n - 4 ? 1.18 : 1); g.beginPath(); g.arc(q.x + ox * r, q.y + ox * r, r * k, 0, TAU); g.fill(); } } }
  const pore = (b, n, col) => { for (let i = 0; i < n; i++) { const c = {x: b.l + b.w * rnd(0.18, 0.82), y: b.t + b.h * rnd(0.12, 0.5)}, r = rnd(6, 11), d = {z: 5, k: 0, a: 1, p: g => { g.globalAlpha = d.a; g.translate(c.x, c.y); g.scale(d.k, d.k); g.fillStyle = '#0a0716'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.lineWidth = 3; g.shadowColor = col; g.shadowBlur = 10 * dpr; g.stroke(); }}; draws.push(d); tw(160, k => { d.k = k; }, BACK, i * 30).then(() => wait(170)).then(() => tw(200, k => { d.a = 1 - k; })).then(() => { d.dead = 1; }); } };

  /* ---------- moves ---------- */
  async function leap(ct, a, b, size, o = {}) { /* the cell swells out of its frame and jumps; returns the actor at contact */
    const c0 = o.from || a, ac = actor(ct, c0, size * 0.82), end = o.end || edge(a, b), ang = Math.atan2(end.y - c0.y, end.x - c0.x); ac.gcol = o.col;
    await tw(o.up || 150, k => { ac.s = size * mix(0.82, 1.22, BACK(k)); ac.lift = 34 * k; ac.x = c0.x - dirV.x * 16 * Math.sin(k * 3.14); ac.y = c0.y - dirV.y * 16 * Math.sin(k * 3.14); ac.glow = 0.55 * k; });
    ac.ghost = 1; const rb = ribbon(o.col || ct.col, size * 0.30), bend = o.bend == null ? (b.x >= a.x ? -1 : 1) * 38 : o.bend;
    await tw(o.fly || 170, k => { const q = bez(c0, end, bend, k); ac.x = q.x; ac.y = q.y; const s = Math.sin(k * 3.14) * 0.20; ac.r = ang; ac.sx = 1 + s; ac.sy = 1 - s; ac.lift = 34 * (1 - k * 0.7); rb.add(q.x, q.y); ac.r *= Math.sin(k * 3.14) * 0.15; }, EI); rb.end(); ac.ghost = 0; ac.gh = []; ac.home = c0; ac.size = size; return ac; }
  const back = (ac, ms = 260) => { const s = {x: ac.x, y: ac.y, s: ac.s}; return tw(ms, k => { ac.x = mix(s.x, ac.home.x, k); ac.y = mix(s.y, ac.home.y, k); ac.s = mix(s.s, ac.size * 0.82, k); ac.lift = 14 * (1 - k); ac.glow = 0.3 * (1 - k); ac.sx = ac.sy = 1; ac.a = k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1; }, EIO).then(() => { ac.dead = 1; }); };
  const squash = (ac, d = 110) => { const h = Math.abs(dirV.y) > Math.abs(dirV.x); return tw(d, k => { const q = Math.sin(k * 3.14) * 0.24; ac.sx = 1 + (h ? q : -q); ac.sy = 1 + (h ? -q : q); }); };

  async function phago(A, B, a, b, ct) {
    const col = ct.col; pre(a, b, '#FF9A4A'); leave(A, 1120); const sz = Math.max(96, a.w * 0.96), dn = b.y < a.y ? -1 : 1, end = {x: mix(a.x, b.x, 0.88), y: b.y - dn * (b.h * 0.5 + sz * 0.42)}; const ac = await leap(ct, a, b, sz, {from: artC(A, a), col, end, up: 150, fly: 170}); squash(ac, 160);
    const N = 34, rl = b.w * 0.66, rh = b.h * 0.60, path = s => { const p = []; for (let i = 0; i < N; i++) { const k = i / (N - 1); const an = mix(0.30, 3.05, k); p.push({x: b.x + s * Math.sin(an) * rl * mix(0.8, 1, Math.min(1, k * 3)), y: b.y - dn * Math.cos(an) * rh, k}); } const st0 = {x: ac.x + s * sz * 0.26, y: ac.y + dn * sz * 0.2}; const q0 = p[0], br = []; for (let i = 0; i < 9; i++) br.push({x: mix(st0.x, q0.x, i / 9), y: mix(st0.y, q0.y, i / 9)}); p.unshift(...br); return p; };
    const d = {z: 2.6, u: 0, a: 1, t: 0, p: (g, dt) => { d.t += dt; g.globalAlpha = d.a; for (const s of [-1, 1]) { const P0 = path(s).map((q, i) => ({x: q.x + Math.sin(d.t / 70 + i * 0.7) * 1.8 * s, y: q.y + Math.cos(d.t / 80 + i * 0.6) * 1.6})); tube(P0, 19, 11, col, g, d.u); } }}; draws.push(d);
    await tw(230, k => { d.u = k; }, EIO); stop(35);
    const m = {z: 5, a: 0, h: 0, p: g => { const w = b.w + 26, h = b.h + 26; g.globalAlpha = m.a; const q = g.createRadialGradient(b.x, b.y, 10, b.x, b.y, h * 0.62); q.addColorStop(0, hexA('#FFB04A', 0.75 * m.h)); q.addColorStop(0.7, hexA(col, 0.40)); q.addColorStop(1, hexA(col, 0.85)); g.fillStyle = q; g.beginPath(); g.roundRect(b.x - w / 2, b.y - h / 2, w, h, B.classList.contains('slot') ? 46 : w / 2); g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.45)'; g.stroke(); }}; draws.push(m); tw(120, k => { m.a = k; });
    aM(tile(B), [{transform: 'none'}, {transform: 'scale(.88,.92)', offset: 0.3}, {transform: 'scale(.97)', offset: 0.55}, {transform: 'scale(.85,.9)', offset: 0.75}, {transform: 'none'}], 420); tw(280, k => { m.h = Math.abs(Math.sin(k * 5.2)); }); for (let i = 0; i < 16; i++) P({x: b.x + rnd(-0.4, 0.4) * b.w, y: b.y + rnd(-0.2, 0.4) * b.h, vy: rnd(-90, -30), life: rnd(300, 620), s0: rnd(8, 20), s1: 4, im: bead('#ffb648', '#a34a10'), add: 0, delay: rnd(0, 200)});
    await wait(250); tw(200, k => { m.a = 1 - k; }).then(() => { m.dead = 1; }); tw(230, k => { d.u = 1 - k; d.a = 1 - k * k; }, EI).then(() => { d.dead = 1; }); wait(90).then(() => back(ac, 280)); }
  let netC = {};
  async function net(A, B, a, b, ct) {
    /* the neutrophil stays on its card: it swells, then the NET shoots out of it */
    const col = '#bfe9ff'; pre(a, b, '#a8e4ff'); const mid = artC(A, a); aM(tile(A), [{transform: 'none'}, {transform: 'scale(.93)', offset: 0.35}, {transform: 'scale(1.09)', offset: 0.62}, {transform: 'none'}], 380); await wait(150); flash(mid, col, 190, 260); sparks(mid, '#ff9fc4', 8, 300, Math.atan2(dirV.y, dirV.x), 0.7);
    /* a NET is a tangle of DNA fibres, not a spider web: crossing curved strands with granule proteins on them */
    const S1 = [...Array(30)].map(() => { const p = () => { const an = rnd(0, TAU), r = Math.sqrt(rnd(0.10, 1)); return [Math.cos(an) * r, Math.sin(an) * r]; }; return [p(), p(), p(), p(), rnd(1.4, 3.4), rnd(0, 6)]; }), gr0 = [...Array(15)].map(() => { const q = S1[(Math.random() * 30) | 0]; return [(q[0][0] + 3 * q[1][0] + 3 * q[2][0] + q[3][0]) / 8, (q[0][1] + 3 * q[1][1] + 3 * q[2][1] + q[3][1]) / 8, rnd(9, 15)]; });
    const pk = bead('#ff7fae', '#8a1f4a'), W0 = b.w * 0.68, H0 = b.h * 0.60, M = 16, key = [Math.round(W0), Math.round(H0), dpr.toFixed(2)].join();
    if (netC.key !== key) {
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.ceil((W0 + M) * 2 * dpr); c.height = Math.ceil((H0 + M) * 2 * dpr);
      const one = q => { g.beginPath(); g.moveTo(q[0][0] * W0, q[0][1] * H0); g.bezierCurveTo(q[1][0] * W0, q[1][1] * H0, q[2][0] * W0, q[2][1] * H0, q[3][0] * W0, q[3][1] * H0); g.stroke(); };
      g.scale(dpr, dpr); g.translate(W0 + M, H0 + M); g.lineCap = 'round'; g.globalAlpha = 0.5; g.strokeStyle = INK; S1.forEach(q => { g.lineWidth = q[4] + 3; one(q); });
      g.globalAlpha = 0.95; g.strokeStyle = col; g.shadowColor = '#69c8ff'; g.shadowBlur = 12 * dpr; S1.forEach(q => { g.lineWidth = q[4]; one(q); }); g.shadowBlur = 0;
      gr0.forEach(q => g.drawImage(pk, q[0] * W0 - q[2] / 2, q[1] * H0 - q[2] / 2, q[2], q[2])); netC = {key, c};
    }
    const im = netC.c, mx = Math.random() < 0.5 ? -1 : 1, my = Math.random() < 0.5 ? -1 : 1, d = {z: 5, k: 0, x: mid.x, y: mid.y, a: 1, rot: 0, tight: 1, t: 0, p: (g, dt) => { d.t += dt / 260; const s = d.k * d.tight, w = 0.02 * Math.sin(d.t * 2); g.translate(d.x, d.y); g.rotate(d.rot); g.scale(mx * s * (1 + w), my * s * (1 - w)); g.globalAlpha = d.a; g.drawImage(im, -W0 - M, -H0 - M, (W0 + M) * 2, (H0 + M) * 2); }}; draws.push(d);
    await tw(270, k => { const q = bez(mid, b, 24, k); d.x = q.x; d.y = q.y; d.k = mix(0.12, 1, EO(k)); d.rot = (1 - k) * 0.9; }, EO); stop(40); aM(tile(B), [{transform: 'none'}, {transform: 'scale(.91)', offset: 0.35}, {transform: 'scale(.95)', offset: 0.8}, {transform: 'none'}], 520); tw(120, k => { d.tight = 1 - 0.2 * k; }, BACK); await wait(100); wait(300).then(() => tw(280, k => { d.a = 1 - k; })).then(() => { d.dead = 1; }); }
  /* ---------- public hooks ---------- */
  /* only the macrophage family has a new attack; every other cell and Pathogen keeps its own */
  const isNeu = A => /neutrophil/i.test((CARDL.find(c => c.id === A.dataset.id) || {}).name || '');
  const can = (e, A) => use() && !!A && !A.classList.contains('k-P') && e.fam !== 'pd' && (e.fam ? e.fam === 'sq' : A.dataset.lin === 'M');
  async function atk(e, A, B) {
    const a = FX.R(A), b = FX.R(B), ct = await cut(A.dataset.id); if (!ct) return; wake(); await (isNeu(A) ? net(A, B, a, b, ct) : phago(A, B, a, b, ct)); post(); }
  async function kill(el, t, c, pd) {
    wake(); const ct = await cut(el.dataset.id), ar = artC(el, c), sz = Math.max(90, c.w * 0.9), col = pd ? '#ff6b57' : ct ? ct.col : '#F06A98'; if (!ct) return false; const w = ct.im.width, h = ct.im.height, m = sz / Math.max(w, h);
    if (pd) { /* lysis: the pathogen swells, cracks and bursts into pieces of itself */ const ac = actor(ct, ar, sz); art(el) && (art(el).style.opacity = 0); aM(t, [{opacity: 1}, {opacity: 1, offset: 0.35}, {opacity: 0, transform: 'scale(.94)'}], 420, {fill: 'forwards'}); ac.gcol = '#ff5a3a'; await tw(210, k => { ac.s = sz * (1 + 0.32 * k + Math.sin(k * 40) * 0.03); ac.glow = k; }, EI); stop(70); ac.dead = 1; flash(ar, '#fff', 300, 200); flash(ar, '#ff6b57', 420, 420); ring(ar, '#ff8a6a', 30, 210, 460, 26); sparks(ar, '#ffb08a', 26, 760); el.style.visibility = 'hidden';
      for (let i = 0; i < 16; i++) { const an = (i / 16) * TAU + rnd(-0.2, 0.2), S0 = rnd(26, 46), q = document.createElement('canvas'); q.width = q.height = 48; const g = q.getContext('2d'); g.beginPath(); for (let j = 0; j < 5; j++) { const A0 = (j / 5) * TAU, R1 = rnd(13, 23); g.lineTo(24 + Math.cos(A0) * R1, 24 + Math.sin(A0) * R1); } g.closePath(); g.clip(); g.drawImage(ct.im, 24 - w * 0.5 - Math.cos(an) * w * 0.26, 24 - h * 0.5 - Math.sin(an) * h * 0.26); const v = rnd(240, 520); P({x: ar.x + Math.cos(an) * 26, y: ar.y + Math.sin(an) * 26, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 90, g: 760, drag: 1.4, life: rnd(560, 900), s0: S0 * 1.3, s1: S0 * 0.7, vr: rnd(-9, 9), im: q, add: 0, fp: 0.35}); } for (let i = 0; i < 6; i++) P({x: ar.x + rnd(-40, 40), y: ar.y + rnd(-30, 30), life: 800, s0: 80, s1: 190, im: puff('#7a2a2a'), add: 0, a: 0.8}); return wait(260); }
    /* apoptosis: the cell greys, shrinks and buds into round bodies cut from its own art, which float up and fade */
    const ac = actor(ct, ar, sz); art(el) && (art(el).style.opacity = 0); aM(t, [{filter: 'none', opacity: 1}, {filter: 'grayscale(1) brightness(.7)', opacity: 1, offset: 0.45}, {filter: 'grayscale(1) brightness(.5)', opacity: 0, transform: 'scale(.93)'}], 620, {fill: 'forwards'}); await tw(240, k => { ac.s = sz * (1 - 0.24 * k); ac.sx = 1 + Math.sin(k * 26) * 0.045; ac.sy = 1 - Math.sin(k * 26) * 0.045; }, EIO); ac.dead = 1; el.style.visibility = 'hidden';
    for (let i = 0; i < 17; i++) { const an = rnd(0, TAU), rr = Math.sqrt(Math.random()) * 0.40, r0 = rnd(15, 25), q = document.createElement('canvas'); q.width = q.height = 64; const g = q.getContext('2d'), z = r0 * 1.0; g.fillStyle = INK; g.beginPath(); g.arc(32, 32, 31, 0, TAU); g.fill(); g.save(); g.beginPath(); g.arc(32, 32, 28, 0, TAU); g.clip(); const f = 32 / r0 * m; g.drawImage(ct.im, 32 - (w / 2 + Math.cos(an) * rr * w) * f, 32 - (h / 2 + Math.sin(an) * rr * h) * f, w * f, h * f); g.restore(); const y = g.createRadialGradient(22, 20, 2, 32, 32, 30); y.addColorStop(0, 'rgba(255,255,255,.7)'); y.addColorStop(0.35, 'rgba(255,255,255,0)'); y.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = y; g.beginPath(); g.arc(32, 32, 28, 0, TAU); g.fill(); const D = rr * sz * 0.76; P({x: ar.x + Math.cos(an) * D, y: ar.y + Math.sin(an) * D, vx: Math.cos(an) * rnd(60, 190), vy: Math.sin(an) * rnd(60, 190) - 30, g: -110, drag: 2.6, life: rnd(560, 980), s0: r0 * 2, s1: r0 * 0.8, r: 0, vr: rnd(-1.4, 1.4), im: q, add: 0, fp: 0.5}); } flash(ar, col, 170, 420, 0.7); return wait(260); }
  const use = () => S.on && FX.speed() && !FX.isRM();
  return {S, use, can, atk, kill, cut, CUT, pre: ids => ids.forEach(cut)};
})();

window.FX2=FX2;
/* v58: end screens of the quick duels, cards to unlock by lineage, labels of the new effects. Works on both pages.
   Storage tcg_v58 = {beat: {card id: times destroyed}, arm: {T, M, B: destroyed per lineage}, vet: 1 = played before v58, nothing is locked}. */
(() => {
  const KEY = 'tcg_v58', FR = () => typeof LANG !== 'undefined' && LANG === 'fr', T = (e, f) => (FR() ? f : e);
  let mem = null;
  const load = () => { let o; try { o = JSON.parse(localStorage.getItem(KEY)); if (!o) throw 0; } catch (e) { o = mem || {vet: 1}; } o.beat = o.beat || {}; o.arm = o.arm || {}; return o; };
  const save = o => { mem = o; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
  const name = n => (typeof tr === 'function' ? tr(n) : n);
  /* one track per lineage: what you destroy counts for the lineage of the deck you play */
  const LIN = {
    T: [() => T('T cells and NK cells', 'Cellules T et NK'), '#5AA9E6', ['NK cell', 'Th17 cell', 'IL-17', 'Tissue-resident CD8 T cell', 'Checkpoint inhibitor', 'Naive Treg', 'Treg cell', 'Activated NK cell', 'Anti-CD3', 'Gamma-delta T cell', 'Perforin', 'ILC3', 'NKT cell', 'CD56bright NK cell', 'Epithelial niche', 'CD69 retention', 'Memory-like NK cell', 'Ki67'], () => T('a T cell deck', 'un deck de cellules T')],
    M: [() => T('Myeloid cells', 'Cellules myéloïdes'), '#F06A98', ['Mast cell', 'Plasmacytoid DC', 'IFN-a/b', 'Eosinophil', 'CCL2 (MCP-1)', 'G-CSF', 'IL-18', 'IL-23', 'TGF-b', 'Methotrexate', 'Fibrosis', 'CXCL12', 'Bone marrow transplant'], () => T('a Myeloid deck', 'un deck myéloïde')],
    B: [() => T('B cells', 'Cellules B'), '#A78BFA', ['Tfh cell', 'IL-4', 'Germinal center B cell', 'BAFF', 'Th2 cell', 'IgE', 'CD40L', 'IgA', 'IL-5', 'ILC2', 'Somatic hypermutation boost', 'S1P'], () => T('a B cell deck', 'un deck de cellules B')]};
  const WHERE = {}; for (const l in LIN) LIN[l][2].forEach((n, i) => (WHERE[n] = [l, i]));
  const linOf = () => { const k = LASTDK[0], L = FIXEDDECKS[k] ? fixedList(k) : k ? deckFor(k) : [], n = {T: 0, M: 0, B: 0}; for (const c of L) if (c.cat === 'Cell') n[/^Myeloid/.test(c.lin) ? 'M' : /^B cell/.test(c.lin) ? 'B' : 'T']++; return Object.keys(n).sort((a, b) => n[b] - n[a])[0]; };
  const step = i => 2 + 3 * i, opened = n => { let i = 0; while (n >= step(i)) i++; return i; };
  
/* v75: a card can go in a custom deck only if the player has it: campaign collection,
   a card of one of the decks they can play, or a card won in the In vitro lab. */
window.own75 = (() => {
  let cache = null, stamp = '';
  const build = () => {
    const s = new Set();
    try { for (const n of SAVE24.owned) s.add(n); } catch (e) {}
    try { for (const k of PLAYDECKS()) for (const n of Object.keys(FIXEDDECKS[k] || {})) s.add(n); } catch (e) {}
    try { for (const k of PLAYDECKS()) { const L = LEADERKEY[k]; if (L) s.add(L); } } catch (e) {}
    try { const X = {'Type 2 lungs': ['IL-4', 'Mast cell', 'Anaphylaxis'], 'B/Th2/Tfh': ['Opsonization'], 'T resident memory': ['Lassa virus']}; for (const k of PLAYDECKS()) for (const n of X[k] || []) s.add(n); } catch (e) {} // v79
    try { for (const id of Object.values(RARE_LAB)) { const c = CARDS_RAW.find(x => x.id === id); if (c && rareOwned(id)) s.add(c.name); } } catch (e) {}
    return s;
  };
  return c => {
    if (!c) return true;
    let st = '';
    try { st = (SAVE24.owned ? SAVE24.owned.size : 0) + '|' + PLAYDECKS().join(','); } catch (e) {}
    if (!cache || st !== stamp) { cache = build(); stamp = st; }
    return cache.has(c.name);
  };
})();
window.lockOwn75 = c => {
  const fr = typeof LANG !== 'undefined' && LANG === 'fr';
  if (!c || own75(c)) return '';
  return fr ? 'Pas encore débloquée : gagnez-la dans la campagne, au labo ou avec un deck' : 'Not unlocked yet: win it in the campaign, in the lab or with a deck';
};
/* used by the quick duel deck builder: '' = usable, else why the card is locked */
  window.lock58 = c => {
    const ow = window.lockOwn75 ? lockOwn75(c) : ''; if (ow) return ow; // v75: only unlocked cards
    const w = c && WHERE[c.name]; if (!w) return '';
    const o = load(); if (o.vet) return '';
    const v = o.arm[w[0]] || 0, need = step(w[1]); if (v >= need) return '';
    const k = need - v; return T(`${k} more kill${k > 1 ? 's' : ''} with ${LIN[w[0]][3]()}`, `Encore ${k} élimination${k > 1 ? 's' : ''} avec ${LIN[w[0]][3]()}`);
  };
  /* what happened in this duel; kept in p.used so that undo keeps it right */
  const note = (k, v) => { G.p[0].used[k] = v; };
  const oD = destroy; destroy = function (g, inst, by, src) { if (g === G && inst.owner === 1 && isPD(inst.c) && !inst.fl.inert && G.p[1].pd.includes(inst)) note('beat', (g.p[0].used.beat || []).concat(inst.c.id)); return oD(g, inst, by, src); };
  const oB = beginTurn; beginTurn = function (g, pi) { if (g === G) { const p = g.p[pi]; if (pi === 0) { const lost = Math.max(0, p.ap + apRamp(p.turn + 1) - MAXAP); if (lost && p.turn) note('lost', (p.used.lost || 0) + lost); if (p.im.some(x => x.c.leader)) note('ldr', 1); } else if (g.p[0].turn && !g.p[0].im.length) note('open', (g.p[0].used.open || 0) + 1); } return oB(g, pi); };
  const quick = () => !NET && !HOT && CFG.m24 == null && CFG.s24 == null && !CFG.run && CFG.mission == null && !CFG.tutorial && !CFG.cfg;
  const hint = g => { const u = g.p[0].used, L = LASTDK[0] && LEADERKEY[LASTDK[0]], b = v => '<b>' + v + '</b>';
    if ((u.open || 0) >= 2) return T(`Your board had no immune cell on ${b(u.open)} enemy turns, so your Host was open. Keep at least one cell in play.`, `Votre plateau n'avait aucune cellule immunitaire pendant ${b(u.open)} tours ennemis : votre hôte était exposé. Gardez au moins une cellule en jeu.`);
    if ((u.lost || 0) >= 3) return T(`You lost ${b(u.lost + ' AP')} above the limit of 8. Spend some before your next turn starts.`, `Vous avez perdu ${b(u.lost + ' PA')} au-dessus de la limite de 8. Dépensez-en avant votre tour suivant.`);
    if (L && !u.ldr && !g.p[0].im.some(x => x.c.leader) && leadCard(L) && leadCard(L).from) return T(`Your Leader, ${b(esc(L))}, never came into play. It evolves from ${b(esc(leadCard(L).from[0]))}.`, `Votre Leader, ${b(esc(name(L)))}, n'est jamais entré en jeu. Il évolue de : ${b(esc(name(leadCard(L).from[0])))}.`);
    const k = Math.max(1, winOf(g, 0) - g.p[0].kills); return T(`You were ${b(k + (k > 1 ? ' kills' : ' kill'))} away from winning.`, `Il vous manquait ${b(k + (k > 1 ? ' éliminations' : ' élimination'))} pour gagner.`); };
  const oH = overHTML; overHTML = function () {
    if (!quick()) return oH();
    const w = G.over[0], win = w === 0, u = G.p[0].used, beat = u.beat || [], col = load();
    const fresh = beat.filter((id, i) => !col.beat[id] && beat.indexOf(id) === i), ln = linOf(), v0 = col.arm[ln] || 0;
    if (!u.saved58) { beat.forEach(id => { col.beat[id] = (col.beat[id] || 0) + 1; if (window.markSeen) markSeen(id); }); col.arm[ln] = v0 + beat.length; save(col); u.saved58 = 1; }
    const v = col.arm[ln] || 0, won = []; if (!col.vet) for (let i = opened(v0); i < opened(v); i++) if (LIN[ln][2][i]) won.push(LIN[ln][2][i]);
    let show = beat.filter((id, i) => beat.indexOf(id) === i).slice(0, 4).map(id => [id, fresh.includes(id) ? 1 : 0, col.beat[id]]);
    if (!show.length) { const best = (win ? G.p[0].im : w === 1 ? G.p[1].pd.concat(G.p[1].im) : []).map(x => x.c).sort((a, b) => b.tier - a.tier)[0]; if (best) show = [[best.id, 0, 0]]; }
    const n = show.length, fan = show.map(([id, nw, k], i) => `<figure style="--r:${n > 2 ? [-2.5, 2, 1.5, -2][i] : (i - (n - 1) / 2) * 4}deg;--d:${i * 90}ms"><img src="${cardURL(id)}" alt="${esc(name((CBYID[id] || {}).name || ''))}">${k ? `<figcaption class="${nw ? 'nw' : ''}">${nw ? T('New', 'Nouveau') : '×' + k}</figcaption>` : ''}</figure>`).join('');
    const why = w < 0 ? '' : {host: win ? T('The enemy Host reached 0.', "L'hôte adverse est tombé à 0.") : T('Your Host reached 0.', 'Votre hôte est tombé à 0.'), kills: win ? T(`You destroyed ${G.p[0].kills} Pathogens and Diseases.`, `Vous avez détruit ${G.p[0].kills} pathogènes et maladies.`) : T(`The enemy destroyed ${G.p[1].kills} of yours.`, `L'adversaire a détruit ${G.p[1].kills} des vôtres.`), cap: T('Turn limit reached.', 'Limite de tours atteinte.')}[G.over[1]] || '';
    let row = ''; if (beat.length && !col.vet) { const i = opened(v), nx = LIN[ln][2][i], lo = i ? step(i - 1) : 0, hi = step(i), dots = nx ? [...Array(hi - lo)].map((_, k) => `<i class="${k < v - lo ? (k >= v0 - lo ? 'on nw' : 'on') : ''}"></i>`).join('') : ''; row = `<div class="ar" style="--c:${LIN[ln][1]}"><b>${LIN[ln][0]()}</b><span class="dt">${dots}</span><small>${nx ? T(`${hi - v} more for the next card`, `encore ${hi - v} pour la prochaine carte`) : T('complete', 'complet')}</small></div>`; }
    const un = won.length ? `<div class="un">${won.slice(0, 2).map(x => `<img src="${cardURL(C[x].id)}" alt="">`).join('')}<p><b>${won.map(x => esc(name(x))).join(T(' and ', ' et '))}</b> ${won.length > 1 ? T('unlocked for your decks', 'débloquées pour vos decks') : T('unlocked for your decks', ': carte débloquée pour vos decks')}</p></div>` : '';
    const got = beat.length ? `<h3>${fresh.length ? T(fresh.length + (fresh.length > 1 ? ' new cards' : ' new card') + ' in your collection', fresh.length + (fresh.length > 1 ? ' nouvelles cartes' : ' nouvelle carte') + ' dans votre collection') : T('Added to your collection', 'Ajouté à votre collection')}</h3>` : '';
    return `<div class="ov2 ${win ? 'win' : 'lose'}"><div class="fan n${n}">${fan}</div><div class="tx"><h2>${w < 0 ? T('Draw.', 'Match nul.') : win ? T('You win!', 'Victoire !') : T('You lose.', 'Défaite.')}</h2><p class="wy">${why}</p>${win ? '' : `<p class="hi">${hint(G)}</p>`}${got}${row}${un}<div class="bt"><button class="btn-primary" data-e2="next">${T('Next duel', 'Duel suivant')}</button><button class="btn-outline" data-e2="re">${T('Rematch', 'Revanche')}</button><button class="btn-outline" data-act="tomenu">Menu</button></div></div></div>`;
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-e2]'); if (!b) return; e.stopPropagation(); if (b.dataset.e2 === 'next') { const o = PLAYDECKS().filter(k => k !== LASTDK[1]); CFG.ai = o[Math.floor(Math.random() * o.length)]; } else if (LASTDK[1]) { CFG.you = LASTDK[0]; CFG.ai = LASTDK[1]; } newGameFromCfg(); }, true);
  /* short label over a card or a Host when one of the new effects lands */
  window.lab58 = (k, txt) => {
    const fx = document.getElementById('fx'), stg = document.getElementById('stage'), hst = k === 'me' || k === 'opp', el = hst ? document.querySelector('#z-' + k + ' > :first-child') : typeof sEl === 'function' ? sEl(k) : null; if (!fx || !stg) return;
    const r = el ? stageRect(stg, el) : {x: 720, y: k === 'me' ? 560 : 300, h: 0}, d = document.createElement('div'); d.className = 'lab58'; d.textContent = (hst ? (k === 'me' && !HOT ? T('You', 'Vous') : HOT || NET ? G.names[k === 'me' ? ME : 1 - ME] : window.STORYAI || T('AI', 'IA')) + T(': ', '\u00a0: ') : '') + (/AP$/.test(txt) ? txt.replace(/AP$/, T('AP', 'PA')) : name(txt)); d.style.left = r.x + 'px'; d.style.top = r.y + 'px'; fx.append(d); if (hst) d.style.left = Math.max(r.x, d.offsetWidth / 2 + 14) + 'px'; setTimeout(() => d.remove(), 1500);
  };
  const st = document.createElement('style'); st.textContent = `.lab58{position:absolute;translate:-50% -50%;padding:8px 20px;border-radius:24px;background:#14193A;border:2px solid #FFD35A;color:#fff;font:800 24px var(--font-display,system-ui);white-space:nowrap;z-index:60;pointer-events:none;animation:lab58 1.5s both}@keyframes lab58{0%{opacity:0;scale:.5}15%{opacity:1;scale:1.12}25%{scale:1}80%{opacity:1}100%{opacity:0;translate:-50% -90%}}
.chip.c58{background:#3a3f63;color:#fff}.chip.c58.go{background:var(--action,#FFD35A);color:#241a00}.slot.exh58 .t-art img{filter:grayscale(.85) brightness(.75)}
.ov2{position:absolute;inset:0;z-index:var(--z-over);display:grid;grid-template-columns:690px 1fr;align-items:center;color:#fff;background:linear-gradient(90deg,rgba(6,9,26,.80),rgba(6,9,26,.93) 50%)}
.ov2 .fan{display:flex;flex-wrap:wrap;gap:30px 28px;justify-content:center;align-content:center;padding-left:50px}.ov2 figure{position:relative;margin:0;width:285px;rotate:var(--r);animation:ov2in .5s cubic-bezier(.2,1.2,.3,1) var(--d) both}.ov2 .n1 figure{width:360px}.ov2 .n3 figure,.ov2 .n4 figure{width:214px}.ov2 figure img{display:block;width:100%;border-radius:16px;box-shadow:0 24px 50px rgba(0,0,0,.6)}.ov2.lose figure img{filter:saturate(.75) brightness(.85)}
.ov2 figcaption{position:absolute;left:50%;bottom:-19px;translate:-50% 0;padding:5px 18px;border-radius:20px;background:#22305c;font:800 22px var(--font-display);white-space:nowrap}.ov2 figcaption.nw{background:var(--action);color:#241a00}@keyframes ov2in{from{opacity:0;scale:.6}to{opacity:1;scale:1}}
.ov2 .tx{padding:0 90px 0 20px}.ov2 h2{margin:0;font:800 84px/1 var(--font-display)}.ov2.win h2{color:var(--action)}.ov2 p{margin:10px 0 0;font-size:21px;line-height:1.4;color:#d5dcf2;text-align:left}.ov2 .hi{margin-top:18px;font-size:23px;color:#fff}.ov2 .hi b{color:var(--action)}.ov2 h3{margin:30px 0 10px;font:800 24px var(--font-display)}
.ov2 .ar{display:grid;grid-template-columns:auto auto 1fr;gap:16px;align-items:center;min-height:40px;font-size:18px}.ov2 .ar b{color:var(--c)}.ov2 .dt{display:flex;gap:7px}.ov2 .dt i{width:18px;height:18px;border-radius:50%;border:2px solid var(--c)}.ov2 .dt i.on{background:var(--c)}.ov2 .dt i.nw{animation:ov2in .4s .7s both}.ov2 .ar small{font-size:16px;color:#aab6d6}
.ov2 .un{display:flex;gap:14px;align-items:center;margin-top:20px}.ov2 .un img{width:92px;border-radius:8px;box-shadow:0 0 0 3px var(--action),0 8px 22px rgba(0,0,0,.5)}.ov2 .un p{margin:0}.ov2 .un b{color:#fff}
.ov2 .bt{display:flex;gap:14px;margin-top:36px}.ov2 .bt button{height:60px;padding:0 30px;border-radius:30px;font-size:20px}.ov2 .bt .btn-primary{font-size:25px;padding:0 42px}
html.phone .ov2{grid-template-columns:600px 1fr}html.phone .ov2 .tx{padding:0 30px 0 10px}html.phone .ov2 p,html.phone .ov2 .hi{font-size:30px;line-height:1.3}html.phone .ov2 h3{font-size:32px;margin:22px 0 8px}html.phone .ov2 .ar{font-size:27px;grid-template-columns:auto 1fr}html.phone .ov2 .ar small{font-size:25px;grid-column:1/3}html.phone .ov2 .dt i{width:24px;height:24px}html.phone .ov2 figcaption{font-size:30px}html.phone .ov2 .bt{margin-top:26px}html.phone .ov2 .bt button{height:100px;border-radius:50px;font-size:31px}html.phone .ov2 .bt .btn-primary{font-size:36px}html.phone .lab58{font-size:34px}
@media(prefers-reduced-motion:reduce){.ov2 figure,.ov2 i,.lab58{animation:none!important}}`; document.head.append(st);
})();

// HUD round 2 (bench board): small text changes after each paint. Off = remove the class and paint again.
(function () {
  const H = document.documentElement;
  const fr = () => typeof LANG !== 'undefined' && LANG === 'fr';
  function run() {
    if (!H.classList.contains('hud59') || typeof G === 'undefined' || !G) return;
    const B = document.querySelector('#board.bench');
    if (!B) return;
    const aip = document.getElementById('aip'), on = B.classList.contains('aipon') && aip && aip.offsetParent !== null || (aip && aip.innerHTML);
    // AI name and level in the Host box
    const lv = aip && aip.querySelector('.aiph span'), nm = B.querySelector('.zone.opp .hrow .nm2');
    if (lv && nm && !nm.parentNode.querySelector('.lv59')) { const s = document.createElement('span'); s.className = 'lv59'; s.textContent = lv.textContent; nm.after(s); }
    // Leader: "1/2" only, the missing cell stays in the tooltip
    B.querySelectorAll('.ldr .lp').forEach(e => { const t = e.textContent; if (/·/.test(t)) { const L = e.closest('.ldr'); L.title = t + '. ' + (L.title || ''); e.textContent = t.split('·')[0].trim(); } });
    B.querySelectorAll('.killsm .kn small').forEach(e => { const t = e.textContent; if (t === t.toUpperCase() && /[A-Z]{3}/.test(t)) e.textContent = /^(É|E)LIM/.test(t) ? 'Élim.' : fr() && /^1 TO WIN/i.test(t) ? 'Plus que 1' : t.charAt(0) + t.slice(1).toLowerCase(); });
    B.querySelectorAll('.ldr .lt small:not(.lp)').forEach(e => e.classList.toggle('two', e.textContent.length > 13));
    // your AP: big number
    const ap = B.querySelector('.strip .aptxt');
    if (ap && !ap.querySelector('b')) { const m = ap.textContent.match(/^\s*(\d+)\s*(.*)$/); if (m) ap.innerHTML = '<b>' + m[1] + '</b><span>' + (fr() ? 'PA' : 'AP') + '</span>'; }
    if (aip) {
      const g = aip.querySelector('.aipg');
      if (g && !aip.querySelector('.g59')) {
        const p = G.p[1 - (typeof ME === 'number' ? ME : 0)], nx = g.querySelector('.aips b'), d = document.createElement('div');
        d.className = 'g59';
        d.innerHTML = '<div><b>' + p.ap + '</b><span>' + (fr() ? 'PA' : 'AP') + (nx ? (fr() ? ', puis ' : ', next ') + nx.textContent : '') + '</span></div><div><b>' + p.hand.length + '</b><span>' + (fr() ? 'main' : 'hand') + '</span></div><div><b>' + p.deck.length + '</b><span>deck</span></div>';
        g.after(d);
      }
      aip.querySelectorAll('.aipw').forEach(e => { const t = e.textContent.replace(/^(Start of turn|Début d[ue] tour) · /, '').replace(/ \([^)]*\)/, ''); if (t !== e.textContent) e.textContent = t; });
      const h = B.querySelector('.zone.opp .host');
      if (h) { const pr = (aip.offsetParent || B).getBoundingClientRect(), k = pr.width / 1440 || 1, z = Math.floor((h.getBoundingClientRect().bottom - pr.top) / k); if (H.style.getPropertyValue('--aipt') !== z + 'px') H.style.setProperty('--aipt', z + 'px'); }
      // sure loss on your ring
      const x = aip.querySelector('.aipx b.dn'), dish = B.querySelector('.zone.me .hostdish');
      if (dish) {
        let o = dish.querySelector('.loss59');
        const loss = x ? Math.max(0, +dish.dataset.hp - parseInt(x.textContent, 10)) / +dish.dataset.max : 0;
        if (loss > 0) { if (!o) { o = document.createElement('span'); o.className = 'loss59'; dish.append(o); } dish.style.setProperty('--loss', loss); } else if (o) o.remove();
      }
    }
  }
  let q = 0;
  const later = () => { if (!q) { q = 1; requestAnimationFrame(() => { q = 0; run(); }); } };
  new MutationObserver(later).observe(document.getElementById('stage'), {childList: true, subtree: true, characterData: true});
  window.HUD59 = {run};
  H.classList.add('hud59');
})();
/* ---- v62 menus: way back in the Immunopedia, bigger Collection with search and filter, deck guides, deck list as cards, In vitro lab in full screen ---- */
(function () {
  const im = n => (C[n] ? '<img class="cz" loading="lazy" alt="' + esc(n) + '" src="' + cardURL(C[n].id) + '">' : '');
  const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const nm59 = c => (TXT59[lang59()][c.id] ? TXT59[lang59()][c.id][0] : plain(c.name));
  document.addEventListener('click', e => {
    const i = e.target.closest && e.target.closest('img.cz');
    if (i && window.cardZoom) { e.stopPropagation(); cardZoom(i.src); }
  }, true);

  // ---------- Immunopedia: always a way back (the page before, the Collection, the quiz, or the menu)
  const PB = [], VN = {coll: ['the collection', 'à la collection'], quiz: ['the quiz', 'au quiz'], tut: ['the tutorial', 'au tutoriel'], gloss: ['the glossary', 'au glossaire'], howto: ['How to play', 'aux règles'], decks: ['the decks', 'aux decks']};
  const top0 = () => ['.view', '.thumbs', '.article', '.plist', '#plist'].map(s => { const x = document.querySelector('#menu ' + s); return [s, x ? x.scrollTop : 0]; });
  document.addEventListener('click', e => {
    const t = e.target, b = t.closest && t.closest('#menu [data-page]');
    if (b) {
      if (HS.view === 'pedia' && HS.page === b.dataset.page) return;
      PB.push({v: HS.view, p: HS.page, s: top0()});
      if (PB.length > 40) PB.shift();
    } else if (t.closest && t.closest('#menu #nav [data-view],#menu .rail [data-view]')) PB.length = 0;
  }, true);
  document.addEventListener('click', e => {
    if (!e.target.closest || !e.target.closest('[data-pback]')) return;
    const p = PB.pop();
    if (p) { HS.view = p.v; HS.page = p.p; }
    else if (HS.page) HS.page = '';
    else HS.view = 'home';
    buildHome();
    if (p) p.s.forEach(([s, y]) => { const x = document.querySelector('#menu ' + s); if (x) x.scrollTop = y; });
  });
  const oP = VIEWS.pedia;
  VIEWS.pedia = function () {
    const p = PB[PB.length - 1], l = p ? (p.v === 'pedia' ? L2('Back', 'Retour') : VN[p.v] ? L2('Back to ' + VN[p.v][0], 'Retour ' + VN[p.v][1]) : L2('Back', 'Retour')) : HS.page ? L2('Back', 'Retour') : L2('Back to the menu', 'Retour au menu');
    return oP().replace(/<article class="article"[^>]*>/, m => m + '<button class="pback" data-pback><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' + l + '</button>');
  };

  // ---------- Collection: five cards per row, with the search and the filter of the old gallery
  const CF = [['', 'All', 'Toutes'], ['Cell', 'Cells', 'Cellules'], ['Molecule', 'Molecules', 'Molécules'], ['Antibody / complement', 'Antibodies', 'Anticorps'], ['Pathogen', 'Pathogens', 'Pathogènes'], ['Disease', 'Diseases', 'Maladies']];
  /* v75: the silver rare cards won in the In vitro lab are their own entries, under the normal cards */
  const rareCards = () => { try { return Object.values(RARE_LAB).map(id => CARDL.find(c => c.id === id)).filter(Boolean); } catch (e) { return []; } };
  const rareGot = c => typeof rareOwned === 'function' && rareOwned(c.id);
  const rareThumb = c => {
    const lab = L2('In vitro lab', 'Labo in vitro');
    return rareGot(c)
      ? '<img class="silv" loading="lazy" alt="' + esc(c.name) + ' (' + lab + ')" title="' + esc(nm59(c)) + ' · ' + lab + '" data-page="' + esc(c.name) + '" data-jump src="' + rareURL(c.id) + '">'
      : '<div class="sil" style="--c:#DFE6F1" title="' + L2('Not won yet: ', 'Pas encore gagnée : ') + lab + '"><b>' + L2('Silver rare', 'Rare argentée') + '</b><small>' + lab + '</small></div>';
  };
  const PLURL = {};
  const plainURL = id => (typeof rareOwned === 'function' && rareOwned(id) && RAREOK(id) ? PLURL[id] || (PLURL[id] = svgURL59(SVGS[id])) : cardURL(id));
  const RAREOK = id => Object.values(RARE_LAB).includes(id) && SVGS[id];
  const rareTiles = () => {
    const f = HS.cf || '', q = fold(HS.cq || '').trim();
    return rareCards().filter(c => (!f || c.cat === f) && (!q || (rareGot(c) && (fold(c.name).includes(q) || fold(nm59(c)).includes(q))))).map(rareThumb).join('');
  };
  const thumbs = () => {
    const f = HS.cf || '', q = fold(HS.cq || '').trim(), L = CARDL.filter(c => (!f || c.cat === f) && (!q || (PROG.seen[c.id] && (fold(c.name).includes(q) || fold(nm59(c)).includes(q)))));
    const R = rareTiles();
    return L.length || R ? L.map(c => (PROG.seen[c.id] ? '<img loading="lazy" alt="' + esc(c.name) + '" title="' + esc(nm59(c)) + '" data-page="' + esc(c.name) + '" data-jump src="' + plainURL(c.id) + '">' : silHTML(c))).join('') + R : '<p class="cnone">' + L2('No discovered card matches.', 'Aucune carte découverte ne correspond.') + '</p>';
  };
  const oC = VIEWS.coll;
  VIEWS.coll = function () {
    const h = oC(), i = h.indexOf('<div class="thumbs">');
    return h.slice(0, i).replace(/<p class="lead">[^<]*<\/p>/, '<p class="lead">' + (matchMedia('(hover:none)').matches ? L2('Cards you have played. Tap one to open its Immunopedia page.', 'Les cartes que vous avez jouées. Touchez-en une pour ouvrir sa page d’Immunopédia.') : L2('Cards you have played. Click one to open its Immunopedia page, or press Z over it to enlarge it.', 'Les cartes que vous avez jouées. Cliquez pour ouvrir leur page d’Immunopédia, ou appuyez sur Z pour les agrandir.')) + '</p>') +
      '<div class="cwrap"><div class="ctool"><div class="cfchips" role="group">' + CF.map(c => '<button data-cf="' + c[0] + '" aria-pressed="' + ((HS.cf || '') === c[0]) + '">' + L2(c[1], c[2]) + '</button>').join('') + '</div><input id="cq" type="search" placeholder="' + L2('Search a card', 'Chercher une carte') + '" aria-label="' + L2('Search a card', 'Chercher une carte') + '" value="' + esc(HS.cq || '') + '"></div><div class="thumbs">' + thumbs() + '</div></div></div>';
  };
  const reTh = () => { const x = document.querySelector('#menu .thumbs'); if (x) { x.innerHTML = thumbs(); x.scrollTop = 0; } };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-cf]');
    if (!b) return;
    HS.cf = b.dataset.cf;
    b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    reTh();
  });
  document.addEventListener('input', e => { if (e.target.id === 'cq') { HS.cq = e.target.value; reTh(); } });

  // ---------- Learn the decks: three steps with their cards, the combos, the weak point. Texts: [English, French]
  const CTL = 'Cytotoxic T lymphocyte (CTL)';
  const LRN = {
    'Myeloid tank': {
      goal: ['Outlast the enemy behind Guard cells, set their board on fire with Inflammation, then cash it in.', 'Tenez bon derrière vos cellules Garde, enflammez le plateau adverse, puis encaissez.'],
      steps: [
        [['Build the wall', 'Monter le mur'], ['Kupffer cell', 'Alveolar macrophage', 'Inflammatory monocyte'], ['Your Tier 1 cells are free. Play two each turn and keep one on Guard: enemies must attack it first, and Guard heals your Host by 10.', 'Vos cellules de palier 1 sont gratuites. Posez-en deux par tour et gardez-en une en Garde : l’ennemi doit l’attaquer d’abord, et la Garde soigne votre hôte de 10.']],
        [['Spread Inflammation', 'Propager l’inflammation'], ['M1 macrophage', 'Trained macrophage', 'TNF'], ['Evolve into M1 or Trained macrophages: 50 damage, plus one Inflammation stack. Each stack deals 10 damage a turn, up to 3 stacks. TNF also hits the enemy Host for 20.', 'Évoluez en macrophages M1 ou entraînés : 50 dégâts, plus une charge d’inflammation. Chaque charge inflige 10 dégâts par tour, 3 charges au maximum. Le TNF touche aussi l’hôte adverse pour 20.']],
        [['Cash it in', 'Encaisser'], ['Cytokine storm', 'Vascular leak', 'Multinucleated giant cell'], ['Cytokine storm: 30 damage per stack, 60 on Pathogens and Diseases. Vascular leak: 20 to the enemy Host per stack, 60 at most.', 'Tempête de cytokines : 30 dégâts par charge, 60 sur les pathogènes et maladies. Fuite vasculaire : 20 à l’hôte adverse par charge, 60 au maximum.']]],
      combos: [
        [['Growing plaque', 'Plaque qui grandit'], ['Atherosclerosis', 'Kupffer cell'], ['Atherosclerosis gains +10 damage each turn, up to +30. Protect it behind your Guard cells.', 'L’athérosclérose gagne +10 dégâts par tour, jusqu’à +30. Protégez-la derrière vos cellules Garde.']],
        [['Unbreakable wall', 'Mur incassable'], ['Granuloma formation', 'Kupffer cell'], ['Your Guard cells heal 20 and take 20 less damage until your next turn.', 'Vos cellules Garde se soignent de 20 et subissent 20 dégâts de moins jusqu’à votre prochain tour.']],
        [['Comeback', 'Retour en force'], ['Emergency haematopoiesis', 'Monocyte'], ['Fewer cells than the enemy? Two Tier 1 cells come from your deck for free.', 'Moins de cellules que l’ennemi ? Deux cellules de palier 1 sortent du deck gratuitement.']]],
      weak: ['Slow damage in the first turns. Don’t spend your Guard cells on small attacks.', 'Peu de dégâts au début. Ne gaspillez pas vos cellules Garde dans de petites attaques.']
    },
    'T Th1/CD8': {
      goal: ['Prime your T cells, license the killers, then finish in one or two big turns.', 'Amorcez vos cellules T, habilitez les tueuses, puis concluez en un ou deux gros tours.'],
      steps: [
        [['Prime', 'Amorcer'], ['Naive CD8 T cell', 'Immature dendritic cell', 'Mature dendritic cell'], ['Naive T cells and Immature dendritic cells are free. Use Mature (1 AP) on a dendritic cell: it becomes a Mature dendritic cell from your hand or deck, and your Tier 1 and 2 T cells then cost 1 AP less.', 'Les T naïves et les cellules dendritiques immatures sont gratuites. Utilisez Maturation (1 PA) sur une cellule dendritique : elle devient mature depuis votre main ou votre deck, et vos T de palier 1 et 2 coûtent alors 1 PA de moins.']],
        [['License', 'Habiliter'], ['Th1 cell', 'Cross-presentation', CTL], ['Your CD8 cells get +20 damage and +20 HP while Th1 is on your board, so keep it alive. Cross-presentation gives the same for the rest of the game. Once per card.', 'Vos cellules CD8 gagnent +20 dégâts et +20 PV tant que Th1 est sur votre plateau : gardez-la en vie. La Présentation croisée donne la même chose pour le reste de la partie. Une seule fois par carte.']],
        [['Finish', 'Conclure'], ['CAR T cell', 'Immunopathology', 'cDC1'], ['A licensed CTL hits for 90. The CAR T ignores Guard, and its leftover damage hits the Host. Immunopathology: 20 to the Host per CD8 cell, 60 at most.', 'Un CTL habilité frappe à 90. La CAR T ignore la Garde, et ses dégâts en trop touchent l’hôte. Immunopathologie : 20 à l’hôte par cellule CD8, 60 au maximum.']]],
      combos: [
        [['Serial killing', 'Tueur en série'], ['Th1 cell', CTL], ['With a Th1 on your board, a CD8 cell that destroys a card can attack once more.', 'Avec une Th1 en jeu, une cellule CD8 qui détruit une carte peut attaquer encore une fois.']],
        [['Second strike', 'Deuxième frappe'], ['Anti-CD28', CTL], ['A T cell that has already attacked hits a second time this turn.', 'Une cellule T qui a déjà attaqué frappe une deuxième fois ce tour.']],
        [['Autoreactive CD8', 'CD8 autoréactifs'], ['Type 1 diabetes', 'Naive CD8 T cell'], ['Type 1 diabetes deals +10 for each CD8 cell on your board, up to +30.', 'Le diabète de type 1 inflige +10 par cellule CD8 en jeu, jusqu’à +30.']]],
      weak: ['Naive T cells are fragile (40 HP). Keep an Immature dendritic cell on Guard while you set up.', 'Les T naïves sont fragiles (40 PV). Gardez une cellule dendritique immature en Garde pendant la préparation.']
    },
    'B/Th2/Tfh': {
      goal: ['Survive the start, cover the board with antibodies, and let them do the work.', 'Survivez au début, couvrez le plateau d’anticorps, et laissez-les travailler.'],
      steps: [
        [['Hold on', 'Tenir'], ['Naive B cell', 'Subcapsular sinus macrophage', 'Marginal zone B cell'], ['Free cells that bring antibodies: the Subcapsular sinus macrophage finds one the first time it Guards, the Marginal zone B cell when it is played.', 'Des cellules gratuites qui apportent des anticorps : le macrophage sous-capsulaire en trouve un à sa première Garde, la B de la zone marginale quand elle est posée.']],
        [['Arm', 'Armer'], ['IgG1', 'Plasmablast', 'Plasma cell'], ['An antibody on your B cell: +20 damage and +20 HP, two at most. On an enemy: 10 damage a turn while you have a B cell. With a Plasma cell, your first antibody or Complement card each turn costs 1 AP less, and its attack deals 30 for each one on the target.', 'Un anticorps sur votre cellule B : +20 dégâts et +20 PV, deux au maximum. Sur un ennemi : 10 dégâts par tour tant que vous avez une cellule B. Avec un plasmocyte, votre premier anticorps ou Complément de chaque tour coûte 1 PA de moins, et son attaque inflige 30 pour chacun d’eux sur la cible.']],
        [['Collect', 'Récolter'], ['C3b', 'Membrane attack complex', 'IgM plasmablast'], ['C3b deals 20 damage and stays on the target. The Membrane attack complex deals 100 to a target that carries IgM, IgG or C3b.', 'C3b inflige 20 dégâts et reste sur la cible. Le complexe d’attaque membranaire inflige 100 à une cible qui porte IgM, IgG ou C3b.']]],
      combos: [
        [['Execution', 'Exécution'], ['IgM', 'Membrane attack complex'], ['IgM on the target gives Complement cards +40: the attack complex then deals 140.', 'L’IgM sur la cible donne +40 aux cartes Complément : le complexe d’attaque inflige alors 140.']],
        [['Anaemia', 'Anémie'], ['Autoimmune haemolytic anaemia (AIHA)', 'Naive B cell'], ['AIHA takes 1 AP from the opponent on the turn after you play it.', 'L’AHAI retire 1 PA à l’adversaire au tour qui suit sa pose.']],
        [['Comeback', 'Retour en force'], ['Memory recall', 'Plasma cell'], ['A destroyed Tier 2 cell returns with full HP.', 'Une cellule de palier 2 détruite revient avec tous ses PV.']]],
      weak: ['The slowest start of the three decks. Use Guard early, and Anergy to stop one strong enemy cell for a turn.', 'Le départ le plus lent des trois decks. Utilisez la Garde tôt, et l’Anergie pour bloquer une cellule ennemie forte pendant un tour.']
    }
  };
  const oT = VIEWS.tut;
  VIEWS.tut = function () {
    const h = oT(), i = h.indexOf('<div class="feature"');
    const L = PLAYDECKS(), k = L.includes(HS.deck) ? HS.deck : L[0], R = LRN[k], d = DMETA[k], X = a => esc(L2(a[0], a[1]));
    if (HS.tab !== 'decks' || i < 0 || !R) return h;
    const ld = LEADERKEY[k], lc = ld && leadCard(ld);
    return h.slice(0, i) + '<div class="lrn" style="--c:' + d.c + '"><div class="lhead">' + (lc ? '<figure><img class="cz" alt="' + esc(ld) + '" src="' + leaderURL(ld) + '"><figcaption>Leader</figcaption></figure>' : '') +
      '<div><h2>' + esc(d.n) + (d.sub ? ' <em>' + esc(d.sub) + '</em>' : '') + '</h2><p class="lgoal">' + X(R.goal) + '</p>' +
      (lc && lc.from ? '<p class="lldr">' + L2('Your Leader waits outside the 40 cards: evolve ', 'Votre Leader attend hors des 40 cartes : faites évoluer ') + lc.from.map(n => '<b>' + esc(C[n] ? nm59(C[n]) : n) + '</b>').join(L2(' or ', ' ou ')) + L2(' into it.', '.') + '</p>' : '') +
      '<div class="lbtn"><button class="pill pgo" data-playdeck="' + esc(k) + '">' + L2('Play with this deck', 'Jouer avec ce deck') + '</button><button class="pill" data-vdeck="' + esc(k) + '" data-side="youdeck">' + L2('Deck list', 'Liste du deck') + '</button>' + (MOVIES[k] ? '<button class="pill" data-intro="' + esc(k) + '">▶ ' + L2('Watch the intro', 'Voir l’intro') + ' · 13 s</button>' : '') + '</div></div>' +
      '<aside><b>' + L2('Weak point', 'Point faible') + '</b><p>' + X(R.weak) + '</p></aside></div><div class="lsteps">' +
      R.steps.map((s, n) => '<section><h3><i>' + (n + 1) + '</i>' + X(s[0]) + '</h3><div class="lcards">' + s[1].map(im).join('') + '</div><p>' + X(s[2]) + '</p></section>').join('') +
      '</div><h3 class="lh">' + L2('Combos to look for', 'Combos à chercher') + '</h3><div class="lcombo">' +
      R.combos.map(c => '<div><span class="lpair">' + c[1].map(im).join('') + '</span><div><b>' + X(c[0]) + '</b><p>' + X(c[2]) + '</p></div></div>').join('') + '</div></div>';
  };

  // ---------- Deck list: the cards themselves, grouped, with the number of copies
  dlRender = function () {
    const list = DL.list, my = DL.name.startsWith('My deck: '), D = DMETA[DL.name], im1 = c => c.cat === 'Cell', cnt = new Map();
    list.forEach(c => { const o = cnt.get(c.id) || {c, n: 0}; o.n++; cnt.set(c.id, o); });
    const all = [...cnt.values()].sort((a, b) => a.c.ap - b.c.ap || a.c.name.localeCompare(b.c.name)), ld = my ? customLeader(DL.name.slice(9), list) : LEADERKEY[DL.name], G4 = [
      [L2('Tier 1 cells', 'Cellules de palier 1'), c => im1(c) && c.tier === 1], [L2('Tier 2 cells', 'Cellules de palier 2'), c => im1(c) && c.tier === 2], [L2('Tier 3 cells', 'Cellules de palier 3'), c => im1(c) && c.tier === 3],
      [L2('Molecules', 'Molécules'), c => c.cat === 'Molecule'], [L2('Antibodies and Complement', 'Anticorps et complément'), c => c.cat === 'Antibody / complement'], [L2('Pathogens and Diseases', 'Pathogènes et maladies'), isPD]];
    const num = f => list.filter(f).length, cost = [0, 1, 2, 3].map(a => num(c => !isPD(c) && (a === 3 ? c.ap >= 3 : c.ap === a))), mx = Math.max(...cost, 1);
    $('dlist').classList.add('dl62');
    $('dlist').style.setProperty('--c', (D && D.c) || '#3FBF6F');
    $('dltitle').innerHTML = esc(my ? DL.name.slice(9) : D ? D.n : DL.name) + (D && D.sub ? ' <em>' + esc(D.sub) + '</em>' : '');
    $('dlsum').innerHTML = [[list.length, L2('cards', 'cartes')], [num(im1), L2('cells', 'cellules')], [num(c => c.cat === 'Molecule'), L2('molecules', 'molécules')], [num(c => c.cat === 'Antibody / complement'), L2('antibodies', 'anticorps')], [num(isPD), L2('Pathogens and Diseases', 'pathogènes et maladies')]].filter(x => x[0]).map(x => '<span><b>' + x[0] + '</b> ' + x[1] + '</span>').join('') +
      '<span class="dlcost" title="' + L2('Immune cards by AP cost', 'Cartes immunitaires par coût en PA') + '">' + cost.map((n, i) => '<i style="--h:' + n / mx + '"><u></u>' + i + (i === 3 ? '+' : '') + '</i>').join('') + '<small>' + L2('AP cost', 'Coût en PA') + '</small></span>';
    $('dlbody').innerHTML = (ld && leadCard(ld) ? '<section class="dlg lead"><h4>Leader</h4><div><button data-dll="' + esc(ld) + '"><img alt="' + esc(ld) + '" src="' + leaderURL(ld) + '"></button></div></section>' : '') +
      G4.map(([t, f]) => { const r = all.filter(o => f(o.c)); return r.length ? '<section class="dlg"><h4>' + t + ' <small>' + r.reduce((a, o) => a + o.n, 0) + '</small></h4><div>' + r.map(o => '<button data-dl="' + o.c.id + '" aria-label="' + esc(nm59(o.c)) + ', ' + o.n + '"><img loading="lazy" alt="" src="' + cardURL(o.c.id) + '">' + (o.n > 1 ? '<b>×' + o.n + '</b>' : '') + '</button>').join('') + '</div></section>' : ''; }).join('');
    $('dlnew').style.display = my || FIXEDDECKS[DL.name] ? 'none' : '';
    $('dlplay').textContent = L2('Play with this deck', 'Jouer avec ce deck'); $('dlclose').textContent = L2('Close', 'Fermer');
    if (!$('dlcard').innerHTML) { const c0 = all[0] && all[0].c; $('dlcard').innerHTML = ld && leadCard(ld) ? '<img alt="" src="' + leaderURL(ld) + '">' : c0 ? '<img alt="" src="' + cardURL(c0.id) + '">' : ''; }
    $('dlbody').scrollTop = 0;
  };
  document.addEventListener('mouseover', e => {
    const r = e.target.closest && e.target.closest('#dlist [data-dll]');
    if (r && DL) $('dlcard').innerHTML = '<img alt="" src="' + leaderURL(r.dataset.dll) + '">';
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('dlist').style.display === 'flex' && !document.querySelector('.zoomc')) $('dlist').style.display = 'none'; });

  // ---------- In vitro lab in full screen
  const oL = VIEWS.lab, X9 = '<button class="labx" data-labx>✕ ' + '</button>';
  VIEWS.lab = () => oL().replace(/<h1>([^<]*)<\/h1>/, '<div class="labh"><h1>$1</h1><button class="pill pgo" data-labfs><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>' + L2('Play in full screen', 'Jouer en plein écran') + '</button></div>').replace('</iframe>', '</iframe><button class="labx" data-labx>✕ ' + L2('Leave full screen', 'Quitter le plein écran') + '</button>');
  const over = () => { // no full screen on this device (iPhone): the lab covers the whole page instead; its progress is saved by the lab itself
    const f = document.getElementById('hoodf');
    if (!f) return;
    const o = document.createElement('div');
    o.id = 'labover';
    const g = document.createElement('iframe');
    g.src = f.src; g.title = f.title; f.remove(); g.id = 'hoodf';
    o.append(g);
    o.insertAdjacentHTML('beforeend', '<button class="labx" data-labx>✕ ' + L2('Leave full screen', 'Quitter le plein écran') + '</button>');
    document.body.appendChild(o);
  };
  document.addEventListener('click', e => {
    const t = e.target;
    if (!t.closest) return;
    if (t.closest('[data-labfs]')) {
      const h = document.getElementById('lhost'), rq = h && (h.requestFullscreen || h.webkitRequestFullscreen);
      if (!rq) return over();
      try { const p = rq.call(h); if (p && p.catch) p.catch(over); } catch (er) { over(); }
    } else if (t.closest('[data-labx]')) {
      const o = document.getElementById('labover');
      if (o) { o.remove(); buildHome(); }
      else (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    }
  });

  const st = document.createElement('style');
  st.textContent = `
.zoomc.hubz .ztilt{height:min(72vh,600px)}html.phone .zoomc.hubz .ztilt{height:82vh}html.phone .zoomc.hubz>span{display:none}img.cz{cursor:zoom-in}
#menu .article{position:relative}#menu .pback{grid-column:1/-1;justify-self:start;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 16px 0 11px;margin-bottom:10px;border-radius:19px;background:#14193A;color:#fff;font:800 14.5px var(--font-ui);cursor:pointer;border:0;align-self:start;position:sticky;top:0;z-index:2}#menu .pback:hover{background:#1F78C8}
#menu .cwrap{display:flex;flex-direction:column;min-height:0;min-width:0;gap:12px}#menu .ctool{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}#menu .cfchips{display:flex;gap:6px;flex-wrap:wrap}
#menu .cfchips button{height:36px;padding:0 13px;border-radius:18px;border:2px solid var(--line);color:var(--ink-2);font:800 14px var(--font-ui);cursor:pointer}#menu .cfchips button[aria-pressed=true]{background:#fff;color:#14193A;border-color:#fff}
#menu #cq{width:170px;height:38px;padding:0 15px;border-radius:19px;border:2px solid var(--line);background:rgba(10,13,36,.6);color:#fff;font:600 15px var(--font-ui)}#menu #cq::placeholder{color:var(--ink-4)}
#menu .thumbs{grid-template-columns:repeat(5,1fr);gap:14px;flex:1;min-height:0;scrollbar-width:thin;scrollbar-color:#4A5499 transparent}#menu .thumbs div.sil{font-size:17px}#menu .thumbs div.sil small{font-size:13px}#menu .cnone{grid-column:1/-1;color:var(--ink-3);font-size:16px}
#menu .dgrid.dg2{grid-template-columns:repeat(2,minmax(0,1fr));max-width:1240px}#menu .dgrid.dg2 .case:only-child{grid-column:1/-1}#menu .dgrid.dg2 .case{min-height:0;padding:16px 18px}#menu .dgrid.dg2 .case .ic{width:52px;height:52px;border-radius:15px}#menu .dgrid.dg2 .case .ic svg{width:28px;height:28px}
#menu .lrn{margin-top:14px;display:flex;flex-direction:column;gap:14px}#menu .lrn h2{font:800 30px/1.1 var(--font-display);margin:0}#menu .lrn h2 em{font-style:normal;color:color-mix(in srgb,var(--c) 55%,#fff);margin-left:6px}
#menu .lhead{display:grid;grid-template-columns:auto 1fr 270px;gap:22px;align-items:center;padding:16px 20px;border-radius:20px;background:linear-gradient(100deg,color-mix(in srgb,var(--c) 42%,#171B40),#171B40 70%);border:1.5px solid color-mix(in srgb,var(--c) 60%,#4A5499)}
#menu .lhead figure{margin:0;text-align:center}#menu .lhead figure img{height:134px;border-radius:9px;display:block;box-shadow:0 8px 20px rgba(0,0,0,.45)}#menu .lhead figcaption{font:800 12px var(--font-ui);color:#FFD35A;margin-top:5px}
#menu .lgoal{font-size:18px;line-height:1.4;margin:8px 0 0;color:#fff;max-width:60ch}#menu .lldr{font-size:15px;margin:6px 0 0;color:var(--ink-2)}#menu .lbtn{display:flex;gap:10px;margin-top:13px;flex-wrap:wrap}#menu .lrn .pgo,#menu .labh .pgo{background:#FFD35A;color:#14193A;border-color:#FFD35A}
#menu .lhead aside{padding:12px 15px;border-radius:14px;background:rgba(8,10,28,.5)}#menu .lhead aside b{color:#FFB199;font:800 15px var(--font-ui)}#menu .lhead aside p{margin:4px 0 0;font-size:15px;line-height:1.42;color:var(--ink-2)}
#menu .lsteps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}#menu .lsteps section{padding:14px 16px 15px;border-radius:18px;background:rgba(23,27,64,.86);border:1.5px solid var(--line)}
#menu .lsteps h3{display:flex;align-items:center;gap:10px;margin:0 0 10px;font:800 20px var(--font-display)}#menu .lsteps h3 i{font-style:normal;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--c);color:#fff;font:800 16px var(--font-ui)}
#menu .lcards{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#menu .lcards img,#menu .lpair img{width:100%;display:block;border-radius:8px;box-shadow:0 5px 12px rgba(0,0,0,.4)}#menu .lcards img:hover,#menu .lpair img:hover{box-shadow:0 0 0 3px #FFD35A}#menu .lsteps p{margin:11px 0 0;font-size:15.5px;line-height:1.45;color:var(--ink-2)}
#menu .lh{margin:4px 0 -4px;font:800 18px var(--font-display)}#menu .lcombo{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding-bottom:12px}#menu .lcombo>div{display:grid;grid-template-columns:122px 1fr;gap:13px;align-items:center;padding:11px 13px;border-radius:16px;background:rgba(23,27,64,.7);border:1.5px solid var(--line)}
#menu .lpair{display:grid;grid-template-columns:1fr 1fr;gap:6px}#menu .lcombo b{font:800 16.5px var(--font-ui);color:#FFD35A}#menu .lcombo p{margin:3px 0 0;font-size:14.5px;line-height:1.4;color:var(--ink-2)}
#dlist.dl62 .mbox{width:min(95vw,1260px);max-width:none!important;max-height:92vh;display:flex;flex-direction:column;border-top:6px solid var(--c);overflow:hidden}#dlist.dl62 .mbox>div:first-child{align-items:center!important;gap:16px!important;margin-bottom:12px!important}#dlist.dl62 #dltitle{font:800 27px var(--font-display)!important}#dlist.dl62 #dltitle em{font-style:normal;color:color-mix(in srgb,var(--c) 50%,#fff)}
#dlist.dl62 #dlsum{display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex:1;color:var(--ink-2)!important;font-size:14.5px!important}#dlist.dl62 #dlsum>span{padding:5px 12px;border-radius:15px;background:rgba(255,255,255,.08)}#dlist.dl62 #dlsum>span>b{color:#fff}
#dlist.dl62 .dlcost{margin-left:auto;display:flex;align-items:flex-end;gap:7px;background:none!important}#dlist.dl62 .dlcost i{font:700 12px/1 var(--font-ui);font-style:normal;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px;height:42px}#dlist.dl62 .dlcost u{display:block;width:18px;height:calc(3px + var(--h)*26px);border-radius:4px;background:#FFD35A}#dlist.dl62 .dlcost small{color:var(--mut);font-size:12.5px}
#dlist.dl62 .mbox>div:nth-child(2){flex:1;min-height:0;flex-wrap:nowrap!important;align-items:stretch!important;gap:20px!important}#dlist.dl62 #dlbody{flex:1 1 auto!important;max-height:none!important;display:flex;flex-wrap:wrap;gap:9px 24px;align-content:flex-start;padding:3px 8px 6px 3px;scrollbar-width:thin;scrollbar-color:#4A5499 transparent}
#dlist.dl62 #dlcard{width:330px!important;flex:0 0 330px!important}#dlist.dl62 #dlcard img,#dlist.dl62 #dlcard svg{width:100%!important;height:auto;display:block;border-radius:13px;box-shadow:0 12px 30px rgba(0,0,0,.5)}
#dlist.dl62 .dlg h4{margin:0 0 4px;font:800 14.5px var(--font-ui);color:var(--ink-2)}#dlist.dl62 .dlg h4 small{font:inherit;color:#FFD35A;margin-left:3px}#dlist.dl62 .dlg.lead h4{color:#FFD35A}#dlist.dl62 .dlg>div{display:flex;flex-wrap:wrap;gap:8px}
#dlist.dl62 .dlg button{position:relative;width:84px;padding:0;border:0;background:none;border-radius:8px}#dlist.dl62 .dlg button img{width:100%;display:block;border-radius:8px;box-shadow:0 4px 10px rgba(0,0,0,.4)}#dlist.dl62 .dlg button:hover img,#dlist.dl62 .dlg button:focus-visible img{box-shadow:0 0 0 3px #FFD35A}#dlist.dl62 .dlg button>b{position:absolute;right:-5px;bottom:-4px;min-width:30px;height:25px;padding:0 6px;border-radius:13px;background:#FFD35A;color:#14193A;border:2px solid #14193A;display:grid;place-items:center;font:800 14px var(--font-ui)}
html.phone #dlist.dl62 .mbox{width:calc(97vw / .62);max-width:none!important;height:calc(95vh / .62);max-height:none;padding:12px 18px}html.phone #dlist.dl62 #dlcard{width:250px!important;flex-basis:250px!important}
#menu .labh{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:10px}#menu .labh h1{margin:0}#menu .labh .pill{display:inline-flex;align-items:center;gap:8px}.labx{display:none}
.hoodhost:fullscreen,.hoodhost:-webkit-full-screen,#labover{background:#070a12}.hoodhost:fullscreen #hoodf{border-radius:0;height:100%;min-height:0}.hoodhost:-webkit-full-screen #hoodf{border-radius:0;height:100%;min-height:0}
.hoodhost:fullscreen .labx,.hoodhost:-webkit-full-screen .labx,#labover .labx{display:block!important;position:absolute!important;right:14px;top:12px;height:38px!important;padding:0 16px!important;border-radius:19px!important;background:#14193A!important;border:1.5px solid rgba(255,255,255,.55)!important;color:#fff!important;font:800 14px Figtree,system-ui,sans-serif!important;cursor:pointer;z-index:3}
#labover{position:fixed;inset:0;z-index:900}#labover iframe{width:100%;height:100%;border:0;min-height:0;border-radius:0}`;
  document.head.append(st);
})();

/* ==== v64 Infection run (replaces the roguelike): rules, state, screens ==== */
{
  const st = document.createElement('style');
  st.textContent = "#menu .view.v-run{padding-bottom:20px}.r5{position:relative;color:#fff}#menu .r5 h1{font:800 34px/1.1 var(--font-display);margin:0}#menu .r5 h2{font:800 26px/1.1 var(--font-display);margin:0}#menu .r5 h3{font:800 15px var(--font-ui);margin:0 0 9px;color:#fff}#menu .r5 p{margin:0}#menu .r5 .lead{margin:6px 0 0}#menu .r5pick .lead{margin:8px auto 0;max-width:none}\n.r5i{width:24px;height:24px;flex:none}\n.r5top{display:flex;align-items:center;gap:20px;margin-bottom:14px;height:52px}.r5steps{display:flex;gap:7px}.r5steps i{font:800 15px var(--font-ui);min-width:34px;height:34px;border-radius:17px;display:grid;place-items:center;background:#1E2450;color:#AEB6E4;box-sizing:border-box}.r5steps .bs{padding:0 13px}.r5steps .dn{background:#3FBF6F;color:#0D1330}.r5steps .on{background:#FFC93C;color:#14193A}\n.r5host{flex:1;display:grid;grid-template-columns:auto 1fr;gap:3px 10px;font:700 14px var(--font-ui);color:#C9D0F2}.r5host b{color:#fff;text-align:right}.r5host div{grid-column:1/3;height:10px;border-radius:5px;background:#1E2450;overflow:hidden}.r5host i{display:block;height:100%;background:#3FBF6F;border-radius:5px}.r5host .low{background:#FF6B57}\n.r5try{font:700 14px var(--font-ui);color:#8FE3B0}.r5try.no{color:#FF9C8C}\n.r5map{display:grid;grid-template-columns:330px minmax(0,1fr);gap:26px}.r5body{width:330px;height:700px;display:block}\n.r5body .b0 *{fill:#4A5499;stroke:#4A5499;stroke-width:44;stroke-linecap:round;stroke-linejoin:round}.r5body .b1 *{fill:#1D2352;stroke:#1D2352;stroke-width:38;stroke-linecap:round;stroke-linejoin:round}.r5body .b0>path:first-child,.r5body .b1>path:first-child{fill:none}.r5body .b0 path:nth-child(2),.r5body .b0 ellipse{stroke-width:14}.r5body .b1 path:nth-child(2),.r5body .b1 ellipse{stroke-width:8}\n.r5body.boss .b1 *{fill:#46203A;stroke:#46203A}.r5body.boss .b1>path:first-child{fill:none}.r5body.boss .b0 *{stroke:#FF6B57;fill:#FF6B57}.r5body.boss .b0>path:first-child{fill:none}\n.r5body .og path,.r5body .og .ln{stroke-linecap:round;stroke-linejoin:round;stroke-width:2.4}.r5body .oa path{fill:var(--f);stroke:var(--s)}.r5body .oa .ln,.r5body .oa .tb{fill:none}.r5body .oa .tb{stroke-width:7}.r5body .off{--f:#343C7C;--s:#5A64AE}.r5body .dn{--f:#1F6B45;--s:#3FBF6F}.r5body .on{--f:#8A4B2B;--s:#FFC93C}\n.r5body .halo{fill:#FFC93C22;stroke:#FFC93C;stroke-width:2;animation:r5p 1.6s ease-in-out infinite}@keyframes r5p{50%{r:36px;opacity:.45}}.r5body .ck{fill:#3FBF6F}.r5body .ct{fill:none;stroke:#0D1330;stroke-width:2.4}.r5body .way{fill:none;stroke:#3FBF6F;stroke-width:4;stroke-dasharray:2 9;stroke-linecap:round}.r5body .nxt{fill:none;stroke:#FFC93C;stroke-width:3;stroke-dasharray:2 9;stroke-linecap:round}\n.r5body text{font:800 14px var(--font-ui);fill:#FFC93C;text-anchor:middle;paint-order:stroke;stroke:#0E1230;stroke-width:5px;stroke-linejoin:round}\n.r5main{display:flex;flex-direction:column;gap:14px;min-width:0}.r5msg{color:#FFC93C;font-weight:700}.r5os{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:18px}\n.r5o{border:2px solid #4A5499;border-radius:18px;background:#171C44;padding:18px 20px;display:flex;flex-direction:column;gap:14px}.r5o.hard{border-color:#FFC93C}.r5o.boss{border-color:#FF6B57;max-width:640px}.r5oh{display:flex;justify-content:space-between;align-items:center}.r5oh u{text-decoration:none;font:800 13px var(--font-ui);background:#2A3270;border-radius:12px;padding:4px 11px}.hard .r5oh u{background:#FFC93C;color:#14193A}.boss .r5oh u{background:#FF6B57}\n.r5ob{display:grid;grid-template-columns:140px minmax(0,1fr);gap:16px;flex:1}.r5ob>img{width:140px;border-radius:9px;display:block}.r5ob>div{display:flex;flex-direction:column;gap:12px}#menu .r5 .r5v{font:600 14px var(--font-ui);color:#C9D0F2;display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}.r5v b{font:800 24px var(--font-display);color:#fff}\n.r5ln{display:flex;gap:10px;font:500 14px/1.35 var(--font-ui)}.r5ln b{display:block;font-weight:800;font-size:15px}.r5ln span{color:#C9D0F2}.r5ln.c{color:#FF9C8C}.r5ln.w{color:#FFC93C}.r5also{font:500 13px var(--font-ui);color:#AEB6E4;margin-top:auto}#menu .r5o .rn-go{width:100%}\n.r5two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);align-items:start;gap:18px}.r5strain,.r5rels{background:#141939;border-radius:16px;padding:15px 18px}.r5m{padding:8px 0;font:500 14px/1.35 var(--font-ui);color:#C9D0F2}.r5m+.r5m{border-top:1px solid #2A3270}.r5m b{display:block;color:#FF9C8C;font-size:15px}.r5m em{display:none;color:#8FE3B0;font-style:normal}.r5m.wild b{color:#8FE3B0}.r5strain:not(.s) .r5m em{display:block}\n.r5rl{display:grid;grid-template-columns:38px 1fr;gap:0 10px;padding:5px 0;font:500 13.5px/1.3 var(--font-ui);color:#C9D0F2}.r5rl .r5pc{grid-row:1/3}.r5rl b{color:#fff;font-size:14px}.r5rels p{color:#AEB6E4;font-size:14px}\n.r5st{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:26px;margin-top:22px}#menu .r5cls{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}#menu .r5cls button{border:2px solid #2F3878;border-radius:16px;background:#171C44;color:#fff;padding:13px;cursor:pointer;text-align:left;font-family:var(--font-ui)}#menu .r5cls img{width:100%;border-radius:9px;display:block;margin-bottom:10px}#menu .r5cls b{display:block;font:800 18px var(--font-display)}#menu .r5cls small{color:#C9D0F2;font-size:13px}#menu .r5cls .on,#menu .r5rp button:hover,#menu .r5ep button:hover{border-color:#FFC93C}#menu .r5cls .on{background:#262C63}\n#menu .r5 .r5note{margin-top:14px;font-size:15px;line-height:1.45;color:#C9D0F2}#menu .r5lv{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-bottom:10px}#menu .r5lv button{height:42px;border-radius:12px;border:2px solid #2F3878;background:none;color:#fff;font:700 13px var(--font-ui);cursor:pointer}#menu .r5lv .on{background:#FFC93C;border-color:#FFC93C;color:#14193A}\n.r5go{display:flex;align-items:center;gap:18px;margin-top:22px;font:600 15px var(--font-ui);color:#C9D0F2}.r5pick{text-align:center;padding-top:26px}.r5sk{margin-top:26px;min-height:52px}\n#menu .r5rp{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin:34px auto 0;max-width:960px}#menu .r5rp button{border:2px solid #4A5499;border-radius:20px;background:#171C44;color:#fff;padding:30px 24px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:12px;font-family:var(--font-ui)}#menu .r5rp .r5pc{width:112px;height:112px;border-width:3px}#menu .r5rp b{font:800 22px var(--font-display)}#menu .r5rp span{font-size:17px;line-height:1.4;color:#D9DEF8}\n#menu .r5cp{display:flex;justify-content:center;gap:28px;margin-top:26px}#menu .r5cp button{background:none;border:0;padding:0;cursor:pointer;color:#C9D0F2;font:700 14px var(--font-ui)}#menu .r5cp img{width:270px;border-radius:15px;display:block;margin-bottom:10px;transition:transform .15s}#menu .r5cp button:hover img{transform:translateY(-8px)}\n#menu .r5ep{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:30px}#menu .r5ep button{display:flex;align-items:center;justify-content:center;gap:10px;border:2px solid #4A5499;border-radius:18px;background:#171C44;padding:18px 12px;cursor:pointer;color:#FFC93C}#menu .r5ep img{border-radius:9px;width:118px}#menu .r5ep img:last-child{width:168px}#menu .r5ep svg{width:30px;height:30px;flex:none}\n#menu .r5dk{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin-top:18px}#menu .r5dk span,#menu .r5dk button{position:relative;width:118px;background:none;border:0;padding:0}#menu .r5dk button{cursor:pointer}#menu .r5dk button:disabled{opacity:.35}#menu .r5dk button:not(:disabled):hover img{outline:3px solid #FF6B57}#menu .r5dk img{width:100%;border-radius:8px;display:block}#menu .r5dk i{position:absolute;right:-5px;bottom:-5px;background:#FFC93C;color:#14193A;font:800 14px var(--font-ui);border-radius:10px;padding:2px 8px}\n.r5mod{position:fixed;inset:0;background:#080A1Ccc;display:grid;place-items:center;z-index:60}.r5mod>div{background:#171C44;border:2px solid #4A5499;border-radius:20px;padding:24px 28px;max-width:1000px;max-height:84%;overflow:auto;text-align:center}.r5mod p{padding-top:16px;color:#C9D0F2}\n.r5nums{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.r5nums div{background:#141939;border-radius:16px;padding:16px;text-align:center}.r5nums b{display:block;font:800 36px var(--font-display)}.r5nums small{font-size:14px;color:#C9D0F2}\n#menu .r5rels.many{display:grid;grid-template-columns:1fr 1fr;gap:0 16px;align-content:start}#menu .r5rels.many h3{grid-column:1/3}.r5v span{white-space:nowrap;margin-right:12px}.r5v b{margin-right:5px}#goalchip{cursor:pointer}#r5pn{position:fixed;inset:0;z-index:400;background:#080A1Ccc;display:grid;place-items:center;color:#fff;font:500 16px/1.4 Figtree,sans-serif}#r5pn>div{background:#171C44;border:2px solid #4A5499;border-radius:20px;padding:22px 28px;width:520px;max-width:88vw;max-height:84vh;overflow:auto}#r5pn h3{margin:12px 0 6px;font-size:18px}#r5pn p{margin:7px 0;color:#C9D0F2}#r5pn .r5pc{float:left;margin:2px 11px 0 0}#r5pn p{overflow:hidden}#r5pn b{color:#C3A6FF;display:block}#r5pn .m b{color:#FF9C8C}#r5pn button{margin-top:14px;height:46px;padding:0 24px;border-radius:23px;border:0;font-size:17px;cursor:pointer}\n.r5 button:focus-visible{outline:3px solid #5CC8F0;outline-offset:3px}@media(prefers-reduced-motion:reduce){.r5body .halo{animation:none}}\n.r5pc{display:inline-block;box-sizing:border-box;width:38px;height:38px;border-radius:50%;border:2px solid #C3A6FF;background:#1E2450 center/cover}#menu .r5mod .rn-ghost{margin-top:14px}#menu .r5.lk{max-width:640px}#menu .r5 .r5lkn{margin:18px 0;font-weight:700;color:#FFC93C}\nhtml.phone #menu .r5 h1{font-size:28px}html.phone .r5map{grid-template-columns:190px minmax(0,1fr);gap:16px}html.phone .r5body{width:190px;height:400px}html.phone .r5body text{font-size:22px}html.phone .r5top{gap:12px;margin-bottom:8px}html.phone .r5os{grid-template-columns:1fr 1fr;gap:12px}html.phone .r5o{padding:12px 14px;gap:9px}html.phone .r5ob{grid-template-columns:104px minmax(0,1fr);gap:12px}html.phone .r5ob>img{width:104px}html.phone .r5ob>div{gap:8px}html.phone .r5also{display:none}html.phone #menu .r5pick{padding-top:6px}html.phone #menu .r5cp{margin-top:14px}html.phone #menu .r5cp img{width:206px}html.phone #menu .r5rp{margin-top:18px}html.phone #menu .r5rp button{padding:18px 16px}html.phone #menu .r5ep{margin-top:16px}html.phone .r5sk{margin-top:14px}html.phone .r5st{margin-top:10px;gap:18px}html.phone #menu .r5cls img{width:62%}html.phone #menu .r5lv button{height:46px}html.phone .r5go{margin-top:14px}\n.r5rl{grid-template-rows:auto 1fr}#menu .r5 .lead{max-width:none}#menu .r5ep{grid-template-columns:repeat(3,minmax(0,1fr))}#menu .r5ep button{padding:18px 8px;gap:6px}#menu .r5ep img{width:36%}#menu .r5ep img:last-child{width:50%}html.phone #menu .r5ep svg{width:22px}html.phone #r5pn{font-size:13px}html.phone #r5pn h3{font-size:15px;margin:8px 0 4px}html.phone #r5pn>div{padding:14px 18px}html.phone #r5pn button{height:44px;font-size:15px;margin-top:8px}\n";
  document.head.append(st);
}
/* ---- v64 Infection run: relics and strain mutations as real duel rules. They live in g.cfg.r5 = {rel: [...], mut: [...]}; without it nothing changes. ---- */
const R5FR = () => typeof LANG !== 'undefined' && LANG === 'fr',
  R5T = (en, fr) => (R5FR() ? fr : en),
  r5tx = (a, i) => a[i + (R5FR() ? a.length / 2 : 0)]; // tables hold the English texts, then the French ones
const R5REL = {
  sentry: ['First line of defence', 'The first cell you play in each fight arrives on Guard.', 'Première ligne', 'La première cellule que vous jouez à chaque combat arrive en Garde.'],
  rush: ['Rapid recruitment', 'The first new cell you play each turn can attack at once.', 'Recrutement rapide', 'La première nouvelle cellule jouée à chaque tour peut attaquer aussitôt.'],
  lic: ['Differentiation signal', 'Cells you evolve gain +20 damage and +20 HP.', 'Signal de différenciation', 'Les cellules que vous faites évoluer gagnent +20 dégâts et +20 PV.'],
  clonal: ['Clonal expansion', 'When you evolve a cell, the old card returns to your hand.', 'Expansion clonale', "Quand vous faites évoluer une cellule, l'ancienne carte revient dans votre main."],
  stem: ['Stem cell niche', 'The first of your cells destroyed in each fight returns to your hand.', 'Niche de cellules souches', 'La première de vos cellules détruite à chaque combat revient dans votre main.'],
  serum: ['Hyperimmune serum', 'Each antibody or Complement card you play also deals 15 to the enemy Host.', 'Sérum hyperimmun', "Chaque carte Anticorps ou Complément jouée inflige aussi 15 à l'hôte adverse."],
  loop: ['Cytokine loop', 'The first Molecule you play each turn draws 1 card.', 'Boucle de cytokines', 'La première Molécule jouée à chaque tour fait piocher 1 carte.'],
  metab: ['Metabolic switch', 'Your first card each turn costs 1 AP less.', 'Virage métabolique', 'Votre première carte de chaque tour coûte 1 PA de moins.'],
  phago: ['Phagolysosome', 'Destroying a Pathogen or Disease on your turn gives back 2 AP.', 'Phagolysosome', 'Détruire un pathogène ou une maladie pendant votre tour rend 2 PA.'],
  serial: ['Serial killer', 'Once per turn, a cell that destroys a card can attack again.', 'Tueuse en série', 'Une fois par tour, une cellule qui détruit une carte peut attaquer à nouveau.'],
  spill: ['Bystander killing', 'Attack damage beyond what a card had left hits the enemy Host.', 'Dégâts collatéraux', "Les dégâts d'attaque en trop touchent l'hôte adverse."],
  fever: ['Fever response', 'While your Host is below half, your cells deal +20 damage.', 'Réponse fébrile', 'Tant que votre hôte est sous la moitié, vos cellules infligent +20 dégâts.'],
  swarm: ['Swarm', 'With 4 cells on your board, each of them deals +15 damage.', 'Essaim', 'Avec 4 cellules sur votre plateau, chacune inflige +15 dégâts.'],
  barrier: ['Mucosal barrier', 'The first hit on your Host each enemy turn deals 20 less.', 'Barrière muqueuse', 'Le premier coup sur votre hôte à chaque tour adverse inflige 20 de moins.'],
  chronic: ['Tissue repair', 'At the start of your turn, your most wounded cell heals 20.', 'Réparation tissulaire', 'Au début de votre tour, votre cellule la plus blessée récupère 20 PV.'],
  niche: ['Tissue residents', 'You start each fight with a Tier 1 cell from your deck on the board.', 'Résidentes des tissus', 'Vous commencez chaque combat avec une cellule de palier 1 de votre deck sur le plateau.']
};
const R5MUT = {
  resist: ['Resistant', 'Enemy cards heal 10 at the start of their turn.', 'Finish wounded targets the same turn.', 'Résistante', 'Les cartes ennemies récupèrent 10 PV au début de leur tour.', 'Achevez les cibles blessées dans le même tour.'],
  escape: ['Immune escape', 'The first enemy Pathogen or Disease you would destroy survives with 10 HP.', 'Keep a small attack for the last 10 HP.', 'Échappement immunitaire', 'Le premier pathogène ou la première maladie que vous devriez détruire survit avec 10 PV.', 'Gardez une petite attaque pour les 10 derniers PV.'],
  virul: ['Hypervirulent', 'Enemy hits on your Host deal 10 more.', 'Keep cells and Guard on your board.', 'Hypervirulente', 'Les coups ennemis sur votre hôte infligent 10 de plus.', 'Gardez des cellules et une Garde sur votre plateau.'],
  repl: ['Fast replication', 'The enemy draws 1 extra card every 3rd turn.', 'Win early.', 'Réplication rapide', "L'ennemi pioche 1 carte de plus tous les 3 tours.", 'Gagnez vite.'],
  capsule: ['Capsule', 'The first hit on each enemy card deals 20 less.', 'Open with a weak attack.', 'Capsule', 'Le premier coup sur chaque carte ennemie inflige 20 de moins.', 'Commencez par une attaque faible.'],
  quorum: ['Quorum sensing', 'With 3 cards on its board, the enemy deals +10 damage.', 'Do not let its board fill up.', 'Détection du quorum', "Avec 3 cartes sur son plateau, l'ennemi inflige +10 dégâts.", 'Ne laissez pas son plateau se remplir.'],
  toxin: ['Exotoxin', 'Each enemy turn, your cell with the least HP loses 10 HP.', 'Heal, or play sturdy cells.', 'Exotoxine', 'À chaque tour ennemi, votre cellule qui a le moins de PV perd 10 PV.', 'Soignez, ou jouez des cellules solides.']
};
const R5COND = {
  bac: ['Bacteraemia', 'A bacterium takes one of your 4 cell slots until you destroy it.', 'Bactériémie', "Une bactérie occupe l'un de vos 4 emplacements de cellule jusqu'à ce que vous la détruisiez."],
  wall: ['Granuloma', 'Hits on the enemy Host lose 20.', 'Granulome', "Les coups sur l'hôte adverse perdent 20."],
  fever: ['Fever', 'From turn 2, both Hosts lose 8 at the start of their turn.', 'Fièvre', 'Dès le tour 2, les deux hôtes perdent 8 au début de leur tour.'],
  wave: ['Second wave', 'From its turn 4, the enemy gains 1 more AP per turn.', 'Deuxième vague', "À partir de son tour 4, l'ennemi gagne 1 PA de plus par tour."]
};
const r5on = (g, k) => !!(g.cfg && g.cfg.r5 && g.cfg.r5.rel.includes(k));
const r5mu = (g, k) => !!(g.cfg && g.cfg.r5 && g.cfg.r5.mut.includes(k));
const r5say = (g, k, x, pi) => EV(g, Object.assign({t: 'lab', txt: r5tx(R5REL[k] || R5MUT[k], 0)}, x ? {pos: posOf(g, x)} : {pi: pi || 0}));
const r5act = g => (g.t % 2 === 1 ? g.first : 1 - g.first); // whose turn it is
function r5wrap(name, fn) {
  const o = window[name];
  if (typeof o !== 'function') throw new Error('r5: ' + name);
  window[name] = function (...a) {
    return a[0] && a[0].cfg && a[0].cfg.r5 ? fn(o, ...a) : o(...a);
  };
}
r5wrap('newCell', (o, g, pi, card, old, old2) => {
  const p = g.p[pi],
    x = o(g, pi, card, old, old2);
  if (pi !== 0 || !x) return x;
  if (!old) {
    if (r5on(g, 'sentry') && !p.used.r5sentry) {
      p.used.r5sentry = 1;
      x.fl.guard = true;
      r5say(g, 'sentry', x);
    }
    if (r5on(g, 'rush') && !p.tb.r5rush) {
      p.tb.r5rush = 1;
      x.born = -1;
      r5say(g, 'rush', x);
    }
  } else {
    if (r5on(g, 'lic') && x.fl.lic !== 1) {
      giveLic(x);
      r5say(g, 'lic', x);
    }
    if (r5on(g, 'clonal')) {
      const k = p.disc.lastIndexOf(old.c);
      if (k >= 0 && p.hand.length < HANDMAX) {
        p.hand.push(p.disc.splice(k, 1)[0]);
        r5say(g, 'clonal', x);
      }
    }
  }
  return x;
});
r5wrap('calc', (o, g, spi, t, ...r) => {
  const d = o(g, spi, t, ...r);
  return d > 0 && t.owner === 1 && spi === 0 && r5mu(g, 'capsule') && !t.fl.r5cap ? Math.max(0, d - 20) : d;
});
r5wrap('applyDamage', (o, g, spi, t, d, ...r) => {
  if (t.owner === 1 && spi === 0) {
    if (r5mu(g, 'escape') && isPD(t.c) && d >= t.hp && !g.p[1].used.r5esc) {
      g.p[1].used.r5esc = 1;
      r5say(g, 'escape', t);
      if (t.hp <= 10) return 0;
      d = t.hp - 10;
    }
    t.fl.r5cap = 1;
  }
  return o(g, spi, t, d, ...r);
});
r5wrap('destroy', (o, g, x, by, src) => {
  const was = onBoard(g, x),
    c = x.c,
    inert = x.fl.inert;
  o(g, x, by, src);
  if (!was || onBoard(g, x) || inert || g.over) return;
  const p = g.p[0];
  if (x.owner === 0 && !isPD(c) && !c.leader && r5on(g, 'stem') && !p.used.r5stem) {
    const k = p.disc.lastIndexOf(c);
    if (k >= 0 && p.hand.length < HANDMAX) {
      p.used.r5stem = 1;
      p.hand.push(p.disc.splice(k, 1)[0]);
      r5say(g, 'stem');
    }
  }
  if (x.owner === 1 && isPD(c) && r5on(g, 'phago') && r5act(g) === 0) {
    p.ap = Math.min(MAXAP, p.ap + 2);
    r5say(g, 'phago');
  }
});
r5wrap('doAttack', (o, g, pi, x, ai, t) => {
  const real = pi === 0 && t && typeof t === 'object' && t.owner === 1 && x.c.atks[ai][2] > 0,
    hp = real ? t.hp : 0,
    d = real ? atkDmg(g, pi, x, t, ai) : 0,
    esc0 = g.p[1].used.r5esc;
  o(g, pi, x, ai, t);
  if (!real || g.over || onBoard(g, t) || esc0 !== g.p[1].used.r5esc) return;
  if (r5on(g, 'spill') && d > hp && x.c.name !== 'CAR T cell') {
    const s = wallCut(g, 1, d - hp);
    if (s > 0) {
      g.p[1].host -= s;
      EV(g, {t: 'host', pi: 1, d: s, src: null});
      L(g, r5tx(R5REL.spill, 0) + R5T(': the enemy Host takes ', " : l'hôte adverse perd ") + s + '.');
      hostDown(g, 0, g.p[1]);
    }
  }
  if (r5on(g, 'serial') && !g.p[0].tb.r5serial && onBoard(g, x) && !g.over) {
    g.p[0].tb.r5serial = 1;
    x.fl.att = 0;
    r5say(g, 'serial', x);
  }
});
const r5plus = (g, pi) =>
  pi === 0
    ? (r5on(g, 'fever') && g.p[0].host < g.p[0].hmax / 2 ? 20 : 0) + (r5on(g, 'swarm') && g.p[0].im.filter(y => !y.fl.inert).length >= 4 ? 15 : 0)
    : r5mu(g, 'quorum') && g.p[1].im.length + g.p[1].pd.length >= 3 ? 10 : 0;
r5wrap('atkDmg', (o, g, pi, x, t, ai) => {
  const d = o(g, pi, x, t, ai);
  return d > 0 ? d + r5plus(g, pi) : d;
});
r5wrap('hostDmg', (o, g, pi, x, ai) => {
  const d = o(g, pi, x, ai);
  return d > 0 ? d + r5plus(g, pi) : d;
});
r5wrap('hostHit', (o, g, pi, x, base) => {
  if (pi === 1 && base > 0) {
    if (r5mu(g, 'virul')) base += 10;
    if (r5on(g, 'barrier') && g.p[0].used.r5bar !== g.t) {
      g.p[0].used.r5bar = g.t;
      base = Math.max(0, base - 20);
      r5say(g, 'barrier');
    }
  }
  return o(g, pi, x, base);
});
r5wrap('costOf', (o, g, pi, c) => {
  const a = o(g, pi, c);
  return pi === 0 && a > 0 && a < 90 && r5on(g, 'metab') && !g.p[0].tb.r5c ? a - 1 : a;
});
r5wrap('tmPlay', (o, g, pi, card, cost) => {
  if (pi === 0) {
    const p = g.p[0];
    if (card.ap > 0) p.tb.r5c = 1;
    if (r5on(g, 'loop') && card.cat === 'Molecule' && !p.tb.r5m) {
      p.tb.r5m = 1;
      draw(g, 0, 1);
      r5say(g, 'loop');
    }
    if (r5on(g, 'serum') && card.cat === 'Antibody / complement') {
      const s = wallCut(g, 1, 15);
      if (s > 0) {
        g.p[1].host -= s;
        EV(g, {t: 'host', pi: 1, d: s, src: null});
        L(g, r5tx(R5REL.serum, 0) + R5T(': the enemy Host takes ', " : l'hôte adverse perd ") + s + '.');
        hostDown(g, 0, g.p[1]);
      }
    }
  }
  return o(g, pi, card, cost);
});
r5wrap('startTurn', (o, g, pi) => {
  o(g, pi);
  if (g.over) return;
  const p = g.p[pi];
  if (pi === 0 && r5on(g, 'chronic')) {
    const w = p.im.filter(x => x.hp < x.c.hp && !x.fl.inert);
    if (w.length) {
      const y = w.reduce((m, z) => (z.hp / z.c.hp < m.hp / m.c.hp ? z : m));
      y.hp = healTo(y, 20);
      r5say(g, 'chronic', y);
    }
  }
  if (pi === 1) {
    if (r5mu(g, 'resist')) for (const x of [...p.im, ...p.pd]) if (x.hp < x.c.hp) x.hp = Math.min(x.c.hp, x.hp + 10);
    if (r5mu(g, 'toxin')) {
      const w = g.p[0].im.filter(x => !x.fl.inert);
      if (w.length) {
        const y = w.reduce((m, z) => (z.hp < m.hp ? z : m));
        r5say(g, 'toxin', y);
        applyDamage(g, 1, y, 10, r5tx(R5MUT.toxin, 0), null, 'abil');
      }
    }
  }
});
r5wrap('beginTurn', (o, g, pi) => {
  o(g, pi);
  if (pi === 1 && !g.over && r5mu(g, 'repl') && g.p[1].turn % 3 === 0) {
    draw(g, 1, 1);
    r5say(g, 'repl', null, 1);
  }
});
{
  const o = window.newGame;
  window.newGame = function (d0, d1, first, cfg) {
    const g = o(d0, d1, first, cfg);
    if (cfg && cfg.r5 && cfg.r5.rel.includes('niche')) {
      const p = g.p[0],
        k = p.deck.findIndex(c => c.cat === 'Cell' && c.tier === 1);
      if (k >= 0 && p.im.length < 4) p.im.push(new Inst(p.deck.splice(k, 1)[0], 0, -1));
    }
    return g;
  };
}
/* ---- Infection run: state. 5 fights with a choice of 2 organs each, then the boss. ---- */
const R5KEY = 'tcg_run_v5', R5BEST = 'tcg_run_v5_best';
const R5DECKS = ['T Th1/CD8', 'B/Th2/Tfh', 'Myeloid tank'];
const R5ORG = [['Skin', 'Throat', 'Lungs', 'Gut'], ['Blood', 'Spleen', 'Liver', 'Lymph node'], ['Heart', 'Kidney', 'Brain', 'Bone marrow']];
const R5STEP = [ // organ group, missions that lend the enemy, deck depth, Host, AP, kills to win, deck size
  {o: 0, ms: [3, 4, 5], c: 2, h: 200, ap: 4, k: 3, n: 20},
  {o: 0, ms: [6, 7, 8], c: 4, h: 270, ap: 4, k: 3, n: 24},
  {o: 1, ms: [8, 9, 10], c: 6, h: 340, ap: 5, k: 4, n: 28},
  {o: 1, ms: [10, 11, 12], c: 8, h: 440, ap: 6, k: 4, n: 32},
  {o: 2, ms: [11, 12, 13, 14], c: 9, h: 520, ap: 6, k: 4, n: 36}
];
const R5NUM = {host: 400, heal: 0.25, retry: 0.5, hardH: 50, hardC: 1, boss: {c: 9, h: 640, ap: 7}, maxDeck: 34, minDeck: 14};
const R5REW = {
  relic: ['Relic', 'Choose 1 of 3 relics.', 'Relique', 'Choisissez 1 relique parmi 3.'],
  evolve: ['Evolution', 'Turn a cell of your deck into a stronger one, twice.', 'Évolution', 'Remplacez une cellule de votre deck par une plus forte, deux fois.'],
  heal: ['Recovery', 'Heal completely and gain 40 maximum Host.', 'Guérison', "Soin complet et +40 à l'hôte maximum."],
  purge: ['Clean-up', 'Remove up to 3 cards from your deck.', 'Nettoyage', "Retirez jusqu'à 3 cartes de votre deck."]
};
const R5ORGF = {Skin: ['La peau', 'dans la peau'], Throat: ['La gorge', 'dans la gorge'], Lungs: ['Les poumons', 'dans les poumons'], Gut: ["L'intestin", "dans l'intestin"], Blood: ['Le sang', 'dans le sang'], Spleen: ['La rate', 'dans la rate'], Liver: ['Le foie', 'dans le foie'], 'Lymph node': ['Le ganglion', 'dans le ganglion'], Heart: ['Le cœur', 'dans le cœur'], Kidney: ['Le rein', 'dans le rein'], Brain: ['Le cerveau', 'dans le cerveau'], 'Bone marrow': ['La moelle osseuse', 'dans la moelle osseuse']};
let R5 = null, R5UI = {cls: 'T Th1/CD8', lvl: 0, seed: '', deck: false, quit: false};
const r5hash = runHash;
function r5rnd() {
  R5.rs = (R5.rs + 0x6d2b79f5) | 0;
  let t = Math.imul(R5.rs ^ (R5.rs >>> 15), 1 | R5.rs);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const r5pick = a => a[Math.floor(r5rnd() * a.length)];
const r5shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r5rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const r5save = () => { try { R5 ? localStorage.setItem(R5KEY, JSON.stringify(R5)) : localStorage.removeItem(R5KEY); } catch (e) {} };
const r5load = () => { try { const r = JSON.parse(localStorage.getItem(R5KEY)); R5 = r && r.v === 5 ? r : null; } catch (e) { R5 = null; } };
const r5best = () => { try { return JSON.parse(localStorage.getItem(R5BEST)) || {}; } catch (e) { return {}; } };
const r5newSeed = () => Math.random().toString(36).slice(2, 6).toUpperCase();
const r5muts = (seed, lvl) => Object.keys(R5MUT).sort((a, b) => r5hash(seed + 'm' + a) - r5hash(seed + 'm' + b)).slice(0, lvl); // known before the run starts
const r5n = () => Object.values(R5.deck).reduce((a, b) => a + b, 0);
const r5add = n => (R5.deck[n] = (R5.deck[n] || 0) + 1);
const r5del = n => { if (--R5.deck[n] <= 0) delete R5.deck[n]; };
const r5t1 = () => Object.entries(R5.deck).reduce((a, [n, k]) => a + (C[n].cat === 'Cell' && C[n].tier === 1 ? k : 0), 0);
const r5enemy = m => pname24(M24[m - 1]);
function r5new(cls, lvl, seed) {
  R5 = {v: 5, cls, lvl, seed, rs: r5hash('run' + seed), mut: r5muts(seed, lvl), rel: [], deck: runStartDeck(cls), host: R5NUM.host + (cls === 'B/Th2/Tfh' ? 50 : 0), hmax: R5NUM.host + (cls === 'B/Th2/Tfh' ? 50 : 0), step: 0, path: [], retry: 1, seen: [], screen: 'relic', first: true, st: {fights: 0, kills: 0, turns: 0, tries: 0}};
  R5.offer = r5relics();
  r5save();
}
const r5relics = () => r5shuf(Object.keys(R5REL).filter(k => !R5.rel.includes(k))).slice(0, 3);
function r5map() {
  // the two organs of this step: one hard fight with a condition that gives a relic, one plain fight with another reward
  if (R5.step >= R5STEP.length) R5.opt = [{boss: true, org: 'Whole body', m: 15, e: r5enemy(15)}];
  else {
    const S = R5STEP[R5.step],
      org = r5shuf(R5ORG[S.o].filter(o => !R5.path.includes(o))),
      ms = r5shuf(S.ms.filter(m => !R5.seen.includes(m)));
    if (ms.length < 2) ms.push(...r5shuf(S.ms.filter(m => !ms.includes(m))));
    const plain = ['evolve', 'heal', 'purge'].filter(k => k !== R5.lastRew);
    let rw = r5pick(plain);
    if (R5.host < R5.hmax * 0.45 && plain.includes('heal')) rw = 'heal';
    R5.opt = [{org: org[0], m: ms[0], hard: true, cond: r5pick(Object.keys(R5COND)), rew: 'relic'}, {org: org[1], m: ms[1], rew: rw}];
    if (r5rnd() < 0.5) R5.opt.reverse();
    R5.opt.forEach(x => (x.e = r5enemy(x.m)));
  }
  R5.screen = 'map';
  r5save();
}
function r5vals(x) {
  if (x.boss) return {c: R5NUM.boss.c, h: R5NUM.boss.h, ap: R5NUM.boss.ap, k: 99, n: 40};
  const S = R5STEP[R5.step];
  return {c: Math.min(9, S.c + (x.hard ? R5NUM.hardC : 0)), h: S.h + (x.hard ? R5NUM.hardH : 0), ap: S.ap, k: S.k, n: S.n};
}
function r5setup(x) {
  const v = r5vals(x),
    lim = SAVE24.limit;
  let ai;
  SAVE24.limit = 99;
  try { ai = aiDeck24(Object.assign({}, M24[x.m - 1], {deck_limit: v.n, player_deck: 'own'})); } finally { SAVE24.limit = lim; }
  ai = runScaleAI(ai, {c: v.c, k: x.boss ? 'B' : 'P'});
  const cfg = {lead: [LEADERKEY[R5.cls] || null, null], host: [R5.hmax, v.h], hs: [R5.host, null], win: [v.k, 4], apinc: [4, v.ap], nopaid: [0, 0], label: x.e, r5: {rel: R5.rel.slice(), mut: R5.mut.slice()}};
  if (x.boss) cfg.boss2 = {at: 0.5};
  if (x.cond) cfg.mev = {k: x.cond};
  return {you: deckFromCounts24(R5.deck), ai, cfg};
}
function r5cards() {
  // 3 different cards to choose from: a cell, a molecule or antibody, and a free slot. Cards of your archetype come 4 times as often; Tier 2 and 3 cells only if your deck can evolve into them.
  const fam = new Set(Object.keys(FIXEDDECKS[R5.cls])),
    own = Object.keys(R5.deck).map(n => C[n]),
    pool = CARDS_RAW.filter(c => !/^S\d/.test(c.id)).map(c => C[c.name]).filter(c => c && c.bsl !== 4 && (R5.deck[c.name] || 0) < runCap(c) &&
      (c.cat !== 'Cell' || c.tier === 1 || (c.tier === 2 && own.some(o => evOk(c, o))) || (c.tier === 3 && R5.step >= 3 && own.some(o => evOk(c, o))))),
    out = [];
  for (const f of [c => c.cat === 'Cell', c => c.cat !== 'Cell' && !isPD24(c), () => true]) {
    const p = pool.filter(c => f(c) && !out.includes(c.name)),
      w = p.map(c => (fam.has(c.name) ? 4 : 1) * (c.cat === 'Cell' && c.tier > 1 ? 1.6 : 1));
    let r = r5rnd() * w.reduce((a, b) => a + b, 0), i = 0;
    while (i < p.length - 1 && (r -= w[i]) >= 0) i++;
    if (p[i]) out.push(p[i].name);
  }
  return out;
}
function r5evos() {
  // up to 3 evolutions: a cell of the deck and what it becomes
  const o = [];
  for (const n of Object.keys(R5.deck)) {
    const c = C[n];
    if (c.cat !== 'Cell' || c.tier > (R5.step >= 3 ? 2 : 1) || (c.tier === 1 && r5t1() <= 7)) continue;
    for (const t of CARDS_RAW) if (!/^S\d/.test(t.id) && t.cat === 'Cell' && t.tier === c.tier + 1 && evOk(C[t.name], c) && (R5.deck[t.name] || 0) < runCap(C[t.name])) o.push([n, t.name]);
  }
  const s = r5shuf(o), out = [];
  const fam = FIXEDDECKS[R5.cls];
  s.sort((a, b) => (fam[b[1]] ? 1 : 0) - (fam[a[1]] ? 1 : 0));
  for (const e of s) if (out.length < 3 && !out.some(z => z[1] === e[1])) out.push(e);
  return out;
}
function r5result(win, g) {
  const x = R5.opt[R5.cur], me = g.p[0];
  R5.st.turns += Math.max(1, me.turn || 1);
  R5.st.kills += me.kills;
  if (!win) {
    R5.st.tries++;
    if (R5.retry > 0) {
      R5.retry--;
      R5.host = Math.max(R5.host0 || 0, Math.round(R5.hmax * R5NUM.retry));
      R5.screen = 'map';
      r5save();
      return 'retry';
    }
    return r5end(false);
  }
  R5.st.fights++;
  R5.path.push(x.org);
  R5.seen.push(x.m);
  if (x.boss) return r5end(true);
  R5.host = Math.min(R5.hmax, Math.max(1, Math.round(me.host)) + Math.round(R5.hmax * R5NUM.heal));
  R5.lastRew = x.rew;
  R5.rew = x.rew;
  R5.step++;
  R5.offer = r5cards();
  R5.screen = 'card';
  r5save();
  return 'win';
}
function r5end(win) {
  R5.win = win;
  R5.screen = 'end';
  const b = r5best();
  b.runs = (b.runs || 0) + 1;
  if (win) { b.wins = (b.wins || 0) + 1; b.lvl = Math.max(b.lvl == null ? -1 : b.lvl, R5.lvl); }
  try { localStorage.setItem(R5BEST, JSON.stringify(b)); } catch (e) {}
  r5save();
  return win ? 'won' : 'lost';
}
function r5bonus() {
  // after the card choice: the reward printed on the organ
  R5.offer = null;
  if (R5.rew === 'heal') {
    R5.hmax += 40;
    R5.host = R5.hmax;
    return r5map();
  }
  if (R5.rew === 'relic') { R5.offer = r5relics(); R5.screen = 'relic'; }
  if (R5.rew === 'evolve') { R5.left = 2; R5.offer = r5evos(); R5.screen = 'evolve'; if (!R5.offer.length) return r5map(); }
  if (R5.rew === 'purge') { R5.left = 3; R5.screen = 'purge'; }
  r5save();
}
/* ---- Infection run: screens ---- */
const R5XY = {Brain: [150, 46], Throat: [150, 112], 'Lymph node': [106, 142], Lungs: [178, 176], Heart: [142, 200], Liver: [122, 246], Spleen: [186, 246], Kidney: [186, 290], Gut: [146, 316], Blood: [58, 268], Skin: [246, 300], 'Bone marrow': [122, 446]};
const R5ART = {
  Brain: '<path d="M-22 6C-26-10-14-20-2-18C10-22 24-12 22 2C22 12 12 14 4 12C-6 18-20 16-22 6Z"/><path class="ln" d="M-12-6C-6-10-2-4-6 2M4-12C10-8 6-2 12 2"/>',
  Throat: '<path d="M-7-14H7L5 14H-5Z"/><path class="ln" d="M-6-6H6M-6 1H6M-5 8H5"/>',
  'Lymph node': '<path d="M-12-4C-10-14 8-14 12-2C14 8 2 14-6 10C-12 8-13 2-12-4Z"/><circle class="ln" cx="-2" cy="-2" r="3"/>',
  Lungs: '<path d="M-6-20C-22-18-30 6-26 22C-18 26-8 20-6 12ZM6-20C22-18 30 6 26 22C18 26 8 20 6 12Z"/>',
  Heart: '<path d="M0 18C-22 2-18-16-6-14C-2-14 0-10 0-8C2-14 16-16 17-2C17 8 8 14 0 18Z"/>',
  Liver: '<path d="M-28-8C-14-18 14-16 28-10C24 2 4 6-8 14C-22 18-32 6-28-8Z"/>',
  Spleen: '<path d="M-8-14C6-18 16-6 12 8C8 16-6 16-8 8C-4 0-12-4-8-14Z"/>',
  Kidney: '<path d="M-2-16C12-16 14 14 0 16C-10 16-8 6-3 1C-9-4-11-15-2-16Z"/>',
  Gut: '<path d="M-28-14H28V16H-28Z" style="fill:none;stroke-width:9"/><path class="tb" d="M-16-2H14M14 7H-16"/>',
  Blood: '<path d="M0-16C8-4 12 2 12 8A12 12 0 0 1-12 8C-12 2-8-4 0-16Z"/>',
  Skin: '<path d="M-14-10H14V-3H-14ZM-14 0H14V12H-14Z"/><path class="ln" d="M-7-10V-18M4-10V-19"/>',
  'Bone marrow': '<path d="M-6-18A6 6 0 0 1 0-22A6 6 0 0 1 6-18L4 18A6 6 0 0 1 0 22A6 6 0 0 1-6 18Z"/>'
};
const R5ICO = {
  relic: '<path d="M12 3l7 5v8l-7 5-7-5V8z"/><path d="M12 8v8M8 12h8"/>',
  evolve: '<path d="M12 20V5M6 11l6-6 6 6"/>',
  heal: '<path d="M12 20C5 15 3 11 4 8c1-4 6-4 8 0 2-4 7-4 8 0 1 3-1 7-8 12z"/>',
  purge: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',
  cond: '<path d="M12 3l9 16H3z"/><path d="M12 9v5M12 16.5v.5"/>'
};
const r5ic = k => '<svg class="r5i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + R5ICO[k] + '</svg>';
const R5PIC = {sentry: 'C17', rush: 'C02', lic: 'C21', clonal: 'C35', stem: 'M69', serum: 'A02', loop: 'M07', metab: 'M27', phago: 'C18', serial: 'C25', spill: 'M54', fever: 'M37', swarm: 'L04', barrier: 'M58', chronic: 'C19', niche: 'C36'}; // each relic shows the art of a card
const r5pic = k => '<span class="r5pc" style="background-image:url(&quot;' + artURL(R5PIC[k]) + '&quot;)"></span>';
const r5nm = n => { const c = C[n], t = c && TXT59[lang59()][c.id]; return t ? t[0] : n; };
const r5org = o => (R5FR() ? R5ORGF[o][0] : o);
const r5s = (n, en, fr) => n + ' ' + R5T(en + (n === 1 ? '' : 's'), fr + (n > 1 ? 's' : ''));
const r5muN = n => n + ' mutation' + (n > 1 ? 's' : '');
const r5img = n => '<img alt="' + esc(r5nm(n)) + '" src="' + cardURL(C[n].id) + '">';
const r5name = k => (DMETA[k] || {n: k}).n;
function r5body() {
  const P = R5.path, now = R5.screen === 'map' ? R5.opt.filter(x => !x.boss).map(x => x.org) : [], boss = R5.screen === 'map' && R5.opt[0].boss;
  const limb = '<path d="M150 96V120M150 150V330M112 142L70 236 52 330M188 142L230 236 248 330M128 330L118 450 112 590M172 330L182 450 188 590"/>',
    torso = '<path d="M108 134Q150 118 192 134Q206 190 190 262Q192 310 186 346H114Q108 310 110 262Q94 190 108 134Z"/>', head = '<ellipse cx="150" cy="54" rx="37" ry="44"/>',
    way = (a, b, k) => '<path class="' + k + '" d="M' + a + 'Q' + ((a[0] + b[0]) / 2 + 22) + ' ' + (a[1] + b[1]) / 2 + ' ' + b + '"/>';
  let o = '<svg class="r5body' + (boss ? ' boss' : '') + '" viewBox="0 0 300 620" role="img" aria-label="' + R5T('The path of the infection', "Le chemin de l'infection") + '"><g class="b0">' + limb + torso + head + '</g><g class="b1">' + limb + torso + head + '</g>';
  for (let i = 1; i < P.length; i++) if (R5XY[P[i - 1]] && R5XY[P[i]]) o += way(R5XY[P[i - 1]], R5XY[P[i]], 'way');
  if (P.length) for (const n of now) o += way(R5XY[P[P.length - 1]], R5XY[n], 'nxt');
  for (const n of Object.keys(R5XY)) {
    const st = P.includes(n) ? 'dn' : now.includes(n) ? 'on' : 'off', [x, y] = R5XY[n];
    o += '<g class="og ' + st + '" transform="translate(' + x + ' ' + y + ')">' + (st === 'on' ? '<circle class="halo" r="32"/>' : '') + '<g class="oa">' + R5ART[n] + '</g>' + (st === 'dn' ? '<circle class="ck" cx="13" cy="-13" r="9"/><path class="ct" d="M9-13l3 3 5-6"/>' : '') + '</g>';
  }
  for (const n of now) { const [x, y] = R5XY[n]; o += '<text x="' + x + '" y="' + (y + 45) + '">' + r5org(n) + '</text>'; }
  return o + '</svg>';
}
const r5mutHTML = list => list.length ? list.map(k => '<div class="r5m"><b>' + r5tx(R5MUT[k], 0) + '</b><span>' + r5tx(R5MUT[k], 1) + '</span><em>' + r5tx(R5MUT[k], 2) + '</em></div>').join('') : '<div class="r5m wild"><b>' + R5T('Wild type', 'Souche sauvage') + '</b><span>' + R5T('No mutation. A good first run.', 'Aucune mutation. Bien pour une première fois.') + '</span></div>';
const r5strain = () => '<div class="r5strain s"><h3>' + R5T('The strain', 'La souche') + '</h3>' + r5mutHTML(R5.mut) + '</div>';
function r5top() {
  const pc = Math.round((100 * R5.host) / R5.hmax);
  let st = '';
  for (let i = 0; i < 6; i++) st += '<i class="' + (i < R5.step || (R5.win && i === 5) ? 'dn' : i === R5.step ? 'on' : '') + (i === 5 ? ' bs' : '') + '">' + (i === 5 ? 'Boss' : i + 1) + '</i>';
  return '<div class="r5top"><div class="r5steps" role="img" aria-label="' + R5T('Fight ' + (R5.step + 1) + ' of 6', 'Combat ' + (R5.step + 1) + ' sur 6') + '">' + st + '</div><div class="r5host"><span>' + R5T('Your Host', 'Votre hôte') + '</span><b>' + R5.host + ' / ' + R5.hmax + '</b><div><i style="width:' + pc + '%"' + (pc < 40 ? ' class="low"' : '') + '></i></div></div>' +
    '<span class="r5try' + (R5.retry ? '' : ' no') + '">' + (R5.retry ? R5T('1 second chance', '1 seconde chance') : R5T('No second chance left', 'Plus de seconde chance')) + '</span><button class="rn-ghost" data-r5="deck">Deck · ' + r5n() + '</button><button class="rn-ghost" data-r5="quit">' + (R5UI.quit ? R5T('Click again to end the run', 'Cliquez encore pour arrêter') : R5T('End run', 'Arrêter')) + '</button></div>';
}
const r5rels = () => '<div class="r5rels' + (R5.rel.length > 3 ? ' many' : '') + '"><h3>' + R5T('Your relics', 'Vos reliques') + '</h3>' + (R5.rel.length ? R5.rel.map(k => '<div class="r5rl">' + r5pic(k) + '<b>' + r5tx(R5REL[k], 0) + '</b><span>' + r5tx(R5REL[k], 1) + '</span></div>').join('') : '<p>' + R5T('None yet.', 'Aucune pour le moment.') + '</p>') + '</div>';
function r5deckBox() {
  if (!R5UI.deck) return '';
  const o = {Cell: 0, Molecule: 1, 'Antibody / complement': 2}, L = Object.entries(R5.deck).sort((a, b) => (o[C[a[0]].cat] == null ? 3 : o[C[a[0]].cat]) - (o[C[b[0]].cat] == null ? 3 : o[C[b[0]].cat]) || C[b[0]].tier - C[a[0]].tier || a[0].localeCompare(b[0])), ld = esc(r5nm(LEADERKEY[R5.cls]));
  return '<div class="r5mod" data-r5="deck"><div><h2>' + R5T('Your deck', 'Votre deck') + ' · ' + r5s(r5n(), 'card', 'carte') + '</h2><div class="r5dk">' + L.map(([n, k]) => '<span>' + r5img(n) + (k > 1 ? '<i>×' + k + '</i>' : '') + '</span>').join('') + '</div><p>' + R5T('Your Leader, ' + ld + ', waits outside the deck.', 'Votre Leader, ' + ld + ', attend hors du deck.') + '</p><button class="rn-ghost">' + R5T('Close', 'Fermer') + '</button></div></div>';
}
function r5start() {
  const b = r5best(), mu = r5muts(R5UI.seed || (R5UI.seed = r5newSeed()), R5UI.lvl);
  return '<h1>' + R5T('Infection run', 'Mode Infection') + '</h1><p class="lead">' + R5T('Five fights and a boss. Choose your way through the body, collect relics, and clear the infection.', "Cinq combats et un boss. Choisissez votre chemin dans le corps, trouvez des reliques et éliminez l'infection.") + '</p><div class="r5st"><div><h3>1. ' + R5T('Your deck', 'Votre deck') + '</h3><div class="r5cls">' +
    R5DECKS.map(k => '<button class="' + (R5UI.cls === k ? 'on' : '') + '" aria-pressed="' + (R5UI.cls === k) + '" data-r5="cls" data-k="' + esc(k) + '"><img alt="" src="' + leaderURL(LEADERKEY[k]) + '"><b>' + esc(r5name(k)) + '</b><small>Leader' + R5T(': ', ' : ') + esc(r5nm(LEADERKEY[k])) + '</small></button>').join('') +
    '</div><p class="r5note">' + R5T('You start with 20 cards. Your deck, your Host and your relics carry over from fight to fight. You may lose one fight and try it again.', "Vous commencez avec 20 cartes. Votre deck, votre hôte et vos reliques passent d'un combat à l'autre. Vous pouvez perdre un combat et le rejouer une fois.") + '</p></div>' +
    '<div class="r5strain"><h3>2. ' + R5T('The strain', 'La souche') + '</h3><div class="r5lv" role="group" aria-label="' + R5T('Number of mutations', 'Nombre de mutations') + '">' + [0, 1, 2, 3].map(i => '<button class="' + (R5UI.lvl === i ? 'on' : '') + '" aria-pressed="' + (R5UI.lvl === i) + '" data-r5="lvl" data-k="' + i + '">' + (i ? r5muN(i) : R5T('Wild type', 'Sauvage')) + '</button>').join('') + '</div>' + r5mutHTML(mu) +
    (R5UI.lvl ? '<button class="rn-ghost" data-r5="reroll">' + R5T('Another strain', 'Une autre souche') + '</button>' : '') + '</div></div><div class="r5go"><button class="rn-go" data-r5="begin">' + R5T('Start the run', 'Commencer') + '</button>' +
    (b.runs ? '<span>' + r5s(b.runs, 'run', 'partie') + ', ' + (b.wins || 0) + R5T(' won', ' gagnée' + (b.wins > 1 ? 's' : '')) + (b.lvl > 0 ? R5T('. Best: ', '. Record : ') + r5muN(b.lvl) : '') + '</span>' : '') + '</div>';
}
function r5optHTML(x, i) {
  const v = r5vals(x), nm = esc(r5nm(x.e));
  if (x.boss)
    return '<div class="r5o hard boss"><div class="r5oh"><h2>' + R5T('The boss', 'Le boss') + '</h2><u>' + R5T('Whole body', 'Tout le corps') + '</u></div><div class="r5ob">' + r5img(x.e) + '<div><p class="r5v"><span><b>' + v.h + '</b>' + R5T('Host', "d'hôte") + '</span></p><div class="r5ln c">' + r5ic('cond') + '<div><b>' + R5T('Two phases', 'Deux phases') + '</b><span>' +
      R5T('Only the enemy Host counts. At half, ' + nm + ' takes over: enemy cells turn into pathogens.', "Seul l'hôte adverse compte. À la moitié, " + nm + ' prend le contrôle : les cellules ennemies deviennent des pathogènes.') + '</span></div></div></div></div><button class="rn-go boss" data-r5="fight" data-i="' + i + '">' + R5T('Fight the boss', 'Affronter le boss') + '</button></div>';
  return '<div class="r5o' + (x.hard ? ' hard' : '') + '"><div class="r5oh"><h2>' + r5org(x.org) + '</h2><u>' + (x.hard ? R5T('Hard fight', 'Combat difficile') : R5T('Fight', 'Combat')) + '</u></div><div class="r5ob">' + (C[x.e] ? r5img(x.e) : '') + '<div><p class="r5v"><span><b>' + v.h + '</b>' + R5T('Host', "d'hôte") + '</span><span><b>' + v.k + '</b>' + R5T('kills to win', 'éliminations') + '</span></p>' +
    (x.cond ? '<div class="r5ln c">' + r5ic('cond') + '<div><b>' + r5tx(R5COND[x.cond], 0) + '</b><span>' + r5tx(R5COND[x.cond], 1) + '</span></div></div>' : '') +
    '<div class="r5ln w">' + r5ic(x.rew) + '<div><b>' + r5tx(R5REW[x.rew], 0) + '</b><span>' + r5tx(R5REW[x.rew], 1) + '</span></div></div><div class="r5also">' + R5T('Every win also offers a new card.', 'Chaque victoire propose aussi une nouvelle carte.') + '</div></div></div><button class="rn-go" data-r5="fight" data-i="' + i + '">' + R5T('Fight in the ' + x.org.toLowerCase(), 'Combattre ' + R5ORGF[x.org][1]) + '</button></div>';
}
function r5mapHTML() {
  const boss = R5.opt[0].boss;
  return r5top() + '<div class="r5map">' + r5body() + '<div class="r5main"><h1>' + (boss ? R5T('The infection has spread everywhere', "L'infection s'est répandue partout") : R5.step ? R5T('Where next?', 'Où aller ensuite ?') : R5T('Where do you meet the infection?', "Où affrontez-vous l'infection ?")) + '</h1>' + (R5UI.msg ? '<p class="r5msg">' + R5UI.msg + '</p>' : '') + '<div class="r5os">' + R5.opt.map(r5optHTML).join('') + '</div><div class="r5two">' + r5strain() + r5rels() + '</div></div></div>';
}
function r5pickHTML() {
  const s = R5.screen;
  let h, b, sk = '';
  if (s === 'relic') {
    h = [R5.first ? R5T('Choose your first relic', 'Choisissez votre première relique') : R5T('Choose a relic', 'Choisissez une relique'), R5T('It lasts for the whole run.', 'Elle dure toute la partie.')];
    b = '<div class="r5rp">' + R5.offer.map(k => '<button data-r5="relic" data-k="' + k + '">' + r5pic(k) + '<b>' + r5tx(R5REL[k], 0) + '</b><span>' + r5tx(R5REL[k], 1) + '</span></button>').join('') + '</div>';
  } else if (s === 'card') {
    const full = r5n() >= R5NUM.maxDeck;
    h = [R5T('You won. Add a card to your deck', 'Gagné ! Ajoutez une carte à votre deck'), full ? R5T('Your deck is full.', 'Votre deck est plein.') : R5T('Then: ', 'Ensuite : ') + r5tx(R5REW[R5.rew], 0).toLowerCase() + '.'];
    b = '<div class="r5cp">' + R5.offer.map(n => '<button data-r5="card" data-k="' + esc(n) + '"' + (full ? ' disabled' : '') + '>' + r5img(n) + '<span>' + (R5.deck[n] ? R5T('You have ', 'Vous en avez ') + R5.deck[n] : R5T('New', 'Nouvelle')) + '</span></button>').join('') + '</div>';
    sk = '<button class="rn-ghost big" data-r5="skip">' + R5T('Take no card', 'Ne rien prendre') + '</button>';
  } else if (s === 'evolve') {
    h = [R5T('Evolve a cell', 'Faites évoluer une cellule'), R5.left === 2 ? R5T('Choose one evolution. You will do this twice.', 'Choisissez une évolution. Vous le ferez deux fois.') : R5T('One more evolution.', 'Encore une évolution.')];
    b = '<div class="r5ep">' + R5.offer.map((e, i) => '<button data-r5="evolve" data-i="' + i + '" aria-label="' + esc(r5nm(e[0]) + R5T(' becomes ', ' devient ') + r5nm(e[1])) + '">' + r5img(e[0]) + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>' + r5img(e[1]) + '</button>').join('') + '</div>';
    sk = '<button class="rn-ghost big" data-r5="next">' + R5T('Skip', 'Passer') + '</button>';
  } else {
    h = [R5T('Remove cards', 'Retirez des cartes'), R5T('Up to ' + R5.left + ' more. A smaller deck finds its best cards more often. Minimum ' + R5NUM.minDeck + ' cards.', 'Encore ' + R5.left + ' au maximum. Un petit deck trouve plus souvent ses meilleures cartes. Minimum ' + R5NUM.minDeck + ' cartes.')];
    b = '<div class="r5dk pg">' + Object.entries(R5.deck).sort((a, b) => (C[a[0]].tier || 0) - (C[b[0]].tier || 0)).map(([n, k]) => { const c = C[n], no = r5n() <= R5NUM.minDeck || (c.cat === 'Cell' && c.tier === 1 && r5t1() <= 7); return '<button data-r5="purge" data-k="' + esc(n) + '"' + (no ? ' disabled' : '') + ' aria-label="' + R5T('Remove ', 'Retirer ') + esc(r5nm(n)) + '">' + r5img(n) + (k > 1 ? '<i>×' + k + '</i>' : '') + '</button>'; }).join('') + '</div>';
    sk = '<button class="rn-go" data-r5="next">' + R5T('Done', 'Terminé') + '</button>';
  }
  return r5top() + '<div class="r5pick"><h1>' + h[0] + '</h1><p class="lead">' + h[1] + '</p>' + b + '<div class="r5sk">' + sk + '</div></div>';
}
function r5endHTML() {
  const s = R5.st, m = R5.mut.length;
  return '<div class="r5map fin">' + r5body() + '<div class="r5main"><h1>' + (R5.win ? R5T('The infection is cleared', "L'infection est éliminée") : R5T('The infection won this time', "L'infection a gagné cette fois")) + '</h1><p class="lead">' +
    (!R5.win ? R5T('You reached fight ' + (R5.step + 1) + ' of 6.', 'Vous avez atteint le combat ' + (R5.step + 1) + ' sur 6.') : m ? R5T('You beat the boss with ' + r5muN(m) + '.', 'Vous avez battu le boss avec ' + r5muN(m) + '.') : R5T('You beat the boss with the wild type strain.', 'Vous avez battu le boss avec la souche sauvage.')) + '</p><div class="r5nums">' +
    [[s.fights, R5T('fights won', 'combats gagnés')], [s.kills, R5T('pathogens destroyed', 'pathogènes détruits')], [s.turns, R5T('turns played', 'tours joués')], [r5n(), R5T('cards in your deck', 'cartes dans le deck')]].map(a => '<div><b>' + a[0] + '</b><small>' + a[1] + '</small></div>').join('') + '</div><div class="r5two">' + r5strain() + r5rels() + '</div><div class="r5go"><button class="rn-go" data-r5="new">' +
    (R5.win && R5.lvl < 3 ? R5T('New run, one more mutation', 'Rejouer, une mutation de plus') : R5T('New run', 'Rejouer')) + '</button><button class="rn-ghost big" data-r5="again">' + R5T('Same strain again', 'Même souche') + '</button><button class="rn-ghost big" data-r5="deck">' + R5T('See the deck', 'Voir le deck') + '</button></div></div></div>';
}
// the run opens after the three training missions; players who already know the game (three missions won, or an earlier run) keep it
const r5open = () => {
  if (R5 || trained24() || Object.keys(SAVE24.done || {}).length >= 3 || r5best().runs) return true;
  try { return !!JSON.parse(localStorage.getItem('tcg_run_meta_v1') || '{}').runs; } catch (e) { return false; }
};
const r5lock = () => '<div class="r5 lk"><h1>' + R5T('Infection run', 'Mode Infection') + '</h1><p class="lead">' + R5T('Five fights and a boss, with relics and mutating strains. It opens when you finish the training missions of the campaign.', "Cinq combats et un boss, avec des reliques et des souches qui mutent. Il s'ouvre quand vous terminez les missions d'entraînement de la campagne.") + '</p><p class="r5lkn">' + R5T('Training missions: ', "Missions d'entraînement : ") + TRAIN24.filter(i => SAVE24.done[i]).length + ' / ' + TRAIN24.length + '</p><button class="rn-go" data-r5="camp">' + R5T('Go to the campaign', 'Aller à la campagne') + '</button></div>';
VIEWS.run = () => {
  if (!R5) r5load();
  if (!r5open()) return r5lock();
  return '<div class="r5">' + (!R5 ? r5start() : R5.screen === 'map' ? r5mapHTML() : R5.screen === 'end' ? r5endHTML() : r5pickHTML()) + (R5 ? r5deckBox() : '') + '</div>';
};
const r5go = () => { HS.view = 'run'; buildHome(); for (const k of ['menu', 'views', 'pstage']) if ($(k)) $(k).scrollTop = 0; };
function r5fight(i) {
  const x = R5.opt[i];
  R5.cur = i;
  R5.host0 = R5.host;
  R5UI.msg = '';
  r5save();
  const s = r5setup(x);
  if (CFG._lvl == null) CFG._lvl = CFG.level;
  if (CFG._you == null) CFG._you = CFG.you;
  Object.assign(CFG, {youList: s.you, aiList: s.ai, you: R5.cls, level: 'postdoc', mode: 'ai', mission: null, m24: null, s24: null, hard24: false, cfg: s.cfg, tutorial: false, run: 'r5'});
  seedRnd(r5hash(R5.seed + R5.step + 't' + R5.st.tries));
  newGameFromCfg();
}
// the chip on the duel board; a click opens the list of relics and mutations
window.runChip = () => (R5 && R5.opt && R5.cur != null && G ? (R5.opt[R5.cur].boss ? 'Boss' : R5T('Fight ' + (R5.step + 1) + ' of 6', 'Combat ' + (R5.step + 1) + ' sur 6')) + ' · ' + R5T('Goal: ', 'But : ') + (G.cfg.boss2 ? R5T('enemy Host to 0', 'hôte adverse à 0') : winOf(G, 0) + R5T(' kills', ' éliminations')) + ' · ' + R5T('Relics and strain', 'Reliques et souche') : '');
function r5panel(open) {
  let o = $('r5pn');
  if (o) o.remove();
  if (!open || !G || !G.cfg || !G.cfg.r5) return;
  o = document.createElement('div');
  o.id = 'r5pn';
  o.setAttribute('role', 'dialog');
  const x = R5.opt[R5.cur], row = (t, m) => '<p class="' + (m ? 'm' : '') + '">' + (m ? '' : r5pic(t)) + '<b>' + r5tx(m ? m[t] : R5REL[t], 0) + '</b>' + r5tx(m ? m[t] : R5REL[t], 1) + '</p>';
  o.innerHTML = '<div><h3>' + R5T('Your relics', 'Vos reliques') + '</h3>' + G.cfg.r5.rel.map(k => row(k)).join('') + '<h3>' + R5T('The strain', 'La souche') + '</h3>' + (G.cfg.r5.mut.map(k => row(k, R5MUT)).join('') || '<p>' + R5T('Wild type: no mutation.', 'Souche sauvage : aucune mutation.') + '</p>') + (x.cond ? '<h3>' + R5T('This organ', 'Cet organe') + '</h3>' + row(x.cond, R5COND) : '') + '<button class="btn-primary">' + R5T('Close', 'Fermer') + '</button></div>';
  o.onclick = e => { if (e.target === o || e.target.closest('button')) o.remove(); };
  document.body.appendChild(o);
  o.querySelector('button').focus({preventScroll: true});
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('r5pn')) r5panel(false); else if (R5UI.deck && R5) { R5UI.deck = false; if (HS.view === 'run') buildHome(); } } });
document.addEventListener('click', e => {
  if (e.target.closest('#goalchip') && CFG.run === 'r5') return r5panel(true);
  const b = e.target.closest('[data-r5]');
  if (!b || b.disabled) return;
  const a = b.dataset.r5, k = b.dataset.k;
  if (a !== 'quit') R5UI.quit = false;
  if (a === 'cont') { CFG.run = null; HS.view = 'run'; toMenu(); return; }
  if (a === 'camp') { HS.view = 'camp'; buildHome(); return; }
  if (a === 'cls') R5UI.cls = k;
  else if (a === 'lvl') R5UI.lvl = +k;
  else if (a === 'reroll') R5UI.seed = r5newSeed();
  else if (a === 'begin') r5new(R5UI.cls, R5UI.lvl, R5UI.seed);
  else if (a === 'deck') { R5UI.deck = !R5UI.deck; buildHome(); return; }
  else if (a === 'quit') { if (!R5UI.quit) { R5UI.quit = true; buildHome(); return; } R5UI.quit = false; R5UI.msg = ''; R5 = null; r5save(); R5UI.seed = ''; }
  else if (a === 'relic') { R5.rel.push(k); R5.first = false; r5map(); }
  else if (a === 'card' || a === 'skip') { if (a === 'card') r5add(k); const h = R5.rew === 'heal'; r5bonus(); R5UI.msg = h ? R5T('You recovered: ' + R5.host + ' / ' + R5.hmax + ' Host.', 'Vous êtes guéri : hôte ' + R5.host + ' / ' + R5.hmax + '.') : ''; }
  else if (a === 'evolve') { const [f, t] = R5.offer[+b.dataset.i]; r5del(f); r5add(t); if (--R5.left <= 0 || !(R5.offer = r5evos()).length) r5map(); else r5save(); }
  else if (a === 'purge') { r5del(k); if (--R5.left <= 0) r5map(); else r5save(); }
  else if (a === 'next') r5map();
  else if (a === 'fight') { r5fight(+b.dataset.i); return; }
  else if (a === 'new' || a === 'again') {
    const w = R5.win, c = R5.cls, l = R5.lvl, s = R5.seed;
    R5 = null; r5save(); R5UI.msg = ''; R5UI.cls = c;
    if (a === 'again') r5new(c, l, s); else { R5UI.lvl = Math.min(3, l + (w ? 1 : 0)); R5UI.seed = r5newSeed(); }
  }
  r5go();
});
{
  const o = window.onGameOver;
  window.onGameOver = (win, g) => {
    if (o) o(win, g);
    if (CFG.run !== 'r5' || !R5 || g.r5done) return;
    g.r5done = 1;
    r5panel(false);
    const r = r5result(win, g), ov = $('over'), st = ov.querySelector('.stats'), btns = ov.querySelector('.btns'), h = R5.host;
    R5UI.msg = r === 'retry' ? R5T('You lost, but the run goes on: this was your second chance. Choose again.', "Perdu, mais la partie continue : c'était votre seconde chance. Choisissez à nouveau.") : '';
    const t = {win: R5T('Host ' + h + ' / ' + R5.hmax + ' after healing.', 'Hôte ' + h + ' / ' + R5.hmax + ' après les soins.'), retry: R5T('You use your second chance. You continue with ' + h + ' Host.', 'Vous utilisez votre seconde chance. Vous continuez avec ' + h + " d'hôte."), won: R5T('The infection is cleared.', "L'infection est éliminée."), lost: R5T('Your run ends here.', "Votre partie s'arrête ici.")}[r];
    if (st) st.insertAdjacentHTML('afterend', '<p class="c24res">' + t + '</p>');
    if (btns) btns.innerHTML = '<button class="btn-primary" data-r5="cont">' + {win: R5T('Take your reward', 'Prendre la récompense'), retry: R5T('Back to the run', 'Retour à la carte'), won: R5T('See your run', 'Voir le bilan'), lost: R5T('See your run', 'Voir le bilan')}[r] + '</button>';
  };
  // the seat intro plays before the first fight of a run only
  const i = BENCH.intro;
  BENCH.intro = d => (CFG.run === 'r5' && R5 && (R5.step || R5.st.tries) ? d && d() : i(d));
  const m = window.onMenu;
  window.onMenu = () => {
    const was = CFG.run === 'r5';
    CFG.run = null;
    r5panel(false);
    if (was) { HS.view = 'run'; if (R5 && R5.screen === 'map') R5UI.msg = R5T('You left the fight. It starts again from the beginning.', 'Vous avez quitté le combat. Il recommencera depuis le début.'); }
    m();
  };
}

/* v70: the tutorial is two short guided duels (from the Lab mode). One move at a time; cards are read on a big picture. */
(function () {
  const F = () => (typeof LANG !== 'undefined' && LANG === 'fr' ? 1 : 0), q = s => document.querySelector(s);
  const KIT = {
    burn: {p1: 'Saccharomyces cerevisiae', c1: 'Monocyte', c2: 'Inflammatory monocyte', t2: 'Macrophage', g: 'Kupffer cell', m: 'IL-1b',
      mon: {'Saccharomyces cerevisiae': 2, 'Escherichia coli K-12 (lab strain)': 2, 'Monocyte': 3, 'Inflammatory monocyte': 3, 'Neutrophil': 3, 'NK cell': 1, 'Macrophage': 3, 'M1 macrophage': 3},
      wed: {'Influenza A (seasonal)': 2, 'Saccharomyces cerevisiae': 2, 'Monocyte': 3, 'Inflammatory monocyte': 2, 'Neutrophil': 2, 'Kupffer cell': 2, 'Macrophage': 3, 'M1 macrophage': 2, 'IL-1b': 2}}
  };
  const HANDS = {
    mon: K => [[K.p1, K.c1, K.c2, K.t2, K.c1, K.c2], ['Escherichia coli K-12 (lab strain)', 'Naive B cell', 'Naive CD4 T cell', 'Naive B cell', 'Saccharomyces cerevisiae', 'Naive CD4 T cell']],
    wed: K => [['Influenza A (seasonal)', K.g, K.c1, K.m, K.t2, K.c2], ['Escherichia coli K-12 (lab strain)', 'Naive B cell', 'Naive CD4 T cell', 'Tfh cell', 'IgM', 'Naive B cell']]
  };
  const nm = n => (C[n] ? TXT59[F() ? 'fr' : 'en'][C[n].id][0] : n);
  // zones of a card face, in the face's own 420 x 650 units: [x, y, w, h]
  const Z = {
    name: () => [2, 168, 78, 480], cost: () => [2, 6, 78, 96], fam: () => [2, 108, 78, 52], tier: () => [2, 158, 78, 50], hp: () => [334, 6, 80, 288], from: () => [86, 10, 200, 64],
    text: n => { const h = SPN.sizeOf(C[n], F() ? 'fr' : 'en')[1]; return [86, 650 - h - 4, 330, h]; }
  };
  const T1 = (n, l) => ({z: n, t: l});
  const me = () => G.p[0], inHand = n => me().hand.some(c => c.name === n), hs = n => '#hand [data-id="' + C[n].id + '"]';
  const ready = () => [...document.querySelectorAll('#stage #z-me .slot[data-inst]')].filter(e => e.querySelector('.tag.ready'));
  const on = n => me().im.some(x => x.c.name === n);
  const cntH = n => me().hand.filter(c => c.name === n).length;
  const atkN = () => (G.tm ? G.tm[0].atk : 0);
  const pdStep = (n, t) => ({turn: 1, move: t, done: () => me().pd.length >= 1, can: () => inHand(n) || S.pending || S.discard, pulse: () => [hs(n), '#hand .hand-slot.k-pd']});
  const cellStep = (a, b, t) => ({turn: 1, move: t, done: () => me().im.length >= 2 || (me().tb.newc || 0) >= 2, can: () => me().im.length < 4 && me().hand.some(c => c.tier === 1), pulse: () => [me().im.some(x => x.c.name === a) ? hs(b) : hs(a), hs(b), hs(a)]});
  const endStep = (turn, t) => ({turn, move: t, done: () => S.turn === 1, can: () => { try { ENDWARN = {g: G, t: G.t, ap: -1}; } catch (e) {} return true; }, pulse: () => ['#endturn']});
  const STEPS = {
    mon: K => [
      {turn: 1, say: ['Hi, I’m Théo. I work in an immunology lab, and I make cards. You play, I explain. One move at a time.', 'Salut, moi c’est Théo. Je travaille dans un labo d’immunologie, et je fabrique des cartes. Tu joues, j’explique. Un coup à la fois.']},
      {turn: 1, sel: '[data-host="me"]', say: ['This is your Host. It is the body you protect. If it falls to zero, you lose.', 'Voici ton hôte. C’est le corps que tu protèges. S’il tombe à zéro, tu perds.']},
      {turn: 1, sel: '[data-host="opp"]', say: ['This one is mine. Same rule. But there is a faster way: destroy 2 of my Pathogens, and you win.', 'Celui-là est à moi. Même règle. Mais il y a plus rapide : détruis 2 de mes pathogènes, et tu gagnes.']},
      {turn: 1, card: K.p1, beats: [
        T1('name', ['Now, how to read a card. Red side: this is a Pathogen. It attacks my Host for you.', 'Maintenant, comment lire une carte. Côté rouge : c’est un pathogène. Il attaque mon hôte pour toi.']),
        T1('cost', ['BSL is how dangerous it is. BSL 1: you can play it for free.', 'Le BSL, c’est son danger. BSL 1 : tu peux le jouer gratuitement.']),
        T1('hp', ['Its health. At zero, it is destroyed.', 'Ses points de vie. À zéro, il est détruit.']),
        T1('text', ['Its attacks: the name, the price, and the damage in big. The red word is a special power. Read it, it is always useful.', 'Ses attaques : le nom, le prix, et les dégâts en gros. Le mot en rouge est un pouvoir spécial. Lis-le, c’est toujours utile.'])]},
      pdStep(K.p1, ['Click <b>' + nm(K.p1) + '</b> in your hand.', 'Clique sur <b>' + nm(K.p1) + '</b> dans ta main.']),
      {turn: 1, card: K.c1, beats: [
        T1('cost', ['An immune cell. Your defence. At the top: its price in AP, the action points. Zero: it is free.', 'Une cellule immunitaire. Ta défense. En haut : son prix en PA, les points d’action. Zéro : c’est gratuit.']),
        T1('hp', ['Its health, like before.', 'Ses points de vie, comme tout à l’heure.']),
        T1('text', ['Its attack: 1 AP to use it, and the big number is the damage.', 'Son attaque : 1 PA pour l’utiliser, et le grand chiffre, ce sont les dégâts.']),
        T1('fam', ['The badges under the price can wait. One thing at a time.', 'Les badges sous le prix, on verra plus tard. Une chose à la fois.'])]},
      cellStep(K.c1, K.c2, ['Place 2 cells: <b>' + nm(K.c1) + '</b>, then <b>' + nm(K.c2) + '</b>. It is 2 new cells per turn, never more.', 'Pose 2 cellules : <b>' + nm(K.c1) + '</b>, puis <b>' + nm(K.c2) + '</b>. C’est 2 nouvelles cellules par tour, jamais plus.']),
      endStep(1, ['Your cells need one turn before they attack. Press <b>End turn</b>.', 'Tes cellules ont besoin d’un tour avant d’attaquer. Appuie sur <b>Fin du tour</b>.']),
      {turn: 2, sel: '[data-pips="me"]', say: ['Your action points. You get some every turn. What you don’t spend, you keep.', 'Tes points d’action. Tu en gagnes à chaque tour. Ceux que tu ne dépenses pas, tu les gardes.']},
      {turn: 2, card: K.t2, need: K.t2, beats: [
        T1('fam', ['Now the badges. This one is the lineage: the family of the cell.', 'Maintenant, les badges. Celui-ci, c’est la lignée : la famille de la cellule.']),
        T1('tier', ['Two black dots: Tier 2. A cell that has grown up. You can’t put it on an empty place.', 'Deux points noirs : palier 2. Une cellule qui a grandi. Tu ne peux pas la poser sur une place vide.']),
        T1('from', ['And this badge says which cell it grows from. Here, a cell of this family with one dot. You have one on the board.', 'Et ce badge dit de quelle cellule elle vient. Ici, une cellule de cette famille avec un seul point. Tu en as une sur le plateau.']),
        T1('text', ['More damage. That’s why we let cells grow up.', 'Plus de dégâts. C’est pour ça qu’on laisse grandir les cellules.'])]},
      {turn: 2, move: ['Evolve it. Click <b>' + nm(K.t2) + '</b>, then the cell that lights up.', 'Fais-la évoluer. Clique sur <b>' + nm(K.t2) + '</b>, puis sur la cellule qui s’allume.'], done: () => on(K.t2), can: () => inHand(K.t2) && me().ap >= 2 && me().im.some(x => x.c.tier === 1), pulse: () => [hs(K.t2)]},
      {turn: 2, move: ['Attack. Click a cell marked <b>Ready</b>, choose its attack, then my Pathogen.', 'Attaque. Clique sur une cellule marquée <b>Prête</b>, choisis son attaque, puis mon pathogène.'], atk: 1, can: () => me().ap >= 1 && ready().length > 0, pulse: () => { const a = ready(), t = a.filter(e => e.innerHTML.indexOf(C[K.t2].id) >= 0), m = a.filter(e => !e.classList.contains('k-P')); return t.length ? t : m.length ? m : a; }},
      endStep(2, ['Good. If you have points left, attack again. Then press <b>End turn</b>.', 'Bien. S’il te reste des points, attaque encore. Puis appuie sur <b>Fin du tour</b>.']),
      {turn: 3, say: ['You know enough to beat me. So now I stop helping.', 'Tu en sais assez pour me battre. Alors maintenant, j’arrête de t’aider.'], last: 1}
    ],
    wed: K => [
      {turn: 1, say: ['Three new things now: dangerous Pathogens, Guard, and the small cards.', 'Trois nouveautés maintenant : les pathogènes dangereux, la Garde, et les petites cartes.']},
      {turn: 1, card: 'Influenza A (seasonal)', beats: [
        T1('cost', ['BSL 2. More dangerous than your yeast.', 'BSL 2. Plus dangereux que ta levure.']),
        T1('from', ['So it has a price: you discard 1 card from your hand to play it.', 'Donc il a un prix : tu défausses 1 carte de ta main pour le jouer.']),
        T1('text', ['But look at the free attack. 15 to my Host, every turn. It’s worth it.', 'Mais regarde l’attaque gratuite. 15 à mon hôte, à chaque tour. Ça vaut le coup.'])]},
      pdStep('Influenza A (seasonal)', ['Click <b>Influenza A</b>. Then choose the card you discard: <b>' + nm(K.c2) + '</b> is fine.', 'Clique sur <b>' + nm('Influenza A (seasonal)') + '</b>. Puis choisis la carte à défausser : <b>' + nm(K.c2) + '</b>, par exemple.']),
      cellStep(K.g, K.c1, ['Place 2 cells: <b>' + nm(K.g) + '</b>, then <b>' + nm(K.c1) + '</b>.', 'Pose 2 cellules : <b>' + nm(K.g) + '</b>, puis <b>' + nm(K.c1) + '</b>.']),
      endStep(1, ['Same as before. Press <b>End turn</b>.', 'Comme tout à l’heure. Appuie sur <b>Fin du tour</b>.']),
      {turn: 2, card: K.g, beats: [
        T1('text', ['Guard. It costs 1 AP. Your Host heals 10, and my attacks must hit this cell first.', 'La Garde. Elle coûte 1 PA. Ton hôte récupère 10, et mes attaques doivent d’abord toucher cette cellule.']),
        T1('hp', ['Good health: that’s why this one makes a good shield.', 'Beaucoup de points de vie : c’est pour ça qu’elle fait un bon bouclier.'])]},
      {turn: 2, move: ['Click your <b>' + nm(K.g) + '</b>, then choose <b>Guard</b>.', 'Clique sur <b>' + nm(K.g) + '</b> sur le plateau, puis choisis <b>Garde</b>.'], guard: 1, done: () => me().im.some(x => x.c.name === K.g && x.fl && (x.fl.guard || x.fl.att === G.t)), can: () => on(K.g) && me().ap >= 1, pulse: () => { const r = ready(), g = r.filter(e => e.innerHTML.indexOf(C[K.g].id) >= 0); return g.length ? g : r; }},
      {turn: 2, card: K.m, need: K.m, beats: [
        T1('fam', [K.m === 'IgM' ? 'A small card: an antibody. No health, no dots.' : 'A small card: a cytokine, a signal between cells. No health, no dots.', K.m === 'IgM' ? 'Une petite carte : un anticorps. Pas de points de vie, pas de palier.' : 'Une petite carte : une cytokine, un signal entre cellules. Pas de points de vie, pas de palier.']),
        T1('text', [K.m === 'IgM' ? 'You attach it to a card, mine or yours. The text says what it does in each case.' : 'You play it once, it does what the text says, and it is gone.', K.m === 'IgM' ? 'Tu l’attaches à une carte, à moi ou à toi. Le texte dit ce qu’elle fait dans chaque cas.' : 'Tu la joues une fois, elle fait ce que dit le texte, et elle disparaît.'])]},
      {turn: 2, move: ['Click <b>' + nm(K.m) + '</b>, then follow the message in the middle.', 'Clique sur <b>' + nm(K.m) + '</b>, puis suis le message au milieu.'], mol: 1, done: () => cntH(K.m) < L.cur.m0 && !S.pending, can: () => inHand(K.m) && me().ap >= C[K.m].ap, pulse: () => [hs(K.m)]},
      endStep(2, ['Attack if you can. Then press <b>End turn</b>.', 'Attaque si tu peux. Puis appuie sur <b>Fin du tour</b>.']),
      {turn: 3, say: ['That’s all I know. Almost. The rest is written on the cards.', 'C’est tout ce que je sais. Presque. Le reste est écrit sur les cartes.'], last: 1}
    ]
  };
  const PIC = (document.documentElement.classList.contains('phone') || /\/phone\//.test(location.pathname) ? '../' : '') + 'art/theo.webp';
  const PHONE = /^\.\./.test(PIC), tap = t => (PHONE ? t.replace(/\bClick\b/g, 'Tap').replace(/\bclick\b/g, 'tap').replace(/\bClique\b/g, 'Touche').replace(/\bclique\b/g, 'touche').replace(/\b(Touche|touche) sur /g, '$1 ').replace('puis sur la cellule', 'puis la cellule') : t);
  const L = window.LESSON = {cur: null};
  // ------------------------------------------------------------------ look
  const st = document.createElement('style');
  st.textContent = '#strip:has(.ropt){z-index:90}body.leson #obtip{display:none!important}#les{position:fixed;inset:0;z-index:8500;display:none;font-family:Figtree,sans-serif;pointer-events:none}#les.talk{display:block;pointer-events:auto;cursor:pointer}#les.mv{display:block}' +
    '#les .ring{position:absolute;display:none;border:3px solid #FFD35A;border-radius:14px;box-shadow:0 0 0 200vmax rgba(8,10,18,.62)}#les.full{background:rgba(8,10,18,.74)}' +
    '#les .th{position:absolute;right:3vw;bottom:0;height:82vh;max-width:46vw;object-fit:contain;object-position:bottom;filter:drop-shadow(0 18px 30px rgba(0,0,0,.55))}#les.talk:not(.full) .th{height:58vh}#les.mv .th,#les.mv .bb{display:none}' +
    '#les .cd{position:absolute;left:18vw;top:3vh;height:68vh;aspect-ratio:420/650;border-radius:2.2vh;overflow:hidden;display:none;box-shadow:0 20px 50px rgba(0,0,0,.6)}#les.full .cd{display:block}#les .cd svg{width:100%;height:100%;display:block}' +
    '#les .cd i{position:absolute;border:3px solid #FFD35A;border-radius:1.2vh;box-shadow:0 0 0 100vmax rgba(6,8,14,.66);transition:all .35s ease}' +
    '#les .bb{position:absolute;left:4vw;right:4vw;bottom:3vh;background:rgba(28,35,48,.975);border:2px solid rgba(255,255,255,.22);border-radius:0 18px 18px 18px;padding:2.4vh 3vw 2.2vh;min-height:11vh;color:#fff;font-size:max(16px,2.6vh);line-height:1.32}' +
    '#les .bb b.n,#les .mvb b.n{position:absolute;left:-2px;bottom:100%;background:#F2A24E;color:#2a1d05;padding:1vh 2.6vh .8vh;border-radius:12px 12px 0 0;font:700 max(14px,2.4vh)/1 Bricolage Grotesque,Figtree,sans-serif}' +
    '#les .bb .nx{position:absolute;right:2vw;bottom:1.1vh;color:#FFD35A;font-size:max(12px,1.8vh);font-weight:700}#les .bb .tx{display:block;padding-right:9vw}' +
    '#les .mvb{display:none;position:absolute;left:max(.8vw,6px);bottom:2.5vh;width:max(21.5vw,185px);background:rgba(28,35,48,.97);border:2px solid #F2A24E;border-radius:0 16px 16px 16px;color:#fff;padding:1.8vh 1.4vw;font-size:max(13px,2.25vh);line-height:1.35;pointer-events:auto}#les.mv .mvb{display:block}#les .mvb .tx b{color:#FFD35A}' +
    '#les .mvb .av{position:absolute;right:0;bottom:100%;width:11vh;height:11vh;border-radius:50% 50% 0 0;object-fit:cover;object-position:50% 0;overflow:hidden}' +
    '#les .st{display:inline-block;margin-top:1.2vh;background:none;border:0;padding:4px 0;color:#aeb6c8;font:600 max(12px,1.7vh) Figtree;text-decoration:underline;cursor:pointer;pointer-events:auto}' +
    '.lespulse{outline:4px solid #FFD35A!important;outline-offset:3px;border-radius:12px;animation:lesp 1.1s ease-in-out infinite}@keyframes lesp{50%{outline-color:rgba(255,211,90,.25)}}' +
    '#les.phone .mvb{left:auto;right:6px;width:calc(26vw - 12px);bottom:6px;padding:8px 10px;font-size:12.5px;line-height:1.25;border-radius:12px}#les.phone .mvb .av,#les.phone .mvb b.n{display:none}#les.phone .st{margin-top:3px;font-size:11px;padding:2px 0}#les.phone.play .mvb .st,#les.phone.play .mvb br{display:none}' +
    '@media (orientation:portrait){#les .cd{left:5vw;top:5vh;height:auto;width:52vw}#les .th{height:52vh;right:-6vw;max-width:62vw}#les .bb{font-size:17px}#les .mvb{left:8px;right:8px;width:auto;top:auto;bottom:10px;font-size:15px;padding:10px 12px}}';
  document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'les';
  box.innerHTML = '<div class="ring"></div><img class="th" alt=""><div class="cd"></div><div class="bb"><b class="n">Théo</b><span class="tx"></span><span class="nx"></span></div><div class="mvb"><b class="n">Théo</b><img class="av" alt=""><span class="tx"></span><br><button class="st" data-lesstop></button></div>';
  document.body.appendChild(box);
  const unpulse = () => document.querySelectorAll('.lespulse').forEach(e => e.classList.remove('lespulse'));
  const hide = () => { box.className = ''; unpulse(); if (L.cur) L.cur.shown = ''; };
  L.end = () => { document.body.classList.remove('leson'); hide(); L.cur = null; };
  L.begin = s => {
    L.end();
    if (!s.lesson) return;
    const K = KIT.burn;
    CFG.youList = []; for (const [n, k] of Object.entries(K[s.lesson])) for (let i = 0; i < k; i++) if (C[n]) CFG.youList.push(C[n]);
    document.body.classList.add('leson');
    L.cur = {id: s.lesson, K, i: 0, b: 0, shown: '', steps: STEPS[s.lesson](K), said: s, a0: 0, wait: 0};
    box.querySelectorAll('img').forEach(im => { im.src = PIC; });
    q('#les .st').textContent = F() ? 'Je connais, arrête la leçon' : 'I know this, stop the lesson';
    q('#les .nx').textContent = F() ? 'Continuer ▸' : 'Continue ▸';
  };
  const _ng = newGame;
  newGame = function (d0, d1, first, cfg) {
    const g = _ng.call(this, d0, d1, L.cur ? 0 : first, cfg);
    if (L.cur) HANDS[L.cur.id](L.cur.K).forEach((names, i) => {
      const p = g.p[i], n0 = p.hand.length; p.deck.push(...p.hand); p.hand = [];
      for (const n of names) { let k = -1; p.deck.forEach((c, j) => { if (c.name === n) k = j; }); if (k >= 0) p.hand.push(p.deck.splice(k, 1)[0]); }
      shuffle(p.deck);
      while (p.hand.length < Math.min(n0, 6)) p.hand.push(p.deck.pop());
      if (g.tm && g.tm[i]) g.tm[i].open = p.hand.map(c => c.name);
    });
    return g;
  };
  const _sm = showMull; showMull = function (pi, done) { return L.cur ? done() : _sm.apply(this, arguments); };
  const _am = aiMulligan; aiMulligan = function () { return L.cur ? undefined : _am.apply(this, arguments); };
  const step = () => L.cur && L.cur.steps[L.cur.i];
  const next = () => { const c = L.cur; c.i++; c.b = 0; c.shown = ''; const s = step(); if (s && s.atk) c.a0 = atkN(); if (s && s.mol) c.m0 = cntH(c.K.m); if (!s) L.end(); };
  function draw() {
    const c = L.cur, s = step(), f = F(), ring = q('#les .ring');
    unpulse(); ring.style.display = 'none';
    if (s.move) { box.className = 'mv'; q('#les .mvb .tx').innerHTML = tap(s.move[f]); box.classList.toggle('phone', PHONE); return; }
    const b = s.beats && s.beats[c.b];
    box.className = 'talk' + (s.card || !s.sel ? ' full' : '');
    q('#les .bb .tx').textContent = (b ? b.t : s.say)[f];
    const cd = q('#les .cd');
    if (b) {
      if (cd.dataset.n !== s.card + f) { cd.dataset.n = s.card + f; cd.innerHTML = SVGS[C[s.card].id] + '<i></i>'; }
      const z = Z[b.z](s.card), i = cd.querySelector('i');
      i.style.cssText = 'left:' + z[0] / 4.2 + '%;top:' + z[1] / 6.5 + '%;width:' + z[2] / 4.2 + '%;height:' + z[3] / 6.5 + '%';
      cd.style.visibility = '';
    } else cd.style.visibility = 'hidden';
    if (s.sel) { const e = q('#stage ' + s.sel); if (e) { const r = e.getBoundingClientRect(); ring.style.cssText = 'display:block;left:' + (r.left - 8) + 'px;top:' + (r.top - 8) + 'px;width:' + (r.width + 10) + 'px;height:' + (r.height + 10) + 'px'; } }
  }
  function pulse(list) {
    unpulse();
    let els = [...document.querySelectorAll('#stage #z-opp .valid.k-P')];
    if (!els.length) els = [...document.querySelectorAll('#stage .valid')];
    if (step().mol) { const w = els.filter(e => e.innerHTML.indexOf(C[L.cur.K.c1].id) >= 0); if (w.length) els = w; }
    { const b = document.querySelector('.prplay'); if (b && b.offsetParent && !S.discard) return b.classList.add('lespulse'); }
    if (S.discard) { const d = S.discard, w = L.cur.K.c2; els = d.chosen.length < d.need ? [...document.querySelectorAll(hs(w))].slice(0, 1) : []; }
    if (!els.length) { const o = [...document.querySelectorAll('#stage .ropt:not(.ghost)')], gd = e => /Guard|Garde/.test(e.textContent), bc = e => /B cell|cellule B/i.test(e.textContent), f = o.filter(step().guard ? gd : step().mol && L.cur.K.m === 'IgM' ? bc : e => !gd(e)); els = f.length ? f : o; }
    if (!els.length) for (const s of list) { els = typeof s === 'string' ? [...document.querySelectorAll(s)].slice(0, 1) : [s]; if (typeof s !== 'string') els = list.filter(x => typeof x !== 'string'); if (els.length) break; }
    els.forEach(e => e.classList.add('lespulse'));
  }
  function tick() {
    const c = L.cur; if (!c || !G || !G.p) return;
    if (G.over) return L.end();
    const turn = G.p[0].turn || 0;
    while (step() && step().turn < Math.min(turn, 3)) next();
    const s = step(); if (!s) return;
    const busy = S.turn === 1 || S.busy || (typeof FXN !== 'undefined' && FXN) || (typeof MULL !== 'undefined' && MULL) || turn < s.turn;
    if (busy) { c.wait = 0; return hide(); }
    if (++c.wait < 3) return; // let the last animation finish
    if (s.move) {
      if (s.atk ? atkN() > c.a0 : s.done()) { next(); c.wait = 0; return hide(); }
      if (!s.can() && !S.sel && !S.pending && !S.discard) return next();
    } else if (s.need && !inHand(s.need)) return next();
    const key = c.i + '.' + c.b;
    if (c.shown !== key) { draw(); c.shown = key; }
    if (s.move) {
      if (PHONE) { // first tap reads the card, the button plays it
        const b = q('.prplay'), p = !!(b && b.offsetParent && !S.discard);
        if (p !== box.classList.contains('play')) { box.classList.toggle('play', p); q('#les .mvb .tx').innerHTML = p ? ['Now tap <b>Play this card</b>.', 'Maintenant, touche <b>Jouer cette carte</b>.'][F()] : tap(s.move[F()]); }
      }
      pulse(s.pulse());
    }
  }
  setInterval(tick, 200);
  const go = () => { const c = L.cur, s = step(); if (!c || !s || s.move || !box.classList.contains('talk')) return false; if (s.beats && c.b < s.beats.length - 1) { c.b++; c.shown = ''; tick(); return true; } if (s.last) { const sp = c.said; L.end(); return true; } next(); hide(); if (L.cur) L.cur.wait = 2; tick(); return true; };
  box.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-lesstop]')) return L.end(); go(); });
  document.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') && box.classList.contains('talk')) { e.preventDefault(); e.stopPropagation(); go(); } }, true);
  addEventListener('resize', () => { if (L.cur) L.cur.shown = ''; });
  // ------------------------------------------------------------------ the two duels
  const T = (e, f) => (F() ? f : e), ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const FOE = {
    mon: {ai: {'Naive CD4 T cell': 3, 'Naive B cell': 3, 'Escherichia coli K-12 (lab strain)': 2, 'Saccharomyces cerevisiae': 2}, cfg: {host: [400, 250], win: [2, 4]}},
    wed: {ai: {'Naive CD4 T cell': 3, 'Naive B cell': 3, 'Tfh cell': 2, 'IgM': 2, 'Escherichia coli K-12 (lab strain)': 2, 'Saccharomyces cerevisiae': 2, 'Influenza A (seasonal)': 1}, cfg: {host: [400, 300], win: [3, 4]}}
  };
  const at = () => (ls.get('tcg_lesson') === '1' ? 'wed' : 'mon'); // the lesson that comes next
  const _menu = window.onMenu;
  L.start = function (id) {
    const w = q('#obwel'); if (w) w.remove();
    if (window.OB) { OB.welcomeOpen = false; if (OB.tut && OB.endTutorial) OB.endTutorial(false); }
    ls.set('tcg_welcome_v1', '1');
    if (CFG._lvl == null) CFG._lvl = CFG.level;
    if (CFG._you == null) CFG._you = CFG.you;
    const f = FOE[id];
    CFG.m24 = null; CFG.s24 = null; CFG.run = null; CFG.mission = null;
    CFG.you = 'Myeloid tank'; CFG.mode = 'ai'; CFG.level = 'student'; CFG.tutorial = true; window.OB_TUT = true;
    CFG.aiList = []; for (const [n, k] of Object.entries(f.ai)) for (let i = 0; i < k; i++) CFG.aiList.push(C[n]);
    CFG.cfg = Object.assign({}, f.cfg);
    L.id = id; window.STORYAI = 'Théo';
    L.begin({lesson: id});
    newGameFromCfg();
    CFG.cfg = null; CFG.youList = null; CFG.aiList = null;
    const b = $('tbadge'); if (b) b.style.display = 'none';
  };
  startTutorial = function () { L.start('mon'); };
  const _nc = newGameFromCfg;
  newGameFromCfg = function () { if (!CFG.tutorial) { window.STORYAI = null; L.id = null; if (L.cur) L.end(); } return _nc.apply(this, arguments); };
  window.onMenu = function () { L.end(); window.STORYAI = null; window.OB_TUT = false; CFG.tutorial = false; return _menu.apply(this, arguments); };
  if (typeof BENCH === 'object' && BENCH.intro) { const _in = BENCH.intro; BENCH.intro = function (done) { return L.cur ? done && done() : _in.apply(this, arguments); }; }
  const _oh = overHTML;
  overHTML = function () {
    let h = _oh();
    if (!CFG.tutorial || !L.id || NET || HOT) return h;
    const one = L.id === 'mon'; ls.set('tcg_lesson', one && ls.get('tcg_lesson') !== '2' ? '1' : '2');
    const lost = !(G.over && G.over[0] === 0);
    h = h.replace(/<p class="obnext">[\s\S]*?<\/p>/, '<p class="obnext">' + (one ? T('First duel done. The second one shows Guard and the small cards.', 'Premier duel terminé. Le deuxième montre la Garde et les petites cartes.') : T('You know the rules. The Campaign teaches the rest, one mission at a time.', 'Vous connaissez les règles. La Campagne vous apprend la suite, une mission à la fois.')) + '</p>');
    h = h.replace(/<button class="btn-primary" data-obcamp>[\s\S]*?<\/button>/, (lost ? '<button class="btn-outline" data-les="' + L.id + '">' + T('Try again', 'Réessayer') + '</button>' : '') +
      (one ? '<button class="btn-primary" data-les="wed">' + T('Next: second duel ▶', 'Ensuite : deuxième duel ▶') + '</button>' : '<button class="btn-primary" data-obcamp>' + T('Next: the Campaign ▶', 'Ensuite : la Campagne ▶') + '</button>'));
    return h.replace(/The AI wins/g, 'Théo wins').replace(/L['’]IA gagne/g, 'Théo gagne');
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-les]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const o = $('over'); if (o) { o.style.display = 'none'; o.classList.remove('show', 'on'); } L.start(b.dataset.les); }, true);
  // home button after the first duel, and the Tutorial page
  const _bl = buildLanding;
  const second = () => { if (at() !== 'wed') return; const b = q('#col .landing .obcta'); if (b) b.outerHTML = '<button class="obcta" data-les="wed"><span>' + T('Tutorial', 'Tutoriel') + '</span><b>' + T('Play the second duel', 'Jouer le deuxième duel') + '</b><small>3 min</small></button>'; };
  buildLanding = function () { _bl.apply(this, arguments); second(); };
  second(); setTimeout(second, 600);
})();
/* v72: decks as rewards. Points after every duel, the next deck in sight on the end screen, then "beat it to win it". Storage: tcg_decks_v1 = {pts: {family: points}, own: [decks]} */
(() => {
  const T = (e, f) => (typeof LANG !== 'undefined' && LANG === 'fr' ? f : e), nm = n => (typeof tr === 'function' ? tr(n) : n);
  const dn = k => nm((DMETA[k] && (DMETA[k].sub || DMETA[k].short)) || k), FN = {'T Th1/CD8': ['T cell decks', 'les decks T'], 'Myeloid tank': ['Myeloid decks', 'les decks myéloïdes'], 'B/Th2/Tfh': ['B cell decks', 'les decks B'], 'NK / innate lymphoid': ['the NK deck', 'le deck NK']};
  window.note72 = k => {
    const [p, n] = need72(k);
    if (p >= n) return T('Ready: beat it to win it', 'Prêt : battez-le pour le gagner');
    const f = k === ANY72 ? T('any deck', 'n’importe quel deck') : T(...FN[fam72(k)]);
    return T(`${p} of ${n} points with ${f}`, `${p} / ${n} points avec ${f}`);
  };
  // family of the deck just played; a deck of your own counts for the lineage of most of its cells
  const family = () => {
    if (CFG.run === 'r5' && typeof R5 !== 'undefined' && R5) return R5.cls;
    if (CFG.m24 != null || CFG.s24 != null) return ARCH24();
    const k = LASTDK[0];
    if (FIXEDDECKS[k]) return fam72(k);
    const n = {}, L = k ? deckFor(k) : [];
    for (const c of L) if (c.cat === 'Cell') { const f = /^Myeloid/.test(c.lin) ? 'Myeloid tank' : /^B cell/.test(c.lin) ? 'B/Th2/Tfh' : 'T Th1/CD8'; n[f] = (n[f] || 0) + 1; }
    return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || 'T Th1/CD8';
  };
  const counts = () => !NET && !HOT && !CFG.tutorial && !document.body.classList.contains('leson') && !window.STORYAI;
  const quick = () => counts() && CFG.m24 == null && CFG.s24 == null && !CFG.run && CFG.mission == null && !CFG.cfg;
  window.challenge72 = (k, you) => {
    CFG.mode = 'ai'; CFG.cfg = CFG.youList = CFG.aiList = null; CFG.m24 = CFG.s24 = CFG.mission = null; CFG.tutorial = false;
    const f = fam72(k), mine = you || (LASTDK && LASTDK[0]) || (START72.includes(f) ? f : 'T Th1/CD8');
    CFG.you = PLAYDECKS().includes(mine) || /^My deck: /.test(mine) ? mine : START72.includes(f) ? f : 'T Th1/CD8';
    CFG.ai = k; newGameFromCfg();
  };
  const pic = k => (LEADERKEY[k] ? `<u style="background-image:url('${leaderURL(LEADERKEY[k])}')"></u>` : '');
  const box = (k, a, b, extra) => `<div class="d72" style="--c:${(DMETA[k] || {}).c || '#FFD35A'}">${pic(k)}<div><b>${a}</b><span>${b}</span>${extra || ''}</div></div>`;
  const bar = (p0, p, n) => `<i class="b72" style="--a:${Math.min(100, (100 * p0) / n)}%;--b:${Math.min(100, (100 * p) / n)}%"></i>`;
  const _over = overHTML;
  overHTML = function () {
    let h = _over();
    if (!G || !G.over || !counts()) return h;
    const u = G.p[0].used, o = load72(), win = G.over[0] === 0;
    if (!u.p72) {
      const f = family(), old = o.pts[f] || 0, s0 = sum72(), foe = quick() && LASTDK[1];
      const got = win && foe && ready72(foe) ? foe : null, add = win ? 2 : 1;
      o.pts[f] = old + add; if (got) o.own.push(got); save72();
      u.p72 = {f, old, s0, add, got};
    }
    const v = u.p72, k = next72(v.f); let row = '', bt = '';
    if (v.got) {
      row = box(v.got, T(`${dn(v.got)} is yours`, `${dn(v.got)} est à vous`), T(`New deck, led by ${nm(LEADERKEY[v.got])}.`, `Nouveau deck, mené par : ${nm(LEADERKEY[v.got])}.`));
      bt = `<button class="btn-primary" data-own72="${esc(v.got)}">${T('Play with it', 'Jouer avec')}</button>`;
    } else if (k && ready72(k)) {
      row = box(k, T(`${dn(k)} challenges you`, `${dn(k)} vous défie`), T('Beat this deck once and it is yours.', 'Battez ce deck une fois et il est à vous.'));
      bt = `<button class="btn-primary" data-ch72="${esc(k)}">${T('Take the challenge', 'Relever le défi')}</button>`;
    } else if (k) {
      const [p, n] = need72(k), p0 = p - v.add;
      row = box(k, T(`Next deck: ${dn(k)}`, `Prochain deck : ${dn(k)}`), T(`${p} of ${n} points (+${v.add})`, `${p} / ${n} points (+${v.add})`), bar(p0, p, n));
    }
    if (!row) return h;
    if (h.includes('<div class="bt">')) {
      h = h.replace('<div class="bt">', () => row + '<div class="bt">' + bt);
      if (bt) h = h.replace('class="btn-primary" data-e2="next"', 'class="btn-outline" data-e2="next"').replace(/<button class="btn-outline" data-e2="re">.*?<\/button>/, '');
    } else if (h.includes('<div class="btns')) h = h.replace('<div class="btns', () => row + '<div class="btns');
    return h;
  };
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-ch72]'), w = e.target.closest('[data-own72]');
    if (!c && !w) return;
    e.stopPropagation(); e.preventDefault();
    if (c) return challenge72(c.dataset.ch72);
    CFG.you = w.dataset.own72; const L = PLAYDECKS().filter(k => k !== CFG.you); CFG.ai = L[Math.floor(Math.random() * L.length)]; newGameFromCfg();
  }, true);
  // a locked deck never stays selected after a lost challenge
  const _m = window.onMenu;
  window.onMenu = function () { for (const s of ['ai', 'you']) if (CFG && FIXEDDECKS[CFG[s]] && !deckOn(CFG[s])) { CFG[s] = s === 'ai' ? 'Random legal deck' : 'Myeloid tank'; if (typeof QS !== 'undefined') QS[s] = false; } return _m && _m.apply(this, arguments); };
  const st = document.createElement('style');
  st.textContent = `.d72{display:flex;gap:18px;align-items:center;margin-top:22px;padding:12px 20px 12px 14px;border-radius:20px;background:rgba(255,255,255,.08);max-width:620px;text-align:left;box-sizing:border-box;color:#fff}.over .d72{margin:16px auto}.d72 u{width:76px;height:76px;border-radius:50%;background-size:135% auto!important;background-position:92% 16%!important;border:4px solid var(--c);flex:none;background-color:#0b1030}.d72 b{display:block;font:800 23px/1.15 var(--font-display)}.d72 span{display:block;margin-top:3px;font-size:18px;line-height:1.3;color:#d5dcf2}.d72 div{flex:1}
.b72{display:block;position:relative;height:12px;margin-top:9px;border-radius:6px;background:rgba(255,255,255,.18);overflow:hidden}.b72::before,.b72::after{content:"";position:absolute;left:0;top:0;bottom:0;border-radius:6px}.b72::after{width:var(--a);background:var(--c)}.b72::before{width:var(--b);background:#FFD35A;animation:b72 .8s .5s both}@keyframes b72{from{width:var(--a)}}
html.phone .d72{margin-top:16px;max-width:none}html.phone .ov2 .n2 figure{width:250px}html.phone .d72 u{width:104px;height:104px}html.phone .d72 b{font-size:33px}html.phone .d72 span{font-size:28px}html.phone .b72{height:16px}
.ov2 .bt{flex-wrap:wrap}.dpc[data-rd72]{outline:3px solid #FFD35A;outline-offset:2px}.dpc[data-rd72] .dplk{display:none}.dpc[data-rd72] small{color:#FFD35A;font-weight:700}
html.phone .d72:not(.ov2 .d72){margin:10px auto;padding:8px 16px}html.phone .d72:not(.ov2 .d72) u{width:80px;height:80px}html.phone .d72:not(.ov2 .d72) b{font-size:27px}html.phone .d72:not(.ov2 .d72) span{font-size:24px}
@media(prefers-reduced-motion:reduce){.b72::before{animation:none}}`;
  document.body.append(st);
})();

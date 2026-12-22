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
  async function net(A, B, a, b, ct) {
    /* the neutrophil stays on its card: it swells, then the NET shoots out of it */
    const col = '#bfe9ff'; pre(a, b, '#a8e4ff'); const mid = artC(A, a); aM(tile(A), [{transform: 'none'}, {transform: 'scale(.93)', offset: 0.35}, {transform: 'scale(1.09)', offset: 0.62}, {transform: 'none'}], 380); await wait(150); flash(mid, col, 190, 260); sparks(mid, '#ff9fc4', 8, 300, Math.atan2(dirV.y, dirV.x), 0.7);
    /* a NET is a tangle of DNA fibres, not a spider web: crossing curved strands with granule proteins on them */
    const S1 = [...Array(30)].map(() => { const p = () => { const an = rnd(0, TAU), r = Math.sqrt(rnd(0.10, 1)); return [Math.cos(an) * r, Math.sin(an) * r]; }; return [p(), p(), p(), p(), rnd(1.4, 3.4), rnd(0, 6)]; }), gr0 = [...Array(15)].map(() => { const q = S1[(Math.random() * 30) | 0]; return [(q[0][0] + 3 * q[1][0] + 3 * q[2][0] + q[3][0]) / 8, (q[0][1] + 3 * q[1][1] + 3 * q[2][1] + q[3][1]) / 8, rnd(9, 15)]; });
    const pk = bead('#ff7fae', '#8a1f4a'), d = {z: 5, k: 0, x: mid.x, y: mid.y, a: 1, rot: 0, tight: 1, t: 0, p: (g, dt) => { d.t += dt / 260; g.translate(d.x, d.y); g.rotate(d.rot); const RX = b.w * 0.68 * d.k * d.tight, RY = b.h * 0.60 * d.k * d.tight, one = q => { const w = 0.05 * Math.sin(d.t + q[5]); g.beginPath(); g.moveTo(q[0][0] * RX, q[0][1] * RY); g.bezierCurveTo((q[1][0] + w) * RX, q[1][1] * RY, q[2][0] * RX, (q[2][1] - w) * RY, q[3][0] * RX, q[3][1] * RY); g.stroke(); }; g.lineCap = 'round'; g.globalAlpha = d.a * 0.5; g.strokeStyle = INK; S1.forEach(q => { g.lineWidth = q[4] + 3; one(q); }); g.globalAlpha = d.a * 0.95; g.strokeStyle = col; g.shadowColor = '#69c8ff'; g.shadowBlur = 12 * dpr; S1.forEach(q => { g.lineWidth = q[4]; one(q); }); g.shadowBlur = 0; gr0.forEach(q => g.drawImage(pk, q[0] * RX - q[2] / 2, q[1] * RY - q[2] / 2, q[2], q[2])); }}; draws.push(d);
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
  /* used by the quick duel deck builder: '' = usable, else why the card is locked */
  window.lock58 = c => {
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
    const r = el ? stageRect(stg, el) : {x: 720, y: k === 'me' ? 560 : 300, h: 0}, d = document.createElement('div'); d.className = 'lab58'; d.textContent = (hst ? (k === 'me' && !HOT ? T('You', 'Vous') : HOT || NET ? G.names[k === 'me' ? ME : 1 - ME] : T('AI', 'IA')) + T(': ', '\u00a0: ') : '') + (/AP$/.test(txt) ? txt.replace(/AP$/, T('AP', 'PA')) : name(txt)); d.style.left = r.x + 'px'; d.style.top = r.y + 'px'; fx.append(d); if (hst) d.style.left = Math.max(r.x, d.offsetWidth / 2 + 14) + 'px'; setTimeout(() => d.remove(), 1500);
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
  const thumbs = () => {
    const f = HS.cf || '', q = fold(HS.cq || '').trim(), L = CARDL.filter(c => (!f || c.cat === f) && (!q || (PROG.seen[c.id] && (fold(c.name).includes(q) || fold(nm59(c)).includes(q)))));
    return L.length ? L.map(c => (PROG.seen[c.id] ? '<img loading="lazy" alt="' + esc(c.name) + '" title="' + esc(nm59(c)) + '" data-page="' + esc(c.name) + '" data-jump src="' + cardURL(c.id) + '">' : silHTML(c))).join('') : '<p class="cnone">' + L2('No discovered card matches.', 'Aucune carte découverte ne correspond.') + '</p>';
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
        [['Flare', 'Poussée'], ['Atherosclerosis', 'Macrophage'], ['With 3 macrophages, monocytes or neutrophils on your board, Atherosclerosis and Rheumatoid arthritis hit 20 harder.', 'Avec 3 macrophages, monocytes ou neutrophiles en jeu, Athérosclérose et Polyarthrite rhumatoïde frappent 20 plus fort.']],
        [['Unbreakable wall', 'Mur incassable'], ['Granuloma formation', 'Kupffer cell'], ['Your Guard cells heal 20 and take 20 less damage until your next turn.', 'Vos cellules Garde se soignent de 20 et subissent 20 dégâts de moins jusqu’à votre prochain tour.']],
        [['Comeback', 'Retour en force'], ['Emergency haematopoiesis', 'Monocyte'], ['Fewer cells than the enemy? Two Tier 1 cells come from your deck for free.', 'Moins de cellules que l’ennemi ? Deux cellules de palier 1 sortent du deck gratuitement.']]],
      weak: ['Slow damage in the first turns. Don’t spend your Guard cells on small attacks.', 'Peu de dégâts au début. Ne gaspillez pas vos cellules Garde dans de petites attaques.']
    },
    'T Th1/CD8': {
      goal: ['Prime your T cells, license the killers, then finish in one or two big turns.', 'Amorcez vos cellules T, habilitez les tueuses, puis concluez en un ou deux gros tours.'],
      steps: [
        [['Prime', 'Amorcer'], ['Naive CD8 T cell', 'Immature dendritic cell', 'Mature dendritic cell'], ['Naive T cells and Immature dendritic cells are free. Evolve one into a Mature dendritic cell: your Tier 1 and 2 T cells then cost 1 AP less.', 'Les T naïves et les cellules dendritiques immatures sont gratuites. Faites-en évoluer une en cellule dendritique mature : vos T de palier 1 et 2 coûtent alors 1 PA de moins.']],
        [['License', 'Habiliter'], ['Th1 cell', 'Cross-presentation', CTL], ['Put your CD8 cells on the board first, then play Th1 or Cross-presentation: +20 damage and +20 HP for the rest of the game, once per card.', 'Posez d’abord vos cellules CD8, puis jouez Th1 ou Présentation croisée : +20 dégâts et +20 PV pour le reste de la partie, une seule fois par carte.']],
        [['Finish', 'Conclure'], ['CAR T cell', 'Immunopathology', 'cDC1'], ['A licensed CTL hits for 90. The CAR T ignores Guard, and its leftover damage hits the Host. Immunopathology: 20 to the Host per CD8 cell, 60 at most.', 'Un CTL habilité frappe à 90. La CAR T ignore la Garde, et ses dégâts en trop touchent l’hôte. Immunopathologie : 20 à l’hôte par cellule CD8, 60 au maximum.']]],
      combos: [
        [['Serial killing', 'Tueur en série'], ['Th1 cell', CTL], ['With a Th1 on your board, a CD8 cell that destroys a card can attack once more.', 'Avec une Th1 en jeu, une cellule CD8 qui détruit une carte peut attaquer encore une fois.']],
        [['Second strike', 'Deuxième frappe'], ['Anti-CD28', CTL], ['A T cell that has already attacked hits a second time this turn.', 'Une cellule T qui a déjà attaqué frappe une deuxième fois ce tour.']],
        [['Exhaustion', 'Épuisement'], ['Chronic viral hepatitis', 'Naive CD8 T cell'], ['With 2 CD8 cells on your board, its paid attack stuns the cell it hits.', 'Avec 2 cellules CD8 en jeu, son attaque payante étourdit la cellule touchée.']]],
      weak: ['Naive T cells are fragile (40 HP). Keep an Immature dendritic cell on Guard while you set up.', 'Les T naïves sont fragiles (40 PV). Gardez une cellule dendritique immature en Garde pendant la préparation.']
    },
    'B/Th2/Tfh': {
      goal: ['Survive the start, cover the board with antibodies, and let them do the work.', 'Survivez au début, couvrez le plateau d’anticorps, et laissez-les travailler.'],
      steps: [
        [['Hold on', 'Tenir'], ['Naive B cell', 'Subcapsular sinus macrophage', 'Marginal zone B cell'], ['Free cells that bring antibodies: the Subcapsular sinus macrophage finds one each time it Guards, the Marginal zone B cell when it is played.', 'Des cellules gratuites qui apportent des anticorps : le macrophage sous-capsulaire en trouve un à chaque Garde, la B de la zone marginale quand elle est posée.']],
        [['Arm', 'Armer'], ['IgG1', 'Plasmablast', 'Plasma cell'], ['An antibody on your B cell: +20 damage and +20 HP, two at most. On an enemy: 10 damage a turn while you have a B cell. A Plasma cell attaches one for free each turn and hits the Host for 10.', 'Un anticorps sur votre cellule B : +20 dégâts et +20 PV, deux au maximum. Sur un ennemi : 10 dégâts par tour tant que vous avez une cellule B. Le plasmocyte en attache un par tour et touche l’hôte pour 10.']],
        [['Collect', 'Récolter'], ['Opsonization', 'Membrane attack complex', 'IgM plasmablast'], ['Opsonization turns every antibody and Complement card on enemies into 20 damage. The Membrane attack complex deals 100 to a target that carries IgM, IgG or C3b.', 'L’opsonisation change chaque anticorps et complément posé sur l’ennemi en 20 dégâts. Le complexe d’attaque membranaire inflige 100 à une cible qui porte IgM, IgG ou C3b.']]],
      combos: [
        [['Execution', 'Exécution'], ['IgM', 'Membrane attack complex'], ['IgM on the target gives Complement cards +40: the attack complex then deals 140.', 'L’IgM sur la cible donne +40 aux cartes Complément : le complexe d’attaque inflige alors 140.']],
        [['Shield', 'Bouclier'], ['Autoimmune haemolytic anaemia (AIHA)', 'Naive B cell'], ['With 3 B cells on your board, your Host takes 10 less damage from each attack.', 'Avec 3 cellules B en jeu, votre hôte subit 10 dégâts de moins à chaque attaque.']],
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
#menu .dgrid.dg2{grid-template-columns:repeat(2,minmax(0,1fr));max-width:1240px}#menu .dgrid.dg2 .case{min-height:0;padding:16px 18px}#menu .dgrid.dg2 .case .ic{width:52px;height:52px;border-radius:15px}#menu .dgrid.dg2 .case .ic svg{width:28px;height:28px}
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

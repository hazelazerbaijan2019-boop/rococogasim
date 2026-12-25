/* İlk səhifə: real Rococo stəkanı fotosu + canvas-da qəhvə. Scroll (p = 0…1) səviyyəni idarə edir, geri çəkəndə qəhvə geri qayıdır.
   Ölçülər fotonun öz pikselindədir (832×915). Şəkillər: tools/stekan.py. */
(() => {
  const sec = document.getElementById('pour'), box = sec.querySelector('.pour-in'), cam = sec.querySelector('.pour-cam'), cv = cam.querySelector('canvas');
  const t0 = document.getElementById('pt0'), t1 = document.getElementById('pt1'), hint = sec.querySelector('.pour-hint'), shade = sec.querySelector('.pour-sh');
  const R = matchMedia('(prefers-reduced-motion: reduce)').matches, g = cv.getContext('2d');
  const O = { x: 415, y: 303.5, rx: 162.5, ry: 47.2 };  // stəkanın ağzı
  const foam = new Image(); foam.src = 'img/pour/kopuk.webp'; const F = [250.5, 254, 329, 98.5]; // köpük şəklinin yeri
  const X0 = 215, X1 = 615, Y1 = 720;
  const cl = (v) => Math.min(1, Math.max(0, v)), seg = (p, a, b) => cl((p - a) / (b - a)), ease = (t) => t * t * (3 - 2 * t);
  let s = 1, y0 = 0, p = 0, target = 0, on = false, raf = 0, last = 0, T = 0;

  function size() {
    const W = box.clientWidth, H = box.clientHeight, wide = W >= 900;
    s = wide ? H / 915 * 1.12 : Math.min(Math.max(H / 915, W / 832), .8 * W / 349);
    const ox = W / 2 - O.x * s, oy = wide ? (H - 915 * s) / 2 : Math.max(0, (H - 915 * s) * .5);
    cam.style.cssText = `width:${832 * s}px;height:${915 * s}px;left:${ox}px;top:${oy}px;transform-origin:${O.x * s}px ${O.y * s}px`;
    cam.classList.toggle('side', ox > 0);
    y0 = Math.min(0, -oy / s) - 10;
    const d = Math.min(devicePixelRatio || 1, 1.5); // qəhvə yumşaqdır, 2x yalnız zəif telefonu yavaşladır
    cv.width = Math.round((X1 - X0) * s * d); cv.height = Math.round((Y1 - y0) * s * d);
    cv.style.cssText = `left:${X0 * s}px;top:${y0 * s}px;width:${(X1 - X0) * s}px;height:${(Y1 - y0) * s}px`;
    g.setTransform(s * d, 0, 0, s * d, -X0 * s * d, -y0 * s * d);
    read(); if (!on) { p = target; draw(0); }
  }
  function read() { const r = sec.getBoundingClientRect(), run = sec.offsetHeight - box.offsetHeight; target = R ? 1 : cl((parseFloat(getComputedStyle(box).top) - r.top) / run); }

  /* stəkanın içi: ağızdan yuxarısı sərbəst, aşağısı yalnız ağzın ellipsi daxilində görünür (ön kənar örtür) */
  const mouth = () => { g.beginPath(); g.rect(X0, y0, X1 - X0, O.y - y0); g.ellipse(O.x, O.y, O.rx, O.ry, 0, 0, Math.PI); g.clip(); };
  const grad = g.createLinearGradient.bind(g);

  /* axın: yuxarıda enli, düşdükcə nazilir, kənarları işığı keçirir */
  function stream(a, b, tip) {
    if (b - a < 4) return;
    const n = Math.max(6, Math.ceil((b - a) / 9)), L = [], Q = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n, y = a + (b - a) * k, q = (y - y0) / (O.y - y0);
      const c = O.x + Math.sin(y * .021 - T * 5.2) * 1.7 * q + Math.sin(y * .05 - T * 9) * .7 * q;
      let w = 10 - 3.4 * Math.min(1, q) + Math.sin(y * .075 - T * 15) * .75 * q;
      if (tip) w *= Math.min(1, .35 + Math.sqrt((b - y) / 26)) + (b - y < 22 ? .25 : 0);
      w *= Math.min(1, .15 + (y - a) / 40 + (a <= y0 + 1 ? 1 : 0));
      L.push([c - w, y]); Q.push([c + w, y]);
    }
    const G = grad(O.x - 9, 0, O.x + 9, 0);
    G.addColorStop(0, '#8a4a1f'); G.addColorStop(.2, '#4b2210'); G.addColorStop(.55, '#2c1208'); G.addColorStop(.85, '#5d2c13'); G.addColorStop(1, '#a8622c');
    g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (tip) g.quadraticCurveTo(O.x, b + 7, ...Q[n]); Q.reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath();
    g.fillStyle = G; g.fill();
    g.beginPath(); L.forEach(([x, y], i) => { const X = x + 3.2; i ? g.lineTo(X, y) : g.moveTo(X, y); }); g.strokeStyle = 'rgba(255,226,186,.5)'; g.lineWidth = 1.3; g.stroke();
  }

  /* divardan keçən kölgə: səviyyə bayırdan da hiss olunur (stikerin üstünə düşmür) */
  function shadow(f) {
    if (f <= 0) return;
    const y = 690 - 354 * f, k = (690 - y) / 354, xl = 298 - 42 * k, xr = 532 + 42 * k, b = 34;
    const G = grad(0, y, 0, y + 90); G.addColorStop(0, 'rgba(112,58,24,0)'); G.addColorStop(.45, 'rgba(112,58,24,.17)'); G.addColorStop(1, 'rgba(112,58,24,.17)');
    g.save(); g.beginPath(); g.rect(X0, y0, X1 - X0, Y1 - y0); g.ellipse(416, 520, 95.5, 95, 0, 0, Math.PI * 2); g.clip('evenodd');
    g.beginPath(); g.moveTo(xl, y); g.quadraticCurveTo(O.x, y + b * 2, xr, y); g.lineTo(532, 678); g.quadraticCurveTo(O.x, 746, 298, 678); g.closePath();
    g.fillStyle = G; g.fill(); g.restore();
  }

  const rings = [], drops = []; let ringT = 0;
  function liquid(d, hit, dt) {
    const rx = O.rx - .13 * d - 1, ry = rx * O.ry / O.rx, y = O.y + d + (hit ? Math.sin(T * 6) * .5 : 0);
    if (y - ry > O.y + O.ry) { rings.length = 0; return y; }
    g.save(); g.beginPath(); g.ellipse(O.x, O.y, O.rx, O.ry, 0, 0, 7); g.clip();
    // divardakı islaq iz
    g.beginPath(); g.ellipse(O.x, y - 2.5, rx + 1, ry, 0, 0, 7); g.fillStyle = 'rgba(92,48,22,.4)'; g.fill();
    g.beginPath(); g.ellipse(O.x, y, rx, ry, 0, 0, 7); g.clip();
    g.translate(O.x, y); g.scale(1, ry / rx);
    let G = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    G.addColorStop(0, '#6b3517'); G.addColorStop(.35, '#3f1c0c'); G.addColorStop(.86, '#331609'); G.addColorStop(.95, '#7c4119'); G.addColorStop(1, '#c08347');
    g.fillStyle = G; g.fillRect(-rx, -rx, rx * 2, rx * 2);
    // işığın əksi: kamin tərəfdən
    G = g.createRadialGradient(rx * .42, -rx * .62, 0, rx * .42, -rx * .62, rx * .62); G.addColorStop(0, 'rgba(255,232,204,.42)'); G.addColorStop(1, 'rgba(255,232,204,0)'); g.fillStyle = G; g.fillRect(-rx, -rx, rx * 2, rx * 2);
    // krema: mərkəzdə fırlanan açıq zolaqlar
    g.lineCap = 'round';
    for (let k = 0; k < 7; k++) { const r = 24 + k * 17, a = T * (.9 - k * .08) + k * 1.9; g.beginPath(); g.arc(0, 0, r, a, a + 1.5 + (k % 3) * .5); g.strokeStyle = `rgba(206,142,82,${.34 - k * .03})`; g.lineWidth = 7 - k * .5; g.stroke(); }
    if (hit && (ringT += dt) > .17) { ringT = 0; rings.push(0); }
    for (let k = rings.length - 1; k >= 0; k--) { const a = (rings[k] += dt * .95); if (a >= 1) { rings.splice(k, 1); continue; }
      g.beginPath(); g.arc(0, 0, 10 + a * rx * .8, 0, 7); g.strokeStyle = `rgba(255,214,166,${(1 - a) * .5})`; g.lineWidth = 3.4 * (1 - a) + .6; g.stroke(); }
    if (hit) { G = g.createRadialGradient(0, 0, 0, 0, 0, 26); G.addColorStop(0, 'rgba(232,176,112,.9)'); G.addColorStop(1, 'rgba(232,176,112,0)'); g.fillStyle = G; g.fillRect(-26, -26, 52, 52); }
    g.restore(); return y;
  }

  const puff = document.createElement('canvas'); puff.width = puff.height = 64;
  { const c = puff.getContext('2d'), G = c.createRadialGradient(32, 32, 0, 32, 32, 32); G.addColorStop(0, 'rgba(255,248,238,1)'); G.addColorStop(1, 'rgba(255,248,238,0)'); c.fillStyle = G; c.fillRect(0, 0, 64, 64); }
  function steam(a) {
    if (a <= 0) return;
    for (let k = 0; k < 16; k++) { const q = (T * .16 + k / 16) % 1, sd = k % 3 - 1, w = 34 + q * 78;
      g.globalAlpha = a * .2 * Math.sin(Math.PI * q); g.drawImage(puff, O.x + sd * 46 + Math.sin(q * 5 + k * 2.1 + T * .5) * 20 - w / 2, O.y - 14 - q * 200 - w * .7, w, w * 1.4); }
    g.globalAlpha = 1;
  }

  function draw(dt) {
    g.clearRect(X0, y0, X1 - X0, Y1 - y0);
    const f = 1 - Math.pow(1 - seg(p, .13, .8), 1.8), d = (1 - f) * 330, floor = O.y + O.ry + 12;
    const level = Math.min(floor, O.y + d), head = y0 + (level - y0) * Math.pow(seg(p, .03, .13), 1.6), tail = y0 + (level - y0) * Math.pow(seg(p, .79, .87), 1.5);
    const hit = p >= .13 && p < .87;
    shadow(f);
    const y = liquid(d, hit, dt), k = ease(seg(p, .84, .95));
    if (k > 0 && foam.complete) { // köpük mərkəzdən kənara yayılır, sonda real foto qalır
      g.save(); g.beginPath(); g.ellipse(O.x, O.y, (O.rx + 4) * Math.min(1, .25 + k), (O.ry + 4) * Math.min(1, .25 + k), 0, 0, 7); g.clip(); g.globalAlpha = Math.min(1, k * 1.35); g.drawImage(foam, ...F); g.restore(); }
    g.save(); mouth();
    if (p > .03 && p < .87) stream(tail, p < .13 ? head : Math.min(y + 2, floor), p < .13);
    if (p <= .03 && !R) { const q = (T % 2.4) / .75; if (q < 1) { const Y = y0 + (floor - y0) * q * q; g.beginPath(); g.moveTo(O.x, Y - 15); g.quadraticCurveTo(O.x + 6.5, Y, O.x, Y + 5); g.quadraticCurveTo(O.x - 6.5, Y, O.x, Y - 15); g.fillStyle = '#4b2210'; g.fill(); } }
    if (hit && y < floor && f < .97 && Math.random() < dt * 26) drops.push({ x: O.x, y, a: y, vx: (Math.random() - .5) * 130, vy: -60 - Math.random() * 95, r: 1.2 + Math.random() * 1.9 });
    for (let i = drops.length - 1; i >= 0; i--) { const o = drops[i]; o.vy += 520 * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.y > o.a + 8) { drops.splice(i, 1); continue; } g.beginPath(); g.arc(o.x, o.y, o.r, 0, 7); g.fillStyle = '#5d2c13'; g.fill(); }
    g.restore();
    steam(seg(p, .5, .9));
    cam.style.transform = `scale(${1 + .09 * ease(p)})`;
    const a0 = 1 - seg(p, .02, .1), a1 = seg(p, .88, .95);
    const show = (el, a, up) => { el.style.opacity = a; el.style.visibility = a > .01 ? 'visible' : 'hidden'; el.style.transform = `translateY(${up}px)`; };
    show(t0, a0, -30 * (1 - a0)); show(hint, a0, 0); show(t1, a1, 16 * (1 - a1)); shade.style.opacity = Math.max(a0, a1, .25);
  }
  function tick(now) {
    if (!on) { raf = 0; return; }
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; T += dt;
    p += (target - p) * (1 - Math.exp(-dt * 10)); if (Math.abs(target - p) < .0004) p = target;
    draw(dt); raf = requestAnimationFrame(tick);
  }
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', size); foam.onload = () => draw(0);
  size();
  if (!R) new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }).observe(box);
})();

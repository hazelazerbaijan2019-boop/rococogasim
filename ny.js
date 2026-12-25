/* Rococo e-menyusu — Yeni il qatı. index.html-in skriptindən sonra yüklənir və onun qlobal adlarını (T, MENU, L, setLang, renderMenu, renderRail, addToCart, openDet) istifadə edir.
   Pəncərə: 2027-01-14 23:59 Bakı vaxtına qədər; ?ny=0 söndürür, ?ny=1 tarixdən asılı olmayaraq yandırır (sınaq üçün).
   Qatlar: çələng (başlıq), qar (canvas), giriş (2027 + fişəng), halqa + geri sayım + sallanan şarlar, hədiyyə kimi açılan "Bayram seçimi",
   bölmə şarları, kartların 3D açılışı, səbətə əlavədə ulduz partlayışı, məhsul şəklinə qar, alt hissədə təbrik. */
(() => {
  const qs = location.search, NOW = Date.now(), NY = Date.parse('2027-01-01T00:00:00+04:00'), END = Date.parse('2027-01-15T00:00:00+04:00');
  if (/[?&]ny=0\b/.test(qs) || (!/[?&]ny=1\b/.test(qs) && NOW >= END)) return;
  const R = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  document.documentElement.classList.add('ny');

  /* ---------- mətnlər ---------- */
  const TX = {
    az: { h1: 'Yeni il <em>Rococo</em>-da', sub: 'Bayram qəhvələri, isti içkilər və desertlər', feat: 'Bayram seçimi', left: 'Yeni ilə qalıb', u: ['gün', 'saat', 'dəq', 'san'], hny: 'Yeni iliniz mübarək!', iw: 'Yeni iliniz mübarək' },
    ru: { h1: 'Новый год в <em>Rococo</em>', sub: 'Праздничный кофе, горячие напитки и десерты', feat: 'Праздничный выбор', left: 'До Нового года', u: ['дн', 'ч', 'мин', 'сек'], hny: 'С Новым годом!', iw: 'С Новым годом' },
    en: { h1: 'New Year at <em>Rococo</em>', sub: 'Festive coffee, warm drinks and desserts', feat: 'Holiday picks', left: 'Until New Year', u: ['days', 'hrs', 'min', 'sec'], hny: 'Happy New Year!', iw: 'Happy New Year' },
  };
  for (const l in TX) if (T[l]) Object.assign(T[l], { h1: TX[l].h1, sub: TX[l].sub, feat: TX[l].feat, nyLeft: TX[l].left, nyWish: TX[l].hny });
  const tx = () => TX[L] || TX.az;

  /* ---------- çələng ---------- */
  const COLORS = ['#f1d9a0', '#d4b06a', '#ffe9b8', '#fff1cf', '#c99f55'];
  const top = $('#top');
  // hərəkət azaldılıbsa: statik DOM çələng; əks halda çələng aşağıdakı ayrıca canvas-da çəkilir (24 animasiyalı DOM işığı scroll-u ağırlaşdırırdı)
  if (R) { const gar = document.createElement('div'); gar.className = 'ny-gar'; gar.setAttribute('aria-hidden', 'true'); top.appendChild(gar);
  const buildGarland = () => {
    const w = top.clientWidth, seg = w < 600 ? 62 : 84, n = Math.max(3, Math.round(w / seg)), sw = w / n, sag = 16;
    let d = 'M0 2', bulbs = '';
    for (let k = 0; k < n; k++) {
      const x0 = k * sw, x1 = x0 + sw; d += ` Q${x0 + sw / 2} ${2 + sag * 2} ${x1} 2`;
      for (const f of [0.25, 0.5, 0.75]) { // nöqtələr əyrinin üstündə: y(t) = 2 + 2·sag·2t(1−t)
        const y = 2 + sag * 2 * 2 * f * (1 - f), slope = 2 * sag * 2 * (1 - 2 * f) / sw;
        bulbs += `<i style="left:${x0 + sw * f}px;top:${y}px;--c:${COLORS[(k * 3 + f * 4) % COLORS.length | 0]};--r:${Math.atan(slope) * 57.3 * .6}deg;--t:${rnd(1.6, 3.2).toFixed(2)}s;--d:${(-rnd(0, 3)).toFixed(2)}s"></i>`;
      }
    }
    gar.innerHTML = `<svg viewBox="0 0 ${w} 34" preserveAspectRatio="none"><path d="${d}"/></svg>${bulbs}`;
  };
  buildGarland();
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(buildGarland, 150); }); }
  else {
    const gc = document.createElement('canvas'); gc.className = 'ny-garc'; gc.setAttribute('aria-hidden', 'true'); document.body.appendChild(gc);
    const g = gc.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), GH = 40;
    const glow = COLORS.map((c) => { const s = document.createElement('canvas'); s.width = s.height = 48; const x = s.getContext('2d'), gr = x.createRadialGradient(24, 24, 0, 24, 24, 24);
      gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.globalAlpha = .6; x.fillRect(0, 0, 48, 48); return s; });
    let W = 0, wire = null, bulbs = [];
    const build = () => {
      W = innerWidth; gc.width = W * dpr; gc.height = GH * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const seg = W < 600 ? 62 : 84, n = Math.max(3, Math.round(W / seg)), sw = W / n, sag = 16; wire = new Path2D(); wire.moveTo(0, 2); bulbs = [];
      for (let k = 0; k < n; k++) { const x0 = k * sw; wire.quadraticCurveTo(x0 + sw / 2, 2 + sag * 2, x0 + sw, 2);
        for (const f of [.25, .5, .75]) bulbs.push({ x: x0 + sw * f, y: 2 + sag * 4 * f * (1 - f), r: Math.atan(sag * 4 * (1 - 2 * f) / sw) * .6, c: (k * 3 + f * 4) % COLORS.length | 0, w: rnd(1.8, 3.4), p: rnd(0, 6.3) }); }
    };
    build(); addEventListener('resize', build);
    new ResizeObserver(() => { gc.style.top = top.offsetHeight + 'px'; }).observe(top);
    let on = true; document.addEventListener('visibilitychange', () => { on = !document.hidden; if (on) requestAnimationFrame(draw); });
    let lastG = 0;
    function draw(now) {
      if (!on) return;
      if (now - lastG < 60) { requestAnimationFrame(draw); return; } lastG = now; // sayrışma yavaşdır: ~16 kadr/san kifayətdir
      const t = now / 1000; g.clearRect(0, 0, W, GH);
      g.globalAlpha = 1; g.strokeStyle = '#6e4c37'; g.lineWidth = 1.6; g.stroke(wire);
      for (const b of bulbs) {
        const a = .3 + .7 * (.5 + .5 * Math.sin(t * b.w + b.p)) ** 2;
        g.globalAlpha = a; g.drawImage(glow[b.c], b.x - 20, b.y - 12, 40, 40);
        g.save(); g.translate(b.x, b.y); g.rotate(b.r);
        g.globalAlpha = 1; g.fillStyle = '#6b5a44'; g.fillRect(-2.5, -1, 5, 4);
        g.globalAlpha = .45 + .55 * a; g.fillStyle = COLORS[b.c]; g.beginPath(); g.ellipse(0, 9, 4.5, 6.5, 0, 0, 6.283); g.fill();
        g.globalAlpha = .7 * a; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-1.5, 7, 1.2, 2.2, 0, 0, 6.283); g.fill(); g.restore();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------- qar: yarım ölçülü canvas (CSS 2× böyüdür — dənələr onsuz da yumşaq nöqtədir), piksel sayı 4 dəfə azdır → zəif telefonda da scroll yüngül.
     Aşağı sürüşdükcə yaxın dənələr daha tez yuxarı qaçır (dərinlik hissi). ---------- */
  if (!R) {
    const cv = document.createElement('canvas'); cv.className = 'ny-snow'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
    const cx = cv.getContext('2d'), K = .5;
    const sprite = (col, r) => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'), gr = g.createRadialGradient(8, 8, 0, 8, 8, 8);
      gr.addColorStop(0, col); gr.addColorStop(r, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 16, 16); return c; };
    const WHITE = sprite('rgba(255,255,255,1)', .4), GOLD = sprite('rgba(255,226,160,1)', .25);
    let W = 0, H = 0, fl = [];
    const mk = (any) => { const z = Math.random(); return { x: rnd(0, W), y: any ? rnd(0, H) : rnd(-20, -5), z, s: 1.6 + z * 4.4, v: (.35 + z * 1.05) * K, a: rnd(.4, 1.4) * K, f: rnd(.4, 1.1), p: rnd(0, 6.3), g: Math.random() < .12 }; };
    const size = () => { W = Math.ceil(innerWidth * K); H = Math.ceil(innerHeight * K); cv.width = W; cv.height = H;
      const n = Math.round(Math.min(110, innerWidth * innerHeight / 5000)); while (fl.length < n) fl.push(mk(true)); fl.length = n; };
    size(); addEventListener('resize', size);
    let last = performance.now(), sy = scrollY, run = true;
    document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) { last = performance.now(); requestAnimationFrame(tick); } });
    function tick(now) {
      if (!run) return;
      const dt = Math.min(50, now - last) / 16.67, t = now / 1000, dy = (scrollY - sy) * K; last = now; sy = scrollY;
      cx.clearRect(0, 0, W, H);
      for (const o of fl) {
        o.y += o.v * dt - dy * (.15 + o.z * .45); o.x += Math.sin(t * o.f + o.p) * o.a * .5 * dt;
        if (o.y > H + 6) Object.assign(o, mk(false)); else if (o.y < -30) o.y += H + 30;
        if (o.x < -6) o.x += W + 12; else if (o.x > W + 6) o.x -= W + 12;
        cx.globalAlpha = o.g ? .5 + .5 * Math.sin(t * 3 + o.p) : .3 + o.z * .55;
        cx.drawImage(o.g ? GOLD : WHITE, o.x - o.s / 2, o.y - o.s / 2, o.s, o.s);
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- partlayış (ulduz, qar, qırmızı/yaşıl şar dənələri) ---------- */
  function burst(x, y, n = 16, spread = 1) {
    if (R) return;
    const kinds = ['s', 's', 's', 'w', 'r', 'g'];
    for (let k = 0; k < n; k++) {
      const p = document.createElement('i'); p.className = 'ny-p ' + kinds[k % kinds.length]; document.body.appendChild(p);
      const a = rnd(0, Math.PI * 2), d = rnd(36, 92) * spread, r = rnd(-260, 260);
      p.animate([{ transform: `translate(${x}px,${y}px) scale(.3) rotate(0)`, opacity: 1 },
        { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d - 10}px) scale(1.1) rotate(${r / 2}deg)`, opacity: 1, offset: .55 },
        { transform: `translate(${x + Math.cos(a) * d * 1.15}px,${y + Math.sin(a) * d + 34}px) scale(.4) rotate(${r}deg)`, opacity: 0 }],
        { duration: rnd(700, 1100), easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
    }
  }
  const _add = window.addToCart;
  window.addToCart = function (i, k, n, fromEl) {
    _add(i, k, n, fromEl);
    if (fromEl) { const b = fromEl.getBoundingClientRect(); burst(b.left + b.width / 2, b.top + b.height / 2); }
    if (navigator.vibrate) navigator.vibrate(10);
  };
  document.addEventListener('click', (e) => { // boş yerə toxunanda kiçik qızılı qığılcım
    if (e.target.closest('button,a,input,[data-add],[data-open],.sheet,.ny-ball')) return;
    burst(e.clientX, e.clientY, 7, .55);
  });

  /* ---------- giriş ekranı ---------- */
  let intro = $('#intro');
  if (intro && !R) { // köhnə 1.9 s taymeri ayrılmış nüsxəyə düşür; Yeni il girişi daha uzundur (3.4 s), toxunanda keçir
    const cl = intro.cloneNode(true); intro.replaceWith(cl); intro = cl;
    const out = () => { intro.classList.add('out'); setTimeout(() => intro.remove(), 700); };
    intro.addEventListener('click', out); setTimeout(out, 3400);
    intro.classList.add('ny-i');
    $('.lg', intro).insertAdjacentHTML('beforeend', `<div class="ny-iy" aria-hidden="true"><span>2</span><span>0</span><span>2</span><span>7</span></div><div class="ny-iw">${tx().iw}</div>`);
    const c = document.createElement('canvas'); c.className = 'ny-fw'; intro.prepend(c);
    const g = c.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5), W = innerWidth, H = innerHeight; c.width = W * dpr; c.height = H * dpr; g.scale(dpr, dpr);
    const P = [], FW = ['#f6dc9c', '#d4b06a', '#c99f55', '#fff6e0', '#e6c88a'];
    const shell = (x, y) => { const col = FW[(Math.random() * FW.length) | 0], n = 64; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, s = rnd(1.6, 3.6); P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, c: Math.random() < .25 ? '#fff6e0' : col }); } };
    [[.5, .2, 900], [.22, .3, 1350], [.78, .26, 1650], [.36, .14, 2150], [.66, .38, 2450]].forEach(([x, y, t]) => setTimeout(() => shell(W * x, H * y), t));
    let alive = true; const t0 = performance.now();
    (function loop(now) {
      if (!alive || !intro.isConnected) return;
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      for (let k = P.length - 1; k >= 0; k--) { const p = P[k]; p.vx *= .975; p.vy = p.vy * .975 + .045; p.x += p.vx; p.y += p.vy; p.l -= .012;
        if (p.l <= 0) { P.splice(k, 1); continue; } g.globalAlpha = p.l; g.fillStyle = p.c; g.fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4); }
      if (now - t0 < 4200) requestAnimationFrame(loop); else alive = false;
    })(t0);
  }

  /* ---------- giriş bölməsi ---------- */
  const hero = $('#hero');
  hero.classList.add('ny-h');
  // səma: ulduzlar + axan ulduzlar
  let sky = '<div class="ny-sky" aria-hidden="true">';
  for (let k = 0; k < 34; k++) sky += `<i class="st${k % 6 ? '' : ' b'}" style="left:${rnd(0, 100).toFixed(1)}%;top:${rnd(2, 88).toFixed(1)}%;--t:${rnd(2, 5).toFixed(1)}s;--d:${(-rnd(0, 5)).toFixed(1)}s"></i>`;
  sky += '<i class="sh" style="--x:78%;--y:12%"></i><i class="sh" style="--x:95%;--y:30%"></i></div>';
  // sallanan şarlar: kənarlarda, məzmunun üstünə düşmür
  const BALLS = [['5%', 58, 26, 'radial-gradient(circle at 35% 30%,#fffaf1,#f4ead6 50%,#a88c66)'], ['14%', 104, 20, 'radial-gradient(circle at 35% 30%,#fff3c4,#d4b06a 50%,#7d5a22)'],
    ['85%', 120, 22, 'radial-gradient(circle at 35% 30%,#d9a37c,#8a5236 55%,#3c2217)'], ['94%', 66, 28, 'radial-gradient(circle at 35% 30%,#fff3c4,#d4b06a 50%,#7d5a22)']];
  const balls = `<div class="ny-bbs">${BALLS.map(([x, l, s, g], k) => `<span class="ny-ball" role="presentation" style="--x:${x};--l:${l}px;--s:${s}px;--g:${g};--t:${(2.2 + k * .45).toFixed(2)}s;--d:${(-k * .7).toFixed(1)}s"><b></b></span>`).join('')}</div>`;
  // çələng-halqa (qızılı yarpaqlar, süd rəngli giləmeyvə, qızılı şarlar və bant) — loqo ortada
  const FIR = ['#a8803d', '#c99f55', '#7d5a22', '#d4b06a', '#8f6c33'];
  let wr = '<svg class="wr" viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="nyR" cx=".35" cy=".3"><stop offset="0" stop-color="#fffaf1"/><stop offset=".55" stop-color="#f4ead6"/><stop offset="1" stop-color="#a88c66"/></radialGradient>'
    + '<radialGradient id="nyG" cx=".35" cy=".3"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#d4b06a"/><stop offset="1" stop-color="#7d5a22"/></radialGradient>'
    + '<linearGradient id="nyB" x1="0" x2="1"><stop offset="0" stop-color="#8a6a2b"/><stop offset=".5" stop-color="#e6c88a"/><stop offset="1" stop-color="#8a6a2b"/></linearGradient></defs>';
  const N = 150;
  for (let k = 0; k < N; k++) {
    const ring = k % 3, a = (k / N) * Math.PI * 2 + ring * .09, r = [72, 81, 89][ring] + rnd(-2.5, 2.5), x = 100 + Math.cos(a) * r, y = 100 + Math.sin(a) * r;
    const rot = a * 57.3 + 90 + rnd(-38, 38), len = rnd(9, 14);
    // yerləşmə <g>-də: CSS animasiyasının transform-u SVG transform atributunu əzməsin
    wr += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"><path class="lf" style="--d:${(.15 + (k / N) * 1.1).toFixed(2)}s" fill="${FIR[(Math.random() * FIR.length) | 0]}" d="M0 ${-len}C3 ${-len / 2} 3 ${len / 2} 0 ${len}C-3 ${len / 2} -3 ${-len / 2} 0 ${-len}Z"/></g>`;
  }
  for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 - 1.2, r = 81; // giləmeyvə üçlükləri
    for (let j = 0; j < 3; j++) wr += `<circle class="lf" style="--d:${(1 + k * .05).toFixed(2)}s" cx="${(100 + Math.cos(a) * r + [-3, 3, 0][j]).toFixed(1)}" cy="${(100 + Math.sin(a) * r + [0, 0, -4][j]).toFixed(1)}" r="3" fill="url(#nyR)"/>`; }
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 - .6, r = 86; // qızılı şarlar
    wr += `<circle class="lf" style="--d:${(1.1 + k * .06).toFixed(2)}s" cx="${(100 + Math.cos(a) * r).toFixed(1)}" cy="${(100 + Math.sin(a) * r).toFixed(1)}" r="5.5" fill="url(#nyG)"/>`; }
  wr += '<g class="bo"><path fill="url(#nyB)" d="M100 176c-6-10-26-20-32-12s6 20 32 14z"/><path fill="url(#nyB)" d="M100 176c6-10 26-20 32-12s-6 20-32 14z"/>'
    + '<path fill="#a8803d" d="M98 178l-12 22 8-3 3 7 6-24zM102 178l12 22-8-3-3 7-6-24z"/><circle cx="100" cy="177" r="5.5" fill="#f1d9a0"/></g></svg>';
  const mk = $('.mk', hero);
  const wrap = document.createElement('div'); wrap.className = 'ny-wr'; wrap.innerHTML = wr;
  mk.replaceWith(wrap); wrap.appendChild(mk);
  setTimeout(() => $$('.lf,.bo', wrap).forEach((e) => e.removeAttribute('class')), 2600); // açılışdan sonra yarpaqlar statik: 150 bitmiş animasiya scroll-u ağırlaşdırırdı
  hero.insertAdjacentHTML('afterbegin', sky + balls);
  wrap.insertAdjacentHTML('afterend', '<div class="ny-yr" aria-hidden="true">2027</div>');
  $('p[data-t="sub"]', hero).insertAdjacentHTML('afterend', '<div class="ny-lbl" data-t="nyLeft"></div><div class="ny-cd" id="nycd" role="timer"></div>');

  // şara toxunanda fırlanır + qığılcım
  hero.addEventListener('click', (e) => { const b = e.target.closest('.ny-ball'); if (!b) return; b.classList.remove('spin'); void b.offsetWidth; b.classList.add('spin');
    const r = $('b', b).getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 12, .8); });

  // axan ulduzlar
  if (!R) { const sh = $$('.ny-sky .sh', hero); let k = 0;
    const fire = () => { const s = sh[k++ % sh.length]; s.style.setProperty('--y', rnd(4, 30).toFixed(0) + '%'); s.style.setProperty('--x', rnd(60, 100).toFixed(0) + '%'); s.classList.remove('go'); void s.offsetWidth; s.classList.add('go'); setTimeout(fire, rnd(2600, 5200)); };
    setTimeout(fire, 2200); }

  // geri sayım
  const cd = $('#nycd'); let prev = [];
  function count() {
    const ms = NY - Date.now();
    if (ms <= 0) { if (!cd.classList.contains('done')) { cd.classList.add('done'); $('.ny-lbl', hero).hidden = true; } cd.innerHTML = `<div class="hny">${tx().hny}</div>`; return; }
    const v = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60];
    if (!cd.children.length || cd.dataset.l !== L) { cd.dataset.l = L; cd.innerHTML = v.map((_, k) => `<div class="u"><b></b><small>${tx().u[k]}</small></div>`).join(''); prev = []; }
    v.forEach((n, k) => { if (prev[k] === n) return; const b = cd.children[k].firstChild; b.textContent = String(n).padStart(2, '0'); if (prev.length && !R) { b.classList.remove('fl'); void b.offsetWidth; b.classList.add('fl'); } });
    prev = v;
  }
  count(); setInterval(count, 1000);

  new IntersectionObserver(([e]) => document.documentElement.classList.toggle('ny-hoff', !e.isIntersecting)).observe(hero);

  // aşağı sürüşdükcə halqa yavaşca uzaqlaşır
  if (!R) { let tick = false; addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; const y = scrollY; if (y > 700) return;
    wrap.style.transform = `translateY(${y * .22}px) scale(${1 - y * .00035})`; wrap.style.opacity = String(Math.max(0, 1 - y / 620)); }); }, { passive: true }); }

  /* ---------- Bayram seçimi: hədiyyə kimi bağlı kartlar ---------- */
  const BOW = '<svg viewBox="0 0 84 64" aria-hidden="true"><path fill="#c99f55" d="M42 30C30 8 6 4 6 20s24 16 36 10z"/><path fill="#e6c88a" d="M42 30C54 8 78 4 78 20S54 36 42 30z"/>'
    + '<path fill="#a8803d" d="M40 32 28 60l8-4 4 8 4-30zM44 32l12 28-8-4-4 8-4-30z"/><ellipse cx="42" cy="30" rx="8" ry="7" fill="#f1d9a0"/><path d="M20 14c6 0 14 6 20 14" stroke="#fff3c4" stroke-width="2" fill="none" opacity=".6"/></svg>';
  const gio = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; gio.unobserve(e.target); const el = e.target;
    setTimeout(() => { el.classList.add('ny-open'); const r = el.getBoundingClientRect(); burst(r.left + r.width * .64, r.top + r.height * .3, 14, 1); setTimeout(() => $('.ny-rib', el)?.remove(), 1000); }, 350 + (+el.dataset.k || 0) * 260);
  }), { threshold: .6 });
  const _rail = window.renderRail;
  window.renderRail = function () {
    _rail();
    $$('#rail .fc').forEach((fc, k) => { fc.dataset.k = k; fc.insertAdjacentHTML('beforeend', '<i class="ny-cap"></i>' + (R ? '' : `<span class="ny-rib" aria-hidden="true"><i class="v"></i><i class="h"></i>${BOW}</span>`)); if (!R) gio.observe(fc); });
  };

  /* ---------- bölmələr ---------- */
  const SB = ['radial-gradient(circle at 35% 30%,#fffaf1,#f4ead6 50%,#a88c66)', 'radial-gradient(circle at 35% 30%,#fff3c4,#d4b06a 50%,#7d5a22)', 'radial-gradient(circle at 35% 30%,#d9a37c,#8a5236 55%,#3c2217)'];
  const sio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('ny-in'); sio.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  const _menu = window.renderMenu;
  window.renderMenu = function () {
    _menu();
    $$('#menu .sec').forEach((s, k) => { s.insertAdjacentHTML('afterbegin', `<span class="ny-sb" aria-hidden="true" style="--g:${SB[k % 3]}"><b></b></span>`); sio.observe(s); });
    $$('#menu .card .ph').forEach((ph) => ph.insertAdjacentHTML('afterbegin', '<i class="ny-cap"></i>'));
  };

  /* ---------- məhsul pəncərəsi: şəklə qar yağır ---------- */
  const _det = window.openDet;
  window.openDet = function (i) {
    _det(i);
    const h = $('#det .hero2'); if (!h || R || h.querySelector('.ny-fl')) return;
    let f = '<span class="ny-fl" aria-hidden="true">';
    for (let k = 0; k < 22; k++) f += `<i style="--x:${rnd(0, 100).toFixed(0)}%;--s:${rnd(2, 5.5).toFixed(1)}px;--t:${rnd(4, 8).toFixed(1)}s;--d:${(-rnd(0, 8)).toFixed(1)}s;--w:${rnd(-40, 40).toFixed(0)}px"></i>`;
    h.insertAdjacentHTML('beforeend', f + '</span>');
  };

  /* ---------- seçimim: zəng ---------- */
  $('#tray .c').insertAdjacentHTML('afterbegin', '<svg class="ny-bell" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0M12 3v2"/></svg>');

  /* ---------- alt hissə ---------- */
  const ft = $('footer');
  ft.insertAdjacentHTML('afterbegin', '<div class="ny-drift" aria-hidden="true"></div><b class="ny-wish" data-t="nyWish"></b>');

  setLang(L); // yeni mətnlər + bəzəkli render
})();

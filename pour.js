/* İlk səhifə: scroll (p = 0…1) 48 render kadrını irəli-geri oynadır, sonra məhsullar masaya düşür.
   Kadrlar: tools/kopuk.py (köpük + loqo) -> tools/sehne.py (Blender) -> img/kadr/{tel,pc}/NN.webp. 0–25 süd və loqo, 25–47 kamera. */
(() => {
  const sec = document.getElementById('pour'), box = sec.querySelector('.pour-in'), cam = sec.querySelector('.pour-cam'), cv = cam.querySelector('canvas'), g = cv.getContext('2d');
  const t0 = document.getElementById('pt0'), t1 = document.getElementById('pt1'), hint = sec.querySelector('.pour-hint'), shade = sec.querySelector('.pour-sh');
  const R = matchMedia('(prefers-reduced-motion: reduce)').matches, N = 48, L0 = 25;
  const its = [...cam.querySelectorAll('.it')].map((el) => ({ el, im: el.querySelector('.im'), sd: el.querySelector('.sd'), lb: el.querySelector('.lb'), at: +el.dataset.at, i: MENU.findIndex((m) => m.img === el.dataset.img) }));
  const cl = (v) => Math.min(1, Math.max(0, v)), seg = (p, a, b) => cl((p - a) / (b - a));
  let set = '', fr = [], p = 0, target = 0, on = false, raf = 0, last = 0, drawn = '', lang = '', avg = .016; // avg: orta kadr vaxtı; 33 fps-dən aşağı düşəndə kadrlar arası yumşaq keçid sönür

  /* kadrlar seyrəkdən sıxa yüklənir: yavaş internetdə də scroll boş qalmır, ən yaxın hazır kadr göstərilir.
     Fayllar sıxılmış halda (blob) qalır; açılmış şəkil (~8 MB) yalnız cari yerin ±4 kadrı və hər 12-ci dayaq kadr üçün saxlanır. */
  let blobs = [], busy = new Set(), cur = 0, dirty = false;
  const keep = (k) => k % 12 === 0 || k === N - 1 || Math.abs(k - cur) <= 4;
  function open(k) {
    const mine = fr; if (!blobs[k] || mine[k] || busy.has(k) || !keep(k)) return; busy.add(k);
    createImageBitmap(blobs[k]).then((b) => { busy.delete(k); if (mine !== fr || !keep(k)) return b.close(); mine[k] = b; dirty = true; if (!on) draw(); }, () => busy.delete(k));
  }
  function around(k) { if (k === cur) return; cur = k; for (let i = 0; i < N; i++) if (fr[i] && !keep(i)) { fr[i].close(); fr[i] = null; } for (let d = 0; d <= 4; d++) { open(k + d); open(k - d); } }
  function load(name) {
    fr.forEach((b) => b && b.close()); set = name; fr = Array(N).fill(null); blobs = []; busy = new Set(); drawn = ''; const mine = fr, order = [];
    for (const st of [47, 12, 6, 3, 1]) for (let k = 0; k < N; k += st) if (!order.includes(k)) order.push(k);
    const q = R ? [47] : order; let n = 0;
    const next = () => { if (mine !== fr || n >= q.length) return; const k = q[n++]; fetch(`img/kadr/${name}/${String(k).padStart(2, '0')}.webp`).then((r) => r.ok ? r.blob() : Promise.reject()).then((b) => { if (mine === fr) { blobs[k] = b; open(k); } }).catch(() => {}).then(next); };
    for (let k = 0; k < 4; k++) next();
  }
  const near = (k) => { for (let d = 0; d < N; d++) { if (fr[k - d]) return k - d; if (fr[k + d]) return k + d; } return -1; };

  function size() {
    const W = box.clientWidth, H = box.clientHeight, wide = W >= 900, w = wide ? 2560 : 1080, h = wide ? 1440 : 2012, s = Math.max(W / w, H / h);
    cam.style.cssText = `width:${w * s}px;height:${h * s}px;left:${(W - w * s) / 2}px;top:${(H - h * s) * (wide ? .5 : .62)}px`;
    const need = screen.width * devicePixelRatio, name = wide ? 'pc' : (need > 800 && !(navigator.deviceMemory < 4)) ? 'tel' : 'tel2'; // tel2: ekranı 800 pikseldən dar və ya zəif telefon
    if (set !== name) { const k = name === 'tel2' ? 780 / 1080 : 1; cv.width = Math.round(w * k); cv.height = Math.round(h * k); load(name); }
    read(); if (!on) { p = target; draw(); }
  }
  function read() { const run = sec.offsetHeight - box.offsetHeight; target = R || run <= 0 ? 1 : cl((parseFloat(getComputedStyle(box).top) - sec.getBoundingClientRect().top) / run); }
  function labels() { lang = L; its.forEach((o) => { const m = MENU[o.i]; if (m) o.lb.innerHTML = `${esc(m.n)}<b>${money(m.s[0][1])}${m.s.length > 1 ? '+' : ''}</b>`; }); }
  const show = (el, a, y) => { el.style.opacity = a; el.style.visibility = a > .01 ? 'visible' : 'hidden'; el.style.transform = `translateY(${y}px)`; };

  function draw() {
    const f = p < .36 ? p / .36 * L0 : L0 + seg(p, .38, .56) * (N - 1 - L0); around(Math.round(f)); dirty = false;
    const a = near(Math.floor(f)), b = Math.min(N - 1, Math.floor(f) + 1), mix = avg < .03 && f < L0 && fr[b] && a === Math.floor(f) ? f - a : 0;
    const key = (f >= L0 ? near(Math.round(f)) : a) + '|' + mix.toFixed(2);
    if (a >= 0 && key !== drawn) { drawn = key; g.globalAlpha = 1; g.drawImage(fr[f >= L0 ? near(Math.round(f)) : a], 0, 0, cv.width, cv.height); if (mix > .02) { g.globalAlpha = mix; g.drawImage(fr[b], 0, 0, cv.width, cv.height); } }
    if (p > .5 && lang !== L) labels();
    its.forEach((o) => { // bir-bir, növbə ilə (data-at): biri qonub bitəndən sonra o biri gəlir; yuxarıdan masaya qonur: kölgəsi yaxınlaşdıqca tündləşir
      const t = seg(p, o.at, o.at + .085), e = 1 - Math.pow(1 - t, 3); o.el.style.visibility = t > 0 ? 'visible' : 'hidden';
      if (o.sd) { o.im.style.transform = `translateY(${-26 * (1 - e)}%) scale(${1 + .14 * (1 - e)})`; o.im.style.opacity = Math.min(1, t * 3); o.sd.style.opacity = e * e; }
      o.lb.style.opacity = seg(t, .7, 1);
    });
    const a0 = 1 - seg(p, .014, .057), a1 = seg(p, .9, .96);
    show(t0, a0, -24 * (1 - a0)); show(hint, a0, 0); show(t1, a1, 14 * (1 - a1)); shade.style.opacity = Math.max(a0, a1, .12);
  }
  function tick(now) {
    if (!on) { raf = 0; return; }
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; avg += (dt - avg) * .08;
    if (p !== target || dirty || !drawn || lang !== L) { p += (target - p) * (1 - Math.exp(-dt * 11)); if (Math.abs(target - p) < .0004) p = target; draw(); }
    raf = requestAnimationFrame(tick);
  }
  its.forEach((o) => o.el.addEventListener('click', () => o.i >= 0 && openDet(o.i)));
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', size); size();
  if (!R) new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) labels(); if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }).observe(box); else labels();
})();

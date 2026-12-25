/* Rococo e-menyusu ↔ POS: qiymətlər POS-dan (/api/public/menu) gəlir. Ad uyğunlaşdırma: "Latte" + ölçü "S" → POS "Latte (S)" / "Latte S";
   yazı fərqləri (Cappuccino ↔ Cappucino, Ice ↔ İce) nəzərə alınmır. POS-da tapılmayan məhsulun qiyməti saytdakı kimi qalır. */
(async () => {
  const key = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/ə/g, 'e').replace(/[^a-z0-9]+/g, '').replace(/(.)\1+/g, '$1'); // İce = Ice, Cappucino = Cappuccino
  let d;
  try { d = await (await fetch('/api/public/menu' + location.search, { cache: 'no-store' })).json(); } catch (e) { return; }
  if (!d || !Array.isArray(d.products)) return;
  const pos = new Map(d.products.map((p) => [key(p.name), p]));
  const ALIAS = { 'Trüfel şokoladı': 'Trüfel şokolad', 'Şokoladlı kruasan': 'Kruasan şkalad' }; // POS-da başqa adla yazılıb
  const find = (n, l) => (l ? [`${n} (${l})`, `${n} ${l}`] : [n, ALIAS[n]]).map((x) => x && pos.get(key(x))).find(Boolean);
  const gone = [];
  MENU.forEach((m, i) => {
    let found = 0;
    m.s.forEach((s) => { const p = find(m.n, s[0]) || (m.s.length === 1 ? find(m.n, '') : null); if (p) { found++; s[1] = Number(p.price); } });
    if (!found) gone.push(i);
  });
  // POS-da heç bir ölçüsü tapılmayan məhsul: adı fərqli ola bilər — gizlətmirik, yalnız konsolda göstəririk
  if (gone.length) console.info('POS-da tapılmadı:', gone.map((i) => MENU[i].n).join(', '));
  if (typeof setLang === 'function') setLang(L);
})();

# Rococco

Rococo e-menyusunun sınaq surəti. Canlı menyu ilə heç bir bağlantısı yoxdur, burada istənilən dəyişikliyi etmək olar.

Açmaq: `python3 -m http.server 5840`, sonra http://localhost:5840/

- Qiymətlər `menu.json` faylındadır (2026-12-26 surəti), POS-dan yenilənmir.
- Rococo Club kartı saxtadır: məlumat heç yerə göndərilmir.
- İlk commit canlı menyunun olduğu kimi surətidir, ikinci commit loqo rəngləri və ayrılmış bağlantılardır.

## İlk səhifə: köpükdə loqo, sonra masa
`pour.js` + `pour.css` scroll ilə `img/kadr/{tel,pc}` kadrlarını oynadır, sonra `img/masa` məhsulları masaya qonur.

Kadrları yenidən hazırlamaq (hər dəst ~14 dəqiqə): `tools/kopuk.py` (köpük + loqo) → `tools/sehne.py` (Blender) → `node tools/kadr.mjs`. Aralıq fayllar `~/rococco-render`-dədir. `tools/masa.py` rembg kəsimlərindən məhsul şəkillərini düzəldir.

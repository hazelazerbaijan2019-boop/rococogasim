# Rococco

Rococo e-menyusunun sınaq surəti. Canlı menyu ilə heç bir bağlantısı yoxdur, burada istənilən dəyişikliyi etmək olar.

Açmaq: `python3 -m http.server 5840`, sonra http://localhost:5840/

- Qiymətlər `menu.json` faylındadır (2026-12-26 surəti), POS-dan yenilənmir.
- Rococo Club kartı saxtadır: məlumat heç yerə göndərilmir.
- İlk commit canlı menyunun olduğu kimi surətidir, ikinci commit loqo rəngləri və ayrılmış bağlantılardır.

## İlk səhifə: köpükdə loqo, sonra masa
`pour.js` + `pour.css` scroll ilə `img/kadr/{tel,tel2,pc}` kadrlarını (1080×2012, zəif telefon üçün 780 px, kompüter üçün 2560×1440) oynadır, sonra `img/masa` məhsulları masaya qonur.

Kadrları yenidən hazırlamaq (`-- tel|pc 100 14 0,1,…,47`; tel ~25, pc ~50 dəqiqə): `tools/kopuk.py` (köpük + loqo) → `tools/sehne.py` (Blender) → `node tools/kadr.mjs`. Aralıq fayllar `~/rococco-render`-dədir. `tools/masa.py` rembg kəsimlərindən məhsul şəkillərini düzəldir.

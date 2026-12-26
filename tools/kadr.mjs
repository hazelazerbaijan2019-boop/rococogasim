// node tools/kadr.mjs — ~/rococco-render/{tel,pc}/*.png -> img/kadr/{tel,pc}/*.webp (hazır və köhnəlməmiş olanları ötürür)
import { createRequire } from 'module'; import fs from 'fs';
const sharp = createRequire(process.env.HOME + '/otag/')('sharp'), W = process.env.HOME + '/rococco-render/';
for (const a of ['tel', 'tel2', 'pc']) { fs.mkdirSync(`img/kadr/${a}`, { recursive: true }); let n = 0, b = 0;
  for (const f of fs.readdirSync(W + a.replace('2', ''))) { const s = W + a.replace('2', '') + '/' + f, d = `img/kadr/${a}/${f.replace('png', 'webp')}`; if (Date.now() - fs.statSync(s).mtimeMs < 3000) continue;
    if (!fs.existsSync(d) || fs.statSync(d).mtimeMs < fs.statSync(s).mtimeMs) await sharp(s).resize(a === 'tel2' ? 780 : null).webp({ quality: 74, effort: 6, smartSubsample: true }).toFile(d); n++; b += fs.statSync(d).size; }
  console.log(a, n, 'kadr', (b / 1024 | 0) + ' KB'); }

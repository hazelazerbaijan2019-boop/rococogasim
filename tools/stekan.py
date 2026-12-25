"""img/l/salep.webp (2x böyüdülmüş PNG) -> img/pour/: bos.webp (stəkanın içi boş), kopuk.webp (yalnız köpük, şəffaf), fon.webp (bulanıq arxa).
İşlətmə: ~/.local/share/uv/tools/rembg/bin/python tools/stekan.py boyudulmus.png"""
import sys, numpy as np
from PIL import Image, ImageFilter
K = 2; CX, CY, RX, RY = 415*K, 303.5*K, 162.5*K, 47.2*K   # stəkanın ağzı (pour.js-dəki O ilə eyni olmalıdır)
im = Image.open(sys.argv[1]).convert('RGB').resize((1664, 1830), Image.LANCZOS); a = np.asarray(im, np.float32)
h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32)
r = np.hypot((x-CX)/RX, (y-CY)/RY); m = np.clip((1.0-r)*RY/3+.5, 0, 1)
u, v = (x-CX)/RX, (y-(CY-RY))/(2*RY)                       # u: soldan sağa, v: arxa kənardan ön kənara
top = CY-RY*np.sqrt(np.clip(1-u*u, 0, 1)); dep = np.clip((y-top)/(2*RY), 0, 1)  # divar boyunca dərinlik
hi, lo = np.array([236, 226, 212], np.float32), np.array([112, 88, 68], np.float32)
t = dep**.8; wall = hi*(1-t[..., None]) + lo*t[..., None]
wall *= (1-.20*np.clip(-u, 0, 1)**1.5+.05*np.clip(u, 0, 1))[..., None]      # işıq sağdan düşür: sol divar kölgəli
wall *= (1-.28*np.exp(-((y-top)/(5*K))**2))[..., None]                       # dodağın altındakı nazik kölgə
wall += np.asarray(Image.fromarray((np.random.default_rng(3).random((h, w))*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)), np.float32)[..., None]/255*5-2.5
Image.fromarray(np.clip(a*(1-m[..., None])+wall*m[..., None], 0, 255).astype(np.uint8)).save('img/pour/bos.webp', quality=84, method=6)
rgba = np.dstack([a, m*255]).astype(np.uint8); box = (int(CX-RX-4), int(CY-RY-4), int(CX+RX+4), int(CY+RY+4))
Image.fromarray(rgba, 'RGBA').crop(box).save('img/pour/kopuk.webp', quality=86, method=6); print('kopuk qutusu', [b/K for b in box])
im.resize((208, 229)).filter(ImageFilter.GaussianBlur(7)).save('img/pour/fon.webp', quality=60)

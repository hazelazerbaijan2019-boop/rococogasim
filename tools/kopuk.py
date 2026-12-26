"""Fincanın üzü: espresso -> süd yayılır -> köpükdə Rococo loqosu. python kopuk.py loqo.png çıxış_qovluğu kadr_sayı"""
import os, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates as M
Z = 2; N = 1000*Z; rg = np.random.default_rng(7)
def noise(sig, amp=1.):
    if sig < 4: n = G(rg.standard_normal((N, N), np.float32), sig, mode='wrap')           # narın dən tam ölçüdə
    else: n = G(rg.standard_normal((N//Z, N//Z), np.float32), sig, mode='wrap'); i = np.arange(N, dtype=np.float32)/Z; n = M(n, np.meshgrid(i, i, indexing='ij'), order=1, mode='grid-wrap')
    return amp*n/np.abs(n).max()
y, x = np.mgrid[0:N, 0:N].astype(np.float32); c = N/2; X, Y = (x-c)/c, (y-c)/c; r = np.hypot(X, Y); th = np.arctan2(Y, X)
wx, wy, wx2, wy2 = noise(70), noise(70), noise(22), noise(22); fine = noise(1.1); mid = noise(9); big = noise(45); bub = np.clip(noise(2.2)*1.8-.75, 0, 1)
logo = np.zeros((N, N), np.float32); L = Image.open(sys.argv[1]).convert('L'); k = int(N*.70); h = int(L.height*k/L.width); L = np.asarray(L.resize((k, h), Image.LANCZOS), np.float32)/255
logo[(N-h)//2:(N-h)//2+h, (N-k)//2:(N-k)//2+k] = L
col = lambda *v: np.array(v, np.float32); mix = lambda a, b, t: a+(b-a)*t[..., None]; sm = lambda a, b, v: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a), 0, 1))
# espressonun kreması (etalon: img/l/espresso-single, americano): hamar qızılı köpük, qırmızımtıl ləkələr, narın dən, kənarda qabarcıq halqası
fbm = noise(120)*.5+noise(48)*.3+noise(20)*.2+noise(8)*.13; fbm /= np.abs(fbm).max()
rx = r+.035*wx+.02*wx2                                                                  # əyri kənar
esp = mix(col(92, 50, 24), col(146, 90, 48), np.clip(.58+fbm*.95, 0, 1))
esp = mix(esp, col(172, 116, 66), sm(.74, .90, rx)*.75)                                 # kənara yığılan açıq köpük
esp = mix(esp, col(70, 32, 12), sm(.965, 1.0, r)*.8)
esp *= (1+.05*noise(.8)+.05*noise(2.0))[..., None]
fleck = np.clip(noise(3.2)*1.9-.62, 0, 1)*np.clip(.55+fbm, 0, 1); esp = mix(esp, col(72, 32, 11), fleck*.75) # "pələng" xalları
def bubbles(img, cnt, r0, r1, lo, hi, pw, k):                                           # qabarcıq: tünd göz, işıqlı aypara, açıq haşiyə
    for _ in range(cnt):
        a, d = rg.uniform(0, 6.2832), np.sqrt(rg.uniform(lo*lo, hi*hi)); q = Z*(r0+(r1-r0)*rg.random()**pw); bx, by = c+np.cos(a)*d*c, c+np.sin(a)*d*c
        m = int(q*1.7+3); X0, Y0 = int(bx)-m, int(by)-m
        if X0 < 0 or Y0 < 0 or X0+2*m+1 > N or Y0+2*m+1 > N: continue
        yy, xx = np.mgrid[Y0:Y0+2*m+1, X0:X0+2*m+1]; e = np.hypot(xx-bx, yy-by)/q; T = img[Y0:Y0+2*m+1, X0:X0+2*m+1]
        s = 1/q; ins = np.clip((1-e)/s+.5, 0, 1); rim = np.exp(-((e-1.08)/(.16+.5*s))**2); g = np.clip(((bx-xx)+(by-yy))/q/1.414, -1, 1)
        T[:] = mix(T, T*.52, ins*k); T[:] = mix(T, col(226, 166, 98), rim*(.35+.3*g)*k); T[:] = mix(T, col(255, 232, 196), np.clip(np.exp(-(((xx-bx)/q+.36)**2+((yy-by)/q+.36)**2)/.05), 0, 1)*(.75*k if q > 2.5*Z else .3*k))
bubbles(esp, 9000, .5, 1.3, .03, .97, 1.4, .5); bubbles(esp, 5200, .8, 2.4, .05, .97, 1.6, .6); bubbles(esp, 520, 1.8, 5.5, .80, .965, 1.8, .85); bubbles(esp, 46, 5, 12, .86, .955, 1.6, .9); bubbles(esp, 40, 2.5, 7, .15, .8, 1.8, .85)
n = int(sys.argv[3]); half = os.fork() == 0                                              # iki proses: tək və cüt kadrlar
for f in range(half, n, 2):
    q = f/(n-1)
    a = q*2.2; ca, sa = np.cos(a*(1-r)), np.sin(a*(1-r)); xx, yy = X*ca-Y*sa, X*sa+Y*ca   # səth mərkəzdə fırlanır
    sw = M(mid, [np.mod((yy*.8+wy*.35)*c+c, N), np.mod((xx*.8+wx*.35)*c+c, N)], order=1, mode='wrap')
    ca, sa = np.cos(q*.8), np.sin(q*.8); ex, ey = X*ca-Y*sa, X*sa+Y*ca                         # krema bütöv fırlanır ki, qabarcıqlar uzanmasın
    base = np.dstack([M(esp[..., k], [np.clip(ey*c+c, 0, N-1), np.clip(ex*c+c, 0, N-1)], order=1) for k in range(3)])
    R = 1.25*sm(.02, .62, np.float32(q))                                                   # süd dairəsinin radiusu
    edge = r+.14*wx+.07*wx2+.04*mid; milk = sm(0, .055, R-edge); hem = np.exp(-((R-edge-.0)/.035)**2)*min(1, R*3)
    tan = mix(col(188, 120, 62), col(214, 156, 98), np.clip(.5+sw*.9+big*.3, 0, 1)); tan = mix(tan, col(146, 80, 34), sm(.80, 1.0, r)); tan *= (1+.045*fine)[..., None]
    out = mix(base, tan, milk); out = mix(out, col(96, 46, 16), hem*.35)                      # südün itələdiyi tünd xətt
    glow = np.exp(-(edge/(.12+.35*R))**2)*sm(.02, .12, np.float32(q))*(1-sm(.45, .8, np.float32(q))); out = mix(out, col(250, 238, 216), np.clip(glow*1.1, 0, 1))
    g = float(sm(.42, 1, np.float32(q)))
    if g > 0:                                                                            # loqo: dağınıq süd zolaqlarından yığılır
        amp = Z*(150*(1-g)**1.6+5); tw = 1.5*(1-g)**1.5; ct, st = np.cos(tw*(1.1-r)), np.sin(tw*(1.1-r))
        lx, ly = (X*ct-Y*st)*c+c+wx*amp+wx2*amp*.45, (X*st+Y*ct)*c+c+wy*amp+wy2*amp*.45
        l = G(M(logo, [ly, lx], order=1), Z*(.8+10*(1-g))); l = np.clip(l*1.25, 0, 1)*min(1, g*2.2)
        halo = np.clip(G(l, 13*Z)*1.3-l, 0, 1); out = mix(out, col(150, 84, 38), halo*.42); out = mix(out, col(255, 246, 228), l)
    out = mix(out, out*.72, bub*(.5*milk+.3)); Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(f'{sys.argv[2]}/k{f:02d}.png')
if half: os._exit(0)
os.wait()

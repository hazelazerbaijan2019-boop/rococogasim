"""Fincanın üzü: espresso -> süd yayılır -> köpükdə Rococo loqosu. python kopuk.py loqo.png çıxış_qovluğu kadr_sayı"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates as M
N = 1000; rg = np.random.default_rng(7)
def noise(sig, amp=1.):
    n = G(rg.standard_normal((N, N)), sig, mode='wrap'); return amp*n/np.abs(n).max()
y, x = np.mgrid[0:N, 0:N].astype(np.float32); c = N/2; X, Y = (x-c)/c, (y-c)/c; r = np.hypot(X, Y); th = np.arctan2(Y, X)
wx, wy, wx2, wy2 = noise(70), noise(70), noise(22), noise(22); fine = noise(1.1); mid = noise(9); big = noise(45); bub = np.clip(noise(2.2)*1.8-.75, 0, 1)
logo = np.zeros((N, N), np.float32); L = Image.open(sys.argv[1]).convert('L'); k = int(N*.70); h = int(L.height*k/L.width); L = np.asarray(L.resize((k, h), Image.LANCZOS), np.float32)/255
logo[(N-h)//2:(N-h)//2+h, (N-k)//2:(N-k)//2+k] = L
col = lambda *v: np.array(v, np.float32); mix = lambda a, b, t: a+(b-a)*t[..., None]; sm = lambda a, b, v: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a), 0, 1))
# espressonun kreması: açıq qızılı-qəhvəyi, burulan nazik zolaqlar, kənarı tünd
_a = 2.6*(1-r); _x, _y = X*np.cos(_a)-Y*np.sin(_a), X*np.sin(_a)+Y*np.cos(_a)
st = M(noise(16), [np.mod((_y*.55+wy*.5)*c+c, N), np.mod((_x*1.5+wx*.5)*c+c, N)], order=1, mode='wrap')
esp = mix(col(74, 41, 23), col(128, 84, 52), np.clip(.5+st*.75+big*.18, 0, 1)); esp = mix(esp, col(52, 27, 14), sm(.80, 1, r)); esp *= (1+.06*fine)[..., None]
n = int(sys.argv[3])
for f in range(n):
    q = f/(n-1)
    a = q*2.2; ca, sa = np.cos(a*(1-r)), np.sin(a*(1-r)); xx, yy = X*ca-Y*sa, X*sa+Y*ca   # səth mərkəzdə fırlanır
    sw = M(mid, [np.mod((yy*.8+wy*.35)*c+c, N), np.mod((xx*.8+wx*.35)*c+c, N)], order=1, mode='wrap')
    base = np.dstack([M(esp[..., k], [np.clip(yy*c+c, 0, N-1), np.clip(xx*c+c, 0, N-1)], order=1) for k in range(3)])
    R = 1.25*sm(.02, .62, np.float32(q))                                                   # süd dairəsinin radiusu
    edge = r+.16*wx+.05*wx2; milk = sm(0, .16, R-edge)
    tan = mix(col(188, 120, 62), col(214, 156, 98), np.clip(.5+sw*.9+big*.3, 0, 1)); tan = mix(tan, col(146, 80, 34), sm(.80, 1.0, r)); tan *= (1+.045*fine)[..., None]
    out = mix(base, tan, milk)
    glow = np.exp(-(edge/(.12+.35*R))**2)*sm(.02, .12, np.float32(q))*(1-sm(.45, .8, np.float32(q))); out = mix(out, col(250, 238, 216), np.clip(glow*1.1, 0, 1))
    g = float(sm(.42, 1, np.float32(q)))
    if g > 0:                                                                            # loqo: dağınıq süd zolaqlarından yığılır
        amp = 150*(1-g)**1.6+5; tw = 1.5*(1-g)**1.5; ct, st = np.cos(tw*(1.1-r)), np.sin(tw*(1.1-r))
        lx, ly = (X*ct-Y*st)*c+c+wx*amp+wx2*amp*.45, (X*st+Y*ct)*c+c+wy*amp+wy2*amp*.45
        l = G(M(logo, [ly, lx], order=1), 1.6+10*(1-g)); l = np.clip(l*1.25, 0, 1)*min(1, g*2.2)
        halo = np.clip(G(l, 13)*1.3-l, 0, 1); out = mix(out, col(150, 84, 38), halo*.42); out = mix(out, col(255, 246, 228), l)
    out = mix(out, out*.72, bub*(.5*milk+.3)); Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(f'{sys.argv[2]}/k{f:02d}.png')

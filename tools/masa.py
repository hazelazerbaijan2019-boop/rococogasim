import numpy as np,sys
from PIL import Image,ImageFilter,ImageDraw
S=sys.argv[1]+'/mk/'
def save(im,n): im=im.crop(im.getchannel('A').point(lambda v:255 if v>12 else 0).getbbox()); im.thumbnail((560,560),Image.LANCZOS); im.save(f'img/masa/{n}.webp',quality=86,method=6); print(n,im.size)
k=832/500
m=Image.open(S+'cut/ice-matcha.png').convert('RGBA'); a=np.asarray(m).copy(); k=832/500; a[:,:int((1175-1010+3)*k)]=0; a[:,int((1345-1010)*k):]=0; save(Image.fromarray(a),'matcha')
def plate(f,n,b):
    o=Image.open(S+f'in/{f}.png').convert('RGB'); c=Image.open(S+f'cut/{f}.png').convert('RGBA').getchannel('A')
    e=Image.new('L',(o.width*4,o.height*4)); ImageDraw.Draw(e).ellipse([v*k*4 for v in b],fill=255); e=e.resize(o.size,Image.LANCZOS).filter(ImageFilter.GaussianBlur(.7))
    o.putalpha(Image.fromarray(np.maximum(np.asarray(e),np.asarray(c)))); save(o,n)
plate('kruasan-s-okoladli','kruasan',(571-505,798-555,944-505,1014-555)); plate('honey-cake','tort',(29,184,471,471))

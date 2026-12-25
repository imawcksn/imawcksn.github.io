# Page textures: a neutral plaster relief tile and a patch of bared brick with its own alpha. Procedural, no photographs.
import numpy as np
from PIL import Image
rng=np.random.default_rng(11)
def noise(n,cells,oct=5,pers=.5):
    out=np.zeros((n,n));amp=1;tot=0
    for o in range(oct):
        c=cells*2**o
        if c>n//2:break
        g=rng.random((c,c));x=np.arange(n)*c/n;i=x.astype(int);f=x-i;f=f*f*(3-2*f);j=(i+1)%c
        a=g[np.ix_(i,i)];b=g[np.ix_(i,j)];d=g[np.ix_(j,i)];e=g[np.ix_(j,j)]
        out+=amp*((a*(1-f)+b*f)*(1-f)[:,None]+(d*(1-f)+e*f)*f[:,None]);tot+=amp;amp*=pers
    return out/tot
p=np.asarray(Image.open('assets/tex/plaster.webp').convert('RGB')).astype(float)/255
tone,h=p[...,0],p[...,1]
gx=np.roll(h,-2,1)-np.roll(h,2,1);gy=np.roll(h,-2,0)-np.roll(h,2,0)
g=.5+(tone-tone.mean())*.34-(gx*.9+gy*1.3)*.95+(noise(1024,3,4)-.5)*.16
g=(g-g.mean())*.52+.5
im=Image.fromarray((np.clip(g,0,1)*255).astype('uint8')).resize((768,768),Image.LANCZOS);im.save('assets/tex/wall.webp',quality=70,method=6)
# a full brick wall for the page, lit from above and kept quiet enough to read on
b0=np.asarray(Image.open('assets/tex/brick.webp').convert('RGB')).astype(float)/255;hh=b0[...,1];bx=np.roll(hh,-1,1)-np.roll(hh,1,1);by=np.roll(hh,-1,0)-np.roll(hh,1,0)
c=np.array([118,56,42])[None,None]*(.66+.52*b0[...,0:1])*(.70+.34*np.clip(hh*2,0,1))[...,None]*(1-1.0*(bx*.5+by)[...,None])
Image.fromarray(np.clip(c,0,255).astype('uint8')).save('assets/tex/brick-wall.webp',quality=62,method=6)
# brick patch
n=768;br=np.asarray(Image.open('assets/tex/brick.webp').convert('RGB').resize((384,384),Image.LANCZOS)).astype(float)/255;br=np.tile(br,(2,2,1))
yy,xx=np.mgrid[0:n,0:n]/n
m=noise(n,4,6,.55);dist=np.hypot((xx-.0)*1.0,(1-yy)*1.25)
f=m*1.0-(dist-.52)*1.15
ex=np.clip((f-.47)/.012,0,1);lip=np.clip((f-.445)/.02,0,1)*(1-ex)
hh=br[...,1];bx=np.roll(hh,-1,1)-np.roll(hh,1,1);by=np.roll(hh,-1,0)-np.roll(hh,1,0)
base=np.array([150,78,55])[None,None]*(.52+.75*br[...,0:1])*(.62+.5*np.clip(hh*2,0,1))[...,None]*(1-1.5*(bx*.6+by)[...,None])
inner=np.clip((f-.482)/.05,0,1)[...,None];base=base*(.55+.45*inner)
rgb=base*ex[...,None]+np.array([255,236,205])[None,None]*(1-ex[...,None]);a=np.maximum(ex,lip*.34)
Image.fromarray(np.dstack([np.clip(rgb,0,255),a*255]).astype('uint8'),'RGBA').resize((560,560),Image.LANCZOS).save('assets/tex/brick-patch.webp',quality=72,method=6)

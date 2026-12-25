"""Procedural, tileable surface maps. R = tone, G = height, B = wear. No source photographs."""
import numpy as np
from PIL import Image
rng=np.random.default_rng(1706)
def noise(n,f,seed):
    r=np.random.default_rng(seed); g=r.random((f,f)); x=np.arange(n)*f/n; i=x.astype(int); t=x-i; t=t*t*t*(t*(t*6-15)+10)
    a=g[np.ix_(i%f,i%f)];b=g[np.ix_(i%f,(i+1)%f)];c=g[np.ix_((i+1)%f,i%f)];d=g[np.ix_((i+1)%f,(i+1)%f)]
    tx=t[None,:];ty=t[:,None]; return (a*(1-tx)+b*tx)*(1-ty)+(c*(1-tx)+d*tx)*ty
def fbm(n,f,o,seed):
    s=np.zeros((n,n));w=.5;t=0
    for k in range(o):
        if f*2**k>n: break
        s+=w*noise(n,f*2**k,seed+k*7);t+=w;w*=.55
    return s/t
def nrm(a): a=a-a.min(); return a/a.max()
def roll_blur(a,k):
    for ax in (0,1):
        a=sum(np.roll(a,i,ax) for i in range(-k,k+1))/(2*k+1)
    return a
def save(name,r,g,b,n): Image.fromarray((np.clip(np.dstack([r,g,b]),0,1)*255).astype("uint8")).resize((n,n),Image.LANCZOS).save(f"assets/tex/{name}.webp",quality=82,method=6)
N=1024; Y,X=np.mgrid[0:N,0:N]/N
def warp(a,s,seed):
    dx=((fbm(N,5,5,seed)-.5)*s*N).astype(int);dy=((fbm(N,5,5,seed+50)-.5)*s*N).astype(int)
    yy,xx=np.mgrid[0:N,0:N]; return a[(yy+dy)%N,(xx+dx)%N]
# plaster: broad mottling, trowel strokes, hairline cracks, patches where the top coat has gone
mott=nrm(warp(fbm(N,4,6,11),.18,90)); fine=fbm(N,64,4,21)
trow=nrm(warp(np.repeat(noise(N,48,31)[:, :1]*0+noise(N,24,33),1,1),.25,140)); 
stroke=nrm(roll_blur(rng.random((N,N)),1)); stroke=nrm(sum(np.roll(stroke,(i//3,i),(0,1)) for i in range(-14,15)))
ridge=1-np.abs(2*warp(fbm(N,5,5,71),.22,170)-1); crack=np.clip((ridge-.985)/.015,0,1)*np.clip((mott-.45)*4,0,1)
patch=np.clip((warp(fbm(N,4,6,201),.3,260)-.635)/.03,0,1)
tone=.62+.30*(mott-.5)+.10*(fine-.5)+.12*(stroke-.5)-.22*crack+.10*patch
h=.55+.16*(fine-.5)+.14*(stroke-.5)+.10*(trow-.5)-.35*crack-.20*patch
save("plaster",tone,h,patch,1024)
# cobbles: offset rows of rounded setts, domed tops, dark joints
M=1024;R=12;Cn=10;yy,xx=np.mgrid[0:M,0:M]/M
v=yy*R;row=np.floor(v).astype(int);jit=np.random.default_rng(5)
u=xx*Cn+(row%2)*.5+(noise(M,8,401)-.5)*.16; col=np.floor(u).astype(int)%Cn
fu=(u%1)-.5;fv=(v%1)-.5
sx=.40+.06*jit.random((R,Cn));sy=.41+.05*jit.random((R,Cn));tn=jit.random((R,Cn));tl=(jit.random((R,Cn,2))-.5)*.5
q=np.maximum(0,np.abs(fu)/sx[row,col])**3.4+np.maximum(0,np.abs(fv)/sy[row,col])**3.4
dome=np.clip(1-q,0,1)**.42; gr=fbm(M,40,4,431)
hh=np.clip(dome*(.86+tl[row,col,0]*fu+tl[row,col,1]*fv)+.10*(gr-.5)*dome,0,1)
save("cobble",np.where(dome>0,.42+.30*tn[row,col]+.22*(gr-.5),.20+.1*gr),hh,np.clip(fbm(M,3,5,451)*1.0,0,1),1024)
# brick: running bond, lime wash worn off some faces
R=16;Cn=6;v=yy*R;row=np.floor(v).astype(int);u=xx*Cn+(row%2)*.5+(noise(M,24,501)-.5)*.03;col=np.floor(u).astype(int)%Cn;fu=u%1;fv=v%1
e=np.minimum(np.minimum(fu,1-fu)*3.0,np.minimum(fv,1-fv)*1.1);b=np.clip(e/.13,0,1);tn=np.random.default_rng(8).random((R,Cn));g2=fbm(M,32,4,531)
wash=np.clip((warp(fbm(M,4,6,551),.2,560)-.40)*4,0,1)
save("brick",.45+.25*tn[row,col]*b+.18*(g2-.5)+.12*wash,b*(.8+.25*(g2-.5)),wash,512)
# pantiles
R=10;Cn=12;v=yy*R;row=np.floor(v).astype(int);fv=v%1;u=xx*Cn;col=np.floor(u).astype(int)%Cn;w=.5+.5*np.cos((u%1-.5)*2*np.pi);tn=np.random.default_rng(9).random((R,Cn))
save("tile",.4+.3*tn[row,col]+.15*(fbm(M,20,4,601)-.5),np.clip(w*.7+.3*(1-fv)-.4*(fv>.93),0,1),fbm(M,5,5,611),512)
im=Image.new("RGB",(2048,512))
for i,nm in enumerate(("plaster","cobble","brick","tile")): im.paste(Image.open(f"assets/tex/{nm}.webp").resize((512,512)),(i*512,0))
im.save(__import__("sys").argv[1])

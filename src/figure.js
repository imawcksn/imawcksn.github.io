// Someone with elbows and knees, for the rooms. A pose is a set of angles and every joint runs after its pose, so one movement flows into the next.
import {Group,Matrix4} from 'three';
import {mesh} from './rides.js';
import {Bag,limb,ball,lathe,box,rod} from './kit.js';
import {SKIN,head} from './people.js';
// h height of the hips, b the body, n the head, a and c the arms on the left and the right of the screen when they face it (x forward, z out, e elbow, i hand inward), l and r the legs (x forward, k knee)
const REST={h:.86,bx:0,by:0,bz:0,nx:0,ny:0,nz:0,ax:.04,ay:0,az:-.12,ae:-.22,ai:0,cx:.04,cy:0,cz:.12,ce:-.22,ci:0,lx:0,lk:.02,rx:0,rk:.02},KEYS=Object.keys(REST);
export const SIT={h:.5,lx:-1.5,lk:1.46,rx:-1.5,rk:1.46,ax:-.55,ae:-.95,ai:.35,cx:-.55,ce:-.95,ci:.35};
const TORSO=[[0,-.09],[.135,-.07],[.158,.02],[.142,.17],[.158,.33],[.182,.44],[.165,.51],[.085,.56],[.045,.58]];
export function figure(mats,p){const g=new Group(),body=new Group(),o={w:1,seed:.5},sh=p.me?{w:1,seed:3}:o,J={body},M=new Matrix4().makeScale(1,1,.68),part=(f,to,x,y,z)=>{const b=new Bag();f(b);const m=mesh(b,mats);m.position.set(x,y,z);to.add(m);return m};
  part(b=>{lathe(b,'solid',M,TORSO,p.top,sh,16);if(p.vest){lathe(b,'solid',M,[[.165,0],[.150,.17],[.166,.33],[.189,.44],[.172,.50]],p.vest,o,16);lathe(b,'solid',M,[[.158,.20],[.162,.25]],'#e9eef0',o,16)}},body,0,0,0);
  J.n=head(mats,p);J.n.position.set(0,.59,.012);body.add(J.n);
  for(const[k,s]of[['a',-1],['c',1]]){const A=J[k]=part(b=>limb(b,'solid',null,[0,0,0],[0,-.24,0],.043,p.top,sh),body,s*.185,.45,0);
    J[k+'e']=part(b=>{limb(b,'solid',null,[0,0,0],[0,-.20,0],.036,p.top,sh);ball(b,'solid',null,[0,-.262,0],.038,SKIN[p.skin],o,[.8,1.15,1],8);
      if(p.board&&s<0){box(b,'solid',null,-.12,.16,-.42,-.10,.035,.052,'#23262d',{seed:.5});box(b,'solid',null,-.10,.14,-.40,-.12,.052,.056,'#f6f7f8',{seed:.5})}
      if(p.pen&&s>0)rod(b,'gloss',null,[0,-.29,-.03],[0,-.29,.09],.008,'#12141a',o);
      if(p.cup&&s>0)lathe(b,'solid',new Matrix4().makeRotationX(Math.PI/2).setPosition(-.05,-.30,.03),[[0,-.035],[.026,-.035],[.034,.035],[.030,.035],[.024,-.02],[0,-.02]],'#f5efe2',o,12)},A,0,-.25,0)}
  for(const[k,s]of[['l',-1],['r',1]]){const T=J[k]=part(b=>limb(b,'solid',null,[0,0,0],[0,-.38,0],.07,p.leg,o),body,s*.085,0,0);J[k+'k']=part(b=>{limb(b,'solid',null,[0,0,0],[0,-.35,-.005],.051,p.leg,o);ball(b,'solid',null,[0,-.405,.045],.05,'#1b1c20',o,[.85,.75,1.7],9)},T,0,-.41,0)}
  g.add(body);g.userData={J,p,now:{...REST,...(p.sit?SIT:{})}};return g}
// the pose for this frame: start from rest, add to it, then let the joints run after it
export const want=(...o)=>Object.assign({},REST,...o);
export function pose(g,w,dt,v=10){const{J,now:c}=g.userData,k=1-Math.exp(-dt*v);for(const n of KEYS)c[n]+=(w[n]-c[n])*k;
  J.body.position.y=c.h;J.body.rotation.set(c.bx,c.by,c.bz);J.n.rotation.set(c.nx,c.ny,c.nz);J.a.rotation.set(c.ax,c.ay,c.az);J.c.rotation.set(c.cx,c.cy,c.cz);J.ae.rotation.set(c.ae,0,c.ai);J.ce.rotation.set(c.ce,0,-c.ci);J.l.rotation.x=c.lx;J.lk.rotation.x=c.lk;J.r.rotation.x=c.rx;J.rk.rotation.x=c.rk}
const S=Math.sin,wave=(t,per,off,len)=>{const x=((t+off*per)%per)/len;return x<1?S(x*Math.PI)**2:0};
// habits. Each one changes a pose for the moment t; k is the rhythm of the person, so nobody moves in unison
export const DO={
  idle:(w,t,k)=>{w.bx+=.012*S(t*1.6+k*9);w.bz+=.014*S(t*.8+k*20);w.nx+=.03*S(t*1.1+k*17);w.ny+=.10*S(t*.55+k*31);w.nz+=.035*S(t*.7+k*12)},
  walk:(w,ph)=>{const s=S(ph),c=Math.cos(ph);w.h=.845+.022*Math.abs(c);w.bx=.07;w.by=.09*s;w.lx=-.58*s;w.rx=.58*s;w.lk=.12+.85*Math.max(0,c);w.rk=.12+.85*Math.max(0,-c);w.ax=.55*s;w.cx=-.55*s;w.ae=-.5-.2*s;w.ce=-.5+.2*s;w.ny=-.09*s},
  talk:(w,t,k=0)=>{const a=S(t*4.6+k*9),b=S(t*3.1+k*5);w.ax=-.62-.22*b;w.ae=-1.25-.35*a;w.ai=.1+.3*a;w.cx=-.70+.25*a;w.ce=-1.30-.4*b;w.ci=.05-.35*b;w.nx+=.07*S(t*6+k);w.nz+=.05*b;w.bx+=.05},
  type:(w,t,k=0)=>{const on=S(t*.8+k*7)>-.55?1:0;w.ax=w.cx=-.62;w.ae=-1.0+.09*on*S(t*15);w.ce=-1.0+.09*on*S(t*15+2.3);w.ai=w.ci=.42;w.nx+=.12+.03*S(t*2)},
  write:(w,t)=>{w.ax=-.50;w.ae=-1.12;w.ai=.55;w.cx=-.72;w.ce=-1.02+.05*S(t*13);w.ci=.62+.08*S(t*4.1);w.nx+=.30},
  // an arm towards something: side a or c, how far out, how high (0 hangs, 1.57 level, 3.1 straight up)
  point:(w,arm,out,up,bend=.06)=>{w[arm+'x']=-.12;w[arm+'y']=0;w[arm+'z']=(arm==='c'?1:-1)*up;w[arm+'e']=-bend;w[arm+'i']=0;if(out){w[arm+'x']=-up;w[arm+'z']=(arm==='c'?1:-1)*out}},
  sip:(w,t,k)=>{const s=wave(t,8+k*5,k,2.6);w.cx=-.6-.25*s;w.ce=-1.05-1.15*s;w.ci=.3+.25*s;w.nx-=.12*s},
  clap:(w,t,k=0)=>{const s=S(t*13+k*20)*.17;w.ax=w.cx=-.80;w.ae=w.ce=-1.35;w.ai=w.ci=.42+s;w.nx+=.05*S(t*6.5+k*9)},
  cheer:(w,t,k=0)=>{const s=S(t*9+k*9);w.az=-2.65-.14*s;w.cz=2.65+.14*s;w.ax=w.cx=-.12;w.ae=w.ce=-.35;w.nx=-.18},
  nod:(w,t)=>{w.nx+=.20*S(t*8)},no:(w,t)=>{w.ny=.42*S(t*9);w.bx+=.05}};

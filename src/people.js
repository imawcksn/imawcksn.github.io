import {Group,Mesh,Matrix4} from 'three';
import {mesh} from './rides.js';
import {Bag,limb,ball,lathe,ring,box,rod} from './kit.js';
const SK=['#c98d68','#e7b38f','#8a5a3f','#f0c4a3','#b77a55'],HR=['#1d1715','#4a2c1c','#8d5a2b','#c99a58','#2b2230'];
function head(mats,p){const b=new Bag(),o={w:1,seed:.3},s=SK[p.skin],h=HR[p.hairC];
  ball(b,'solid',null,[0,.13,0],.108,s,o,[.92,1.14,1]);ball(b,'solid',null,[0,.115,.104],.017,s,o,[.9,1.2,1]);for(const x of[-1,1]){ball(b,'solid',null,[x*.099,.125,0],.022,s,o,[.6,1.2,1]);ball(b,'solid',null,[x*.037,.142,.098],.0095,'#1a1416',o)}
  const cap=(t1=1.75,r=.121,rx=-.42)=>ball(b,'solid',null,[0,.148,-.008],r,h,{...o,t1,rx},[.97,1.1,1.04]);
  if(p.hair==='short')cap(1.62);if(p.hair==='bob'){cap(1.95,.128,-.5);limb(b,'solid',null,[-.085,.13,-.03],[-.082,.03,-.02],.042,h,o);limb(b,'solid',null,[.085,.13,-.03],[.082,.03,-.02],.042,h,o);limb(b,'solid',null,[-.04,.03,-.07],[.04,.03,-.07],.05,h,o)}
  if(p.hair==='bun'){cap(1.8);ball(b,'solid',null,[0,.27,-.07],.055,h,o)}if(p.hair==='long'){cap(1.95,.127,-.5);limb(b,'solid',null,[-.03,.1,-.08],[-.03,-.14,-.10],.068,h,o);limb(b,'solid',null,[.03,.1,-.08],[.03,-.14,-.10],.068,h,o)}
  if(p.hair==='hat'){cap(1.6);ring(b,'solid',null,[0,.185,0],.128,.022,p.acc,{...o,rx:Math.PI/2});ball(b,'solid',null,[0,.185,0],.122,p.acc,{...o,t1:1.57},[1,.9,1])}
  if(p.hair==='helmet'){ball(b,'gloss',null,[0,.165,-.005],.142,p.acc,{...o,t1:1.62},[.95,.92,1.08]);ring(b,'gloss',null,[0,.165,.02],.135,.014,p.acc,{...o,rx:Math.PI/2})}if(p.mask)ball(b,'solid',null,[0,.13,.05],.115,'#1b1d22',o,[.95,1.15,.95]);
  if(p.hair==='curly')for(let i=0;i<26;i++){const a=i*2.4,y=.12+.13*((i%9)/9);const r=.105*Math.cos((y-.12)*4.2);ball(b,'solid',null,[Math.cos(a)*r,y+.02,Math.sin(a)*r-.022],.043,h,o,[1,1,1],7)}
  if(p.beard)ball(b,'solid',null,[0,.075,.028],.082,h,{...o,t0:1.45,t1:1.7},[.98,1,1]);
  limb(b,'solid',null,[0,-.03,-.012],[0,.05,-.006],.042,s,o);if(p.scarf)ring(b,'solid',null,[0,-.035,0],.066,.036,p.scarf,{...o,rx:Math.PI/2});return mesh(b,mats)}
function arm(mats,p,side,cup){const b=new Bag(),o={w:1};limb(b,'solid',null,[0,0,0],[-side*.09,.03,.225],.036,p.top,o);ball(b,'solid',null,[-side*.105,.035,.262],.038,SK[p.skin],o,[1,.8,1.15],9);
  if(cup){const C=[-side*.105,.06,.30];lathe(b,'solid',new Matrix4().makeTranslation(...C),[[0,-.035],[.026,-.035],[.034,.035],[.030,.035],[.024,-.02],[0,-.02]],'#f5efe2',o,12)}
  return mesh(b,mats)}
export function person(mats,p){const g=new Group(),b=new Bag(),o={w:1,seed:.5},sit=p.pose==='sit';const hy=sit?.50:.86;
  // torso as one soft lathe, shoulders wider than waist
  const M=new Matrix4().makeScale(1,1,.68);lathe(b,'solid',M,[[0,hy-.09],[.135,hy-.07],[.158,hy+.02],[.142,hy+.17],[.158,hy+.33],[.182,hy+.44],[.165,hy+.51],[.085,hy+.56],[.045,hy+.58]],p.top,o,16);
  if(p.coat)lathe(b,'solid',new Matrix4().makeScale(1,1,.78),sit?[[.17,hy-.06],[.185,hy+.05],[.165,hy+.2]]:[[.215,hy-.36],[.20,hy-.1],[.17,hy+.1]],p.coat,o,16);
  if(p.vest){lathe(b,'solid',M,[[.165,hy+.0],[.150,hy+.17],[.166,hy+.33],[.189,hy+.44],[.172,hy+.50]],p.vest,o,16);lathe(b,'solid',M,[[.158,hy+.20],[.162,hy+.25]],'#e9eef0',o,16)}
  const legs=[];
  if(sit){for(const s of[-1,1]){limb(b,'solid',null,[s*.085,hy,.02],[s*.1,hy-.005,.42],.068,p.leg,o);limb(b,'solid',null,[s*.1,hy-.02,.43],[s*.1+(p.cross&&s>0?-.12:0),.10,.40+(p.cross&&s>0?.12:0)],.05,p.leg,o);ball(b,'solid',null,[s*.1+(p.cross&&s>0?-.12:0),.05,.46+(p.cross&&s>0?.12:0)],.05,'#241c1e',o,[.85,.75,1.7],9)}}
  else for(const s of[-1,1]){const l=new Bag();limb(l,'solid',null,[0,0,0],[0,-.40,.01],.07,p.leg,o);limb(l,'solid',null,[0,-.42,.01],[0,-.76,-.01],.052,p.leg,o);ball(l,'solid',null,[0,-.815,.045],.05,'#241c1e',o,[.85,.75,1.7],9);const L=mesh(l,mats);L.position.set(s*.085,hy,0);g.add(L);legs.push(L)}
  const arms=[];
  for(const s of[-1,1]){const sh=[s*.185,hy+.45,0];
    if(sit||p.board||p.tray&&s>0){const el=p.tray&&s>0?[s*.25,hy+.22,.08]:[s*.245,hy+.23,.10];limb(b,'solid',null,sh,el,.043,p.top,o);const A=arm(mats,p,s,p.cup&&s>0);A.position.set(...el);if(p.type)A.rotation.x=.05;if(p.board&&s<0){const q=new Bag();box(q,'solid',null,-.13,.13,-.01,.01,-.17,.17,'#6b4a2c',{});box(q,'solid',null,-.11,.11,.01,.016,-.15,.15,'#f6f7f8',{});const h=mesh(q,mats);h.position.set(.16,.07,.30);h.rotation.x=.45;A.add(h)}g.add(A);arms.push(A);
      if(p.tray&&s>0){A.rotation.x=-.75;const t=new Bag();lathe(t,'solid',null,[[0,0],[.19,0],[.20,.018],[0,.012]],'#8d8a92',o,20);for(const[x,z]of[[-.07,.04],[.07,-.03],[.02,.09]])lathe(t,'solid',new Matrix4().makeTranslation(x,.05,z),[[0,-.035],[.026,-.035],[.034,.035],[0,.03]],'#f5efe2',o,10);const tr=mesh(t,mats);tr.position.set(s*.16,hy+.52,.24);g.add(tr)}}
    else{const l=new Bag();limb(l,'solid',null,[0,0,0],[s*.045,-.25,-.01],.043,p.top,o);limb(l,'solid',null,[s*.045,-.26,-.01],[s*.03,-.48,.05],.035,p.top,o);ball(l,'solid',null,[s*.028,-.53,.06],.037,SK[p.skin],o,[.8,1.1,1],8);const L=mesh(l,mats);L.position.set(...sh);g.add(L);arms.push(L)}}
  for(const k in b.b)g.add(new Mesh(b.geometry(k),mats[k]));
  if(p.apron){const a=new Bag();lathe(a,'solid',new Matrix4().makeScale(1.02,1,.74),[[.19,hy-.42],[.175,hy-.05],[.15,hy+.16]],'#efe6d6',o,16);g.add(mesh(a,mats))}
  const H=head(mats,p);H.position.set(0,hy+.59,.012);g.add(H);g.userData={head:H,arms,legs,p,base:arms.map(a=>a.rotation.x)};return g}
// Small, unhurried habits. Each person keeps their own rhythm, so nobody moves in unison.
export function live(g,t){const{head,arms,legs,p,base}=g.userData,k=p.k;
  const beat=(per,off,len)=>{const x=((t+off*per)%per)/len;return x<1?Math.sin(x*Math.PI)**2:0};
  if(p.pose==='sit'){head.rotation.y=(p.face||0)+.16*Math.sin(t*.5+k*9)+.34*beat(9+k*5,k,3.2)*(k>.5?1:-1);head.rotation.x=(p.down||0)+.035*Math.sin(t*1.3+k*20)*(p.talk?2:1);head.rotation.z=.05*Math.sin(t*.7+k*4);
    if(p.cup){const s=beat(8+k*6,k,2.8);arms[1].rotation.x=base[1]-s*1.28;head.rotation.x-=s*.10}
    if(p.talk){arms[0].rotation.x=base[0]-.35*beat(3.4+k,k,1.3);arms[0].rotation.y=.25*beat(4.1+k,k+.3,1.4)}
    if(p.type)for(const i of[0,1])arms[i].rotation.x=base[i]+.028*Math.sin(t*11+i*2.1)*(Math.sin(t*.9+k)>-.3?1:0);
    g.scale.y=1+.004*Math.sin(t*1.7+k*30)}
  else{if(p.board){head.rotation.x=.28+.10*Math.sin(t*.6+k*5);head.rotation.y=.35*Math.sin(t*.35+k*9);arms[1].rotation.x=base[1]-.12*beat(3+k,k,1.4);return}const w=g.userData.speed??0,ph=t*4.6+k*6;legs[0].rotation.x=.46*w*Math.sin(ph);legs[1].rotation.x=-.46*w*Math.sin(ph);if(!p.tray||arms.length>1){arms[0].rotation.x=-.36*w*Math.sin(ph)+(p.tray?0:0);if(!p.tray)arms[1].rotation.x=.36*w*Math.sin(ph)}g.position.y=(g.userData.y0||0)+.018*w*Math.abs(Math.cos(ph));head.rotation.y=.12*Math.sin(t*.4+k*7)}}

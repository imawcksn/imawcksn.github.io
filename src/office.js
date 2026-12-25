// The seven rooms of the "What I do" building. Every room is built around its own floor line, open at z 0, and hung at the height of its text.
// The palette is wood, plaster, slate and cream. Yellow is Imam and what comes of his work, red is only ever a mistake.
// seed says how a surface is drawn: 3 the shirt that is lit from the start, 4 the sandstone of the building, 5 flat colour, 6 outdoors in the evening sun. Everything else waits in the evening light for the lamps of its room.
import {Matrix4} from 'three';
import {Bag,box as box0,rod,limb,ball,lathe,local as local0,at} from './kit.js';
import {uv} from './walls.js';
const WARM=[1,.76,.50],WHITE=[1,.93,.84],COOL=[.74,.84,1],RED=[1,.25,.18],GREEN=[.82,.96,.90];
const INK='#22252c',SLATE='#3a3e46',OAK='#a17a52',WALNUT='#5e4735',CREAM='#e9e3d7',STEEL='#8a9097',YELLOW='#ffc21a';
const box=box0,local=local0;
const mul=(M,x,y,z,ry=0)=>M?M.clone().multiply(at(x,y,z,ry)):at(x,y,z,ry),pt=(M,[x,y,z])=>{const e=M?M.elements:null;return e?[x+e[12],y+e[13],z+e[14]]:[x,y,z]};
// how a piece moves (see roomVert): 1 jumps up as the light passes, 2 hangs and swings, 3 leaves, 4 someone in the audience, 5 a raised hand, 6 a curtain
let beat=.1;const part=(b,M,p,kind,f)=>{beat=(beat+.382)%1;b.pin(...pt(M,p),kind,beat);f();b.pin()};
const lamp=(P,M,p,c,I,r,s=2.4,a=.5)=>{const q=pt(M,p);P.lamps.push({p:q,c,I,r});if(a)P.glows.push({p:q,c,s,a})};
const cast=(P,M,x,z,ry,p,y=0)=>P.folk.push({p,at:pt(M,[x,y,z]),ry});
const soft=(b,M,x,z,w,d,a=.55,y=.024)=>local(b,'soft',M,[[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d]],'#000',{w:a});
// Imam: a low taper with a fringe, glasses, and the only yellow in the room until he has done something
const ME={me:1,skin:0,hair:'fringe',hairC:0,top:YELLOW,leg:'#262b36',k:.31};
// DEEP: how far the building goes back when it is seen from the side; from inside the far part is left out, or it would stand in the windows
export const DEEP=10;const X=4.35,IN=at(0,0,.75);
export const REACH=X+.35,DOOR=[-4.42,-4.15];
function room(h,o,fill){const P={b:new Bag(),lamps:[],glows:[],folk:[],win:o.win??1,h,y:0},b=P.b,{wall,floor=OAK,win=1,D=5.6,slats=0,door=1}=o;
  box(b,'solid',null,-REACH,REACH,-.34,0,-D-.3,0,'#fff',{seed:4});box(b,'solid_far',null,-REACH,REACH,-.34,0,-DEEP,-D-.3,'#fff',{seed:4});box(b,'solid',null,-X,X,0,.02,-D,-.02,floor);
  for(const s of[-1,1]){const a=s<0?[-REACH,-X]:[X,REACH];box(b,'solid',null,a[0],a[1],0,h,-D-.3,0,'#fff',{seed:4});if(D+.3<DEEP)box(b,'solid_far',null,a[0],a[1],0,h,-DEEP,-D-.3,'#fff',{seed:4});local(b,'solid',null,[[s*(X-.01),0,0],[s*(X-.01),0,-D],[s*(X-.01),h,-D],[s*(X-.01),h,0]],wall,{aos:[1,.62,.55,.9]});
    local(b,'solid',null,[[s*(X-.03),.02,0],[s*(X-.03),.02,-D],[s*(X-.03),.12,-D],[s*(X-.03),.12,0]],INK)}
  // windows in the side of the building, with the sunset in their glass
  for(const z of[-1.9,-4.7,-7.5]){const x=REACH+.012,y0=.85,y1=Math.min(h-.5,2.6);box(b,'solid_far',null,REACH-.05,x,y0-.07,y1+.07,z-1.77,z+.07,'#6b4a40',{seed:6});for(let i=0;i<4;i++)for(let k=0;k<2;k++){const a=y0+(y1-y0)*i/4,c=y0+(y1-y0)*(i+1)/4,e=z-.87*k;local(b,'solid_far',null,[[x+.006,a,e],[x+.006,a,e-.83],[x+.006,c,e-.83],[x+.006,c,e]],['#ffb574','#f58f74','#c56f83','#8d5d8c'][i],{seed:5})}box(b,'solid_far',null,REACH-.02,REACH+.10,y0-.15,y0-.07,z-1.85,z+.15,'#fff',{seed:4})}
  local(b,'solid',null,[[-X,h-.01,0],[X,h-.01,0],[X,h-.01,-D],[-X,h-.01,-D]],o.top||'#cfcac1',{ao:.62,z:1});
  if(win){const y0=.85,y1=h-.45;box(b,'solid',null,-X,X,0,y0,-D-.2,-D,wall,{ao:.8});box(b,'solid',null,-X,X,y1,h,-D-.2,-D,wall,{ao:.75});const n=win===2?5:4;for(let i=0;i<=n;i++){const x=-X+2*X*i/n;box(b,'solid',null,x-.05,x+.05,y0,y1,-D-.14,-D-.02,INK)}box(b,'gloss',null,-X,X,y0-.03,y0+.04,-D-.16,-D+.18,CREAM);if(slats)for(let x=-X+.06;x<X;x+=.135)box(b,'solid',null,x,x+.07,.02,y0-.04,-D,-D+.035,OAK,{ao:.8})}
  else{box(b,'solid',null,-X,X,0,h,-D-.2,-D,wall,{ao:.82});if(slats)for(let x=slats[0];x<slats[1];x+=.135)box(b,'solid',null,x,x+.07,.02,h-.02,-D,-D+.035,OAK,{ao:.8})}
  // the lift: a lit opening in the left wall behind two doors
  if(door){const[,z]=DOOR,x=-X+.012;local(b,'emit',null,[[x,.02,z+.5],[x,.02,z-.5],[x,2.1,z-.5],[x,2.1,z+.5]],'#ffe9c8',{w:.42});for(const[y0,y1,z0,z1]of[[.02,2.2,-.6,-.5],[.02,2.2,.5,.6],[2.1,2.2,-.6,.6]])box(b,'solid',null,x-.01,x+.05,y0,y1,z+z0,z+z1,INK);for(const[n,z0,z1]of[['a',-.5,0],['b',0,.5]])box(b,'gloss_door'+n,null,x+.004,x+.03,.02,2.1,z+z0,z+z1,'#6d7178')}
  P.way=[DOOR];fill(P,b);return P}
const chair=(b,M,x,z,ry,c=SLATE,own='')=>part(b,M,[x,0,z],1,()=>{const C=mul(M,x,0,z,ry),s='solid'+own,g='gloss'+own;box(b,s,C,-.23,.23,.42,.48,-.22,.24,c);box(b,s,C,-.22,.22,.55,.98,-.26,-.21,c);rod(b,g,C,[0,.05,0],[0,.42,0],.03,STEEL);for(let i=0;i<5;i++){const a=i*1.2566;rod(b,g,C,[0,.06,0],[Math.cos(a)*.27,.04,Math.sin(a)*.27],.018,STEEL)}soft(b,M,x,z,.42,.40)});
const table=(b,M,x,z,w,d,c=OAK,h=.73)=>{box(b,'solid',M,x-w/2,x+w/2,h-.05,h,z-d/2,z+d/2,c);for(const s of[-1,1])for(const e of[-1,1])rod(b,'gloss',M,[x+s*(w/2-.12),0,z+e*(d/2-.12)],[x+s*(w/2-.1),h-.05,z+e*(d/2-.1)],.028,INK);soft(b,M,x,z,w*.62,d*.85,.6)};
const screen=(P,M,x,y,z,w,h,n,ry=0,lit=.8,stand=1,key='sign')=>{const b=P.b,C=mul(M,x,y,z,ry);box(b,'gloss',C,-w/2-.03,w/2+.03,-.03,h+.03,-.05,-.004,'#14161b');local(b,key,C,[[-w/2,0,.002],[w/2,0,.002],[w/2,h,.002],[-w/2,h,.002]],'#fff',{uv:key==='sign'?uv(n):undefined,w:lit,z:.12});if(stand){rod(b,'gloss',C,[0,-.03,-.05],[0,-.20,-.09],.03,INK);box(b,'gloss',C,-.15,.15,-.21,-.19,-.17,.05,INK)}};
const plant=(b,M,x,z,s=1)=>{part(b,M,[x,0,z],1,()=>{lathe(b,'solid',mul(M,x,0,z),[[.12*s,0],[.19*s,.34*s],[.16*s,.34*s],[0,.30*s]],CREAM,{},16);soft(b,M,x,z,.34*s,.30*s)});for(let i=0;i<11;i++)part(b,M,[x,.3*s,z],3,()=>{const a=i*2.4,r=(.18+.30*((i*7%5)/5))*s;limb(b,'solid',mul(M,x,0,z),[0,.3*s,0],[Math.cos(a)*r,(.75+.55*((i*3%7)/7))*s,Math.sin(a)*r],.028*s,i%2?'#3f5c46':'#5b7a5a')})};
const pend=(P,M,x,y,z,c=WARM,I=1.1,col=INK,r=9)=>{const b=P.b;part(b,M,[x,P.h-.02,z],2,()=>{rod(b,'solid',M,[x,P.h-.02,z],[x,y+.2,z],.012,'#17191e');lathe(b,'solid',mul(M,x,y,z),[[.27,0],[.22,.14],[.05,.24]],col,{},24);lathe(b,'emit',mul(M,x,y,z),[[.25,.012],[.20,.13]],'#ffdca8',{w:.35},24);ball(b,'emit',M,[x,y+.03,z],.12,'#ffe6bd',{w:1.4},[1,.5,1],10)});lamp(P,M,[x,y-.1,z],c,I,r)};
const paper=(b,M,x,y,z,ry=0)=>part(b,M,[x,y,z],1,()=>box(b,'solid',mul(M,x,y,z,ry),-.11,.11,0,.006,-.15,.15,'#fff'));
const mug=(b,M,x,y,z,c=CREAM)=>part(b,M,[x,y,z],1,()=>lathe(b,'solid',mul(M,x,y,z),[[0,0],[.04,0],[.045,.1],[.038,.1],[.034,.015],[0,.015]],c,{},14));
const rug=(b,M,x,z,w,d,c)=>{for(const[k,q,y]of[[1,c,.026],[.92,'#cfc6b6',.028],[.88,c,.030]])lathe(b,'solid',mul(M,x,y,z).multiply(new Matrix4().makeScale(w*k,1,d*k)),[[0,0],[1,0]],q,{ao:.9},44)};
const books=(b,M,x,y,z,n)=>{let a=x;for(let i=0;i<n;i++){const w=.035+.02*((i*5)%3),h=.20+.05*((i*7)%4)/3;part(b,M,[a,y,z],1,()=>box(b,'solid',M,a,a+w,y,y+h,z-.09,z+.07,['#b8ab95','#6f6a62','#8d5f45','#d9d1c2','#4a505b'][(i*3)%5]));a+=w+.004}};
const shelf=(b,M,x,y,z,w)=>box(b,'solid',M,x-w/2,x+w/2,y-.035,y,z-.12,z+.10,WALNUT);

// 7. users around a table. What they say turns into notes on the board
export const users=()=>room(3.15,{wall:'#a1968a',floor:'#94704e',slats:1},(P,b)=>{const M=IN;
  part(b,M,[-1.75,1.85,-6.26],1,()=>screen(P,M,-1.75,1.0,-6.26,3.5,1.7,'notes',0,.05,0));P.ring=[[-1.75,1.72,-5.24,.60,.50]];
  rug(b,M,.5,-2.5,2.75,1.75,'#7d7468');part(b,M,[.5,0,-2.5],1,()=>{const C=mul(M,.5,0,-2.5);lathe(b,'solid',C,[[0,.70],[1.18,.70],[1.2,.73],[1.18,.76],[0,.76]],CREAM,{},40);rod(b,'gloss',C,[0,0,0],[0,.7,0],.07,INK);lathe(b,'gloss',C,[[.5,0],[.45,.04],[0,.06]],INK,{},24);soft(b,M,.5,-2.5,1.35,1.2,.6,.036)});
  for(const[x,z,r]of[[-.5,.2,.3],[.35,.35,-.4],[.1,-.35,.1],[.62,-.2,1]])paper(b,mul(M,.5,.76,-2.5),x,0,z,r);mug(b,M,1.1,.76,-2.1);mug(b,M,-.15,.76,-2.95,SLATE);
  for(const[x,z,r,p]of[[-1.25,-2.15,1.0,{...ME,sit:1,board:1,pen:1}],[-.55,-3.75,.55,{sit:1,skin:2,hair:'helmet',acc:'#f4f5f6',hairC:0,top:'#39465a',vest:'#8f7d58',leg:'#1f2733',k:.2}],[1.35,-3.85,-.45,{sit:1,skin:1,hair:'bun',hairC:0,top:'#7a564b',leg:'#1f2733',k:.6}],[2.3,-2.3,-1.35,{sit:1,skin:4,hair:'hat',acc:'#39465a',hairC:0,top:'#dcdad3',leg:'#33405c',k:.85,cup:1}]]){chair(b,M,x,z,r);cast(P,M,x,z,r,p)}
  P.way=[DOOR,[-2.6,-2.6],[-1.25,-1.40]];plant(b,M,3.75,-5.4,1.05);pend(P,M,.5,2.23,-2.5,WARM,1.5);lamp(P,M,[-2.4,2.6,-3.8],WARM,.75,7,0,0);lamp(P,M,[-1.3,2.3,-.7],WHITE,.55,4,0,0)});

// 6. the hall
const bust=(b,x,y,z,top,hair,skin,hand)=>{const C=at(x,y,z);part(b,null,[x,y-.1,z],4,()=>{lathe(b,'solid',C.clone().multiply(new Matrix4().makeScale(1,1,.62)),[[.17,-.12],[.19,.22],[.22,.42],[.17,.52],[.07,.57],[0,.57]],top,{},14);limb(b,'solid',C,[0,.55,0],[0,.62,0],.045,skin);ball(b,'solid',C,[0,.74,0],.112,skin,{},[.92,1.12,1]);ball(b,'solid',C,[0,.765,.012],.124,hair,{t1:1.95,rx:.42},[.96,1.06,1.02])});
  if(hand!==undefined)for(const s of hand<.28?[1,-1]:[1]){b.pin(x+s*.2,y+.42,z,5,hand);limb(b,'solid',C,[s*.2,.42,0],[s*.27,.72,-.05],.045,top);limb(b,'solid',C,[s*.27,.72,-.05],[s*.24,1.04,-.06],.036,top);ball(b,'solid',C,[s*.24,1.10,-.06],.045,skin,{},[.9,1.2,.6]);b.pin()}};
export const demo=()=>room(6.2,{wall:'#2d2e34',floor:'#1f2024',win:0,D:9.5,door:0,top:'#4a4a50'},(P,b)=>{const D=9.5,h=6.2;P.y=.64;
  box(b,'solid',null,-X,X,0,.62,-D,-6.3,WALNUT);box(b,'solid',null,-X,X,.60,.64,-D,-6.28,'#8a6a4c');box(b,'emit',null,-X+.1,X-.1,.50,.53,-6.29,-6.26,'#ffd9a0',{w:.7});
  screen(P,null,.2,2.1,-D+.12,5.7,3.21,'',0,1.0,0,'sign_slide');for(const s of[-1,1]){beat=.2;for(let i=0;i<8;i++){b.pin(s*X,0,0,6,.3+i*.07);rod(b,'solid',null,[s*(X-.1-i*.17),.64,-D+.42+(i%2)*.1],[s*(X-.1-i*.17),h-.6,-D+.42+(i%2)*.1],.12,i%2?'#45464e':'#36373e',{},.12,10);b.pin()}}box(b,'solid',null,-X,X,h-.78,h,-D+.28,-D+.66,'#26272c');
  part(b,null,[-2.42,.64,-7.3],1,()=>{box(b,'solid',null,-2.72,-2.12,.64,1.66,-7.5,-7.1,OAK);box(b,'solid',null,-2.8,-2.04,1.66,1.72,-7.56,-7.0,'#c19a6b');soft(b,null,-2.42,-7.3,.55,.42,.6,.646)});
  cast(P,null,-1.35,-7.0,.22,ME,.64);P.way=[[-4.3,-7.8],[-2.9,-7.85],[-1.35,-6.9]];P.beams=[-2.6,0,2.6].map(x=>[x,h-.55,-4.6]);
  for(const x of[-2.6,0,2.6])rod(b,'gloss',null,[x,h-.1,-4.4],[x,h-.5,-4.6],.09,'#101216',{},.13,12);lamp(P,null,[-1.35,4.2,-5.4],WHITE,2.5,7,0,0);lamp(P,null,[.3,3.6,-7.4],COOL,1.1,9,0,0);lamp(P,null,[0,3.9,-2.2],WARM,1.0,8,0,0);
  const T=['#46526a','#6b5650','#55645b','#77736f','#84705a','#454954','#b9b7b0','#5a5563'],H=['#17120f','#2b1a12','#4a2c1c','#0f0d12','#3a2620'],K=['#c98d68','#e7b38f','#8a5a3f','#b77a55'];let r=5;const R=n=>(r=(r*16807)%2147483647)%n;
  for(let q=0;q<4;q++){const z=-1.0-q*1.25,y=.46-q*.12;box(b,'solid',null,-X,X,0,Math.max(.03,y-.36),z-.62,z+.62,'#2a2a2f');for(let i=0;i<9;i++){const x=-4.2+i*1.05+(q%2)*.42;if(x>4.4)continue;box(b,'solid',null,x-.25,x+.25,y+.02,y+.52,z+.20,z+.30,'#4b4a50');if((q*9+i)%11!==7)bust(b,x+(R(9)-4)*.012,y+.08,z,T[R(8)],H[R(5)],K[R(4)],(q*5+i*3)%13%3===1?R(97)/97:undefined)}}});

// 5. stakeholders and three options. The cards themselves are hung by acts.js, so they can move
export const decide=()=>room(3.15,{wall:'#8b8f8e',floor:'#6d655c',win:0,slats:[1.35,4.3]},(P,b)=>{const M=IN;
  part(b,M,[-1.15,1.85,-6.26],1,()=>{box(b,'solid',M,-3.38,1.08,.80,2.92,-6.33,-6.27,INK);for(const y of[2.78,.92])box(b,'gloss',M,-3.3,1.0,y,y+.03,-6.27,-6.24,STEEL)});P.cards=[0,1,2].map(i=>[-2.52+i*1.36,1.86,-5.44]);P.ring=[0,1,2].map(i=>[-2.52+i*1.36,1.91,-4.76,.86,1.06]);
  shelf(b,M,2.95,1.55,-6.2,1.9);books(b,M,2.15,1.55,-6.2,13);shelf(b,M,2.95,2.15,-6.2,1.9);books(b,M,3.0,2.15,-6.2,11);
  part(b,M,[.9,0,-2.6],1,()=>table(b,M,.9,-2.6,3.7,1.25,OAK));for(const[x,z,r]of[[-.2,-2.4,.2],[1.2,-2.9,-.2],[2,-2.3,.5]])paper(b,M,x,.73,z,r);part(b,M,[1.35,.73,-2.3],1,()=>{box(b,'gloss',mul(M,1.35,.73,-2.35,3.14),-.17,.17,0,.015,-.12,.12,'#c9ccd0');box(b,'gloss',mul(M,1.35,.73,-2.24,3.14),-.17,.17,.01,.24,-.012,0,'#c9ccd0')});mug(b,M,.35,.73,-2.9);
  cast(P,M,-2.95,-4.05,.62,ME);P.way=[DOOR,[-2.95,-3.3]];
  for(const[x,z,r,p]of[[.05,-3.65,-.35,{sit:1,skin:1,hair:'long',hairC:1,top:'#dcdad3',leg:'#1f2733',k:.4}],[1.9,-3.7,-.5,{sit:1,skin:4,hair:'short',hairC:0,top:'#39465a',scarf:'#c9c6bd',leg:'#1f2733',k:.7}],[2.75,-2.35,-1.5,{sit:1,skin:2,hair:'curly',hairC:0,top:'#6b5650',leg:'#2a2630',k:.15}]]){chair(b,M,x,z,r);cast(P,M,x,z,r,p)}
  pend(P,M,.1,2.23,-2.6,WARM,1.15);pend(P,M,1.8,2.23,-2.6,WARM,1.0);lamp(P,M,[-1.9,2.5,-2.6],WHITE,.95,6,0,0);plant(b,M,3.85,-5.3,.9)});

// 4. coworkers at one monitor. The bad line is caught there and thrown in the bin
export const guard=()=>room(3.15,{wall:'#918a81',floor:'#86684a',slats:1},(P,b)=>{const M=IN;
  rug(b,M,.35,-2.55,2.6,1.25,'#6e6a66');part(b,M,[.35,0,-2.7],1,()=>table(b,M,.35,-2.7,3.3,.95,OAK));part(b,M,[.35,.76,-2.95],1,()=>screen(P,M,.35,.98,-2.95,2.5,1.42,'lint',0,.95,1,'sign_lint'));
  part(b,M,[.3,.73,-2.45],1,()=>box(b,'solid',M,-.05,.65,.73,.75,-2.55,-2.33,'#dfe3e6'));mug(b,M,1.65,.73,-2.45);
  cast(P,M,-1.6,-2.35,.8,ME);P.way=[DOOR,[-2.9,-2.5],[-1.6,-1.6]];cast(P,M,2.25,-2.5,-1.0,{skin:1,hair:'bob',hairC:0,top:'#dcdad3',leg:'#33405c',k:.6});cast(P,M,3.0,-3.3,-.95,{skin:4,hair:'short',hairC:0,beard:1,top:'#55645b',leg:'#1f2733',k:.8});
  // the bin
  P.bin=[1.3,0,-.95];part(b,null,P.bin,1,()=>{const C=at(...P.bin);lathe(b,'gloss',C,[[0,.02],[.17,.02],[.23,.46],[.215,.46],[.16,.04],[0,.04]],'#3b3f47',{},22);lathe(b,'gloss',C,[[.215,.44],[.245,.45],[.245,.48],[.215,.48]],STEEL,{},22);soft(b,null,P.bin[0],P.bin[2],.36,.32)});
  chair(b,M,-3.3,-4.4,2.4);part(b,M,[-3.3,0,-5.3],1,()=>table(b,M,-3.3,-5.3,2.2,.8,CREAM));screen(P,M,-3.3,.96,-5.5,.95,.56,'diff',0,.6);plant(b,M,3.8,-5.4,.95);
  pend(P,M,-1.2,2.23,-2.5,WARM,1.1);pend(P,M,1.9,2.23,-2.5,WARM,1.0);lamp(P,M,[.3,2.4,-.6],WHITE,.5,4.5,0,0)});

// 3. the desk between a tangle and its tidy copy. The blocks and the bars on the wall are moved by acts.js
export const cleanup=()=>room(3.15,{wall:'#4a4c52',floor:'#4d4640',win:0,top:'#8f8c86'},(P,b)=>{const M=IN;
  screen(P,M,.1,1.12,-6.26,5.7,1.9,'lanes',0,.75,0);const u=5.7/1200,v=1.9/400;P.bars=[1,.82,.64,.9,.46,.3].map((k,i)=>[-2.75+240*u,3.02-(20+i*62+25)*v,-5.49,700*u,18*v,k]);lamp(P,M,[.2,2.0,-5],COOL,.8,7,0,0);
  part(b,M,[-.1,0,-2.35],1,()=>table(b,M,-.1,-2.35,2.9,.95,OAK));for(const[x,r]of[[-1.2,.7],[1.0,-.7]])part(b,M,[x,.73,-2.3],1,()=>screen(P,M,x,.94,-2.3,.86,.5,x<0?'code':'diff',r,.95));
  chair(b,M,-.1,-3.45,0,SLATE,'_seat');cast(P,M,-.1,-3.42,0,{...ME,sit:1});P.way=[DOOR,[-2.2,-3.6],[-.75,-3.35],[-.1,-2.67]];part(b,M,[-.05,.73,-2.65],1,()=>box(b,'solid',M,-.35,.25,.73,.75,-2.75,-2.55,'#dfe3e6'));mug(b,M,1.2,.73,-2.2);
  let r=11;const R=()=>(r=(r*16807)%2147483647,(r%1000)/1000);P.blocks=[];for(let i=0;i<25;i++){const q=i/25,a=R()*6.28,d=(1-q)*.98*R(),y=Math.floor(((i*7)%25)/5);P.blocks.push({row:y,from:[-2.75+Math.cos(a)*d,.13+q*1.15*R()+q*.12,-1.10+Math.sin(a)*d*.8,R()*3,R()*2],to:[2.05+(i%5)*.31,.16+y*.31,-2.10]})}
  soft(b,null,-2.75,-1.1,1.35,1.0,.5);box(b,'solid',null,1.80,3.60,.02,.05,-2.35,-1.85,OAK);soft(b,null,2.7,-2.1,1.2,.55,.55);
  lamp(P,M,[-.1,1.5,-2.0],[.86,.9,1],.8,4.5,0,0);part(b,M,[1.32,.73,-2.6],1,()=>{rod(b,'gloss',M,[1.32,.73,-2.6],[1.32,1.2,-2.6],.015,'#e7e9ec');lathe(b,'solid',mul(M,1.32,1.12,-2.6),[[.15,0],[.1,.18],[.04,.2]],INK,{},16)});lamp(P,M,[1.3,1.15,-2.4],WARM,1.5,5.5,1.2,.6);lamp(P,M,[-2.7,2.6,-1.6],WARM,1.15,5,0,0);lamp(P,M,[2.7,2.6,-1.6],WARM,1.05,5,0,0)});

// 2. a jump on the wall
export const watch=()=>room(3.15,{wall:'#40444b',floor:'#3b3a3b',win:0,top:'#75757a'},(P,b)=>{const M=IN;
  screen(P,M,-.2,.95,-5.2,5.2,2.02,'',0,1.0,0,'sign_graph');screen(P,M,3.4,1.5,-4.9,1.5,1.0,'code',-.45,.8,0);screen(P,M,-3.55,1.5,-4.9,1.2,.88,'log',.45,.8,0);
  // the first two lamps are the alarm and the all-clear; acts.js turns them
  lamp(P,M,[.9,2.0,-4.2],RED,1.4,6,0,0);lamp(P,M,[-1.2,2.0,-4.2],GREEN,.8,6.5,0,0);
  part(b,M,[.9,0,-2.3],1,()=>table(b,M,.9,-2.3,3.1,.9,OAK));part(b,M,[1.0,.73,-2.3],1,()=>screen(P,M,1.0,.94,-2.3,.95,.56,'trace',.35,.95));mug(b,M,.1,.73,-2.2);lamp(P,M,[1.9,2.5,-1.8],WARM,1.3,6,0,0);
  cast(P,M,-1.15,-2.9,.75,ME);P.way=[DOOR,[-2.6,-2.9],[-1.15,-2.15]];chair(b,M,2.15,-3.2,-.5);cast(P,M,2.12,-3.15,-.5,{sit:1,skin:1,hair:'bun',hairC:1,top:'#a9aca9',leg:'#1f2733',k:.5});lamp(P,M,[-1.2,2.8,-1.2],WARM,1.6,6.5,0,0)});

// 1. the ground floor: a talk over coffee, with the street outside
export const next=()=>room(3.35,{wall:'#a89c8c',floor:'#94704e',win:2,slats:1},(P,b)=>{const M=IN;rug(b,M,.2,-2.2,2.5,1.35,'#6e6a66');
  const sofa=(x,z,ry,c,w=1.7)=>part(b,M,[x,0,z],1,()=>{const C=mul(M,x,0,z,ry);box(b,'solid',C,-w/2,w/2,.12,.46,-.4,.4,c);box(b,'solid',C,-w/2,w/2,.4,.95,-.5,-.3,c);for(const s of[-1,1]){box(b,'solid',C,s*(w/2)-.09,s*(w/2)+.09,.12,.64,-.48,.4,c);box(b,'solid',C,s*w*.24-w*.23,s*w*.24+w*.23,.44,.53,-.28,.40,c)}soft(b,C,0,0,1.15,.75,.6,.036)});
  sofa(-1.35,-2.9,.75,'#5a5e66');sofa(1.75,-2.9,-.75,'#8b8172');part(b,M,[.2,0,-2.1],1,()=>{const C=mul(M,.2,0,-2.1);lathe(b,'solid',C,[[0,.38],[.55,.38],[.56,.42],[0,.42]],OAK,{},32);rod(b,'gloss',C,[0,0,0],[0,.38,0],.05,INK);soft(b,M,.2,-2.1,.62,.55,.55,.036)});mug(b,M,.05,.42,-2.0);mug(b,M,.4,.42,-2.2,SLATE);P.steam=[[.05,.54,-1.25],[.4,.54,-1.45]];
  cast(P,M,-1.2,-2.75,.75,{...ME,sit:1});P.way=[DOOR,[-3.1,-2.3],[-1.9,-1.1],[-.95,-1.25],[-1.2,-2.0]];cast(P,M,1.6,-2.75,-.75,{sit:1,skin:1,hair:'short',hairC:4,top:'#39465a',scarf:'#c9c6bd',leg:'#1f2733',k:.66,cup:1});
  plant(b,M,-3.2,-5.2,1.35);plant(b,M,3.2,-5.2,1.15);pend(P,M,.2,2.43,-2.4,WARM,1.5);lamp(P,M,[-2.8,3,-3.6],WARM,.7,6,0,0);lamp(P,M,[0,2.6,-.6],WHITE,.5,4.5,0,0)});

// what stands outside is lit by the evening, not by a lamp
const outside=b=>{for(const k of['solid','gloss']){const t=b.b[k];if(t)for(let v=0;v<t.n;v++)t.a[v*4+1]||=6}};
// leaves that grow out of a planter
const HERB=['#5f7d45','#7f9a52','#486a3c','#94a75e'],dice=r=>()=>(r=(r*16807)%2147483647,(r%1000)/1000),grower=(b,R)=>(x,z,w,d,y,n,s=1)=>{for(let i=0;i<n*2;i++){const a=R()*6.28,q=Math.sqrt(R()),X=x+Math.cos(a)*q*w,Z=z+Math.sin(a)*q*d,h=(.34+.40*R())*s,e=a+(R()-.5),l=(.10+.30*R())*s,r=(.030+.022*R())*s,dx=Math.cos(e),dz=Math.sin(e),ux=-dz*r,uz=dx*r;b.pin(X,y,Z,3,R());
    // a leaf bends outwards: two flat parts, widest where it bends
    const m=[X+dx*l*.35,y+h*.72,Z+dz*l*.35],t=[X+dx*l,y+h*(.80+.25*R()),Z+dz*l];local(b,'solid',null,[[X-ux*.3,y,Z-uz*.3],[X+ux*.3,y,Z+uz*.3],[m[0]+ux,m[1],m[2]+uz],[m[0]-ux,m[1],m[2]-uz]],HERB[i%4],{ao:.72});local(b,'solid',null,[[m[0]-ux,m[1],m[2]-uz],[m[0]+ux,m[1],m[2]+uz],t,t],HERB[(i+1)%4]);b.pin()}}
// the roof: a deck with plants, a few chairs and a string of lamps, and what every roof in Jakarta has, a water tank and air conditioners
export function roof(){const P={b:new Bag(),lamps:[],glows:[],folk:[],win:1,h:.8},b=P.b,Y=.44,R=dice(77);
  box(b,'solid',null,-REACH,REACH,0,.42,-10,0,'#fff',{seed:4});for(const[a,c,d,e]of[[-REACH,REACH,-.18,0],[-REACH,REACH,-10,-9.82],[REACH-.18,REACH,-10,0],[-REACH,-REACH+.18,-10,0]])box(b,'solid',null,a,c,.42,.86,d,e,'#fff',{seed:4});box(b,'solid',null,-REACH-.05,REACH+.05,.86,.92,-.22,.05,'#fff',{seed:4});
  for(let i=0;i<30;i++)box(b,'solid',null,-4.5+i*.3,-4.21+i*.3,.42,Y,-9.8,-.18,['#b98a5e','#a87a50','#c2956a'][i%3],{ao:.9});
  const bush=grower(b,R),pot=(x,z,s,c)=>{lathe(b,'solid',at(x,Y,z),[[0,0],[.17*s,0],[.25*s,.42*s],[.20*s,.42*s],[.18*s,.36*s],[0,.36*s]],c,{},18);bush(x,z,.17*s,.17*s,Y+.34*s,16,s)};
  for(const[a,c]of[[-2.45,-.35],[.25,1.5]]){box(b,'solid',null,a,c,Y,.90,-.72,-.26,'#8a5d43');bush((a+c)/2,-.49,(c-a)/2-.08,.14,.86,Math.round((c-a)*17),.9)}
  // the lift comes up here, with the water tank on its roof
  box(b,'solid',null,1.75,4.25,.42,2.95,-7.4,-4.6,'#fff',{seed:4});box(b,'solid',null,1.62,4.38,2.95,3.07,-7.53,-4.47,'#fff',{seed:4});box(b,'solid',null,2.45,3.35,Y,2.42,-4.6,-4.57,'#5c4338');box(b,'emit',null,2.78,3.02,2.56,2.62,-4.6,-4.5,'#ffdca8',{w:1.2});P.glows.push({p:[2.9,2.5,-4.4],c:WARM,s:2.2,a:.55});
  for(const x of[2.5,3.5])for(const z of[-6.4,-5.6])rod(b,'solid',null,[x,3.07,z],[x,3.6,z],.05,'#6b5a52');lathe(b,'gloss',at(3,3.6,-6),[[0,0],[.78,0],[.80,.08],[.76,.14],[.80,.44],[.76,.50],[.80,.80],[.76,.86],[.80,1.16],[.70,1.36],[.26,1.52],[.26,1.62],[0,1.62]],'#e2693a',{},28);
  for(const x of[-2.0,-.75]){box(b,'solid',null,x-.5,x+.5,.56,1.46,-7.6,-7.1,'#efe7da');rod(b,'solid',null,[x,1.02,-7.1],[x,1.02,-7.07],.34,'#8f8a86',{},.34,22);for(const s of[-1,1])box(b,'solid',null,x+s*.4-.05,x+s*.4+.05,Y,.56,-7.6,-7.1,'#6b5a52')}
  // a table in the shade
  const M=at(-.55,Y,-2.9);table(b,M,0,0,1.0,1.0,'#c19a6b',.70);rod(b,'solid',M,[0,.7,0],[0,2.35,0],.03,'#6b4a3a');for(let i=0;i<12;i++){const a=i*.5236,c=a+.5236,q=t=>[Math.cos(t)*1.35,1.98,Math.sin(t)*1.35],e=t=>[Math.cos(t)*1.37,1.83,Math.sin(t)*1.37];local(b,'solid',M,[q(a),q(c),[0,2.42,0],[0,2.42,0]],i%2?'#f6ead8':'#d9704a');local(b,'solid',M,[e(a),e(c),q(c),q(a)],i%2?'#efe0cb':'#c9623f')}
  for(const[x,z,r]of[[-.95,.15,1.4],[.95,.1,-1.5]]){const C=at(-.55+x,Y,-2.9+z,r);box(b,'solid',C,-.24,.24,.38,.44,-.22,.26,'#c19a6b');box(b,'solid',C,-.24,.24,.62,.95,-.27,-.22,'#c19a6b');for(const s of[-1,1])for(const e of[-1,1])rod(b,'solid',C,[s*.2,0,e*.21],[s*.2,e<0?.95:.4,e*.21],.022,'#6b4a3a')}
  pot(1.45,-1.7,1.25,'#d9704a');pot(2.05,-2.4,.95,'#efe0cb');pot(-2.35,-3.6,1.35,'#efe0cb');pot(4.0,-1.6,1.4,'#d9704a');pot(4.0,-3.4,1.1,'#efe0cb');
  // the lamps on a string
  const Q=[[-2.55,-.5],[1.0,-.5],[4.4,-.5],[4.4,-4.2],[-.8,-5.6],[-2.55,-3.2]];for(const[x,z]of Q)rod(b,'solid',null,[x,Y,z],[x,2.95,z],.03,'#5c4338');for(const[i,k]of[[0,1],[1,2],[2,3],[1,4],[4,5],[5,0]]){const[A,B]=[Q[i],Q[k]],L=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.round(L/.62),p=u=>[A[0]+(B[0]-A[0])*u,2.93-.42*4*u*(1-u),A[1]+(B[1]-A[1])*u];for(let j=0;j<n;j++){rod(b,'solid',null,p(j/n),p((j+1)/n),.010,'#5c4338',{},.010,5);if(j){const q=p(j/n);ball(b,'emit',null,[q[0],q[1]-.07,q[2]],.045,'#ffe1a6',{seed:5},[1,1.2,1],8);P.glows.push({p:[q[0],q[1]-.07,q[2]],c:[1,.80,.46],s:.75,a:.62})}}}
  rod(b,'solid',null,[1.95,3.07,-7.1],[1.95,7.2,-7.1],.035,'#8f8a86',{},.02);P.glows.push({p:[1.95,7.25,-7.1],c:[1,.12,.07],s:3,a:.8,blink:1});outside(b);return P}
// what hangs from the ledge at the edge of each room
export function vine(){const b=new Bag(),G=['#5f7d45','#7f9a52','#486a3c','#94a75e','#3f5c3a'];const R=dice(41);
  for(let s=0;s<9;s++){const x=.03+s*.075+R()*.03,z=.02+R()*.10,L=(.95-s*.085)*(.55+.6*R()),n=Math.max(3,Math.round(L/.05));b.pin(x,.04,z,3,R());for(let i=0;i<n;i++){const y=.05-L*i/n,a=i*2.4+s,r=.045+.035*R(),X=x+Math.cos(a)*.035,Z=z+Math.sin(a)*.03,dx=Math.cos(a)*r,dz=Math.abs(Math.sin(a))*r*.6;const c=G[(i*3+s)%5];
    local(b,'solid',null,[[X,y+r*.5,Z],[X+dx*.5-dz*.7,y-r*.1,Z+dz+.01],[X+dx*1.1,y-r*.9,Z+dz*1.4],[X+dx*.5+dz*.7,y-r*.1,Z+dz*.6]],c,{seed:6,ao:.72+.34*R()})}b.pin()}return{b,lamps:[],glows:[],folk:[]}}
// a planter on top of the wall
export function planter(){const b=new Bag();box(b,'solid',null,-.52,.52,0,.34,-.2,.2,'#8a5d43');grower(b,dice(23))(0,0,.44,.13,.32,20,.95);outside(b);return{b,lamps:[],glows:[],folk:[]}}

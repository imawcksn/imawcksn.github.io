// The seven rooms of the "What I do" building. Every room is built around its own floor line, open at z 0, and hung at the height of its text.
// seed says how a surface is drawn while its room is still a sketch: 2 a flat side with ink on its edges, 3 the shirt that is filled in from the start, 4 the front of the building.
import {Matrix4} from 'three';
import {Bag,box as box0,rod,limb,ball,lathe,local as local0,at} from './kit.js';
import {uv} from './walls.js';
const WARM=[1,.74,.44],WHITE=[1,.93,.82],RED=[1,.25,.18],INK='#2a3038';
const box=(b,m,M,x0,x1,y0,y1,z0,z1,c,o)=>box0(b,m,M,x0,x1,y0,y1,z0,z1,c,{seed:2,...o}),local=(b,m,M,p,c,o)=>local0(b,m,M,p,c,{seed:2,...o});
const mul=(M,x,y,z,ry=0)=>M?M.clone().multiply(at(x,y,z,ry)):at(x,y,z,ry),pt=(M,[x,y,z])=>{const e=M?M.elements:null;return e?[x+e[12],y+e[13],z+e[14]]:[x,y,z]};
const lamp=(P,M,p,c,I,r,s=2.4,a=.5)=>{const q=pt(M,p);P.lamps.push({p:q,c,I,r});if(a)P.glows.push({p:q,c,s,a})};
const folk=(P,M,x,z,ry,p,y=0)=>P.folk.push({p,at:pt(M,[x,y,z]),ry});
// Imam: a low taper with a fringe, glasses, and the only yellow shirt in the building
const ME={me:1,skin:0,hair:'fringe',hairC:0,top:'#ffc21a',leg:'#222a3a',k:.31};
// DEEP: how far the building goes back when it is seen from the side; from inside the far part is left out, or it would stand in the windows
export const DEEP=10;const X=4.35,IN=at(0,0,.75);
export const REACH=X+.35;
function room(h,o,fill){const P={b:new Bag(),lamps:[],glows:[],folk:[],win:o.win??1,h},b=P.b,{wall,floor='#b98b5e',win=1,D=5.6}=o,back=wall;
  box(b,'solid',null,-REACH,REACH,-.34,0,-D-.3,0,'#fff',{seed:4});box(b,'solid_far',null,-REACH,REACH,-.34,0,-DEEP,-D-.3,'#fff',{seed:4});box(b,'solid',null,-X,X,0,.02,-D,-.02,floor);
  for(const s of[-1,1]){const a=s<0?[-REACH,-X]:[X,REACH];box(b,'solid',null,a[0],a[1],0,h,-D-.3,0,'#fff',{seed:4});if(D+.3<DEEP)box(b,'solid_far',null,a[0],a[1],0,h,-DEEP,-D-.3,'#fff',{seed:4});local(b,'solid',null,[[s*(X-.01),0,0],[s*(X-.01),0,-D],[s*(X-.01),h,-D],[s*(X-.01),h,0]],wall,{aos:[1,.62,.55,.9]})}
  local(b,'solid',null,[[-X,h-.01,0],[X,h-.01,0],[X,h-.01,-D],[-X,h-.01,-D]],'#f2f0ec',{ao:.75});
  if(win){const y0=.85,y1=h-.45;box(b,'solid',null,-X,X,0,y0,-D-.2,-D,back,{ao:.8});box(b,'solid',null,-X,X,y1,h,-D-.2,-D,back,{ao:.75});const n=win===2?5:4;for(let i=0;i<=n;i++){const x=-X+2*X*i/n;box(b,'solid',null,x-.07,x+.07,y0,y1,-D-.14,-D-.02,INK)}box(b,'gloss',null,-X,X,y0-.03,y0+.04,-D-.16,-D+.18,'#efe9df')}
  else box(b,'solid',null,-X,X,0,h,-D-.2,-D,back,{ao:.82});
  fill(P,b);return P}
const chair=(b,M,x,z,ry,c='#3a4660')=>{const C=mul(M,x,0,z,ry);box(b,'solid',C,-.23,.23,.42,.48,-.22,.24,c);box(b,'solid',C,-.22,.22,.55,.98,-.26,-.21,c);rod(b,'gloss',C,[0,.05,0],[0,.42,0],.03,'#8a9097');for(let i=0;i<5;i++){const a=i*1.2566;rod(b,'gloss',C,[0,.06,0],[Math.cos(a)*.27,.04,Math.sin(a)*.27],.018,'#8a9097')}};
const table=(b,M,x,z,w,d,c='#caa06c',h=.73)=>{box(b,'solid',M,x-w/2,x+w/2,h-.05,h,z-d/2,z+d/2,c);for(const s of[-1,1])for(const e of[-1,1])rod(b,'gloss',M,[x+s*(w/2-.12),0,z+e*(d/2-.12)],[x+s*(w/2-.1),h-.05,z+e*(d/2-.1)],.028,INK)};
const screen=(P,M,x,y,z,w,h,n,ry=0,lit=.8,stand=1,key='sign')=>{const b=P.b,C=mul(M,x,y,z,ry);box(b,'gloss',C,-w/2-.03,w/2+.03,-.03,h+.03,-.05,-.004,'#14181e');local(b,key,C,[[-w/2,0,.002],[w/2,0,.002],[w/2,h,.002],[-w/2,h,.002]],'#fff',{uv:key==='sign'?uv(n):undefined,w:lit,z:.12});if(stand){rod(b,'gloss',C,[0,-.03,-.05],[0,-.20,-.09],.03,INK);box(b,'gloss',C,-.15,.15,-.21,-.19,-.17,.05,INK)}};
const plant=(b,M,x,z,s=1)=>{const C=mul(M,x,0,z);lathe(b,'solid',C,[[.12*s,0],[.19*s,.34*s],[.16*s,.34*s],[0,.30*s]],'#f4f1ea',{},16);for(let i=0;i<11;i++){const a=i*2.4,r=(.18+.30*((i*7%5)/5))*s;limb(b,'solid',C,[0,.3*s,0],[Math.cos(a)*r,(.75+.55*((i*3%7)/7))*s,Math.sin(a)*r],.028*s,i%2?'#2f7d4a':'#48a05c')}};
const pend=(P,M,x,y,z,c=WARM,I=1.1,col='#22303f',r=9)=>{const b=P.b;rod(b,'solid',M,[x,y+.9,z],[x,y+.2,z],.012,'#2a2e33');lathe(b,'solid',mul(M,x,y,z),[[.26,0],[.22,.14],[.05,.24]],col,{},20);ball(b,'emit',M,[x,y+.02,z],.13,'#ffe6bd',{z:0,w:1.5},[1,.5,1],10);lamp(P,M,[x,y-.1,z],c,I,r)};
const paper=(b,M,x,y,z,ry=0)=>box(b,'solid',mul(M,x,y,z,ry),-.11,.11,0,.006,-.15,.15,'#fff');
const mug=(b,M,x,y,z,c='#cf1b2b')=>lathe(b,'solid',mul(M,x,y,z),[[0,0],[.04,0],[.045,.1],[.038,.1],[.034,.015],[0,.015]],c,{},14);

// 7. users around a table, one wall of notes
export const users=()=>room(3.15,{wall:'#d8653f',floor:'#c79a66'},(P,b)=>{const M=IN;
  screen(P,M,-1.75,1.0,-6.26,3.5,1.7,'notes',0,.10,0);P.ring=[[-1.05,1.76,-6.18,.52,.40]];
  const C=mul(M,.5,0,-2.5);lathe(b,'solid',C,[[0,.70],[1.18,.70],[1.2,.73],[1.18,.76],[0,.76]],'#f1e6d4',{},40);rod(b,'gloss',C,[0,0,0],[0,.7,0],.07,INK);lathe(b,'gloss',C,[[.5,0],[.45,.04],[0,.06]],INK,{},24);
  for(const[x,z,r]of[[-.5,.2,.3],[.35,.35,-.4],[.1,-.35,.1],[.62,-.2,1]])paper(b,mul(M,.5,.76,-2.5),x,0,z,r);mug(b,M,1.1,.76,-2.1);mug(b,M,-.15,.76,-2.95,'#1f3fd6');
  for(const[x,z,r,p]of[[-1.25,-2.15,1.0,{...ME,pose:'sit',board:1}],[-.55,-3.75,.55,{pose:'sit',skin:2,hair:'helmet',acc:'#f4f5f6',hairC:0,top:'#23405f',vest:'#f0672a',leg:'#1f2733',k:.2,talk:1}],[1.35,-3.85,-.45,{pose:'sit',skin:1,hair:'bun',hairC:0,top:'#cf1b2b',leg:'#1f2733',k:.6,talk:1}],[2.3,-2.3,-1.35,{pose:'sit',skin:4,hair:'hat',acc:'#cf1b2b',hairC:0,top:'#e9edf2',leg:'#33405c',k:.85,cup:1}]]){chair(b,M,x,z,r,'#2f6f73');folk(P,M,x,z,r,p)}
  P.me=[-1.25,.95,-1.35];plant(b,M,3.75,-5.4,1.05);pend(P,M,.5,2.23,-2.5,WARM,1.5,'#ffc629');lamp(P,M,[-2.4,2.6,-3.8],WARM,.7,7,0,0);lamp(P,M,[-1.3,2.3,-.7],WHITE,.55,4,0,0)});

// 6. the hall
const bust=(b,M,x,y,z,top,hair,skin,hand)=>{const C=mul(M,x,y,z);lathe(b,'solid',C.clone().multiply(new Matrix4().makeScale(1,1,.62)),[[.17,-.12],[.19,.22],[.22,.42],[.17,.52],[.07,.57],[0,.57]],top,{},14);limb(b,'solid',C,[0,.55,0],[0,.62,0],.045,skin);ball(b,'solid',C,[0,.74,0],.112,skin,{},[.92,1.12,1]);ball(b,'solid',C,[0,.765,.012],.124,hair,{t1:1.95,rx:.42},[.96,1.06,1.02]);
  if(hand){limb(b,hand,C,[.2,.42,0],[.27,.72,-.05],.045,top);limb(b,hand,C,[.27,.72,-.05],[.24,1.04,-.06],.036,top);ball(b,hand,C,[.24,1.10,-.06],.045,skin,{},[.9,1.2,.6])}};
export const demo=()=>room(6.2,{wall:'#4a1220',floor:'#2a1a22',win:0,D:9.5},(P,b)=>{const D=9.5,h=6.2;
  box(b,'solid',null,-X,X,0,.62,-D,-6.3,'#6b3b22');box(b,'solid',null,-X,X,.60,.64,-6.42,-6.28,'#ffcf7a');box(b,'emit',null,-X+.1,X-.1,.52,.56,-6.29,-6.26,'#ffb54a',{z:0,w:1});
  for(const s of[-1,1])for(let i=0;i<5;i++)rod(b,'solid',null,[s*(X-.16-i*.2),.62,-D+.35+(i%2)*.12],[s*(X-.16-i*.2),h,-D+.35+(i%2)*.12],.13,i%2?'#a3182c':'#8a1324',{},.13,10);
  screen(P,null,.35,2.15,-D+.28,6.2,3.49,'',0,1.05,0,'sign_slide');lamp(P,null,[.3,3.6,-7.6],[.72,.84,1],1.5,10,0,0);
  box(b,'solid',null,-2.72,-2.12,.64,1.66,-7.5,-7.1,'#c79a66');box(b,'solid',null,-2.8,-2.04,1.66,1.72,-7.56,-7.0,'#e0b983');
  folk(P,null,-1.35,-7.0,.22,{...ME,pose:'stand',act:[[-.55,0,.1],[-.25,0,2.25]],face:.05},.64);P.me=[-1.35,1.85,-6.9];
  for(const x of[-2.6,0,2.6])rod(b,'gloss',null,[x,h-.1,-4.4],[x,h-.5,-4.6],.09,'#15181c',{},.13,12);lamp(P,null,[-1.4,4.4,-5.2],WHITE,2.3,8,0,0);lamp(P,null,[0,3.4,-1.2],WARM,.55,7,0,0);
  const T=['#2f4a7a','#7a2f45','#2d6a5d','#6d6a75','#8a5a2c','#3a3f55','#c9ced6','#4d2f6b'],H=['#17120f','#2b1a12','#4a2c1c','#0f0d12','#3a2620'],K=['#c98d68','#e7b38f','#8a5a3f','#b77a55'];let r=5;const R=n=>(r=(r*16807)%2147483647)%n;
  for(let q=0;q<4;q++){const z=-1.0-q*1.25,y=.46-q*.12;box(b,'solid',null,-X,X,0,Math.max(.03,y-.36),z-.62,z+.62,'#3a222c');for(let i=0;i<9;i++){const x=-4.2+i*1.05+(q%2)*.42;if(x>4.4)continue;box(b,'solid',null,x-.25,x+.25,y+.02,y+.52,z+.20,z+.30,'#8e1a2b');const n=(q*5+i*3)%13;if((q*9+i)%11!==7)bust(b,null,x+(R(9)-4)*.012,y+.08,z,T[R(8)],H[R(5)],K[R(4)],n===4?'solid':n%4===1||n===10?'solid_a':n===7||n===2?'solid_b':0)}}});

// 5. stakeholders and three options
export const decide=()=>room(3.15,{wall:'#0f7a72',floor:'#8d9399',win:0},(P,b)=>{const M=IN;
  screen(P,M,-1.15,.85,-6.26,4.2,2.0,'options',0,.16,0);P.ring=[0,1,2].map(i=>[-2.52+i*1.36,1.87,-6.18,.80,1.02]);box(b,'gloss',M,2.0,4.0,.0,2.6,-6.3,-6.2,'#274a63',{z:1});for(const x of[2,3,4])box(b,'solid',M,x-.04,x+.04,0,2.75,-6.24,-6.12,'#dfe3e6');
  table(b,M,.9,-2.6,3.7,1.25,'#e9dcc6');for(const[x,z,r]of[[-.2,-2.4,.2],[1.2,-2.9,-.2],[2,-2.3,.5]])paper(b,M,x,.73,z,r);box(b,'gloss',mul(M,1.35,.73,-2.35,3.14),-.17,.17,0,.015,-.12,.12,'#c9ccd0');box(b,'gloss',mul(M,1.35,.73,-2.24,3.14),-.17,.17,.01,.24,-.012,0,'#c9ccd0');mug(b,M,.35,.73,-2.9,'#fff');
  folk(P,M,-1.95,-4.2,.62,{...ME,pose:'stand',act:[[-.15,0,-.08],[-.2,0,2.1]],face:-.1});P.me=[-1.95,1.2,-3.35];
  for(const[x,z,r,p]of[[.05,-3.65,-.35,{pose:'sit',skin:1,hair:'long',hairC:1,top:'#f4f5f6',leg:'#1f2733',k:.4,talk:1,face:-.5}],[1.9,-3.7,-.5,{pose:'sit',skin:4,hair:'short',hairC:0,top:'#20304a',scarf:'#dfe6ee',leg:'#1f2733',k:.7,face:-.4}],[2.75,-2.35,-1.5,{pose:'sit',skin:2,hair:'curly',hairC:0,top:'#8b2f5c',leg:'#2a2630',k:.15,talk:1}]]){chair(b,M,x,z,r,'#20304a');folk(P,M,x,z,r,p)}
  pend(P,M,.1,2.23,-2.6,WHITE,1.2,'#f4f5f6');pend(P,M,1.8,2.23,-2.6,WHITE,1.0,'#f4f5f6');lamp(P,M,[-1.9,2.5,-2.6],WHITE,.7,5,0,0);plant(b,M,-3.8,-5.4,1.0)});

// 4. coworkers at one monitor, showing the rule that stops a bad line
export const guard=()=>room(3.15,{wall:'#2b45c9',floor:'#6f7680'},(P,b)=>{const M=IN;
  table(b,M,.35,-2.7,3.3,.95,'#f1e6d4');screen(P,M,.35,.98,-2.95,2.5,1.42,'lint',0,.95);P.ring=[[-.12,1.50,-2.92,1.0,.26]];
  box(b,'solid',M,-.05,.65,.73,.75,-2.55,-2.33,'#dfe3e6');mug(b,M,1.65,.73,-2.45,'#ffc629');
  folk(P,M,-1.6,-2.35,.8,{...ME,pose:'stand',act:[[-.1,0,-.1],[-1.32,.35,.1]],face:.15});P.me=[-1.6,1.2,-1.5];
  folk(P,M,2.25,-2.5,-1.0,{pose:'stand',skin:1,hair:'bob',hairC:0,top:'#f4f5f6',leg:'#33405c',k:.6,act:[[-.9,0,-.5],[-.95,0,.55]],face:-.15});
  folk(P,M,3.0,-3.3,-.95,{pose:'stand',skin:4,hair:'short',hairC:0,beard:1,top:'#2d6a5d',leg:'#1f2733',k:.8,act:[[-.1,0,-.05],[-.1,0,.05]],face:-.1});
  chair(b,M,-3.3,-4.4,2.4,'#16213a');table(b,M,-3.3,-5.3,2.2,.8,'#f1e6d4');screen(P,M,-3.3,.96,-5.5,.95,.56,'diff',0,.6);plant(b,M,3.8,-5.4,.95);
  pend(P,M,-1.2,2.23,-2.5,WARM,1.1,'#ffc629');pend(P,M,1.9,2.23,-2.5,WARM,1.0,'#ffc629');lamp(P,M,[.3,2.4,-.6],WHITE,.5,4.5,0,0)});

// 3. the desk between a tangle and its tidy copy. The blocks themselves are placed by world.js, so they can move
export const cleanup=()=>room(3.15,{wall:'#251a4d',floor:'#3a3350',win:0},(P,b)=>{const M=IN;
  screen(P,M,.1,1.12,-6.26,5.7,1.9,'lanes',0,.95,0);lamp(P,M,[.2,2.0,-5],[.50,.62,1],1.1,7,0,0);
  table(b,M,-.1,-2.35,2.9,.95,'#b98a55');for(const[x,r]of[[-1.2,.7],[1.0,-.7]])screen(P,M,x,.94,-2.3,.86,.5,x<0?'code':'diff',r,.95);
  chair(b,M,-.1,-3.45,0,'#cf1b2b');folk(P,M,-.1,-3.42,0,{...ME,pose:'sit',type:1,down:.12});P.me=[-.1,1.0,-2.6];box(b,'solid',M,-.35,.25,.73,.75,-2.75,-2.55,'#dfe3e6');mug(b,M,1.2,.73,-2.2);
  let r=11;const R=()=>(r=(r*16807)%2147483647,(r%1000)/1000);P.blocks=[];for(let i=0;i<25;i++){const q=i/25,a=R()*6.28,d=(1-q)*.98*R(),y=Math.floor(((i*7)%25)/5);P.blocks.push({row:y,from:[-2.75+Math.cos(a)*d,.13+q*1.15*R()+q*.12,-1.85+Math.sin(a)*d*.8,R()*3,R()*2],to:[2.05+(i%5)*.31,.16+y*.31,-1.95]})}
  lamp(P,M,[-.1,1.5,-2.0],[.7,.8,1],1.0,4.5,0,0);rod(b,'gloss',M,[1.32,.73,-2.6],[1.32,1.2,-2.6],.015,'#e7e9ec');lathe(b,'solid',mul(M,1.32,1.12,-2.6),[[.15,0],[.1,.18],[.04,.2]],'#ffc629',{},16);lamp(P,M,[1.3,1.15,-2.4],WARM,1.5,5.5,1.2,.6);lamp(P,M,[-2.7,2.6,-1.6],WARM,1.0,4.5,0,0);lamp(P,M,[2.7,2.6,-1.6],WARM,.9,4.5,0,0)});

// 2. a jump on the wall
export const watch=()=>room(3.15,{wall:'#14504b',floor:'#27383a',win:0},(P,b)=>{const M=IN;
  screen(P,M,-.2,.95,-5.2,5.2,2.02,'',0,1.0,0,'sign_graph');screen(P,M,3.4,1.5,-4.9,1.5,1.0,'code',-.45,.8,0);screen(P,M,-3.7,1.5,-4.9,1.4,1.0,'log',.45,.8,0);
  lamp(P,M,[.9,2.0,-4.2],RED,1.4,5.5,0,0);lamp(P,M,[-1.8,2.0,-4.2],[.3,1,.75],.9,5.5,0,0);
  table(b,M,.9,-2.3,3.1,.9,'#54727a');screen(P,M,1.0,.94,-2.3,.95,.56,'trace',.35,.95);mug(b,M,.1,.73,-2.2,'#fff');lamp(P,M,[1.9,2.5,-1.8],WARM,1.3,6,0,0);
  folk(P,M,-1.15,-2.9,.75,{...ME,pose:'stand',act:[[-.1,0,-.1],[-.3,0,2.3]],face:-.1});P.me=[-1.15,1.2,-2.05];
  chair(b,M,2.15,-3.2,-.5,'#cf1b2b');folk(P,M,2.12,-3.15,-.5,{pose:'sit',skin:1,hair:'bun',hairC:1,top:'#8ccbf2',leg:'#1f2733',k:.5,type:1,down:.1});lamp(P,M,[-1.2,2.8,-1.2],WARM,1.5,6.5,0,0)});

// 1. the ground floor: a talk over coffee, with the street outside
export const next=()=>room(3.35,{wall:'#ffc629',floor:'#d9d3c8',win:2},(P,b)=>{const M=IN;
  const sofa=(x,z,ry,c,w=1.7)=>{const C=mul(M,x,0,z,ry);box(b,'solid',C,-w/2,w/2,.12,.46,-.4,.4,c);box(b,'solid',C,-w/2,w/2,.4,.95,-.5,-.3,c);for(const s of[-1,1])box(b,'solid',C,s*(w/2)-.09,s*(w/2)+.09,.12,.64,-.48,.4,c)};
  sofa(-1.35,-2.9,.75,'#cf1b2b');sofa(1.75,-2.9,-.75,'#1f3fd6');const C=mul(M,.2,0,-2.1);lathe(b,'solid',C,[[0,.38],[.55,.38],[.56,.42],[0,.42]],'#f4f1ea',{},32);rod(b,'gloss',C,[0,0,0],[0,.38,0],.05,INK);mug(b,M,.05,.42,-2.0,'#fff');mug(b,M,.4,.42,-2.2,'#12141a');
  folk(P,M,-1.2,-2.75,.75,{...ME,pose:'sit',talk:1});P.me=[-1.2,.95,-1.95];folk(P,M,1.6,-2.75,-.75,{pose:'sit',skin:1,hair:'short',hairC:4,top:'#20304a',scarf:'#dfe6ee',leg:'#1f2733',k:.66,cup:1,cross:1});
  plant(b,M,-3.2,-5.2,1.35);plant(b,M,3.2,-5.2,1.15);pend(P,M,.2,2.43,-2.4,WARM,1.5,'#cf1b2b');lamp(P,M,[-2.8,3,-3.6],WARM,.7,6,0,0);lamp(P,M,[0,2.6,-.6],WHITE,.5,4.5,0,0)});

// the roof
export function roof(){const P={b:new Bag(),lamps:[],glows:[],folk:[],win:1,h:.8},b=P.b;box(b,'solid',null,-REACH,REACH,0,.42,-10,0,'#12141a',{seed:5});box(b,'solid',null,-REACH,REACH,.42,.8,-.18,0,'#12141a',{seed:5});box(b,'solid',null,1.5,4.2,.42,2.6,-7,-4,'#cfd4d9',{seed:0});for(let i=0;i<3;i++)box(b,'gloss',null,-3.6+i*1.3,-2.6+i*1.3,.42,1.1,-5,-4,'#aab0b6',{seed:0});rod(b,'gloss',null,[3,2.6,-5],[3,6.5,-5],.05,'#c9ccd0');return P}

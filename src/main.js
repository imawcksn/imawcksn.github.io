import {start,speak} from './demos.js';
import {building} from './lift.js';
import {words,languages,videos,address,brief} from './page.js';
import {tones} from './tone.js';
import {hear} from './hear.js';
const root=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k)},mix=(a,b,k)=>a+(b-a)*k;
const calm=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
const city=$('#city'),sky=$('#sky'),h1=$('h1'),nav=$('.nav'),write=$('.write'),home=root.dataset.page==='home',lift=building(),stops=$$('.stop').map(el=>({el,sheet:el.querySelector('.sheet'),side:el.classList.contains('left')?1:el.classList.contains('right')?-1:0,cam:el.dataset.cam})),ridden=stops.find(s=>$('.ride')?.compareDocumentPosition(s.el)&4);
let W=0,H=0,rest=false,keys=[],world=null,say=words(),site=null;const tone=tones(nav),menuAt=()=>W>=960?Math.max(16,2.4*H/100)+25:36;
// before there is a picture, and without one, the top of the screen is evening sky
const seen=(a,b)=>world&&!root.classList.contains('flat')&&root.classList.contains('lit-up')?world.seen(a,b):[.1];const quiet=()=>calm.matches||rest;
const scene={check:[0,0,0,0],pick:-1,job:[]};addEventListener('scene',e=>{const d=e.detail;if(d.type==='check')scene.check[d.i]=d.on?1:0;if(d.type==='tower')scene.pick=d.i;if(d.type==='job'){scene.job[d.i]=d.v;return}if(world&&quiet()){shown=null;still()}});
start(say);

/* The drive. Each stop has a view on arrival and one on leaving; the road between them is filled in.
   d metres driven, x y yaw the camera, cx hy where the road vanishes on screen, f zoom, t 0 sunset 1 night 2 morning, gap metres to the vehicle ahead, r how far ahead things stand. */
const L=.715,R=.285;
const WIDE={hero:{d:-4,x:-4.9,y:1.75,yaw:0,pitch:0,cx:.50,hy:.80,f:.98,t:.02,gap:14.5,r:150},hero2:{d:4,x:-4.6,cx:.46,hy:.76,t:.04,gap:16},
  // up over the street to the roof of the building, and out of its door again
  rise:{d:-10,x:-16,y:24,yaw:.06,cx:.56,hy:.52,t:.05,gap:20,r:190,up:1.04},out:[{d:16,x:-21.5,y:2.3,yaw:-.35,cx:.42,hy:.62,f:.93,t:.125,gap:34},{d:25,x:-13.5,y:2.2,yaw:-.28,cx:.34,hy:.68,f:.92,t:.13,gap:28}],
  ppn:[{d:44,x:-4.3,y:2.2,yaw:0,cx:.31,hy:.70,f:.92,t:.14,gap:17},{d:88,x:-4.2,y:2.5,cx:.29,hy:.70,t:.19,gap:18}],
  // the road from the office to the warehouse, in one movement: through the workshop, over the sea beside the ferry, past the station. k is how far along the page
  ride:[{k:.11,d:150,x:-4.6,y:2.3,yaw:0,cx:.44,hy:.70,f:.94,t:.24,gap:17},{k:.24,d:212,x:-7.6,y:2.4,yaw:-.24,cx:.48,hy:.64,t:.32,gap:23},{k:.33,d:244,x:-8.6,y:2.5,yaw:-.54,cx:.5,t:.38,gap:14},{k:.45,d:300,x:-7,y:3.6,yaw:-.10,hy:.60,t:.50,gap:26},{k:.54,d:340,x:-13.5,y:5.4,yaw:-.22,hy:.56,t:.58,gap:34},{k:.69,d:398,x:-23,y:6.2,yaw:-.62,hy:.54,t:.68,gap:33},{k:.81,d:452,x:-16,y:8.4,yaw:-.14,hy:.52,f:.92,t:.78,gap:31},{k:.92,d:502,x:3.2,y:3,yaw:.52,cx:.42,hy:.62,t:.89,gap:17}],
  blueray:[{d:570,x:2.2,y:2.9,yaw:.02,cx:R,hy:.66,f:.92,t:.96,gap:20},{d:616,x:2.8,y:2.6,yaw:.26,cx:R,hy:.62,t:.99,gap:17}],
  slash:[{d:694,x:-1.2,y:3,yaw:-.10,cx:L,hy:.72,f:.9,t:1.05,gap:15},{d:752,x:-1.8,y:7.5,yaw:-.42,cx:L,hy:.60,t:1.18,gap:17}],
  waru:[{d:884,x:3.4,y:2.0,yaw:.50,cx:R,hy:.66,f:.95,t:1.42,gap:15,r:96},{d:899,x:2.6,y:1.9,yaw:.98,cx:R,hy:.64,t:1.52,gap:10,r:80}],
  code:[{d:992,x:-4.4,y:2.2,yaw:0,cx:L,hy:.72,f:.95,t:1.74,gap:16,r:150},{d:1030,x:-4.2,y:3,cx:L,hy:.72,t:1.82,gap:18,r:170}],
  skills:[{d:1046,x:-3,y:12,cx:R,hy:.62,t:1.88,gap:26,r:220},{d:1055,x:0,y:24,cx:R,hy:.52,t:1.93,gap:40,r:300}],
  learn:[{d:1059,x:1,y:33,cx:.5,hy:.40,f:.92,t:1.96,gap:50,r:360},{d:1062,x:2,y:39,cx:.5,hy:.40,t:1.98,gap:56,r:420}],
  end:[{d:1066,x:2,y:44,cx:.60,hy:.44,f:.92,t:2,gap:60,r:430},{d:1073,x:3,y:52,cx:.66,hy:.46,t:2,gap:60,r:430}]};
const TALL={hero:{d:-4,x:-3.3,y:1.75,yaw:0,pitch:0,cx:.44,hy:.62,f:.62,t:.02,gap:15,r:150},hero2:{d:4,x:-3.4,cx:.46,hy:.56,t:.04,gap:16},
  rise:{d:-14,x:-24,y:24,yaw:.10,cx:.5,hy:.46,t:.05,gap:20,r:190,up:1.04},out:[{d:16,x:-21.5,y:2.3,yaw:-.35,cx:.5,hy:.48,f:.58,t:.125,gap:34},{d:25,x:-13.5,y:2.2,yaw:-.28,cx:.46,hy:.46,f:.56,t:.13,gap:28}],
  ppn:[{d:46,x:-4.0,y:2.2,yaw:0,cx:.42,hy:.46,f:.56,t:.14,gap:17},{d:88,x:-4.0,y:2.5,cx:.44,hy:.46,t:.19,gap:19}],
  ride:[{k:.11,d:150,x:-4.2,y:2.3,yaw:0,cx:.46,hy:.52,f:.56,t:.24,gap:17},{k:.24,d:212,x:-7.4,y:2.5,yaw:-.26,cx:.5,t:.32,gap:23},{k:.33,d:244,x:-8.6,y:2.5,yaw:-.60,t:.38,gap:14},{k:.45,d:300,x:-6.6,y:3.6,yaw:-.08,t:.50,gap:26},{k:.54,d:344,x:-15,y:5.6,yaw:-.34,hy:.50,f:.60,t:.58,gap:34},{k:.69,d:400,x:-25,y:6.5,yaw:-.66,f:.62,t:.68,gap:32},{k:.81,d:454,x:-16,y:8.6,yaw:-.14,hy:.48,f:.58,t:.78,gap:31},{k:.92,d:502,x:4.4,y:2.8,yaw:.62,hy:.50,f:.56,t:.89,gap:17}],
  blueray:[{d:566,x:1.6,y:2.9,yaw:.06,cx:.5,hy:.46,f:.56,t:.96,gap:18},{d:612,x:2.8,y:2.6,yaw:.22,cx:.5,hy:.44,t:.99,gap:17}],
  slash:[{d:694,x:-1.4,y:3,yaw:.10,cx:.5,hy:.52,f:.60,t:1.05,gap:15},{d:752,x:-1.6,y:6,yaw:-.30,cx:.5,hy:.50,t:1.18,gap:17}],
  waru:[{d:888,x:4.2,y:2.0,yaw:.64,cx:.5,hy:.46,f:.56,t:1.42,gap:15,r:96},{d:899,x:3.6,y:1.9,yaw:.98,cx:.5,hy:.46,t:1.52,gap:10,r:80}],
  code:[{d:992,x:-4.0,y:2.2,yaw:0,cx:.44,hy:.46,f:.56,t:1.74,gap:16,r:150},{d:1030,x:-4,y:3,cx:.46,hy:.46,t:1.82,gap:18,r:170}],
  skills:[{d:1046,x:-1,y:14,cx:.46,hy:.42,t:1.90,gap:26,r:220},{d:1055,x:1,y:24,cx:.5,hy:.38,t:1.93,gap:40,r:300}],
  learn:[{d:1057,x:2,y:31,cx:.5,hy:.40,f:.52,t:1.96,gap:50,r:360},{d:1060,x:3,y:36,cx:.5,hy:.40,t:1.98,gap:56,r:420}],
  end:[{d:1062,x:3,y:40,cx:.5,hy:.42,f:.5,t:2,gap:60,r:430},{d:1068,x:3,y:46,cx:.5,hy:.42,t:2,gap:60,r:430}]};
/* the page about the work itself drives only its own part of the road */
if(!home){
  Object.assign(WIDE,{hero:{...WIDE.hero,d:168,y:2.1,cx:.52,hy:.74,t:.26,gap:15},hero2:{d:192,x:-5.2,cx:.56,hy:.70,t:.29,gap:17},end:[{d:528,x:-2,y:7,yaw:.30,cx:.62,hy:.52,f:.92,t:.93,gap:40,r:190},{d:540,x:-4,y:15,yaw:.16,cx:.66,hy:.50,t:.95,gap:60,r:230}],
    fat:[{d:228,x:-8.2,y:2.5,yaw:-.33,cx:L,hy:.62,f:.95,t:.33,gap:23},{d:239,x:-9.2,y:2.3,yaw:-.66,cx:L,t:.37,gap:12.5}],moda:[{d:326,x:-15,y:5.6,yaw:-.40,cx:R,hy:.56,f:.95,t:.56,gap:36},{d:402,x:-25,y:6.5,yaw:-.66,cx:R,hy:.54,t:.68,gap:32}],
    spbu:[{d:496,x:3.4,y:3.0,yaw:.62,cx:L,hy:.64,f:.95,t:.87,gap:20},{d:507,x:4.2,y:2.5,yaw:.80,cx:L,hy:.64,t:.91,gap:16},{d:462,x:-15,y:8.4,yaw:-.08,cx:.5,hy:.52,f:.9,t:.80,gap:30}]});
  Object.assign(TALL,{hero:{...TALL.hero,d:168,y:2.1,hy:.56,t:.26,gap:16},hero2:{d:192,x:-4.4,cx:.5,hy:.48,t:.29,gap:18},end:[{d:528,x:-1,y:7,yaw:.34,cx:.5,hy:.42,f:.56,t:.93,gap:40,r:190},{d:538,x:-3,y:13,yaw:.2,cx:.5,hy:.40,t:.95,gap:60,r:230}],
    fat:[{d:228,x:-7.6,y:2.6,yaw:-.33,cx:.5,hy:.42,f:.52,t:.33,gap:22},{d:239,x:-9.0,y:2.4,yaw:-.66,cx:.5,t:.37,gap:13}],moda:[{d:372,x:-24,y:6.4,yaw:-.62,cx:.5,hy:.36,f:.62,t:.60,gap:32},{d:404,x:-25,y:6.5,yaw:-.66,cx:.5,t:.68,gap:32}],
    spbu:[{d:500,x:5,y:2.8,yaw:.66,cx:.5,hy:.44,f:.56,t:.88,gap:20},{d:507,x:4.6,y:2.6,yaw:.80,cx:.5,hy:.44,t:.91,gap:16},{d:462,x:-15,y:8.6,yaw:-.1,cx:.5,hy:.40,t:.80,gap:30}]})}

let marks=[],last=-2,bar={},tall=false,foot=0;const down=e=>{let y=0;while(e){y+=e.offsetTop;e=e.offsetParent}return y};
function layout(force){
  const w=innerWidth,h=innerHeight;if(!force&&w===W&&Math.abs(h-H)<130&&w<960)return;W=w;H=h;root.classList.toggle('still',quiet());root.classList.toggle('live',!quiet()&&!root.classList.contains('flat'));
  const wide=W>=960&&W/H>.95,S=wide?WIDE:TALL;tall=!wide;const lay=W/H>1.3?WIDE:S,aside=lay!==S?.14:0;let cur={...lay.hero,cx:lay.hero.cx+aside};cur.lock=cur.up=0;keys=[{s:0,...cur}];const put=(s,o)=>{cur={...cur,...o};keys.push({s:Math.max(s,keys.at(-1).s+1),...cur})};
  site=lift&&!quiet()?lift.measure(W,H,city.clientHeight||H,W>=960):null;put((site?.3:.5)*H,{...lay.hero2,cx:lay.hero2.cx+aside});
  // the ride down: the camera is tied to the page, so every room hangs beside its text
  if(site){const{s0,s1}=site;put(mix(.3*H,s0,.5),lay.rise);put(s0,{...lift.cam(s0),t:.055,gap:30,r:150,lock:1,up:1});put(s1,{...lift.cam(s1),t:.12,gap:32,lock:1});put(s1+.42*H,{...S.out[0],lock:0});put(s1+.78*H,S.out[1])}
  for(const s of stops){s.top=down(s.sheet);s.bottom=s.top+s.sheet.offsetHeight;s.full=s.sheet.offsetWidth>=W-4;const[a,b,via]=S[s.cam],A=s.top-(wide?.62:.96)*H;if(via)put(mix(keys.at(-1).s,A,.55),via);if(s===ridden&&!quiet()){const from=keys.length-1,s0=keys[from].s;for(const{k,...o}of S.ride)put(mix(s0,A,k),o);put(A,a);flow(keys.slice(from))}else put(A,a);put(Math.max(s.bottom-(wide?.62:.80)*H,s.top),b)}
  const max=root.scrollHeight-H;foot=down(write);put(foot-H*(wide?.9:1.02),S.end[0]);put(max,S.end[1]);
  if(world){size();if(site)world.stand(site.stand)}
  marks=$$('.nav ul a:not(.short)').map(a=>({y:target($(a.hash))-.18*H,a}));
  const m=nav.getBoundingClientRect(),c=marks.map(k=>{const r=k.a.getBoundingClientRect();return r.left+r.width/2-m.left});const room=W<960?($('.hear:not([hidden])')||$('.lang')).getBoundingClientRect().left-m.left-6:m.width;bar={w:room,x:W>=960&&c[0]>0?c:null,max};
  if(bar.x){nav.style.setProperty('--from',c[0]+'px');nav.style.setProperty('--len',c.at(-1)-c[0]+'px')}else{nav.style.setProperty('--from','14px');nav.style.setProperty('--len',room-28+'px')}
  last=-2;tone.measure(W);tone.update(scrollY,seen);
}
/* fewer pixels first, then no reflections, then still pictures */
const LADDER=[[1,1],[.82,1],[.67,1],[.67,0],[.5,0]];let rung=0;
const size=()=>{world.mirror(!!LADDER[rung][1]);world.resize(W,city.clientHeight||H,Math.min(devicePixelRatio||1,W<960?1.75:1.5)*LADDER[rung][0])};
/* on a phone the horizon follows the gap between two sheets, so the truck is never behind one */
function gap(s){let y=0,sum=0,c=0;const see=(a,b)=>{a=clamp(a-s,0,H);if(a>y){c+=(a-y)*(a+y)/2;sum+=a-y}y=Math.max(y,clamp(b-s,0,H))};for(const q of stops)see(q.top,q.bottom);see(foot,1e6);const k=sum/H;return((sum?c/sum/H:.4)-.4)*.85*ss(0,.5*H,s)*(stops[0].full?1:ss(.02,.25,k))}
/* a stretch without stops: each point is passed at the speed of the road before and after it, so the camera never halts and never swings past where it is going */
function flow(q){for(const n of Object.keys(q[0]))if(n!=='s'){const m=q.map((p,i)=>i&&(p[n]-q[i-1][n])/(p.s-q[i-1].s));q.forEach((p,i)=>{const a=m[i],b=m[i+1];(p.m??={})[n]=i&&i<q.length-1&&a*b>0?2*a*b/(a+b):0})}q.slice(0,-1).forEach(p=>p.on=true)}
function at(s){let i=0;while(i<keys.length-2&&s>=keys[i+1].s)i++;const{m,on,...a}=keys[i],{m:w,on:_,...b}=keys[i+1],d=b.s-a.s,u=clamp((s-a.s)/d),k=u*u*(3-2*u),o={};if(on){for(const n in a)o[n]=n==='s'?s:a[n]+(b[n]-a[n])*k+(u**3-2*u*u+u)*d*m[n]+(u**3-u*u)*d*w[n];return o}if(a.lock===1&&b.lock===1)return{...a,...lift.cam(s),t:mix(a.t,b.t,u),gap:mix(a.gap,b.gap,u)};for(const n in a)o[n]=mix(a[n],b[n],k);
  // beside the building the camera keeps the speed of the page, so it arrives and leaves at that speed
  if(b.lock===1)o.y+=(u**3-u*u)*d*site.v;if(a.lock===1)o.y+=(u**3-2*u*u+u)*d*site.v;return o}
const target=n=>{const floor=site&&lift.target(n);if(floor||floor===0)return clamp(floor,0,root.scrollHeight-H);if(n.id==='do')return down(n)-(W>=960?0:122);const e=n.querySelector('.sheet')||(n.id==='contact'?write:n),b=down(e);if(n.id==='top')return 0;return clamp(n.id==='contact'?b-Math.max(84,(H-write.offsetHeight)*.6):b-(W>=960?Math.min(84,.1*H):.30*H),0,root.scrollHeight-H)};

let first=[],fold=0;
/* once the 3D picture stops, nothing it moved may stay half way */
function rested(){for(const s of stops)s.sheet.style.transform='';h1.style.transform=h1.style.opacity=''}
function pace(ms){first.push(ms);if(first.length<10)return;const stuck=first.sort((a,b)=>a-b)[4]>60;first=[];if(!stuck){first=null;return}if(rung<4){rung=4;size();return}
  first=null;rest=true;rung=1;rested();layout(true);still();addEventListener('scroll',still,{passive:true})}
let sy=scrollY,snap=true,prev=0,px=0,mx=0,born=0,slow=0,beat=16,tick=99,since=0,hold=900,count=0,shown=null,busy=false;
/* each sheet swings up from the road and settles flat */
function sheets(s){for(const q of stops){const p=clamp((H-(q.top-s))/(.46*H));if(p<=0||p>=1||s>q.bottom){if(q.on){q.on=false;q.sheet.style.transform=''}continue}const e=(1-p)**2;q.on=true;q.sheet.style.transform=`translate3d(0,${(e*70).toFixed(1)}px,0) rotateX(${(-e*22).toFixed(2)}deg) rotateY(${(e*(q.full?0:q.side*9)).toFixed(2)}deg) scale(${(1-e*.06).toFixed(4)})`}
  // the name goes back into the picture and is gone before it would reach the menu
  const k=clamp(s/(.32*H));h1.style.transform=`translate3d(0,${(-10*k).toFixed(1)}px,0) scale(${(1-.07*k).toFixed(4)})`;h1.style.opacity=(1-ss(.15,.95,k)).toFixed(3)}
function tab(s){
  let i=-1;marks.forEach((m,j)=>{if(s>=m.y)i=j});let x;if(bar.x){const X=bar.x;if(i<0)x=X[0]*clamp(s/Math.max(1,marks[0].y));else if(i>=X.length-1)x=X.at(-1);else x=mix(X[i],X[i+1],clamp((s-marks[i].y)/(marks[i+1].y-marks[i].y)));nav.style.setProperty('--p',clamp((x-X[0])/(X.at(-1)-X[0])).toFixed(4));nav.style.setProperty('--x',Math.max(12,x-16).toFixed(1)+'px')}
  else{const p=clamp(s/bar.max);nav.style.setProperty('--p',p.toFixed(4));nav.style.setProperty('--x',(12+p*(bar.w-51)).toFixed(1)+'px')}
  if(i===last)return;last=i;$('[data-now]').textContent=i<0?say.stops:marks[i].a.textContent;marks.forEach((m,j)=>j===i?m.a.setAttribute('aria-current','true'):m.a.removeAttribute('aria-current'))}
const ease=k=>1-(1-k)**4;
function frame(now){
  if(rest)return;requestAnimationFrame(frame);if(document.hidden){prev=now;return}const raw=now-prev,dt=Math.min(raw,Math.max(50,beat*1.5))/1000||.016;prev=now;beat+=(Math.min(raw,200)-beat)*.1;
  if(snap){sy=scrollY;snap=false}else{sy+=(scrollY-sy)*(1-Math.exp(-dt*8));if(Math.abs(scrollY-sy)<.3)sy=scrollY}
  sheets(scrollY);tab(sy);tone.update(scrollY,seen);if(site&&lift.leave(scrollY>=site.s1))tone.measure(W);const floor=site?lift.buttons(scrollY,scrollY>site.s0+.4*H&&scrollY<site.s1+.5*H):-1;
  if(first&&now-born>900)pace(Math.min(raw,1000));if(rest)return;
  /* sharpness gives way to smoothness: fewer pixels when frames come later than this screen can show them (tick is its best pace), and a longer wait before each new try at more.
     Resizing empties the canvas, so it happens before the frame is drawn */
  if(raw<600&&now-born>1500){tick=Math.min(tick,beat);slow=slow*.96+Math.min(raw,50)*.04;if(count%45===0){if(slow>clamp(tick*1.16,19.3,24)&&rung<LADDER.length-1){rung++;size();slow=17;since=count;hold*=2}else if(slow<17.4&&rung>0&&count-since>hold){rung--;size();since=count}}}
  count++;const lid=stops.find(q=>q.full&&q.top<=scrollY&&q.bottom>=scrollY+H);if((lid||fold>=1)&&!snap&&count%30)return;
  const here=at(scrollY),l=here.lock,o=l>=1?here:at(mix(sy,scrollY,l)),free=1-o.lock;if(tall)o.hy+=gap(sy)*free;px+=((fine.matches?mx:0)-px)*(1-Math.exp(-dt*3));
  // the pointer looks around the street, and into a room without moving its front
  o.x+=px*.5;o.yaw-=px*.012*free;if(site)o.cx+=px*.5*o.lock/(site.v*-W);o.cover=!!site?.cover;if(site){o.on=lift.reached(scrollY);o.here=scrollY<site.s1+.5*H?floor:-1}
  fold=clamp(fold+(short.is()?1:-1)*dt/.42);if(fold>0)o.r*=1-ease(fold);
  /* the opening: the road first, the city rises along it, and the tanker pulls out past you */
  const age=(now-born)/1000;if(age<4.6){const g=ease(clamp((age-.1)/3.1)),k=ease(clamp((age-.9)/3.4));o.r*=mix(g,1,o.lock);o.gap=mix(Math.min(o.gap,-9),o.gap,k);o.d-=5*(1-ease(clamp(age/4.4)))*free}
  Object.assign(world.state,o,scene);world.render(6+age,count%2===0||sy!==scrollY);world.heed(menuAt());ear.frame(o)}
/* reduced motion: a set of still pictures, one per stop, with a short dissolve */
function still(){if(root.classList.contains('flat'))return;const s=scrollY;tab(s);tone.update(s,seen);h1.style.opacity=(1-ss(.2*H,.5*H,s)).toFixed(3);if(!world)return;let k=keys[0];for(const c of keys)if(s>=c.s-.2*H)k=c;if(k===shown||busy)return;const paint=()=>{Object.assign(world.state,k,scene);world.render(6);world.heed(menuAt(),true);tone.update(scrollY,seen);ear.frame({...k,here:-1})};if(!shown){shown=k;paint();return}
  busy=true;root.classList.add('swap');setTimeout(()=>{shown=k;paint();root.classList.remove('swap');busy=false;setTimeout(still,60)},240)}

/* getting around */
const spot=()=>document.getElementById(location.hash.slice(1));
let ride=0;const stopRide=()=>{cancelAnimationFrame(ride);ride=0};for(const e of['wheel','touchstart','keydown'])addEventListener(e,stopRide,{passive:true});
function go(n,smooth){const y=Math.round(target(n));stopRide();if(!smooth||quiet()){scrollTo(0,y);snap=true;return}
  const from=scrollY,t0=performance.now(),T=clamp(600+Math.abs(y-from)/H*130,700,2400);const f=t=>{const k=clamp((t-t0)/T),e=k<.5?8*k**4:1-(-2*k+2)**4/2;scrollTo(0,mix(from,y,e));ride=k<1?requestAnimationFrame(f):0};ride=requestAnimationFrame(f)}
const where=$('.where'),menu=on=>{nav.classList.toggle('open',on);where.setAttribute('aria-expanded',on)};where.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))menu(false)});nav.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);where.focus()}});nav.addEventListener('focusout',e=>{if(e.relatedTarget&&!nav.contains(e.relatedTarget))menu(false)});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey)return;if(a.hash==='#brief')return;const n=$(a.hash);if(!n)return;e.preventDefault();menu(false);history.pushState(null,'',a.hash);const h=n.querySelector('h2,h3')||n;h.tabIndex=-1;h.style.outline='none';h.focus({preventScroll:true});go(n,e.detail>0)});
// an older entry may carry the address of the other language
addEventListener('popstate',()=>{const own=$('.lang [aria-current]').pathname;if(location.pathname!==own)history.replaceState(history.state,'',own+location.hash);if(short.sync())return;go(spot()||$('#top'),false)});
const calmCopy=address(()=>say.copy),short=brief(on=>{if(on)menu(false);if(quiet())fold=0;requestAnimationFrame(()=>ear.hush())});videos(()=>ear.off());const ear=hear($('.hear'),{brief:()=>short.is()});
languages(calmCopy,w=>{say=w;speak(w);world?.say(w.wall);last=-2;layout(true);tab(scrollY)});

layout(true);tab(scrollY);short.sync();addEventListener('scroll',()=>{if(!world||rest){tab(scrollY);tone.update(scrollY,seen)}},{passive:true});new ResizeObserver(()=>layout(true)).observe($('main'));
/* without a 3D picture the rooms are shown as pictures and the page scrolls as it is */
const flat=()=>{rest=true;root.classList.add('flat');rested();layout(true);short.sync()};
const breath=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
(async()=>{
  const probe=document.createElement('canvas').getContext('webgl2');if(!probe)throw 0;probe.getExtension('WEBGL_lose_context')?.loseContext();
  const[{createWorld}]=await Promise.all([import('./world.js'),document.fonts.load('800 40px "Mona Sans"','Ag'),document.fonts.load('500 40px "Mona Sans"','Ag')]);
  world=createWorld({canvas:city,sky,still:calm.matches,page:home?'home':'pertamina',office:!quiet(),words:say.wall,onsky:()=>{layout(true);world.sky(keys[0]);root.classList.add('sky-up')}});await world.ready;performance.mark('ready');const keep=location.hash!=='#brief'&&spot();layout(true);if(keep)go(keep,false);
  city.addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.remove('lit-up','sky-up');flat()});
  addEventListener('pointermove',e=>{mx=e.clientX/W-.5},{passive:true});
  const street=e=>!quiet()&&!short.is()&&!e.target.closest?.('a,button,input,label,.sheet,.t,.nav,.floors,.write,footer,.hello p');
  document.addEventListener('click',e=>{const hit=street(e)&&world.tap(e.clientX,e.clientY);if(hit)dispatchEvent(new CustomEvent('scene',{detail:{type:hit}}))});
  if(fine.matches){let k=0;addEventListener('pointermove',e=>{if(performance.now()-k<90)return;k=performance.now();document.body.style.cursor=street(e)&&world.tap(e.clientX,e.clientY,true)?'pointer':''},{passive:true})}
  let t=0;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{layout();shown=null;snap=true;if(quiet())still()},120)});calm.addEventListener('change',()=>location.reload());
  const stood=()=>{if(!root.classList.contains('built')){root.classList.add('built');tone.measure(W)}};if(calm.matches||keep)await world.fill(breath,stood);
  /* the first pictures are drawn behind the curtain, so the opening runs from its first frame. The first ones also carry the uploads; a device that is still slow after them gets still pictures */
  if(!quiet())for(let i=0;i<3;i++){Object.assign(world.state,keep?at(scrollY):keys[0],scene,i?{}:{r:5});const t=performance.now();world.render(6);await world.drain();const ms=performance.now()-t;if(ms>[2500,1200,350][i]){rest=true;first=null;rung=ms>1200?4:1;layout(true);break}}
  root.classList.add('lit-up','sky-up');performance.mark('shown');
  if(quiet()){still();addEventListener('scroll',still,{passive:true})}else{born=prev=performance.now();if(keep)born-=5000;slow=16;requestAnimationFrame(frame)}
  /* the rest of the route is laid while the opening plays, a little per frame */
  if(!world.full)await world.fill(breath,stood);performance.mark('full');shown=null;if(quiet())still();root.dataset.full='1';
})().catch(e=>{if(e)console.error(e);flat()});

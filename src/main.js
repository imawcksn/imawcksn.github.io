import demos from './demos.js';
const root=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k)},mix=(a,b,k)=>a+(b-a)*k;
const calm=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
for(const o of $$('.opening')){for(const s of['l','r']){const i=document.createElement('i');i.className='shut '+s;o.append(i)}}
demos();

const city=$('#city'),sky=$('#sky'),h1=$('h1'),hello=$('.hello'),stops=$$('.stop').map(el=>({el,wall:el.querySelector('.wall'),stage:el.querySelector('.stage'),left:el.dataset.side==='left'})),contact=$('#contact');
let W=0,H=0,walk=false,rest=false,keys=[],alley=null;const quiet=()=>calm.matches||rest;

/* Where the walker stands at each point of the page. d: metres down the alley, t: 0 sunset to 1 night. */
const WIDE={hero:{d:0,x:0,y:1.7,yaw:0,pitch:0,hy:.846,cx:.5,t:0},hero2:{d:2.6,x:.5,t:.02},
  about:[{d:5.1,x:2.7,yaw:-.36,cx:.60,hy:.79,t:.06},{d:5.9,x:2.9,yaw:-.40,t:.10}],
  walls:[[{d:12.2,x:0,yaw:0,cx:.19,hy:.80,t:.17},{d:13.2,t:.20}],[{d:16.6,cx:.81,t:.29},{d:17.6,t:.33}],[{d:20.6,cx:.19,t:.41},{d:21.4,t:.45}],[{d:24.4,cx:.81,t:.54},{d:25.2,t:.58}],[{d:27.8,cx:.24,t:.67},{d:28.6,t:.71}],[{d:30.8,cx:.81,t:.80},{d:31.4,t:.85}]],
  end:{d:25,x:0,y:15.2,cx:.62,hy:.77,t:1}};
const TALL={hero:{d:0,x:.4,y:1.7,yaw:0,pitch:0,hy:.86,cx:.42,t:0,f:.46},hero2:{d:2.4,x:1.4,cx:.45,hy:.80,f:.5,t:.02},
  about:[{d:4.6,x:3.6,yaw:-.18,cx:.36,hy:.40,t:.05,f:.52},{d:6,x:3.2,yaw:-.1,cx:.4,hy:.5,t:.10}],
  walls:[[{d:12.6,x:0,yaw:0,cx:.40,hy:.40,f:.56,t:.17},{d:14,cx:.5,hy:.5,t:.22}],[{d:16.8,cx:.60,hy:.40,t:.29},{d:17.8,hy:.5,t:.34}],[{d:20.6,cx:.40,hy:.40,t:.41},{d:21.6,hy:.5,t:.46}],[{d:24.4,cx:.60,hy:.40,t:.54},{d:25.4,hy:.5,t:.60}],[{d:27.8,cx:.45,hy:.40,t:.68},{d:28.6,hy:.5,t:.72}],[{d:30.6,cx:.55,hy:.42,t:.80},{d:31.4,hy:.6,t:.87}]],
  end:{d:25,x:0,y:15.2,cx:.42,hy:.80,f:.56,t:1}};

function layout(force){
  const w=innerWidth,h=innerHeight;if(!force&&w===W&&Math.abs(h-H)<130&&w<861)return;W=w;H=h;
  walk=!quiet()&&!!alley&&W>=1024&&H>=600;root.classList.toggle('walk',walk);root.classList.toggle('still',quiet());
  if(walk&&stops.some(s=>s.wall.scrollHeight>H+2)){walk=false;root.classList.remove('walk')}
  if(!walk)for(const e of $$('.win:not(.open),.slate:not(.open)')){seen.unobserve(e);seen.observe(e)}
  for(const s of stops){const r=s.el.offsetTop,n=s.el.offsetHeight;s.top=r;s.in=r-.55*H;s.end=walk?r+n-.78*H:r+n-.9*H;s.out=s.end+.56*H;if(!walk){s.wall.style.transform=s.wall.style.opacity='';s.wall.classList.remove('away')}else s.edge=s.wall.offsetWidth}
  if(!walk){h1.style.cssText='';hello.style.cssText=''}
  const S=W/H>1?WIDE:TALL,F=S===WIDE?Math.min(W*.625,H)/H:.46;let cur={...S.hero,f:S.hero.f||F};keys=[{s:0,...cur}];const put=(s,o)=>{cur={...cur,...o};keys.push({s:Math.max(s,keys.at(-1).s+1),...cur})};
  put(.5*H,S.hero2);stops.forEach((s,i)=>{const[a,b]=i?S.walls[i-1]:S.about;put(walk?s.top:s.top-.12*H,a);put(s.end,b)});put(contact.offsetTop-(walk?.1:.2)*H,S.end);
  if(alley){size()}
  marks=$$('.nav a').map(a=>{const n=$(a.hash);return{y:n.getBoundingClientRect().top+scrollY-(n===contact?.55:.32)*H,a:a.parentNode}});last=-2;
}
let q=1,marks=[],last=-2;
const size=()=>alley.resize(W,city.clientHeight||H,Math.min(devicePixelRatio||1,W<861?1.75:1.5)*q);
function at(s){let i=0;while(i<keys.length-2&&s>=keys[i+1].s)i++;const a=keys[i],b=keys[i+1],k=ss(a.s,b.s,s),o={};for(const n in a)o[n]=mix(a[n],b[n],k);return o}

/* the opening frame, a step back from the corner; the poster is this same picture */
const START=()=>({...keys[0],d:keys[0].d-.9,hy:keys[0].hy+.005});
/* Draw every wall once, all but transparent, so the graphics card has compiled what the walk needs before it starts. */
const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
async function warm(){root.classList.add('warm');for(const w of stops){w.wall.classList.remove('away');w.wall.style.opacity=.012;w.wall.style.transform=`translateZ(-60px) rotateY(${w.left?12:-12}deg)`;await tick();w.wall.style.opacity=0;w.away=undefined}root.classList.remove('warm');await tick()}
/* A machine without graphics acceleration shows itself in the first frames: it gets fewer pixels, then still pictures. */
let first=[];
function pace(ms){first.push(ms);if(first.length<10)return;const stuck=first.sort((a,b)=>a-b)[4]>55;first=[];if(!stuck){first=null;return}if(q>.5){q=.5;size();return}
  first=null;rest=true;q=1;const here=stops.find(w=>scrollY>=w.in&&scrollY<w.out);layout(true);if(here)go(here.el,false);still();addEventListener('scroll',still,{passive:true})}
/* one frame */
let sy=scrollY,snap=true,prev=0,px=0,mx=0,born=0,slow=0,beat=16,count=0,shown=null,busy=false;
function place(s,o){
  let clip=null;
  for(const w of stops){const a=s<w.in||s>w.out;if(a!==w.away){w.away=a;w.wall.classList.toggle('away',a);w.wall.style.opacity=a?0:''}if(a)continue;
    const g=w.left?1:-1,i=clamp((s-w.in)/(w.top-w.in)),u=clamp((s-w.end)/(w.out-w.end));w.stage.style.setProperty('--vx',(o.cx*100).toFixed(2)+'%');w.stage.style.setProperty('--vy',(o.hy*100).toFixed(2)+'%');
    if(i>.93&&!w.open){w.open=true;w.wall.classList.add('open')}
    if(i<1){const e=(1-i)**1.55;w.wall.style.transform=`translateZ(${(-420*e).toFixed(1)}px) rotateY(${(g*86*e).toFixed(2)}deg)`;w.wall.style.opacity=ss(0,.12,i).toFixed(3)}
    else if(u>0){const e=u*u*(1.6-.6*u);w.wall.style.transform=`translate3d(${(-g*112*e).toFixed(2)}%,0,${(360*e).toFixed(1)}px) rotateY(${(g*26*u).toFixed(2)}deg)`;w.wall.style.opacity=''}
    else{if(w.wall.style.transform)w.wall.style.transform=w.wall.style.opacity='';clip=w.left?[w.edge-2,W-w.edge+2]:[0,W-w.edge+2]}}
  const u=W/H>1?14/Math.max(1.2,14-o.d):1,f=o.f*H/14;h1.style.transform=`translate3d(0,${(-s*.30).toFixed(1)}px,0)`;h1.style.opacity=(1-ss(.38*H,.86*H,s)).toFixed(3);
  const e=1-ss(.16*H,.55*H,s);hello.style.opacity=e.toFixed(3);hello.style.visibility=e?'':'hidden';hello.style.transformOrigin=`${o.cx*W}px ${o.hy*H}px`;hello.style.transform=`translate3d(${(-o.x*f*u).toFixed(1)}px,0,0) scale(${u.toFixed(4)})`;
  return clip}
function tab(s){let i=-1;marks.forEach((m,j)=>{if(s>=m.y)i=j});if(i===last)return;last=i;const l=$('.lit');l.classList.toggle('none',i<0);if(i<0)return;const r=marks[i].a,p=r.parentNode;l.style.setProperty('--l',r.offsetLeft+'px');l.style.setProperty('--r',p.offsetWidth-r.offsetLeft-r.offsetWidth+'px');$$('.nav a').forEach((a,j)=>j===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}
function frame(now){
  if(rest)return;requestAnimationFrame(frame);if(document.hidden){prev=now;return}const raw=now-prev,dt=Math.min(raw,Math.max(50,beat*1.5))/1000||.016;prev=now;beat+=(Math.min(raw,200)-beat)*.1;
  if(snap){sy=scrollY;snap=false}else{sy+=(scrollY-sy)*(1-Math.exp(-dt*9));if(Math.abs(scrollY-sy)<.3)sy=scrollY}
  const o=at(sy);px+=((fine.matches?mx:0)-px)*(1-Math.exp(-dt*3.2));o.x+=px*.42;o.yaw-=px*.012;
  if(now-born<2600&&scrollY<H*.4){const k=1-clamp((now-born)/2600);o.d-=.9*k**4;o.hy+=.005*k**4}
  if(first&&now-born>400&&raw<1000)pace(raw);if(rest)return;
  /* resizing empties the canvas, so it happens before the frame is drawn */
  if(raw<600&&now-born>1200){slow=slow*.96+Math.min(raw,160)*.04;if(count%50===0){if(slow>25&&q>.5){q=Math.max(.5,q*.82);size();slow=17}else if(slow<17.2&&q<1&&count%600===0){q=Math.min(1,q*1.12);size()}}}
  const clip=walk?place(sy,o):null;tab(scrollY);
  Object.assign(alley.state,o);alley.clip(clip);alley.render(6+(now-born)/1000,count++%2===0||sy!==scrollY);
}
/* reduced motion: a set of still pictures, one per stop, with a short dissolve */
function still(){const s=scrollY;tab(s);let k=keys[0];for(const c of keys)if(s>=c.s-.2*H)k=c;if(k===shown||busy)return;const paint=()=>{Object.assign(alley.state,k);alley.render(6)};if(!shown){shown=k;paint();return}
  busy=true;root.classList.add('swap');setTimeout(()=>{shown=k;paint();root.classList.remove('swap');busy=false;setTimeout(still,60)},240)}

/* getting around */
let ride=0;const stopRide=()=>{cancelAnimationFrame(ride);ride=0};for(const e of['wheel','touchstart','keydown'])addEventListener(e,stopRide,{passive:true});
function go(el,smooth){const y=clamp(Math.round(el.getBoundingClientRect().top+scrollY+(walk||el===contact||el.id==='top'?1:.30*H)),0,root.scrollHeight-innerHeight);stopRide();if(!smooth||quiet()){scrollTo(0,y);snap=true;return}
  const from=scrollY,t0=performance.now(),n=clamp(500+Math.abs(y-from)/H*150,650,1900);const f=t=>{const k=clamp((t-t0)/n),e=k<.5?8*k**4:1-(-2*k+2)**4/2;scrollTo(0,mix(from,y,e));ride=k<1?requestAnimationFrame(f):0};ride=requestAnimationFrame(f)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey)return;const n=$(a.hash);if(!n)return;e.preventDefault();history.pushState(null,'',a.hash);const h=n.id==='work'?$('#h-ppn'):n.querySelector('h1,h2')||n;h.tabIndex=-1;h.style.outline='none';h.focus({preventScroll:true});go(n,e.detail>0)});
addEventListener('popstate',()=>{go(location.hash&&$(location.hash)||$('#top'),false)});
document.addEventListener('focusin',e=>{if(!walk||ride)return;const w=stops.find(s=>s.el.contains(e.target));if(w&&e.target.matches(':focus-visible')&&(scrollY<w.top-2||scrollY>w.end)){scrollTo(0,w.top+1);snap=true}});
const copy=$('[data-copy]'),label=$('[data-copy-label]');let back=0;label.setAttribute('aria-live','polite');
copy.onclick=async()=>{try{await navigator.clipboard.writeText('imamwicaksonosuherman@gmail.com');label.textContent='Copied';copy.classList.add('copied')}catch{const r=document.createRange();r.selectNodeContents($('.mail>a'));getSelection().removeAllRanges();getSelection().addRange(r);label.textContent='Selected, press Ctrl C'}clearTimeout(back);back=setTimeout(()=>{label.textContent='Copy address';copy.classList.remove('copied')},1900)};

/* shutters and windows, when the page is read as a plain column */
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!walk){e.target.classList.add('open');seen.unobserve(e.target)}}),{threshold:.3});

layout(true);tab(scrollY);addEventListener('scroll',()=>{if(!alley)tab(scrollY)},{passive:true});
(async()=>{
  const probe=document.createElement('canvas').getContext('webgl2');if(!probe)throw 0;probe.getExtension('WEBGL_lose_context')?.loseContext();
  performance.mark('start');const[{createAlley}]=await Promise.all([import('./alley.js'),document.fonts.load('40px Federo','Kafé')]);
  performance.mark('loaded');alley=createAlley({canvas:city,sky,still:calm.matches});await alley.ready;const keep=location.hash&&$(location.hash);layout(true);if(keep)go(keep,false);
  city.addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.remove('lit-up')});
  addEventListener('pointermove',e=>{mx=e.clientX/W-.5},{passive:true});
  let t=0;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{layout();shown=null;snap=true;if(quiet())still()},120)});calm.addEventListener('change',()=>location.reload());
  if(!calm.matches){Object.assign(alley.state,START());alley.render(6);performance.mark('first');if(walk)await warm();performance.mark('warm')}root.classList.add('lit-up');
  if(quiet()){still();addEventListener('scroll',still,{passive:true})}else{born=prev=performance.now();slow=16;requestAnimationFrame(frame)}
})().catch(e=>{if(e)console.error(e);root.classList.add('flat')});

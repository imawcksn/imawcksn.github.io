// Pictures of the built page at chosen places. node tools/shots.mjs <out> <w> <h> <where,where...>   where: a number (scroll in screens), or selector@fraction (its top at that part of the screen)
import {serve,launch} from './lab.mjs';
const[,,out,w,h,list,mode]=process.argv;const s=await serve(),b=await launch();const c=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:1,hasTouch:+w<960,isMobile:+w<960,reducedMotion:mode==='calm'?'reduce':'no-preference'});const p=await c.newPage();
p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.text().slice(0,600)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto(`http://127.0.0.1:${s.address().port}/index.html`);await p.waitForFunction(()=>document.documentElement.dataset.full,null,{timeout:40000}).catch(()=>console.log('not full'));await p.waitForTimeout(3600);
let i=0;for(const q of list.split(',')){await p.evaluate(q=>{const[a,f]=q.split('@');if(!isNaN(+a))scrollTo(0,+a*innerHeight);else{const e=document.querySelector(a);let y=0,n=e;while(n){y+=n.offsetTop;n=n.offsetParent}scrollTo(0,y-innerHeight*(+f||0))}},q);await p.waitForTimeout(i?1300:2600);await p.screenshot({path:`${out}/p${String(i++).padStart(2,'0')}.png`})}
await b.close();s.close();

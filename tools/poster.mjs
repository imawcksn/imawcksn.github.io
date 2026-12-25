// Renders the opening frame to assets/poster*.webp and the share image to assets/og.jpg. Run after npm run build.
import {serve,launch} from './lab.mjs';import {execFileSync} from 'child_process';import os from 'os';import path from 'path';const s=await serve(),b=await launch(),base=`http://127.0.0.1:${s.address().port}/`,T=os.tmpdir();
const one=async(n,w,h,r,o)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:r});const p=await c.newPage();await p.goto(base+'tools/lab.html');await p.waitForFunction('window.ok');await p.evaluate(([o,r])=>{document.querySelector('h1').remove();const k=a.resize;a.resize=(w,h)=>k(w,h,r);shot(o,6)},[o,r]);await p.waitForTimeout(80);await p.screenshot({path:path.join(T,n+'.png')});await c.close()};
const F=Math.min(1600*.625,1000)/1000;await one('poster',1600,1000,1,{d:-.9,hy:.851,f:F,cx:.5});await one('poster-tall',430,932,2,{d:-.9,x:.4,hy:.865,cx:.42,f:.46});
const c=await b.newContext({viewport:{width:1200,height:630}});const p=await c.newPage();await p.goto(base+'index.html');await p.waitForFunction(()=>document.documentElement.classList.contains('lit-up'));await p.addStyleTag({content:'.nav,.hello{display:none!important}'});await p.waitForTimeout(3600);await p.screenshot({path:path.join(T,'og.png')});await b.close();s.close();
execFileSync('python',['-c',`import sys;from PIL import Image
d=sys.argv[1]
for n in('poster','poster-tall'):Image.open(d+'/'+n+'.png').convert('RGB').save('assets/'+n+'.webp',quality=66,method=6)
Image.open(d+'/og.png').convert('RGB').save('assets/og.jpg',quality=84,optimize=True,progressive=True)`,T],{stdio:'inherit'});

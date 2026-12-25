// Draws the still pictures of the opening view: assets/poster*.webp for browsers without WebGL, assets/og.jpg for links. Run after npm run build.
import {serve,launch} from './lab.mjs';import {execFileSync} from 'child_process';import os from 'os';import path from 'path';const s=await serve(),b=await launch(),T=os.tmpdir();
const one=async(n,w,h,r,hide)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:r,reducedMotion:'reduce'});const p=await c.newPage();await p.goto(`http://127.0.0.1:${s.address().port}/index.html`);await p.waitForFunction(()=>document.documentElement.dataset.full,null,{timeout:40000});await p.addStyleTag({content:hide+'{display:none!important}'});await p.waitForTimeout(900);await p.screenshot({path:path.join(T,n+'.png')});await c.close()};
await one('poster',1600,1000,1,'.nav,main,h1');await one('poster-tall',430,932,2,'.nav,main,h1');await one('og',1200,630,1,'.nav,.hello');await b.close();s.close();
execFileSync('python',['-c',`import sys;from PIL import Image
d=sys.argv[1]
for n in('poster','poster-tall'):Image.open(d+'/'+n+'.png').convert('RGB').save('assets/'+n+'.webp',quality=66,method=6)
Image.open(d+'/og.png').convert('RGB').save('assets/og.jpg',quality=84,optimize=True,progressive=True)`,T],{stdio:'inherit'});

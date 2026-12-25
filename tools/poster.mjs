// Draws every still picture the site needs. Run after npm run build. node tools/poster.mjs [views|rooms|imam] ...
// views: assets/poster*.webp for browsers without WebGL, assets/og.jpg for links. rooms: assets/rooms/<lang>/ for reduced motion and slow machines. imam: assets/imam.webp
import {serve,launch} from './lab.mjs';import {execFileSync} from 'child_process';import {build} from 'esbuild';import fs from 'fs';import os from 'os';import path from 'path';
const want=process.argv.slice(2),on=n=>!want.length||want.includes(n),T=fs.mkdtempSync(path.join(os.tmpdir(),'poster-')),s=await serve(),b=await launch(),U=`http://127.0.0.1:${s.address().port}/`,full=p=>p.waitForFunction(()=>document.documentElement.dataset.full,null,{timeout:40000}),jobs=[],list=[];
const view=async(n,w,h,r,hide)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:r,reducedMotion:'reduce'}),p=await c.newPage();await p.goto(U);await full(p);await p.addStyleTag({content:hide+'{display:none!important}'});await p.waitForTimeout(900);await p.screenshot({path:path.join(T,n+'.png')});await c.close()};
const rooms=async(lang)=>{const c=await b.newContext({viewport:{width:1600,height:800},deviceScaleFactor:1.25}),p=await c.newPage();await p.goto(U+(lang==='id'?'id/':''));await full(p);await p.addStyleTag({content:'.nav,.floors{display:none!important}main{visibility:hidden}'});await p.waitForTimeout(3500);
  const ids=await p.$$eval('.fl',l=>l.map(e=>e.id));for(const id of ids){const q=await p.evaluate(id=>{const e=document.getElementById(id),m=parseFloat(document.querySelector('.lift').style.getPropertyValue('--m')),h=+getComputedStyle(e).getPropertyValue('--tall'),r=e.getBoundingClientRect(),line=scrollY+r.bottom-.40*m-Math.max(0,r.height-(h+.42)*m)/2,H=Math.min(h,5.2)*m,s=Math.round(line-H/2-innerHeight/2);scrollTo(0,s);return{x:.6825*innerWidth-3.2*m,y:line-H-s,width:6.4*m,height:H}},id);
    await p.waitForTimeout(2300);const f=`${lang}-${id}`;await p.screenshot({path:path.join(T,f+'.png'),clip:q});list.push([f,`assets/rooms/${lang}/${id}.webp`,1100])}await c.close()};
const imam=async()=>{await build({entryPoints:['tools/face.js'],bundle:true,format:'esm',outdir:'js/lab',target:'es2020',logLevel:'error'});const c=await b.newContext({viewport:{width:240,height:240},deviceScaleFactor:2}),p=await c.newPage();await p.goto(U+'tools/face.html?turn=-.32');await p.waitForFunction('window.ok');await p.screenshot({path:path.join(T,'imam.png'),omitBackground:true});list.push(['imam','assets/imam.webp',240]);await c.close()};
for(const l of['en','id'])fs.mkdirSync('assets/rooms/'+l,{recursive:true});
if(on('imam'))await imam();if(on('rooms'))jobs.push(rooms('en'),rooms('id'));if(on('views')){for(const n of['poster','poster-tall'])list.push([n,`assets/${n}.webp`,0]);list.push(['og','assets/og.jpg',0]);jobs.push((async()=>{await view('poster',1600,1000,1,'.nav,main,h1');await view('poster-tall',430,932,2,'.nav,main,h1');await view('og',1200,630,1,'.nav,.hello')})())}
await Promise.all(jobs);await b.close();s.close();
execFileSync('python',['-X','utf8','-c',`import sys,json;from PIL import Image
d=sys.argv[1]
for n,o,w in json.loads(sys.argv[2]):
  i=Image.open(d+'/'+n+'.png');i=i if n=='imam' else i.convert('RGB')
  if w:i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
  if o.endswith('jpg'):i.save(o,quality=84,optimize=True,progressive=True)
  else:i.save(o,quality=88 if n=='imam' else 70,method=6)`,T,JSON.stringify(list)],{stdio:'inherit'});fs.rmSync(T,{recursive:true});

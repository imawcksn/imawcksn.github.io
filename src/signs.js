import {CanvasTexture,NoColorSpace,LinearMipmapLinearFilter} from 'three';
// Every painted word and livery in the scene, on one sheet.
const S=2048,AT={};
const put=(n,x,y,w,h)=>AT[n]=[x,y,w,h];
put('tankR',0,0,1400,470);put('tankL',0,480,1400,470);put('station',1410,0,630,84);put('wisma',1410,94,630,84);put('chev',1570,188,470,60);put('plate',1570,258,200,60);put('hazard',1780,258,120,120);put('screenA',1410,390,630,330);put('totem',1410,730,200,220);put('busSide',1620,730,420,90);put('dest',1620,830,420,60);
put('rasuna',0,960,2048,190);put('karoseri',0,1160,1000,170);put('cargo',1010,1160,1030,170);put('dili',0,1340,620,200);put('waru',630,1340,700,200);put('spbu',1340,1340,700,200);put('kedai',0,1550,900,170);put('menu',0,1730,420,310);put('box',430,1730,470,310);put('lane',910,1550,560,120);put('qr',910,1680,360,360);put('cont',1290,1680,400,120);put('pt',1290,1810,750,110);put('ferry',1290,1930,750,110);put('gate',1480,1550,560,120);
export const uv=(n,flip)=>{const[x,y,w,h]=AT[n],a=(x+2)/S,b=(x+w-2)/S,t=1-(y+2)/S,l=1-(y+h-2)/S;return flip?[[b,l],[a,l],[a,t],[b,t]]:[[a,l],[b,l],[b,t],[a,t]]};
export const sub=(n,u,v)=>{const[x,y,w,h]=AT[n];return[(x+3+(w-6)*u)/S,1-(y+3+(h-6)*(1-v))/S]};
const RED='#d81f2a',BLUE='#0a62a9',LIME='#a9c62c',INK='#12202f';
export function signs(){
  const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');const F=(w,s,st='normal')=>{g.font=`${w} ${s}px "Mona Sans",sans-serif`;try{g.fontStretch=st}catch{}};
  const at=(n,f)=>{const[x,y,w,h]=AT[n];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(w,h);g.restore()};
  const text=(t,x,y,max,col,al='center')=>{g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.fillText(t,x,y,max)};
  const mark=(x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);const p=(col,q)=>{g.fillStyle=col;g.beginPath();q.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.fill()};p(RED,[[22,0],[92,0],[70,34],[0,34]]);p(BLUE,[[0,40],[30,40],[30,92],[8,100]]);p(LIME,[[37,40],[66,40],[37,86]]);g.restore()};
  // the tanker, u runs rear to front on the right side and front to rear on the left. Paint only: no name and no logo on it
  const tank=(w,h,right)=>{const X=u=>(right?u:1-u)*w,Y=v=>(1-v)*h;g.fillStyle=RED;g.fillRect(0,0,w,h);g.fillStyle='#b3141f';g.fillRect(0,Y(.17),w,h);
    g.fillStyle='#f6f7f7';g.beginPath();g.moveTo(X(-.01),Y(.20));g.lineTo(X(-.01),Y(.74));g.bezierCurveTo(X(.25),Y(.735),X(.52),Y(.72),X(.70),Y(.66));g.bezierCurveTo(X(.86),Y(.60),X(.90),Y(.42),X(.955),Y(.20));g.closePath();g.fill();
    g.strokeStyle='#f2b61c';g.lineWidth=9;g.beginPath();g.moveTo(X(0),Y(.215));g.lineTo(X(.94),Y(.215));g.stroke();
    // a second sweep inside the white, and the seams of the plates
    g.strokeStyle=RED;g.lineWidth=20;g.beginPath();g.moveTo(X(-.01),Y(.655));g.bezierCurveTo(X(.25),Y(.65),X(.50),Y(.635),X(.665),Y(.58));g.bezierCurveTo(X(.80),Y(.53),X(.85),Y(.40),X(.895),Y(.225));g.stroke();
    g.fillStyle='#12202f1c';for(const u of[.2,.4,.6,.8])g.fillRect(X(u)-1.5,0,3,h)};
  at('tankR',(w,h)=>tank(w,h,true));at('tankL',(w,h)=>tank(w,h,false));
  at('station',(w,h)=>{g.fillStyle='#c9262c';g.fillRect(0,0,w,h);F(700,54);text('Rasuna Said',w/2,h/2+2,w-40,'#fff')});
  at('wisma',(w,h)=>{g.fillStyle='#1b2733';g.fillRect(0,0,w,h);F(700,50,'expanded');text('WISMA TUGU II',w/2,h/2+2,w-40,'#fff')});
  at('chev',(w,h)=>{for(let x=-h;x<w+h;x+=48){g.fillStyle=(x/48&1)?RED:'#f4f4f2';g.beginPath();g.moveTo(x,0);g.lineTo(x+48,0);g.lineTo(x+48-h*.8,h);g.lineTo(x-h*.8,h);g.fill()}});
  at('plate',(w,h)=>{g.fillStyle='#f4c21f';g.fillRect(0,0,w,h);F(700,38);text('B 2026 KN',w/2,h/2+2,w-20,'#111')});
  at('hazard',(w,h)=>{g.clearRect(0,0,w,h);g.translate(w/2,h/2);g.rotate(Math.PI/4);g.fillStyle=RED;g.fillRect(-40,-40,80,80);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(-34,-34,68,68);g.rotate(-Math.PI/4);F(700,40);text('3',0,14,60,'#fff')});
  at('screenA',(w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#ff7a3d');q.addColorStop(1,'#d81f63');g.fillStyle=q;g.fillRect(0,0,w,h);F(900,150,'expanded');text('17:48',w/2,h*.42,w-60,'#fff');F(600,44);text('Kuningan, 31°',w/2,h*.76,w-60,'#fff')});
  at('totem',(w,h)=>{g.fillStyle=RED;g.fillRect(0,0,w,h*.42);g.fillStyle='#f6f7f7';g.fillRect(0,h*.42,w,h);mark(50,2,.86);F(800,60);text('24 jam',w/2,h*.71,w-20,INK)});
  at('busSide',(w,h)=>{g.fillStyle='#1c57a5';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,0,w,14);g.fillRect(0,h-14,w,14);F(700,40);text('Kuningan 6',w/2,h/2,w-30,'#fff')});
  at('dest',(w,h)=>{g.fillStyle='#0b0d10';g.fillRect(0,0,w,h);F(700,42);text('6 Ragunan',w/2,h/2+2,w-20,'#ffb52e')});
  const letters=(n,t,col,s=170)=>at(n,(w,h)=>{g.clearRect(0,0,w,h);F(900,s,'expanded');g.textAlign='center';text(t,w/2,h*.54,w-24,col)});
  letters('rasuna','H.R. RASUNA SAID','#eef1f4',158);letters('karoseri','KAROSERI','#ffffff',150);letters('cargo','CARGO HUB','#ffffff',150);letters('dili','DILI','#ffffff',190);letters('waru','WARU','#ffffff',190);letters('spbu','SPBU','#ffffff',190);
  at('kedai',(w,h)=>{g.fillStyle='#0d5c4d';g.fillRect(0,0,w,h);g.strokeStyle='#ffd35a';g.lineWidth=8;g.strokeRect(12,12,w-24,h-24);F(900,96,'expanded');text('Kedai Melissa',w/2,h/2+4,w-90,'#ffd35a')});
  at('menu',(w,h)=>{g.fillStyle='#14211d';g.fillRect(0,0,w,h);F(700,40);text('Menu',w/2,38,w,'#ffd35a');F(500,32);[['Kopi susu','18'],['Teh tarik','15'],['Nasi goreng','28'],['Pisang goreng','12']].forEach(([a,b],i)=>{text(a,28,100+i*54,280,'#f3f6f4','left');text(b,w-28,100+i*54,80,'#f3f6f4','right')})});
  at('box',(w,h)=>{g.fillStyle='#f4f6f8';g.fillRect(0,0,w,h);g.fillStyle='#2146d8';g.fillRect(0,h*.62,w,h*.38);F(900,110,'expanded');text('CARGO',w/2,h*.34,w-50,'#2146d8');F(600,40);text('Jakarta Barat',w/2,h*.81,w-40,'#fff')});
  at('lane',(w,h)=>{g.fillStyle='#0b5fae';g.fillRect(0,0,w,h);F(800,64);text('Kuningan',w/2,h/2+2,w-40,'#fff')});
  at('gate',(w,h)=>{g.fillStyle='#f6f7f7';g.fillRect(0,0,w,h);g.fillStyle=RED;g.fillRect(0,0,w,20);g.fillStyle=BLUE;g.fillRect(0,h-20,w,20);F(800,56,'expanded');text('TERMINAL',w/2,h/2+2,w-40,INK)});
  at('qr',(w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);const n=25,u=w/(n+4);let r=11;g.fillStyle='#10151b';for(let y=0;y<n;y++)for(let x=0;x<n;x++){r=(r*16807)%2147483647;const e=(a,b)=>x>=a&&x<a+7&&y>=b&&y<b+7,k=(a,b)=>{const i=x-a,j=y-b;return i===0||j===0||i===6||j===6||(i>1&&i<5&&j>1&&j<5)};const on=e(0,0)?k(0,0):e(n-7,0)?k(n-7,0):e(0,n-7)?k(0,n-7):r%100<48;if(on)g.fillRect((x+2)*u,(y+2)*u,u+.6,u+.6)}});
  at('cont',(w,h)=>{g.clearRect(0,0,w,h);F(900,90,'expanded');text('NUSA',w/2,h/2,w-20,'#fff')});at('pt',(w,h)=>{g.clearRect(0,0,w,h);F(800,84,'expanded');text('KM. SELAT 07',w/2,h/2,w-20,'#fff')});at('ferry',(w,h)=>{g.fillStyle='#f6f7f7';g.fillRect(0,0,w,h);g.fillStyle=RED;g.fillRect(0,0,w,h/3)});
  const t=new CanvasTexture(c);t.colorSpace=NoColorSpace;t.anisotropy=8;t.minFilter=LinearMipmapLinearFilter;return t}

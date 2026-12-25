const $=(s,r=document)=>r.querySelector(s),svg=(n,a={},...k)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',n);for(const i in a)e.setAttribute(i,a[i]);e.append(...k);return e};
const km=(a,b)=>{const r=Math.PI/180,p=(b[1]-a[1])*r,l=(b[0]-a[0])*r,h=Math.sin(p/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin(l/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const calm=matchMedia('(prefers-reduced-motion:reduce)');

function delivery(el){
  const S=[['Ready to load','Start the trip'],['On the road','Mark as arrived'],['Arrived','Hand it over'],['Handed over','Start again']],T=['08:00','08:20','09:45','10:05'];
  const row=$('[data-row]',el),log=$('[data-log]',el),btn=$('[data-step]',el);let i=0,run=0;
  btn.onclick=()=>{i=(i+1)%4;const id=++run,wait=n=>new Promise(r=>setTimeout(r,calm.matches?0:n));$('[data-phone]',el).textContent=S[i][0];btn.textContent=S[i][1];
    wait(220).then(()=>{if(id!==run)return;const li=document.createElement('li'),s=document.createElement('span');s.textContent='200';li.append(i?`PATCH D-2041 “${S[i][0].toLowerCase()}” `:'GET /deliveries/D-2041 ',s);if(!i)log.replaceChildren();log.prepend(li);while(log.children.length>3)log.lastChild.remove();return wait(320)})
    .then(()=>{if(id!==run)return;$('[data-web]',el).textContent=S[i][0];$('[data-time]',el).textContent=T[i];row.classList.add('hot');setTimeout(()=>row.classList.remove('hot'),420)})}}

function track(el){
  const C=[['Jakarta',106.83,-6.2],['Cirebon',108.55,-6.72],['Semarang',110.42,-6.98],['Surabaya',112.75,-7.26]],P=C.map(c=>[(c[1]-105)*38,(-5.7-c[2])*38]);
  const d='M'+P.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L');const way=$('[data-way]',el),done=$('[data-done]',el),truck=$('[data-truck]',el),inp=$('input',el),push=$('[data-push] span',el),where=$('[data-where]',el);way.setAttribute('d',d);done.setAttribute('d',d);
  P.forEach((p,i)=>$('[data-stops]',el).append(svg('circle',{cx:p[0],cy:p[1],r:3.4,fill:'#fff',stroke:'#12141a','stroke-width':1.6}),svg('text',{x:p[0]+(i===3?4:0),y:p[1]+(i%2?-10:20),'text-anchor':'middle'},C[i][0])));
  const leg=[0];for(let i=1;i<4;i++)leg[i]=leg[i-1]+km(C[i-1].slice(1),C[i].slice(1));const all=leg[3];let last=0;
  const draw=()=>{const k=inp.value/100,at=k*all;let i=0;while(i<2&&at>=leg[i+1])i++;const f=(at-leg[i])/(leg[i+1]-leg[i]);const x=P[i][0]+(P[i+1][0]-P[i][0])*f,y=P[i][1]+(P[i+1][1]-P[i][1])*f;truck.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const L=P.slice(1).map((p,j)=>Math.hypot(p[0]-P[j][0],p[1]-P[j][1])),sum=L.reduce((a,b)=>a+b),run=L.slice(0,i).reduce((a,b)=>a+b,0)+L[i]*f;done.setAttribute('stroke-dasharray',`${run/sum} 2`);done.style.opacity=k?1:0;inp.style.setProperty('--v',inp.value+'%');
    const near=C[f>.5?i+1:i][0],left=Math.round((all-at)/5)*5;where.textContent=k===0?'Leaving Jakarta':k===1?'Arrived in Surabaya':`Near ${near}, about ${left} km to go`;inp.setAttribute('aria-valuetext',where.textContent);
    const m=k===1?3:i;if(m!==last){last=m;push.textContent=['Picked up in Jakarta','Passed Cirebon','Passed Semarang','Delivered in Surabaya'][m];const b=push.parentNode;b.classList.add('new');b.offsetWidth;b.classList.remove('new')}};
  inp.oninput=draw;draw()}

function towers(el){
  const T=[['Dili',125.57,-8.57],['Baucau',126.44,-8.5],['Same',125.66,-9.0],['Suai',125.26,-9.31],['Viqueque',126.36,-8.86],['Lospalos',126.99,-8.52],['Maliana',125.21,-8.98],['Manatuto',126.01,-8.53],['Oecusse',124.36,-9.23]];
  const X=c=>(c-123.9)*110,Y=c=>(-8-c)*110,map=$('[data-map]',el),pin=$('[data-pin]',el),link=$('[data-link]',el),bars=[...$('[data-bars]',el).children];bars.forEach((b,i)=>b.style.setProperty('--i',i));
  const M=T.map(t=>{const g=svg('g',{transform:`translate(${X(t[1]).toFixed(1)} ${Y(t[2]).toFixed(1)})`});const p=svg('path',{class:'mast',d:'M0 6V-5M-3.500 6 0-5l3.500 11M-4-8a5.500 5.500 0 0 0 0 7M4-8a5.500 5.500 0 0 1 0 7'.replace(/(\.\d)00/g,'$1')});g.append(p);$('[data-towers]',el).append(g);return p});
  let x=214,y=84,off=null;
  const draw=()=>{x=Math.min(376,Math.max(12,x));y=Math.min(170,Math.max(30,y));pin.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);const here=[x/110+123.9,-8-y/110];let n=0,b=1e9;T.forEach((t,i)=>{const d=km(here,[t[1],t[2]]);if(d<b){b=d;n=i}});
    M.forEach((m,i)=>m.classList.toggle('on',i===n));tell('tower',{i:n%5});link.setAttribute('d',`M${x.toFixed(1)} ${y.toFixed(1)}L${X(T[n][1]).toFixed(1)} ${(Y(T[n][2])+4).toFixed(1)}`);const s=b<9?4:b<20?3:b<36?2:b<60?1:0;bars.forEach((e,i)=>e.classList.toggle('on',i<s));
    $('[data-tower]',el).textContent=`Nearest tower: ${T[n][0]}`;$('[data-dist]',el).textContent=`${b.toFixed(0)} km away, ${['no signal','weak signal','fair signal','good signal','full signal'][s]}`;pin.setAttribute('aria-valuenow',s);pin.setAttribute('aria-valuetext',`${T[n][0]}, ${b.toFixed(0)} kilometres away, ${s} of 4 bars`)};
  const pt=e=>{const r=map.getBoundingClientRect();return[(e.clientX-r.left)/r.width*388,(e.clientY-r.top)/r.height*176]};
  map.onpointerdown=e=>{if(off)return;const[a,b]=pt(e);const on=pin.contains(e.target);if(!on){x=a;y=b+4}off=[a-x,b-y];map.setPointerCapture(e.pointerId);pin.classList.add('held');draw()};
  map.onpointermove=e=>{if(!off)return;const[a,b]=pt(e);x=a-off[0];y=b-off[1];draw()};map.onpointerup=map.onpointercancel=()=>{off=null;pin.classList.remove('held')};
  pin.onkeydown=e=>{const k={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];if(!k)return;e.preventDefault();x+=k[0];y+=k[1];draw()};draw()}

function till(el){
  const D=[['Kopi susu',18000],['Teh tarik',15000],['Nasi goreng',28000],['Pisang goreng',12000]],rp=n=>'Rp '+n.toLocaleString('id-ID'),bill=$('[data-bill]',el),out=$('[data-total]',el),pay=$('[data-pay]',el),note=$('[data-note]',el);const q=[0,0,0,0];let shown=0,no=1042,raf=0;
  const roll=to=>{cancelAnimationFrame(raf);if(calm.matches){shown=to;out.textContent=rp(to);return}const from=shown,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/220),e=1-(1-k)**4;shown=Math.round((from+(to-from)*e)/500)*500;if(k===1)shown=to;out.textContent=rp(shown);if(k<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
  const draw=()=>{const sum=D.reduce((a,d,i)=>a+d[1]*q[i],0);bill.replaceChildren(...D.flatMap((d,i)=>{if(!q[i])return[];const li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('span');a.textContent=`${q[i]} × ${d[0]}`;b.textContent=(d[1]*q[i]).toLocaleString('id-ID');li.append(a,b);return[li]}));pay.disabled=!sum;roll(sum)};
  D.forEach((d,i)=>{const b=document.createElement('button');b.type='button';b.className='dish';const s=document.createElement('span');s.textContent=rp(d[1]);b.append(d[0],s);b.onclick=()=>{q[i]=Math.min(99,q[i]+1);note.textContent='Tap again to add one more.';draw()};$('[data-menu]',el).append(b)});
  pay.onclick=()=>{q.fill(0);note.textContent=`Order ${no++} paid and sent to the shop’s backend.`;draw();$('.dish',el).focus({preventScroll:true})}}

const tell=(type,detail)=>dispatchEvent(new CustomEvent('scene',{detail:{type,...detail}}));
// four checks; each one also closes on the truck in the workshop
function inspect(el){
  const box=[...el.querySelectorAll('[data-check]')],sign=$('[data-sign]',el),note=$('[data-note]',el);let done=false;
  const N=['Four','Three','Two','One'];const draw=()=>{const n=box.filter(b=>b.checked).length;sign.disabled=n<4;note.textContent=n<4?`${N[n]} ${n===3?'check':'checks'} to go.`:'All four pass. The report is ready to sign.'};
  box.forEach((b,i)=>b.onchange=()=>{if(done){done=false;el.classList.remove('signed');sign.textContent='Sign the report'}tell('check',{i,on:b.checked});draw()});
  sign.onclick=()=>{done=!done;el.classList.toggle('signed',done);if(done){sign.textContent='Start again';note.textContent='Signed. This truck can go on to the terminal for its site test.'}else{sign.textContent='Sign the report';box.forEach((b,i)=>{b.checked=false;tell('check',{i,on:false})});draw();box[0].focus({preventScroll:true})}}}

// a handover without signal: it is saved on the phone first and leaves once the switch is on
function handover(el){
  const net=$('[data-net]',el),label=$('[data-net-label]',el),qr=$('[data-qr]',el),step=$('[data-step]',el),note=$('[data-note]',el),cells=[...el.querySelectorAll('[data-cell]')];let stage=0,on=false,run=0;
  let s=77;const eye=(x,y)=>[[0,0,7,1],[0,6,7,1],[0,1,1,5],[6,1,1,5],[2,2,3,3]].map(([a,b,w,h])=>svg('rect',{x:x+a,y:y+b,width:w,height:h}));qr.append(...eye(0,0),...eye(14,0),...eye(0,14));for(let y=0;y<21;y++)for(let x=0;x<21;x++){if(x<8&&y<8||x>12&&y<8||x<8&&y>12)continue;s=(s*16807)%2147483647;if(s%100<47)qr.append(svg('rect',{x,y,width:1.02,height:1.02}))}
  const say=()=>{note.textContent=stage===0?'The truck crew has read its seals.':stage===1?'The ship’s crew scans this from the driver’s phone.':on?'Sent to the office. Both sides match.':'Both sides match. Saved on this phone until there’s a signal.'};
  const draw=()=>{qr.classList.toggle('on',stage===1);step.textContent=['Show the QR code','Scan it on the ship','Start again'][stage];say()};
  step.onclick=()=>{stage=(stage+1)%3;const id=++run;if(stage===2)cells.forEach((c,i)=>setTimeout(()=>{if(id!==run)return;c.textContent=`A-221${7+i}`;c.classList.add('ok')},calm.matches?0:140*i));else if(!stage)cells.forEach(c=>{c.textContent='Not read';c.classList.remove('ok')});draw()};
  net.onclick=()=>{on=!on;net.setAttribute('aria-checked',on);label.textContent=on?'Back in range':'None, at sea';say()};draw()}

export default()=>{const all={delivery,track,towers,till,inspect,handover};document.querySelectorAll('[data-demo]').forEach(e=>all[e.dataset.demo](e))}

// The building: where each floor stands on the page, the camera that looks straight at it, and the colour that runs out of the yellow shirt.
import {FLOORS,HX,HZ} from './floors.js';
const down=e=>{let y=0;while(e){y+=e.offsetTop;e=e.offsetParent}return y},REACH=4.7,GROUND=.06,TIME=1.7,HALL=4.9;
export function building(){
  const box=document.querySelector('.lift');if(!box)return null;
  const bar=document.querySelector('.floors'),links=[...bar.querySelectorAll('a')],F=[...box.querySelectorAll('.fl')].map((el,i)=>({el,h:FLOORS[i][3],p:-1,r:-1,done:false}));
  let W=0,H=0,C=0,wide=true,m=1,f=1,cx=.5,base=0,now=-1;
  const Y=y=>GROUND+(base-y)/m;
  // one metre in the rooms is --m pixels on the page, so a room and its text can share a line
  function measure(w,h,c,side){W=w;H=h;C=c;wide=side;m=wide?Math.min(C*.183,W*.122):Math.min(W/4.7,C*.27);f=wide?5.2*m/C:Math.max(.60,5.2*m/C);cx=wide?.6825:.5;box.style.setProperty('--m',m.toFixed(2)+'px');
    for(const q of F){q.top=down(q.el);const t=q.el.offsetHeight;q.low=q.top+t;q.line=wide?q.low-.40*m-Math.max(0,t-(q.h+.42)*m)/2:q.top+Math.min(q.h,HALL)*m}
    base=F.at(-1).low;const top=down(box);
    return{s0:top-H,s1:base-.64*H,top,v:-1/m,cover:(1-cx)*W/m<REACH&&(wide||cx*W/m<REACH),stand:{y:F.map(q=>Y(q.line)),top:F.map(q=>Y(q.top)),low:F.map(q=>Y(q.low))}}}
  const cam=s=>({x:HX+(wide?0:.12),y:GROUND+(base-(s+C*.5))/m,d:-(HZ+f*C/m),yaw:0,pitch:0,cx,hy:.5,f});
  // the page beside a room is paper too, and a copy in colour is uncovered over it in step with the room
  const dry=(q,on)=>q.el.classList.toggle('dry',on);
  function finish(q){q.done=true;q.r=1e3;q.wet?.remove();q.wet=null;dry(q,false)}
  function start(q,me){q.p=0;const w=q.wet=document.createElement('div');w.className='wet';w.inert=true;w.setAttribute('aria-hidden','true');w.append(q.el.querySelector('.t').cloneNode(true));for(const e of w.querySelectorAll('*'))for(const a of['id','aria-labelledby','role','data-t'])e.removeAttribute(a);q.el.append(w);
    q.at=[cx*W+me[0]*m,q.line-me[1]*m-q.top,me[2]];const left=wide?cx*W/m:REACH,y=Y(q.line)+me[1];
    q.far=Math.hypot(Math.max(left+me[0],REACH-me[0]),Math.max(y-Y(q.low),Math.max(Y(q.top),Y(q.line)+q.h)-y),Math.max(-me[2],(q.h>5?9.9:6.4)+me[2]))}
  function flood(dt,s,mid){for(const[i,q]of F.entries()){if(q.done)continue;const me=mid[i];if(!me)continue;
      if(q.p<0){if(q.low-s<.05*H){finish(q);continue}if(q.line-q.h*m*.5-s>.78*H)continue;start(q,me)}
      q.p+=dt/TIME;if(q.p>=1){finish(q);continue}const k=q.p<.5?4*q.p**3:1-(2-2*q.p)**3/2;q.r=.28+(q.far-.28)*k;
      q.wet.style.clipPath=`circle(${(Math.sqrt(Math.max(0,q.r**2-q.at[2]**2))*m).toFixed(1)}px at ${q.at[0].toFixed(1)}px ${q.at[1].toFixed(1)}px)`}
    return F.map(q=>q.done?1e3:q.r)}
  const settle=()=>F.forEach(q=>q.p>=0&&!q.done&&finish(q));
  function buttons(s,on){bar.classList.toggle('on',on);let k=0;F.forEach((q,i)=>{if(q.top<s+H*.5)k=i});if(k===now)return;now=k;bar.style.setProperty('--at',k);links.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}
  // an answer given while the colour is still running has to be seen, so the colour arrives at once
  for(const q of F)q.el.addEventListener('click',()=>q.p>=0&&!q.done&&finish(q));
  // a floor is met with its room in the middle of the screen; on a phone the room starts under the two bars
  const target=el=>{const q=F.find(q=>q.el===el);return q&&(wide?q.line-q.h*m*.5-H*.5:q.top-122)};
  return{measure,cam,flood,settle,buttons,target,paper:on=>F.forEach(q=>dry(q,on&&!q.done)),all:()=>F.forEach(finish)}}

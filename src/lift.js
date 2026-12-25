// The building: where each floor stands on the page, the camera that looks straight at it, and which floor the visitor is on.
import {FLOORS,HX,HZ} from './floors.js';
const down=e=>{let y=0;while(e){y+=e.offsetTop;e=e.offsetParent}return y},REACH=4.7,GROUND=.06,HALL=4.9;
export function building(){
  const box=document.querySelector('.lift');if(!box)return null;
  const bar=document.querySelector('.floors'),links=[...bar.querySelectorAll('a')],F=[...box.querySelectorAll('.fl')].map((el,i)=>({el,h:FLOORS[i][1],on:0}));
  let W=0,H=0,C=0,wide=true,m=1,f=1,cx=.5,hy=.5,base=0,now=-1,held=null;
  const Y=y=>GROUND+(base-y)/m;
  // one metre in the rooms is --m pixels on the page, so a room and its text can share a line
  function measure(w,h,c,side){W=w;H=h;C=c;wide=side;m=wide?Math.min(C*.183,W*.122):Math.min(W/4.7,C*.27);f=wide?5.2*m/C:Math.max(.60,5.2*m/C);cx=wide?.6825:.5;hy=wide?.5:Math.min(.5,(122+1.65*m)/C);box.style.setProperty('--m',m.toFixed(2)+'px');
    for(const q of F){q.top=down(q.el);const t=q.el.offsetHeight;q.low=q.top+t;q.line=wide?q.low-.40*m-Math.max(0,t-(q.h+.42)*m)/2:q.top+Math.min(q.h,HALL)*m}
    base=F.at(-1).low;const top=down(box);
    return{s0:top-H,s1:base-.64*H,top,v:-1/m,cover:(1-cx)*W/m<REACH&&(wide||cx*W/m<REACH),stand:{wide,left:cx*W/m+.6,right:(1-cx)*W/m,open:(cx*W-box.offsetWidth)/m,tower:Y(top),y:F.map(q=>Y(q.line)),top:F.map(q=>Y(q.top)),low:F.map(q=>Y(q.low))}}}
  const cam=s=>({x:HX+(wide?0:.12),y:GROUND+(base-(s+C*hy))/m,d:-(HZ+f*C/m),yaw:0,pitch:0,cx,hy,f});
  // each floor: 0 not reached, 1 its lights may come on, 2 already passed, so they are simply on
  function reached(s){for(const q of F){if(q.low-s<.05*H)q.on=2;else if(!q.on&&q.line-q.h*m*.5-s<.86*H)q.on=1}return F.map(q=>q.on)}
  // the floor in the middle of the screen, or the one where a button was just pressed, until the page moves on
  F.forEach((q,i)=>q.el.addEventListener('click',e=>{if(e.target.closest('button')){held={i,s:scrollY};q.on||=1}}));
  function buttons(s,on){bar.classList.toggle('on',on);let k=0;F.forEach((q,i)=>{if(q.top<s+H*.5)k=i});if(held)Math.abs(s-held.s)<H*.12?k=held.i:held=null;if(k!==now){now=k;bar.style.setProperty('--at',k);links.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}return k}
  // a room whose job is done keeps its mark filled, also when the visitor tries another answer afterwards
  addEventListener('scene',({detail:d})=>{if(d.type==='done'){links[d.i].classList.add('done');links[d.i].querySelector('.mark .sr').hidden=false}});
  // the words of a floor come in once, when it does
  const eye=new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){e.target.classList.add('met');eye.unobserve(e.target)}},{rootMargin:'0px 0px -12% 0px'});for(const q of F)eye.observe(q.el);
  // a floor is met with its room in the middle of the screen; on a phone the room starts under the two bars
  const target=el=>{const q=F.find(q=>q.el===el);return q&&(wide?q.line-q.h*m*.5-H*.5:q.top-122)};
  // the words stand on the wall in the picture; once the camera turns away from it they take a wall of their own along
  let away=false;const leave=on=>{if(on===away)return false;box.classList.toggle('away',away=on);return true};
  return{measure,cam,reached,buttons,target,leave}}

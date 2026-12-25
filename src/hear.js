// The Sound button. The page is silent until it is pressed, on every visit. What makes the sound is only fetched then.
export function hear(btn,{brief}){
  const AC=window.AudioContext||window.webkitAudioContext,none={frame(){},hush(){}};if(!btn||!AC)return none;btn.hidden=false;
  let ctx=null,E=null,place=null,on=false,last=null,seen=0,speed=0,ringing=0,again=0;
  const may=()=>on&&E&&!document.hidden&&!brief();
  // it plays only while the button is on, the page is in front and the 30-second version is closed
  const settle=()=>{clearTimeout(again);if(!ctx)return;if(may()){ctx.resume();E.level(1)}else{E?.level(0);again=setTimeout(()=>!may()&&ctx.suspend(),450)}};
  const show=v=>{on=v;btn.setAttribute('aria-pressed',v)};
  btn.onclick=async()=>{show(!on);if(!on){E?.cue('off');settle();return}
    // the browser only allows sound that starts inside the press itself, so this part cannot wait for anything
    try{if(!ctx){ctx=new AC();if(navigator.audioSession)navigator.audioSession.type='ambient'}ctx.resume();
      if(!E){const m=await import('./sound.js');E=m.engine(ctx,ctx.destination);place=m.place;const rest=()=>E.warm()&&(window.requestIdleCallback||(f=>setTimeout(f,60)))(rest);rest();setInterval(()=>may()&&E.tick(),120)}
      if(!on)return;settle();E.cue('on');last&&scene()}
    catch{show(false);btn.hidden=true}};
  const scene=()=>E.scene(place(last,speed));
  document.addEventListener('visibilitychange',settle);
  const say=(n,o,wait=0)=>{if(may())E.cue(n,o,ctx.currentTime+.004+wait)};
  addEventListener('scene',({detail:d})=>{const{type,i,v}=d;
    if(type==='light')say('light',{i});else if(type==='alarm'){if(++ringing<40)say('alarm',{v:ringing>3?.45:1})}
    else if(type==='job'){if(v<0)return;if(i===1){if(v===1){say('run');say('applause',{},2.5)}}else if(i===4){if(v>2){say('row',{n:v-3});if(v===5)say('right',{i},1.15)}}else if(d.ok){if(i===5)say('calm');say('right',{i})}else say('wrong')}
    else if(['push','bars','copy','dish','pay','honk','telolet'].includes(type))say(type,d)});
  return{hush:settle,off(){if(on){show(false);settle()}},frame(o,now=performance.now()){const dt=(now-seen)/1000;if(last&&dt<.06)return;if(last){const v=Math.abs(o.d-last.d)/Math.max(dt,.016);speed+=((o.lock||last.lock?0:Math.min(v,60))-speed)*Math.min(1,dt*4)}seen=now;last={d:o.d,y:o.y,t:o.t,lock:o.lock,here:o.here};if(may())scene()}}}

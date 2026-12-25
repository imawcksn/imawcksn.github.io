// Every sound on the page is made here by the browser, out of noise and a few tones. There is no recording and nothing to download.
// All times are times of the audio context.
const NAMES=['street','wind','room','murmur','typing','workshop','sea','night','hum','belt','signal','cups','birds','truck'];
// bronze, tuned like a slendro gamelan: five steps of about the same size, in hundredths of a semitone above the lowest note
const SCALE=[0,231,474,717,955],ROOT=277;
// how much each place and each answer is turned down, in decibels, so that a place stays in the background and an answer is just clear of it
const TRIM={street:-18.3,wind:-15.5,room:-22.1,murmur:-19.8,typing:-4.9,workshop:-12.8,sea:-13.3,night:-4.5,hum:-19.9,belt:-2.9,signal:0.2,cups:2.3,birds:1.2,truck:-20.7,
  on:-4,off:3,light:-8,right:-11,wrong:-3,run:-5,applause:-9.5,row:-6,alarm:-5,calm:-2.5,copy:-8,dish:-2,pay:-5,push:4,bars:-6,honk:0,telolet:2},db=v=>10**(v/20);
const PI=Math.PI,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{const k=cl((v-a)/(b-a));return k*k*(3-2*k)},near=(x,a,b,e)=>ss(a-e,a,x)*(1-ss(b,b+e,x));
const BELL=Float32Array.from({length:48},(_,i)=>{const x=(i/47-.5)*5.2;return i===0||i===47?0:Math.exp(-x*x)});

/* what can be heard where the camera is. d metres along the road, y its height, t the time of day (0 sunset, 1 night, 2 morning), lock 1 inside the building, here the floor */
export function place(o,speed=0){const{d,t,y}=o,inn=o.lock||0,out=1-inn,h=inn>.4?o.here:-1,high=ss(5,28,y)*out,home=d<120?1:0;
  return{inn,street:(home?near(d,-90,122,26)*(1-.45*high):near(d,872,1100,34)*.62*(1-.5*high))*(1-.72*inn),wind:Math.max(high*.75,near(d,690,850,40)*.4*out),room:inn,
    murmur:Math.max(inn*([.42,1,.42,.34,0,.0,.34][h]||0),near(d,874,915,18)*.55),typing:inn*([0,0,0,0,.9,.7,0][h]||0),workshop:near(d,178,258,24),sea:near(d,296,424,40),
    night:out*ss(.45,.85,t)*(1-ss(1.55,1.85,t))*(1-.75*near(d,566,626,24)),hum:Math.max(near(d,486,520,16)*.6,near(d,562,628,18)),belt:near(d,562,628,18),signal:near(d,694,800,30),cups:near(d,878,912,14),birds:out*ss(1.62,1.9,t),
    truck:out*(1-.8*high)*(.22+.78*cl(speed/34))}}

export function engine(ctx,to){
  let seed=20261;const R=(a=1,b)=>{seed=seed*16807%2147483647;const v=seed/2147483647;return b===undefined?v*a:a+v*(b-a)},pick=l=>l[Math.floor(R()*l.length)];
  /* small parts */
  const gain=(v,...n)=>{const g=ctx.createGain();g.gain.value=v;n.forEach(k=>g.connect(k));return g},filt=(type,f,q,n)=>{const k=ctx.createBiquadFilter();k.type=type;k.frequency.value=f;k.Q.value=q;k.connect(n);return k},side=(p,n)=>{const k=ctx.createStereoPanner();k.pan.value=p;k.connect(n);return k};
  const osc=(type,f,n,t,end)=>{const k=ctx.createOscillator();k.type=type;k.frequency.value=f;k.connect(n);k.start(t);if(end)k.stop(end);return k};
  const buffer=(sec,ch,rate,fn)=>{const b=ctx.createBuffer(ch,Math.floor(sec*rate),rate);for(let c=0;c<ch;c++)fn(b.getChannelData(c),c,b);return b};
  const play=(b,n,t,{rate=1,loop=false,off=0,end}={})=>{const s=ctx.createBufferSource();s.buffer=b;s.loop=loop;s.playbackRate.value=rate;s.connect(n);s.start(t,off);if(end)s.stop(end);return s};
  const fade=(g,t,a,peak,d)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setTargetAtTime(0,t+a,d/3.5)};
  /* the way out: a limiter, so nothing can ever be louder than intended */
  const post=gain(.71,to),lim=ctx.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=4;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.18;lim.connect(post);
  const master=gain(0,lim),hall=ctx.createConvolver(),wet=gain(.9,master);hall.connect(wet);
  hall.buffer=buffer(2.3,2,ctx.sampleRate,d=>{let low=0;for(let i=0;i<d.length;i++){const t=i/ctx.sampleRate;low+=(R(-1,1)-low)*Math.max(.12,.75-t*.5);d[i]=low*Math.exp(-t*3.1)*(t<.012?t/.012:1)}});
  const fx=gain(1,master),far=gain(1,hall),outside=filt('lowpass',16000,.3,master),inside=gain(1,master);

  /* noise, looped without a seam */
  const loop=(sec,fn)=>buffer(sec,2,ctx.sampleRate,d=>{const n=d.length,f=Math.floor(ctx.sampleRate*.4),a=new Float32Array(n+f);fn(a);let m=0;for(let i=0;i<n;i++){d[i]=i<f?a[i]*Math.sqrt(i/f)+a[n+i]*Math.sqrt(1-i/f):a[i];m+=d[i]*d[i]}m=.22/Math.sqrt(m/n);for(let i=0;i<n;i++)d[i]*=m});
  const lazy=[],once=fn=>{let v;const get=()=>v??=fn();lazy.push(get);return get};
  const pink=once(()=>loop(6.1,a=>{let b0=0,b1=0,b2=0;for(let i=0;i<a.length;i++){const w=R(-1,1);b0=.99765*b0+w*.0990460;b1=.96300*b1+w*.2965164;b2=.57000*b2+w*1.0526913;a[i]=b0+b1+b2+w*.1848}}));
  const brown=once(()=>loop(7.3,a=>{let b=0;for(let i=0;i<a.length;i++){b=(b+.02*R(-1,1))/1.02;a[i]=b}}));
  const noise=(b,n,t)=>play(b(),n,t,{loop:true,off:R(5)});
  /* short sounds that are worked out once */
  const LO=22050,one=(sec,fn)=>buffer(sec,1,LO,d=>{fn(d);const n=Math.min(60,d.length);for(let i=0;i<n;i++)d[d.length-1-i]*=i/n});
  const keys=[0,1,2,3].map(k=>one(.05,d=>{let a=0,b=0;const f=1500+k*420;for(let i=0;i<d.length;i++){const t=i/LO,w=R(-1,1)*Math.exp(-t*330);a+=2*PI*f/LO*(b);b+=2*PI*f/LO*(w-a)-b*.35;d[i]=a*.8+.35*Math.sin(2*PI*(165+k*14)*t)*Math.exp(-t*130)}}));
  const claps=[0,1,2,3,4,5].map(k=>one(.09,d=>{let a=0,b=0;const f=950+k*170;for(let i=0;i<d.length;i++){const t=i/LO,w=R(-1,1)*(Math.exp(-t*190)+.35*Math.exp(-t*62));a+=2*PI*f/LO*b;b+=2*PI*f/LO*(w-a)-b*.42;d[i]=a*.75+w*.10}}));
  const applause=(people,sec,small)=>{const b=ctx.createBuffer(2,Math.floor((sec+1.2)*LO),LO),L=b.getChannelData(0),Q=b.getChannelData(1);for(let p=0;p<people;p++){const x=R(.12,.88),v=R(.35,1)/(small?1.5:3.4),src=claps[p%6].getChannelData(0),gap=1/R(3.3,4.7);let t=R(small?.18:.55);const end=sec*(small?R(.8,1):R(.5,1));
      while(t<end){const s=Math.floor((t+R(-.012,.012))*LO),k=v*Math.min(1,t/.35+.3)*(1-ss(end-.7,end,t)*.7)*R(.7,1);for(let i=0;i<src.length&&s+i<L.length;i++)if(s+i>=0){L[s+i]+=src[i]*k*(1-x);Q[s+i]+=src[i]*k*x}t+=gap*R(.92,1.08)}}return b};
  /* people talking further off: voices without words */
  const talk=once(()=>buffer(7.7,2,11025,(d,c)=>{const n=d.length,rate=11025;for(let v=0;v<6;v++){const f0=[112,128,196,146,214,102][v],F=[[600,1050],[420,1700],[330,900],[700,1300],[480,1500]];let ph=0,on=0,left=0,amp=0,f=F[0],p=[0,0,0,0],lvl=0,tune=1,to=1,near=c===(v%2)?1:.45;
      for(let i=0;i<n;i++){if(left--<=0){on=R()<.76?1:0;left=Math.floor(rate*(on?R(.09,.24):R(.12,.7)));f=pick(F);to=R(.86,1.2);lvl=R(.4,1)}amp+=((on?lvl:0)-amp)*.006;tune+=(to-tune)*.0012;ph+=f0*tune/rate;ph-=Math.floor(ph);const s=(ph<.4?Math.sin(PI*ph/.4)**2:0)-.2;for(let k=0;k<2;k++){const w=2*PI*f[k]/rate,j=k*2;p[j]+=w*p[j+1];p[j+1]+=w*(s-p[j])-p[j+1]*(k?.22:.16)}d[i]+=(p[0]+p[2]*.5)*amp*near*.12*Math.min(1,i/900,(n-i)/900)}}}));
  /* three insects, each with a beat of its own, that fit the loop exactly */
  const crickets=once(()=>buffer(6,2,22050,(d,c)=>{for(const[f,n,x,k,len]of[[4350,10,.2,3,.026],[3820,7,.85,4,.034],[5100,13,.6,2,.018]])for(let q=0;q<n;q++)for(let j=0;j<k;j++){const s=Math.floor((q/n*6+.05+j*len*1.65)*22050),m=Math.floor(len*22050);for(let i=0;i<m&&s+i<d.length;i++)d[s+i]+=Math.sin(2*PI*f*i/22050)*Math.sin(PI*i/m)**2*(c?x:1-x)*.16}}));

  // where the answer that is being made goes: near, and into the room around it
  let mix=fx,wide=far;
  /* the notes. A note is a number of steps up the scale */
  const hz=n=>{const o=Math.floor(n/5);return ROOT*2**(o+SCALE[n-o*5]/1200)};
  const send=(p,w=.3)=>{const n=side(p,mix);const k=gain(w,wide);n.connect(k);const g=gain(1,n);return g};
  const partials=(t,f,list,n,v)=>{for(const[r,a,d,atk=.002]of list){if(f*r>9500)continue;const g=gain(0,n);fade(g,t,atk,a*v,d);osc('sine',f*r,g,t,t+d*1.9+.05)}};
  function strike(t,n,v=1,{p=0,short=1}={}){const o=send(p,.34);partials(t,hz(n),[[1,.34,2.3*short],[1.0085,.24,2.1*short],[2.76,.13,.95*short],[5.40,.055,.42*short],[8.93,.022,.18*short]],o,v);tap(t,.16*v,900,o)}
  const tap=(t,v,f,n,len=.03)=>{const g=gain(0,n);g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t,len/3);play(pink(),filt('bandpass',f,.9,g),t,{off:R(5),end:t+len*3})};
  const click=(t,v=1,rate=1,p=0)=>play(pick(keys),gain(v,side(p,mix)),t,{rate});
  const knock=(t,f,v,p=0,w=.12)=>{const o=send(p,w),g=gain(0,o);fade(g,t,.002,.5*v,.11);const k=osc('sine',f*1.5,g,t,t+.3);k.frequency.setTargetAtTime(f,t,.012);tap(t,.30*v,f*6,o,.022)};
  const whoosh=(t,len,f0,f1,v,p0=0,p1=0,n=mix)=>{const s=ctx.createStereoPanner();s.pan.setValueAtTime(p0,t);s.pan.linearRampToValueAtTime(p1,t+len);s.connect(n);const g=gain(0,s);g.gain.setValueCurveAtTime(BELL.map(k=>k*v),t,len);const b=filt('bandpass',f0,.8,g);b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+len);play(pink(),b,t,{off:R(3),end:t+len});return{s,g}};
  const metal=(t,f,v,p,w=.5,k=1)=>{const o=send(p,w);partials(t,f,[[1,.16,.34*k],[2.31,.12,.26*k],[3.74,.08,.15*k],[5.17,.04,.09*k]],o,v)};
  const horn=(t,notes,len,v,cut=1500,p=0,w=.35)=>{const g=gain(0,send(p,w));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.022);g.gain.setValueAtTime(v,t+Math.max(.03,len-.05));g.gain.linearRampToValueAtTime(0,t+len);const b=filt('lowpass',cut,.8,g);for(const f of notes)for(const c of[.997,1.004]){const k=osc('sawtooth',f*c*.97,gain(.5/notes.length,b),t,t+len+.02);k.frequency.setTargetAtTime(f*c,t,.012)}};

  // how much of a place comes back as echo. It hangs behind the volume of that place, so it leaves with it
  const ECHO={murmur:.5,workshop:.5,belt:.35,signal:.4,cups:.4,birds:.25};
  /* the places. Each one is a layer that is only built when it is first needed */
  const now=()=>ctx.currentTime,L={};
  const LAYERS={
    street:[()=>outside,(g,t)=>{noise(brown,filt('lowpass',330,.4,gain(.62,g)),t);noise(pink,filt('bandpass',720,.5,gain(.055,g)),t)},(t,g)=>{const bike=R()<.62,len=bike?R(1.5,2.3):R(2.4,3.6),a=pick([-1,1]),v=R(.35,1);const w=whoosh(t,len,bike?1300:820,bike?560:420,(bike?.10:.22)*v,-.85*a,.85*a,g);
        if(bike){const f=R(92,150),h=gain(0,w.s);h.gain.setValueCurveAtTime(BELL.map(k=>k*.05*v),t,len);const b=filt('lowpass',760,1.1,h);for(const c of[1,.503]){const k=osc('sawtooth',f*c*1.07,b,t,t+len);k.frequency.setTargetAtTime(f*c*.93,t+len*.42,len*.07)}}return bike?R(1.1,3):R(2.2,4.4)}],
    wind:[()=>outside,(g,t)=>{const k=filt('bandpass',420,.8,gain(.6,g));noise(pink,k,t);L.wind.k=k},(t)=>{L.wind.k.frequency.setTargetAtTime(R(240,640),t,.9);return R(1.2,2.4)}],
    room:[()=>inside,(g,t)=>{noise(brown,filt('lowpass',150,.4,gain(.30,g)),t);noise(pink,filt('lowpass',480,.3,gain(.022,g)),t)}],
    murmur:[()=>inside,(g,t)=>{const k=filt('lowpass',1500,.4,g);play(talk(),k,t,{loop:true,off:R(6)});play(talk(),k,t,{loop:true,rate:.89,off:R(6)})}],
    typing:[()=>inside,()=>{},(t,g,v)=>{const s=side(R(-.3,.3),g);let k=t;for(let i=0,n=Math.floor(R(3,9));i<n;i++){play(pick(keys),gain(R(.25,.5),s),k,{rate:i===n-1?.72:R(.92,1.12)});k+=R(.075,.17)}return k-t+R(.2,.9)}],
    workshop:[()=>outside,(g,t)=>{noise(brown,filt('lowpass',220,.4,gain(.34,g)),t)},(t,g)=>{const u=R(),p=R(-.7,.7),o=side(p,g);if(u<.5)partials(t,R(620,1500),[[1,.10,.4],[2.31,.08,.3],[3.74,.05,.16],[5.2,.02,.1]],o,R(.5,1));else if(u<.78)for(let i=0,n=Math.floor(R(7,13));i<n;i++)play(keys[3],gain(.34,o),t+i*.043,{rate:1.7});else{const q=gain(0,o);fade(q,t,.03,.06,.7);play(pink(),filt('highpass',2600,.5,q),t,{off:R(3),end:t+1.3})}return R(1.1,2.8)}],
    sea:[()=>outside,(g,t)=>{noise(brown,filt('lowpass',260,.4,gain(.40,g)),t);const k=gain(.35,g);noise(pink,filt('lowpass',760,.4,gain(.34,k)),t);const c=gain(0,g);noise(pink,filt('bandpass',2100,.45,gain(.16,c)),t);L.sea.swell=k;L.sea.foam=c;const e=gain(.05,g),am=gain(.6,e);osc('sine',4.1,gain(.4,am.gain),t);for(const[f,a]of[[41,1],[82.6,.7],[123.4,.35]])osc('sine',f,gain(a,am),t)},t=>{const a=R(.7,1.1);L.sea.swell.gain.setTargetAtTime(a,t,.7);L.sea.swell.gain.setTargetAtTime(.32,t+1.9,1.1);L.sea.foam.gain.setTargetAtTime(a*.8,t+.9,.45);L.sea.foam.gain.setTargetAtTime(.04,t+2.1,.8);return R(4.2,6)}],
    night:[()=>outside,(g,t)=>{play(crickets(),gain(.30,g),t,{loop:true});noise(pink,filt('lowpass',420,.3,gain(.05,g)),t)}],
    hum:[()=>inside,(g,t)=>{for(const[f,a]of[[100,.05],[200,.03],[300,.013],[400,.006]])osc('sine',f,gain(a,g),t);noise(brown,filt('lowpass',190,.3,gain(.28,g)),t)}],
    belt:[()=>inside,()=>{},(t,o)=>{for(let i=0;i<8;i++)play(keys[0],gain(i%4?.13:.20,o),t+i*.19,{rate:.5+.03*(i%3)});if(R()<.55){const q=gain(0,side(R(-.6,.6),o));fade(q,t+R(1),.004,.22,.2);osc('sine',R(68,96),q,t,t+1.8)}return 1.52}],
    signal:[()=>outside,()=>{},(t,g)=>{const n=pick([5,7,8,10]),p=R(-.6,.6);for(let i=0;i<4;i++){const q=gain(0,side(i%2?-p:p,g));fade(q,t+i*.38,.012,.085*.5**i,.55);osc('sine',hz(n),q,t+i*.38,t+i*.38+1.1)}return R(2.3,3.6)}],
    cups:[()=>inside,()=>{},(t,g)=>{const o=side(R(-.7,.7),g);for(let i=0,n=pick([1,1,2,3]);i<n;i++)partials(t+i*R(.09,.16),R(2100,3300),[[1,.045,.22],[2.66,.028,.12],[4.3,.01,.06]],o,R(.5,1));return R(1.3,3.4)}],
    birds:[()=>outside,()=>{},(t,g)=>{const p=R(-.85,.85),f=R(2500,4100),o=side(p,g);let k=t;const v=R(.03,.075),kind=R();for(let i=0,n=kind<.35?Math.floor(R(5,9)):Math.floor(R(2,5));i<n;i++){const len=kind<.35?.055:R(.07,.16),q=gain(0,o);q.gain.setValueCurveAtTime(BELL.map(a=>a*v),k,len);const b=osc('sine',f*R(.9,1.15),q,k,k+len);b.frequency.exponentialRampToValueAtTime(f*(kind<.6?R(1.15,1.4):R(.7,.9)),k+len*.8);k+=len+(kind<.35?.022:R(.05,.13))}return k-t+R(.35,1.7)}],
    truck:[()=>outside,(g,t)=>{const b=filt('lowpass',170,.9,gain(.16,g));L.truck.b=b;L.truck.o=[osc('sawtooth',44,b,t),osc('sawtooth',44.6,b,t),osc('sawtooth',22.1,b,t)];noise(pink,filt('bandpass',300,.7,gain(.10,g)),t)}]};
  function layer(name,t){if(L[name])return L[name];const[bus,build]=LAYERS[name],echo=ECHO[name],to=gain(db(TRIM[name]||0),bus(),...echo?[gain(echo,hall)]:[]),g=gain(0,to);L[name]={g,v:0,next:t+R(.2,.8)};build(g,t);return L[name]}
  /* set the places. Changes glide, so nothing clicks */
  function scene(w,t=now()){for(const n of NAMES){const v=w[n]||0;if(v<.004&&!L[n])continue;const l=layer(n,t);if(Math.abs(v-l.v)>.012||v===0&&l.v){if(l.v===0)l.next=Math.max(l.next,t+.1);l.v=v;l.g.gain.setTargetAtTime(v*v*(3-2*v)*.4+v*.6,t,.28)}}
    if(L.truck){const f=36+30*(w.truck||0);if(Math.abs(f-(L.truck.f||0))>.4){L.truck.f=f;L.truck.o.forEach((k,i)=>k.frequency.setTargetAtTime(f*[1,1.013,.5][i],t,.25));L.truck.b.frequency.setTargetAtTime(110+170*(w.truck||0),t,.25)}}
    const c=w.inn>.5?520:16000;if(c!==outside.c){outside.c=c;outside.frequency.setTargetAtTime(c,t,.25)}}
  /* what happens by chance in a place is planned a little ahead */
  function tick(t=now(),ahead=.35){for(const n in L){const l=L[n],each=LAYERS[n][2];if(!each)continue;if(l.next<t)l.next=t+.02;while(l.next<t+ahead){if(l.v>.06)l.next+=each(l.next,l.g,l.v);else l.next+=.5}}}

  /* the answers */
  const chord=(t,n,v=.8)=>{strike(t,n,v*.8,{p:-.2});strike(t+.095,n+2,v*.85,{p:.05});strike(t+.19,n+4,v,{p:.2})};
  const CUES={
    on(t){const f=1174.7;partials(t,f,[[1,.30,1.5],[2.005,.10,.9],[3.01,.05,.5],[4.2,.02,.25]],send(0,.4),.8);tap(t,.06,3000,mix,.012)},
    off(t){click(t,.75,.8)},
    // the lamp switch, and the note of that floor. Every floor further down is one step higher
    light(t,{i=0}={}){click(t,.8,.9,-.1);click(t+.034,.5,1.25,-.1);strike(t+.075,i-1,.62);if(i===1)whoosh(t+1.0,1.1,500,1500,.12,-.4,.4)},
    right(t,{i=0}={}){chord(t+.02,[0,1,1,2,2,3,3][i]);
      if(i===0){small(t+.75,3)}if(i===2){for(const k of[.95,1.2]){whoosh(t+k-.12,.3,900,300,.10,0,0);knock(t+k+.10,95,.5,0,.3)}small(t+1.0,3)}
      if(i===3){for(let k=0;k<8;k++)knock(t+1.9+k*.11,R(190,330),.34,-.25+R(.1),.2);small(t+1.6,2)}if(i===5)small(t+.9,1)},
    // two dull knocks on wood, lower the second time: another number, another shape and another material than a right answer. The upper part is there for phones, which play no bass
    wrong(t){for(const[k,f]of[[0,330],[.18,247]]){knock(t+k,f,.7);partials(t+k,f,[[2.3,.17,.09],[3.9,.08,.05]],send(0,.1),1)}},
    run(t){click(t,.7,1.1);const g=gain(0,send(0,.2));g.gain.setValueCurveAtTime(BELL.map(k=>k*.10),t+.1,2.5);const b=filt('lowpass',420,1,g),k=osc('sawtooth',58,b,t+.1,t+2.6);k.frequency.linearRampToValueAtTime(104,t+1.4);k.frequency.linearRampToValueAtTime(64,t+2.6)},
    applause(t,{people=46,sec=4}={}){const g=gain(.62,mix);g.connect(gain(.45,wide));play(applause(people,sec),g,t);chord(t+.02,1,.7)},
    // five blocks find their place, one after the other, a little higher with every row
    row(t,{n=0}={}){for(let i=0;i<5;i++)knock(t+.42+i*.098,210*2**((n*2+i)/12),.42+.05*i,-.3+.15*i,.2)},
    alarm(t,{v=1}={}){const o=gain(1,mix);o.connect(gain(.25,wide));for(const[k,f]of[[0,622],[.20,494]]){const q=gain(0,o);fade(q,t+k,.012,.105*v,.26);osc('sine',f,q,t+k,t+k+.6);osc('sine',f*2,gain(.18,q),t+k,t+k+.6)}},
    calm(t){const q=gain(0,send(0,.4));fade(q,t,.02,.12,.8);const k=osc('sine',622,q,t,t+1);k.frequency.setTargetAtTime(207,t+.02,.16)},
    copy(t){strike(t,5,.42,{short:.25});strike(t+.085,7,.5,{short:.25})},
    dish(t,{i=0}={}){click(t,.7,1);strike(t+.004,[2,3,4,5][i%4],.22,{short:.18})},
    pay(t){for(let i=0;i<5;i++)click(t+i*.028,.4,1.4);const o=send(.1,.35);for(const[k,f]of[[.17,2093],[.235,2637]])partials(t+k,f,[[1,.13,.9],[2.41,.05,.5],[3.9,.02,.25]],o,1);knock(t+.16,88,.5)},
    push(t){for(const[k,f]of[[0,880],[.10,1175]]){const q=gain(0,send(.2,.2));fade(q,t+k,.006,.10,.16);osc('sine',f,q,t+k,t+k+.4)}},
    bars(t,{n=0}={}){if(n===0)knock(t,140,.4);else strike(t,n+3,.30+.06*n,{short:.3})},
    // two short notes from an air horn, and the tune a holiday coach plays when children ask for it
    honk(t){horn(t,[233,294],.17,.34,1300);horn(t+.25,[233,294],.40,.36,1300)},
    telolet(t,{v=1}={}){const a=[0,5,9,5,0,5,9,12],b=[0,.12,.24,.36,.50,.62,.74,.88];a.forEach((n,i)=>horn(t+b[i],[392*2**(n/12),392*2**((n+[4,4,3,4,4,4,3,5][i])/12)],i===7?.42:.105,.22*v,2600,-.1+.03*i,.4))}};
  const small=(t,n)=>{const g=gain(.55,mix);g.connect(gain(.18,wide));play(applause(n,1.5,true),g,t)};
  const cue=(name,o,t=now()+.004)=>{const make=CUES[name];if(!make)return;const v=db(TRIM[name]);mix=gain(v,fx);wide=gain(v,far);make(Math.max(t,now()),o);mix=fx;wide=far};
  // the longer noises are worked out one at a time while the page has nothing else to do
  const warm=()=>{lazy.pop()?.();return lazy.length>0};
  // up when the button is pressed, quick when it goes off
  const level=(v,t=now())=>{master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(v,t,v>0?.45:.07)};
  return{scene,tick,cue,level,warm}}

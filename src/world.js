import {WebGLRenderer,Scene,PerspectiveCamera,OrthographicCamera,ShaderMaterial,Mesh,InstancedMesh,Points,Group,BufferGeometry,BufferAttribute,InstancedBufferGeometry,InstancedBufferAttribute,PlaneGeometry,DataTexture,RedFormat,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,NearestFilter,WebGLRenderTarget,DepthTexture,UnsignedIntType,CustomBlending,AddEquation,OneFactor,ZeroFactor,OneMinusSrcAlphaFactor,DoubleSide,Matrix4,Vector3,Vector4,DynamicDrawUsage,LinearSRGBColorSpace,CanvasTexture,NoColorSpace,Frustum,Box3,BoxGeometry} from 'three';
import {skyFrag,paintVert,paintFrag,depthVert,depthFrag,glowVert,glowFrag,wireVert,wireFrag,wakeVert,wakeFrag,roomVert,roomFrag} from './glsl.js';
import {light} from './light.js';
import {signs} from './signs.js';
import {tanker,car,bike,bus,boxTruck,lrt,ferry,plane,forklift,mesh} from './rides.js';
import {person,live} from './people.js';
import {Bag,box,quad,unpack,hex} from './kit.js';
import {FLOORS,STONE,HX,HZ} from './floors.js';
import {walls,slide,graph,lint} from './walls.js';
import {open,play} from './acts.js';
import {lum} from './tone.js';
const LAMPS=12,MORNING=-1010,ss=(a,b,v)=>{const k=Math.min(1,Math.max(0,(v-a)/(b-a)));return k*k*(3-2*k)},mod=(a,n)=>((a%n)+n)%n;
// The vehicles that lead the way. Each waits at z0, drives the listed line and stays where its job is done.
const track=pts=>z=>{let i=0;while(i<pts.length-2&&z<pts[i+1][0])i++;const[a,b]=[pts[i],pts[i+1]],k=ss(0,1,(a[0]-z)/(a[0]-b[0]));return a[1]+(b[1]-a[1])*k};
const LEADS=[{make:m=>tanker(m),z0:60,z1:-523,x:track([[60,-1.25],[-203,-1.25],[-222,0],[-501,0],[-523,-11]])},{make:m=>boxTruck(m),z0:-566,z1:-643,x:track([[-566,-5.2],[-580,-5.2],[-600,-1.8],[-643,-1.8]])},{make:m=>car(m,'#eef0f1',.22),z0:-678,z1:-826,x:track([[-678,-5.2],[-694,-1.8],[-808,-1.8],[-826,-5.2]])},{make:m=>bike(m,'#2b6fb0','#f4f5f6'),z0:-866,z1:-905,x:track([[-866,-5.2],[-878,-3.2],[-892,-3.2],[-905,-5.4]])}];
const REACH=4.7,SCREENS={slide,graph,lint};
const ROUTE={home:['rasuna','workshop','harbour','station','hub','dili','waru','beyond'],pertamina:['workshop','harbour','station','hub']};
export function createWorld({canvas,sky,still=false,check=false,onsky,page='home',office:rooms=true,words}){
  const sg=sky.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});let su=null,sp=null;const sx=sg?.getExtension('KHR_parallel_shader_compile');
  if(sg){const c=(t,x)=>{const h=sg.createShader(t);sg.shaderSource(h,x);sg.compileShader(h);return h};sp=sg.createProgram();sg.attachShader(sp,c(sg.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));sg.attachShader(sp,c(sg.FRAGMENT_SHADER,skyFrag));sg.bindAttribLocation(sp,0,'a');sg.linkProgram(sp)}
  const rest=ms=>new Promise(r=>setTimeout(r,ms));
  const skyReady=async()=>{if(!sg)return;while(sx&&!sg.getProgramParameter(sp,sx.COMPLETION_STATUS_KHR))await rest(16);if(!sg.getProgramParameter(sp,sg.LINK_STATUS)){console.error(sg.getProgramInfoLog(sp)||sg.getShaderInfoLog(sg.getAttachedShaders(sp)[1]));return}
    sg.useProgram(sp);sg.bindBuffer(sg.ARRAY_BUFFER,sg.createBuffer());sg.bufferData(sg.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),sg.STATIC_DRAW);sg.enableVertexAttribArray(0);sg.vertexAttribPointer(0,2,sg.FLOAT,false,0,0);su=Object.fromEntries(['uRes','uCam','uLook','uDay','uTime','uK','uSun','uSunK','uNt'].map(k=>[k,sg.getUniformLocation(sp,k)]))};
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});renderer.setClearColor(0,0);renderer.autoClear=false;
  // the shaders write final colours themselves; saying so lets the screen, the mirror and the uploads share one program each
  renderer.outputColorSpace=LinearSRGBColorSpace;renderer.debug.checkShaderErrors=check;
 renderer.info.autoReset=false;
  const scene=new Scene(),cam=new PerspectiveCamera(),mir=new PerspectiveCamera(),sun=new OrthographicCamera(-82,82,46,-46,1,420);cam.rotation.order='YXZ';mir.matrixAutoUpdate=mir.matrixWorldAutoUpdate=false;
  // layers: 0 solid things, 1 ground and water, 2 light effects
  // 3 the office, which casts no shadow and has no reflection
  cam.layers.enable(1);cam.layers.enable(2);cam.layers.enable(3);mir.layers.enable(2);
  const nd=new Uint8Array(64*64);{let s=9;for(let i=0;i<nd.length;i++){s=(s*16807)%2147483647;nd[i]=s%256}}const noise=new DataTexture(nd,64,64,RedFormat);noise.wrapS=noise.wrapT=RepeatWrapping;noise.magFilter=LinearFilter;noise.minFilter=LinearMipmapLinearFilter;noise.generateMipmaps=true;noise.needsUpdate=true;
  const shadow=new WebGLRenderTarget(2048,2048,{depthBuffer:true,generateMipmaps:false,magFilter:NearestFilter,minFilter:NearestFilter});shadow.depthTexture=new DepthTexture(2048,2048,UnsignedIntType);
  const mirror=new WebGLRenderTarget(16,16,{depthBuffer:true,generateMipmaps:false,magFilter:LinearFilter,minFilter:LinearFilter});
  const V=()=>({value:new Vector3()}),U={uShadow:{value:shadow.depthTexture},uNoise:{value:noise},uMir:{value:mirror.texture},uSunM:{value:new Matrix4()},uRes:{value:new Vector3()},uTime:{value:0},uDay:{value:1},uLampOn:{value:0},uEve:{value:.4},uHaze:{value:.006},uFlip:{value:1},uMirOn:{value:1},uShOn:{value:1},uSunC:V(),uUp:V(),uGr:V(),uBk:V(),uSun:V(),uSunK:V(),uNt:{value:0},uK:{value:Array.from({length:5},()=>new Vector3())},
    uLamp:{value:Array.from({length:LAMPS},()=>new Vector4(0,-99,0,.1))},uLampC:{value:Array.from({length:LAMPS},()=>new Vector3())},uRoom:{value:[new Vector4(-226,-280,18.6,-1),new Vector4(-596,-664,25,0)]},uRoomC:{value:[new Vector3(),new Vector3()]},uCamZ:{value:0},uReach:{value:150},uMap:{value:signs()}};
  U.uMap.value.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const mk=d=>new ShaderMaterial({vertexShader:paintVert,fragmentShader:paintFrag,side:DoubleSide,defines:{[d]:1},uniforms:U});
  const mats={solid:mk('SOLID'),gloss:mk('GLOSS'),sign:mk('SIGN'),leaf:mk('LEAF'),ground:mk('GROUND'),water:mk('WATER'),tower:mk('TOWER'),emit:mk('EMIT')};
  const depthMat=new ShaderMaterial({vertexShader:depthVert,fragmentShader:depthFrag,side:DoubleSide,uniforms:{uCamZ:U.uCamZ,uReach:U.uReach}});
  // places arrive one after another, so the first picture does not wait for the rest
  const spots=[];
  function settle(P,dz=0,share){const g=new Group(),fl=new Group();for(const k in P.b){const low=k==='ground'||k==='water',m=share?new Mesh(share[k],mats[k]):new Mesh(unpack(P.b[k]),mats[k]);m.name=k;m.frustumCulled=false;if(low)m.layers.set(1);(low?fl:g).add(m)}g.position.z=fl.position.z=dz;
    const folk=P.folk.map(f=>{const q=person(mats,f.p);q.position.set(...f.at);q.rotation.y=f.ry;q.userData.y0=f.at[1];q.userData.walk=f.walk||0;q.userData.z=f.at[2];q.userData.speed=f.walk?.85:0;q.traverse(o=>o.frustumCulled=false);g.add(q);return q});
    const s={P,g,fl,dz,folk,z0:P.z0+dz,z1:P.z1+dz};scene.add(g,fl);spots.push(s);return s}
  // the yard builds geometry off the main thread; without workers it builds here
  let yard=null;const calls=new Map();try{yard=new Worker(new URL('./yard.js',import.meta.url),{type:'module'});yard.onmessage=e=>{calls.get(e.data.n)?.(e.data);calls.delete(e.data.n)};yard.onerror=()=>{yard=null;for(const[n,f]of calls)here(n).then(f);calls.clear()}}catch{}
  const here=async n=>(await import('./load.js')).load(n),build=n=>yard?new Promise(r=>{calls.set(n,r);yard.postMessage(n)}):here(n);
  const order=ROUTE[page],first=build(order[0]);const geos=s=>Object.fromEntries([...s.g.children,...s.fl.children].filter(m=>m.isMesh).map(m=>[m.name,m.geometry]));
  {const b=new Bag();quad(b,'ground',[[-900,-.5,90],[900,-.5,90],[900,-.5,-1500],[-900,-.5,-1500]],'#4f555c',{z:3,w:0});const m=mesh(b,mats);m.children[0].layers.set(1);m.children[0].frustumCulled=false;scene.add(m);spots.floor=m}
  // the office: seven rooms and a roof, each with its own lamps and height. Heights come from the page, so a room hangs where its text stands
  const raised={value:0},vec=c=>({value:new Vector3(...hex(c))});const led={value:Array.from({length:9},()=>new Vector4(-1e3,0,0,0))},house=page==='home'&&rooms?FLOORS.map(([id,h])=>({id,h,y:0,r:-1,ready:false,k:{},props:{},u:{...U,uRaise:raised,uPa:vec(STONE),uLed:led,uWin:{value:0},uFl:{value:new Vector4(0,0,0,-1)},uAct:{value:new Vector4(0,0,0,0)},uWave:{value:-99},uLit:{value:1},uAmb:{value:new Vector3(.30,.29,.31)},uLamp:{value:Array.from({length:7},()=>new Vector4(0,-99,0,.1))},uLampC:{value:Array.from({length:7},()=>new Vector3())}}})):[];
  let stood=null,bands=[],front=null,sheet=null,roofG=null,said=words;const canvasMap=(c,mip)=>{const t=new CanvasTexture(c);t.colorSpace=NoColorSpace;t.generateMipmaps=!!mip;t.minFilter=mip?LinearMipmapLinearFilter:LinearFilter;t.anisotropy=mip?U.uMap.value.anisotropy:1;return t};
  const own=o=>o.traverse(q=>{q.layers.set(3);q.frustumCulled=false});
  const over={transparent:true,depthWrite:false,blending:CustomBlending,blendEquation:AddEquation,blendSrc:OneFactor,blendDst:OneMinusSrcAlphaFactor,blendSrcAlpha:ZeroFactor,blendDstAlpha:OneFactor},paint=(d,u)=>new ShaderMaterial({vertexShader:roomVert,fragmentShader:roomFrag,side:DoubleSide,defines:{[d]:1},uniforms:u,...(d==='SOFT'?over:{})});
  function raise(P,i){const f=house[i],mk=(d,x)=>paint(d,{...f.u,...x});f.u.uMap={value:sheet};f.u.uWin.value=P.win?1:0;
    const set=f.set={solid:mk('SOLID'),gloss:mk('GLOSS'),sign:mk('SIGN'),emit:mk('EMIT'),soft:mk('SOFT')},g=f.g=new Group();f.P=P;
    for(const k in P.b){const[kind,name]=k.split('_');let m=set[kind];if(kind==='sign'&&name){const s=SCREENS[name](),map=canvasMap(s.canvas);s.draw({},said);renderer.initTexture(map);f.view={s,map,key:''};m=mk('SIGN',{uMap:{value:map}})}const q=new Mesh(unpack(P.b[k]),m);q.name=k;q.renderOrder=kind==='soft'?1:0;if(name)f.props[name==='far'||kind==='sign'?name:k]=q;g.add(q)}
    open(f,{wire:k=>{const m=wire(k);scene.remove(m);m.visible=true;return m}});own(g);scene.add(g);return f}
  // the building itself: stone between the rooms, and on a wide screen the wall the words stand on, a ledge above each floor, a dark frame around each room and plants that hang over it
  function facade(vine,planter){const block=(g,seed,c)=>{const n=g.attributes.position.count;g.setAttribute('color',new BufferAttribute(new Float32Array(Array.from({length:n},()=>c).flat()),3));g.setAttribute('auxq',new BufferAttribute(new Int16Array(Array.from({length:n},()=>[2048,seed*2048,0,0]).flat()),4));g.setAttribute('pivq',new BufferAttribute(new Int16Array(n*4),4));return g};
    const G=block(new BoxGeometry(2*REACH,1,10).translate(0,.5,-5),4,[1,1,1]),m=paint('EMIT',house[0].u),add=o=>{o.layers.set(3);o.frustumCulled=false;scene.add(o);return o},unit=()=>new BoxGeometry(1,1,1).translate(.5,.5,.5);
    bands=house.map(()=>[0,1].map(()=>add(new Mesh(G,m))));
    front={skin:add(new InstancedMesh(block(unit(),4,[1,1,1]),m,14)),trim:add(new InstancedMesh(block(unit(),6,hex('#5b4037')),m,48)),glass:add(new InstancedMesh(block(unit(),6,hex('#c67a78')),m,32)),vines:add(new InstancedMesh(unpack(vine.b.solid),paint('SOLID',{...house[0].u,uFl:{value:new Vector4(0,0,0,1e6)}}),12))};front.pots=add(new InstancedMesh(unpack(planter.b.solid),front.vines.material,8));front.all=Object.values(front)}
  // boxes given by their two corners, in metres from the middle of the front
  const lay=(I,list)=>{list.forEach(([x0,x1,y0,y1,z0,z1],i)=>I.setMatrixAt(i,m4.makeScale(x1-x0,y1-y0,z1-z0).setPosition(HX+x0,y0,HZ+z0)));I.count=list.length;I.instanceMatrix.needsUpdate=true};
  function dress({y,top,low,wide,left:L,right,open:O,tower}){if(!front)return;top.forEach((t,i)=>led.value[i].x=t);led.value[7].x=wide?tower:-1e3;
    lay(front.skin,wide?[[-L,-O,0,tower,-.3,0],[-L,-REACH,0,top[0]+.86,-10,-.3],[-L,-O,top[0],tower,-3,0],[-L-.1,-O+.12,tower,tower+.13,-3.1,.18],...top.map(t=>[-L-.1,REACH+.1,t-.02,t+.085,-10.1,.16])]:top.map(t=>[-REACH-.1,REACH+.1,t-.02,t+.085,-10.1,.05]));
    // on a phone the page covers the wall between two rooms; from the street it has windows
    const panes=wide?[]:low.flatMap((b,i)=>{const h=y[i]-.33-b,c=b+h*.5;return h<1.6?[]:[-3.3,-1.1,1.1,3.3].map(x=>[x-.62,x+.62,c-.62,c+.62])});lay(front.glass,panes.map(([a,b,c,d])=>[a,b,c,d,-.1,.02]));
    lay(front.trim,[...panes.map(([a,b,c,d])=>[a-.09,b+.09,c-.09,d+.09,-.1,.012]),...house.flatMap((f,i)=>{const a=wide?-O:-REACH,b=y[i],c=b+f.h;return[...(wide?[[a,a+.045,b,c,-.31,.012]]:[]),[a,REACH,c-.045,c+.004,-.08,.02],[a,REACH,b-.05,b+.004,-.05,.035]]})]);
    const V=wide?[[-O+.12,0,1],[right+.05,1,-.9],[-O+.12,2,.9],[-O+.12,3,1.1],[right+.05,4,-1],[-O+.12,5,.8],[-O+.12,6,1]].map(([x,i,s])=>[x,top[i]+.05,s]):[];if(wide)V.push([-O+.10,tower+.1,-.55]);V.forEach(([x,h,s],i)=>front.vines.setMatrixAt(i,m4.makeScale(s,Math.abs(s),Math.abs(s)).setPosition(HX+x,h,HZ+.07)));front.vines.count=V.length;front.vines.instanceMatrix.needsUpdate=true;
    let n=0;if(wide)for(let x=-O-.75;x>-L&&n<8;x-=1.3)front.pots.setMatrixAt(n++,m4.makeRotationY(n%2*Math.PI).setPosition(HX+x,tower+.12,HZ-.35));front.pots.count=n;front.pots.instanceMatrix.needsUpdate=true}
  function stand(p=stood){stood=p;if(!p||!house.length)return;const{y,top,low}=p;dress(p);house.forEach((f,i)=>{const dy=y[i]-f.y;f.y=y[i];if(f.g){f.g.position.set(HX,f.y,HZ);f.u.uFl.value.y+=dy;f.base=f.P.lamps.map((l,j)=>{f.u.uLamp.value[j].set(HX+l.p[0],f.y+l.p[1],HZ+l.p[2],l.r);const k=l.I*1.7;return f.u.uLampC.value[j].set(l.c[0]**1.6*k,l.c[1]**1.6*k,l.c[2]**1.6*k).clone()})}
      if(bands[i]){const[a,b]=bands[i],up=Math.max(.001,top[i]-(f.y+f.h)),dn=Math.max(.001,f.y-.33-low[i]);a.position.set(HX,f.y+f.h-.002,HZ);a.scale.y=up+.004;b.position.set(HX,low[i],HZ);b.scale.y=dn;f.over=i<6&&y[i+1]+house[i+1].h>low[i]-.05}});if(roofG)roofG.position.set(HX,top[0],HZ)}
  const seen=new Frustum(),bx=new Box3(),mv=new Matrix4();
  /* the rooms on the screen. blind is true when no window or street can be seen */
  function office(time,dt){const near=house.length&&st.up>.002&&cam.position.z>HZ-1&&cam.position.z<60;raised.value=st.up;let blind=!!near&&st.lock>=1&&st.cover;if(!near){for(const f of house)if(f.g)f.g.visible=false;for(const p of bands)for(const b of p)b.visible=false;if(front)for(const o of front.all)o.visible=false;if(roofG)roofG.visible=false;return false}
    if(front){for(const o of front.all)o.visible=true;const k=still?1:1-Math.exp(-dt*3.2);led.value.forEach((l,i)=>{const to=i===7?.8:i===st.here||st.lock<1?1:.20;l.y+=(to-l.y)*k})}
    mv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);seen.setFromProjectionMatrix(mv);const far=st.lock<1&&st.y>7;bands.forEach((p,i)=>p.forEach((b,j)=>{b.visible=true;b.scale.z=j&&house[i].over?.03:far?1:.59}));if(roofG){roofG.visible=true;bx.min.set(HX-REACH,roofG.position.y+.1,HZ-10);bx.max.set(HX+REACH,roofG.position.y+7,HZ);if(seen.intersectsBox(bx)){blind=false;for(const q of roofG.userData.glows)glow(HX+q.p[0],roofG.position.y+q.p[1],HZ+q.p[2],...q.c,q.s,q.a*st.up*how(q.blink?'blink':'',0,time))}}
    house.forEach((f,i)=>{if(!f.g){blind=false;return}bx.min.set(HX-REACH,f.y-.34,HZ-10);bx.max.set(HX+REACH,f.y+f.h,HZ);const on=seen.intersectsBox(bx);f.g.visible=on;if(f.props.far)f.props.far.visible=far;
      if(!on){if(st.on[i]===2&&f.p<1&&f.base)f.p=1;return}if(f.P.win)blind=false;
      play(f,{time,dt,still,on:st.on[i]||0,here:st.here===i,J:st.job[i],at:[HX,f.y,HZ],glow,words:said});
      const lit=f.lit*Math.min(1,Math.max(0,f.r/4));if(lit>0)for(const q of f.P.glows)glow(HX+q.p[0],f.y+q.p[1],HZ+q.p[2],...q.c,q.s,q.a*lit)});
    return blind}
  // vehicles that lead
  const blobG=new PlaneGeometry(1,1).rotateX(-Math.PI/2),blobM=new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;varying vec2 v;void main(){vec2 q=smoothstep(1.,.45,abs(v));gl_FragColor=vec4(0.,0.,0.,.72*q.x*q.y);}'});
  const blob=(g,w,l)=>{const m=new Mesh(blobG,blobM);m.scale.set(w,1,l);m.position.y=.035;m.layers.set(2);m.renderOrder=1;g.add(m)};
  const leads=LEADS.map((l,i)=>{const g=l.make(mats);blob(g,[4.2,3.6,3,1.5][i],[13.4,9,6,2.6][i]);scene.add(g);return{...l,g,z:l.z0}});
  const boat=ferry(mats),wakeA={value:0},wake=new Mesh(new PlaneGeometry(26,64).rotateX(-Math.PI/2).rotateY(Math.PI).translate(0,-.22,48),new ShaderMaterial({...over,uniforms:{uNoise:U.uNoise,uTime:U.uTime,uK:U.uK,uA:wakeA},vertexShader:wakeVert,fragmentShader:wakeFrag}));wake.layers.set(3);wake.frustumCulled=false;boat.add(wake);scene.add(boat);
  const jets=[0,1].map(()=>{const g=plane(mats);scene.add(g);return g}),lift=forklift(mats);blob(lift,2,3.4);scene.add(lift);
  const trains=[lrt(mats),lrt(mats)];trains.forEach(t=>scene.add(t));const parked=[boxTruck(mats,'#c4202b'),boxTruck(mats)];parked[0].position.set(-11,0,-676);parked[1].position.set(13.6,0,-588);parked[1].rotation.y=Math.PI;parked.forEach(p=>{blob(p,3.6,9);scene.add(p)});
  // the traffic on Rasuna Said, drawn as instances: [kind, lane x, start, speed, heading]
  const kinds=[car(mats,'#c9ced4',.10),car(mats,'#23262c',.14),car(mats,'#6fb1ea',0,1),car(mats,'#8b1a24',.05),bike(mats),bike(mats,'#e8edf0','#c4202b',1),bus(mats)];
  const flow=[];{let s=3;const r=()=>(s=(s*48271)%2147483647)/2147483647;const lane=(x,n,v,ks,dir)=>{for(let i=0;i<n;i++)flow.push({k:ks[Math.floor(r()*ks.length)],x:x+(r()-.5)*.3,z:(i+r()*.55)/n*260,v:v*(.92+.16*r()),dir})};
    lane(2.25,3,6.5,[6],-1);
    // our side passes the camera on the left; every other one then moves over, a bike in each gap between two cars, all at one speed
    for(let i=0;i<16;i++){const z=i*16.25+r();flow.push({k:[0,1,2,3,0,1,3,2][i%8],x:-8.25,to:i%2?-4.75:-8.25,z,v:4.6,dir:-1});if(i%3)flow.push({k:i%4===1?5:4,x:-6.5,to:i%2?-6.5:-3.05,z:z+8,v:4.6,dir:-1})}
    lane(9.8,3,7.2,[6],1);for(const x of[13.25,16.75,20.25])lane(x,8,5+x*.12,[0,1,2,3,0],1);lane(15,5,8.6,[4,5],1);lane(18.6,5,8.2,[4,4,5],1)}
  // a tap on the tanker or on a bus: it answers with its horn, and its lights blink along, so it can be seen without sound too
  let clock=0,horn=-9,toot=-9,tooted=null;const HORN=u=>u>0&&u<.17||u>.25&&u<.65?1:0,TOOT=u=>u>0&&u<1.3&&(u>.88||(u%.125)<.08)?1:0;
  const under=(px,py,x,z,w,h,a,b)=>{let x0=9,x1=-9,y0=9,y1=-9;for(let i=0;i<8;i++){v3.set(x+(i&1?w:-w),i&2?h:.2,z+(i&4?a:b)).project(cam);if(v3.z>1||v3.z<-1)return false;x0=Math.min(x0,v3.x);x1=Math.max(x1,v3.x);y0=Math.min(y0,v3.y);y1=Math.max(y1,v3.y)}return px>x0&&px<x1&&py>y0&&py<y1};
  function tap(cx,cy,look){const px=cx/innerWidth*2-1,py=1-cy/canvas.clientHeight*2,T=leads[0];if(st.lock>.02||blind)return null;if(T.g.visible&&under(px,py,T.g.position.x,T.z,1.35,3.5,-5,4)){if(!look)horn=clock;return'honk'}
    if(page!=='home'||-st.d<=-190&&-st.d>-932)return null;const base=-st.d<-932?MORNING:0;for(const f of flow){if(f.k!==6)continue;const z=(f.dir<0?30-mod(f.z+f.v*clock,260):-230+mod(f.z+f.v*clock,260))+base,near=-st.d-z;if(near>4&&near<70&&under(px,py,f.x,z,1.25,3.2,-6,6)){if(!look){toot=clock;tooted=f}return'telolet'}}return null}
  // lanes keep one speed, so nobody drives through anybody
  {const by={};for(const f of flow){const k=Math.round(f.x*2);f.v=by[k]??=f.v}}
  const inst=kinds.map((g,i)=>{const n=flow.filter(f=>f.k===i).length;return g.children.filter(m=>m.isMesh).map(m=>{const I=new InstancedMesh(m.geometry,m.material,Math.max(1,n));I.frustumCulled=false;I.instanceMatrix.setUsage(DynamicDrawUsage);scene.add(I);return I})});
  // light effects
  const add={transparent:true,depthWrite:false,blending:CustomBlending,blendEquation:AddEquation,blendSrc:OneFactor,blendDst:OneFactor,blendSrcAlpha:ZeroFactor,blendDstAlpha:OneFactor};
  const NG=1100,gp=new Float32Array(NG*3),gc=new Float32Array(NG*4),gg=new BufferGeometry();gg.setAttribute('position',new BufferAttribute(gp,3).setUsage(DynamicDrawUsage));gg.setAttribute('gc',new BufferAttribute(gc,4).setUsage(DynamicDrawUsage));const uF={value:900};
  const halo=new Points(gg,new ShaderMaterial({...add,uniforms:{uF},vertexShader:glowVert,fragmentShader:glowFrag}));halo.frustumCulled=false;halo.layers.set(2);halo.renderOrder=3;scene.add(halo);
  const wire=kind=>{const m=new Mesh(new PlaneGeometry(1,1),new ShaderMaterial({...add,side:DoubleSide,uniforms:{uC:{value:new Vector3(1,1,1)},uA:{value:1},uKind:{value:kind},uP:{value:0}},vertexShader:wireVert,fragmentShader:wireFrag}));m.layers.set(2);m.renderOrder=4;m.frustumCulled=false;m.visible=false;scene.add(m);return m};
  const seal=k=>{const m=wire(k);m.material.blendDst=OneMinusSrcAlphaFactor;return m};const marks=[[-1.5,1.6,-3.6],[-1.45,2.2,-.6],[0,3.35,1.2],[-1.45,.8,2.9]].map(p=>({p,m:seal(2),k:0,to:0}));let waves=[];
  const NS=70,sp0=new Float32Array(NS*3),sq=new Float32Array(NS*4);for(let i=0;i<NS*4;i++)sq[i]=Math.random();const sparkG=new BufferGeometry();sparkG.setAttribute('position',new BufferAttribute(sp0,3));sparkG.setAttribute('q',new BufferAttribute(sq,4));const sparks=new Points(sparkG,new ShaderMaterial({...add,uniforms:{uTime:U.uTime,uF},vertexShader:'attribute vec4 q;uniform float uTime,uF;varying float a;void main(){float t=fract(uTime*(.9+q.x*.5)+q.y),g=q.z*6.283;vec3 v=vec3(cos(g)*1.7-.6,1.4+q.w*2.6,sin(g)*1.7+.9)*(.5+q.x*.8);vec3 p=v*t+vec3(0.,-4.9*t*t,0.);p.y=max(p.y,-1.85);vec4 w=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*w;gl_PointSize=clamp(.035*uF/-w.z,1.5,9.);a=(1.-t)*step(.35,fract(sin(floor(uTime*24.)*12.9)*43758.5));}',fragmentShader:'precision highp float;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.66,.28)*max(1.-r,0.)*a*2.2,0.);}'}));sparks.frustumCulled=false;sparks.layers.set(2);sparks.visible=false;scene.add(sparks);
  const beam=wire(0);beam.geometry=new PlaneGeometry(1,1,1,1).translate(0,-.5,0);
  const bn=18,bg=new InstancedBufferGeometry();bg.setAttribute('position',new BufferAttribute(new Float32Array([0,0,.5, 0,0,-.35, 1.5,0,-.45, 0,0,.5, -1.5,0,-.45, 0,0,-.35, 0,0,-.2, .22,0,-.95, -.22,0,-.95]),3));bg.setAttribute('q',new InstancedBufferAttribute(new Float32Array(Array.from({length:bn*4},()=>Math.random())),4));bg.instanceCount=bn;
  const birds=new Mesh(bg,new ShaderMaterial({side:DoubleSide,transparent:true,depthWrite:false,uniforms:{uTime:U.uTime,uDay:U.uDay},vertexShader:'attribute vec4 q;uniform float uTime;void main(){float w=uTime*(.13+.08*q.x)+q.y*6.283;float R=11.+15.*q.z;vec3 c=vec3(R*cos(w),14.*q.w+3.*sin(w*2.3+q.x*9.),R*.75*sin(w));float h=-w;vec3 p=position*(.55+.3*q.x);float fl=sin(uTime*(7.+5.*q.y)+q.z*30.)*(.4+.6*step(.0,sin(uTime*.7+q.x*20.)));p.y+=abs(p.x)*fl*.55;float cs=cos(h),sn=sin(h);p=vec3(p.x*cs-p.z*sn,p.y+p.x*.25,p.x*sn+p.z*cs);gl_Position=projectionMatrix*modelViewMatrix*vec4(c+p,1.);}',fragmentShader:'precision highp float;uniform float uDay;void main(){float a=smoothstep(.25,.6,uDay)*.85;gl_FragColor=vec4(vec3(.13,.08,.16)*a,a);}',blending:CustomBlending,blendSrc:OneFactor,blendDst:OneMinusSrcAlphaFactor}));birds.frustumCulled=false;birds.layers.set(2);scene.add(birds);
  // parcels
  const PC=['#c79a63','#d8b27c','#b98a55','#e9e3d6'],crates=PC.map((c,i)=>{const b=new Bag(),w=.30+i*.05,h=.22+.09*(i%3);box(b,'solid',null,-w,w,0,h*2,-w*.9,w*.9,c,{seed:i*.2});box(b,'gloss',null,-.05,.05,0,h*2+.006,-w*.905,w*.905,'#e8d6b0',{});box(b,'solid',null,-w*.7,-w*.2,h*2,h*2+.005,-w*.5,w*.1,'#f6f7f8',{});return b}),NP=11;
  const parcels=[];for(let i=0;i<4;i++)for(const k in crates[i].b){const I=new InstancedMesh(crates[i].geometry(k),mats[k],NP*3);I.frustumCulled=false;I.instanceMatrix.setUsage(DynamicDrawUsage);I.userData.k=i;scene.add(I);parcels.push(I)}

  let W=1,H=1,dpr=1,sk=.5,mirOn=true;const st={x:0,y:1.7,d:0,yaw:0,pitch:0,f:1,cx:.5,hy:.8,t:0,gap:16,r:150,check:[0,0,0,0],links:[1,1,1,1,1],pick:-1,lock:0,up:0,cover:false,on:[],here:-1,job:[]};let blind=false;
  const m4=new Matrix4(),v3=new Vector3(),FL=new Matrix4().makeScale(1,-1,1);let ng=0,L=light(0),reach=150,last=0,frameN=0;const all=[];
  const glow=(x,y,z,r,g,b,s,a)=>{if(ng>=NG||a<=.004)return;gp[ng*3]=x;gp[ng*3+1]=y;gp[ng*3+2]=z;gc[ng*4]=r*a;gc[ng*4+1]=g*a;gc[ng*4+2]=b*a;gc[ng*4+3]=s;ng++};
  const how=(on,k,t)=>on==='lamp'?L.lamp:on==='blink'?(mod(t*.55+k,1)>.55?.35+.65*L.eve:0):1;
  const shine=(g,x,y,z,ry,a,back)=>{const c=Math.cos(ry),s=Math.sin(ry);for(const q of g.userData.lights){const front=q[2]<0,dz=z+(-s*q[0]+c*q[2]);const facing=back?front:!front;glow(x+c*q[0]+s*q[2],y+q[1],dz,q[3],q[4],q[5],q[6]*(facing?1.35:.55),a*(facing?.95:.30))}};
  function step(time,dt){
    const cz=-st.d,base=cz<-932?MORNING:0;ng=0;clock=time;reach=st.r;
    blind=office(time,dt);for(const s of spots){const on=!blind&&cz<s.z0+reach+30&&cz>s.z1-24;s.g.visible=on;s.fl.visible=!blind&&cz<s.z0+700&&cz>s.z1-40;if(!on)continue;
      for(const q of s.P.glows){const z=(q.z??q.p[2])+s.dz,k=ss(.55,1,(reach-(cz-z))/34);if(k<=0||cz<q.p[2]+s.dz-1)continue;glow(q.p[0],q.p[1],q.p[2]+s.dz,...q.c,q.s,q.a*k*how(q.on,q.k||0,time))}
      for(const q of s.folk){const z=q.position.z+s.dz,near=cz-z;q.visible=near>-4&&near<Math.min(64,reach-22);if(!q.visible&&!q.userData.walk)continue;if(q.userData.walk){q.position.z=16-mod(16-(q.userData.z+q.userData.walk*time),128)}live(q,time)}}
    // the one in front
    leads.forEach((l,i)=>{const again=i===0&&cz<-935,z=again?cz-st.gap:Math.min(l.z0,Math.max(l.z1,cz-st.gap)),x=again?-1.25:l.x(z),e=.6,ry=again?0:Math.atan2(-(l.x(z-e)-l.x(z+e)),2*e);let y=0;const sea=i===0&&!again?ss(-351,-357,z)*(1-ss(-486,-492,z)):0;y=1.62*sea;l.g.visible=again||!blind&&cz-z<reach-20&&cz>z-9&&cz>-935;if(!l.g.visible){l.z=z;return}
      const afloat=i===0&&z<-364&&z>-478?1:0;l.g.position.set(x,y+(afloat?.05*Math.sin(time*.9):0)+.004*Math.sin(time*31),z);l.g.rotation.set(afloat*.006*Math.sin(time*.7),ry,i===3?-(l.x(z-1)-l.x(z+1))*.12:0);l.moved=(l.moved||0)+(afloat?0:l.z-z);l.z=z;for(const w of l.g.userData.spin||[])w.rotation.x=-(l.moved/l.g.userData.r);
      shine(l.g,x,y,z,ry,.35+.65*L.lamp+(i===0?2.2*HORN(time-horn):0),ry>1.6)});
    const T=leads[0];{const z=Math.min(-368.6,Math.max(-474,T.z)),y=.05*Math.sin(time*.9);boat.visible=cz<-200&&cz>-480;const v=Math.abs(z-boat.position.z)/Math.max(dt,.001);wakeA.value+=((z>-370?0:.72+.5*Math.min(1,v/9))-wakeA.value)*(still?1:1-Math.exp(-dt*(v>1?2.5:.7)));boat.position.set(0,y,z);boat.rotation.x=.006*Math.sin(time*.7);if(boat.visible)shine(boat,0,y,z,0,1)}
    // Rasuna Said, evening and morning
    const road=!blind&&page==='home'&&(cz>-190||base);for(const g of trains)g.visible=!!road;birds.visible=!!road&&L.day>.2;birds.position.set(6,42,cz-120);
    if(road){trains.forEach((g,i)=>{const d=i?1:-1,z=d<0?190-mod(time*17+170,620):-430+mod(time*15+120,620);g.position.set(6+d*2.15,9.75,z+base);g.rotation.y=i?Math.PI:0;g.visible=!(z<-150&&cz<-96&&!base)&&!(cz<-128&&!base);if(g.visible)shine(g,g.position.x,9.75,g.position.z,g.rotation.y,.9,i)});
      const n=kinds.map(()=>0);for(const f of flow){const z=(f.dir<0?30-mod(f.z+f.v*time,260):-230+mod(f.z+f.v*time,260))+base,near=cz-z;if(near<-6||near>Math.min(178,reach-18))continue;let x=f.x,ry=f.dir>0?Math.PI:0;if(f.to!==undefined&&f.to!==f.x){x+=(f.to-f.x)*ss(11,31,near);const u=(near-11)/20;if(u>0&&u<1)ry=-(f.to-f.x)*6*u*(1-u)/20}m4.makeRotationY(ry).setPosition(x,0,z);for(const I of inst[f.k])I.setMatrixAt(n[f.k],m4);n[f.k]++;shine(kinds[f.k],x,0,z,ry,(.30+.70*L.lamp+(f===tooted?2.2*TOOT(time-toot):0))*(1-ss(110,178,near)),f.dir>0)}
      inst.forEach((a,i)=>a.forEach(I=>{I.count=n[i];I.visible=n[i]>0;I.instanceMatrix.needsUpdate=true}))}else inst.forEach(a=>a.forEach(I=>I.visible=false));
    // workshop
    const shop=cz<-150&&cz>-292;sparks.visible=shop&&reach>cz+262;const we=spots.find(s=>s.P.weld)?.P.weld;if(we)sparks.position.set(...we);
    marks.forEach((q,i)=>{q.to=page==='home'?T.z<-240-i*8:st.check[i];q.k+=(q.to-q.k)*(still?1:1-Math.exp(-dt*7));q.m.visible=shop&&T.z<-222&&cz-T.z<34&&cz>T.z-3&&(page!=='home'||T.z>-288);if(q.m.visible){q.m.position.set(T.g.position.x+q.p[0],q.p[1],T.z+q.p[2]);q.m.quaternion.copy(cam.quaternion);q.m.scale.setScalar(1.0+.12*Math.sin(q.k*3.14));q.m.material.uniforms.uP.value=q.k;const c=q.m.material.uniforms.uC.value;c.set(1,.72,.05).lerp(v3.set(.12,.92,.42),q.k);q.m.material.uniforms.uA.value=.95}});
    // hub
    const hub=cz<-480&&cz>-690;lift.visible=hub;for(const I of parcels)I.visible=hub&&cz<-520;for(const p of parked)p.visible=hub||cz<-600&&cz>-700;
    if(hub){const a=mod(time*.34,2),k=a<1?ss(0,.8,a):1-ss(1,1.8,a);lift.position.set(9.6,0,-612-26*k);lift.rotation.y=a<1?0:0;shine(lift,9.6,0,lift.position.z,0,.8);const belts=[-19,-13,-7.4];for(const I of parcels){for(let j=0;j<3;j++)for(let i=0;i<NP;i++){const u=mod((i*4+I.userData.k)*1.32+j*1.7+time*(j%2?.85:.7),58);m4.makeRotationY(((i*7+I.userData.k*3)%5-2)*.09).setPosition(belts[j]+((i*5+j)%3-1)*.1,.98,-601.5-u);I.setMatrixAt(j*NP+i,m4)}I.instanceMatrix.needsUpdate=true}}
    jets.forEach((g,i)=>{const u=mod(time/15+i*.5,1);g.visible=cz<-470&&cz>-600;if(!g.visible)return;const x=270-540*u,y=92-46*u,z=-735+40*u+i*30;g.position.set(x,y,z);g.rotation.set(0,Math.PI/2-.08,0);g.rotation.order='YXZ';shine(g,x,y,z,g.rotation.y,1,1)});
    // Dili: the towers call out
    const D=spots.find(s=>s.P.masts);if(D){if(!waves.length)waves=D.P.masts.flatMap((p,i)=>[0,1,2].map(j=>({p,i,j,m:wire(1)})));for(const w of waves){const near=cz-w.p[2],up=st.links[w.i],hot=st.pick===w.i,u=mod(time*(up?.30:.9)+w.j/3+w.i*.17,1);w.m.visible=near>4&&near<reach-30&&(up||w.j===0);if(!w.m.visible)continue;w.m.position.set(...w.p);w.m.quaternion.copy(cam.quaternion);w.m.scale.setScalar(up?(hot?34:22):8);w.m.material.uniforms.uP.value=u;w.m.material.uniforms.uC.value.set(...(up?[.35,1,.72]:[1,.25,.15]));w.m.material.uniforms.uA.value=(hot?1.2:.62)*L.eve}}
    // lighthouse
    beam.visible=cz<-300&&cz>-470;if(beam.visible){const a=time*.55;beam.position.set(-74,21,-470);beam.scale.set(16,120,1);beam.rotation.set(0,0,0);beam.quaternion.setFromUnitVectors(v3.set(0,-1,0),new Vector3(Math.cos(a),-.02,Math.sin(a)));beam.material.uniforms.uC.value.set(1,.9,.66);const tx=st.x+74,tz=cz+470,tn=Math.hypot(tx,tz);beam.material.uniforms.uA.value=.34*(1-ss(.72,.97,(Math.cos(a)*tx+Math.sin(a)*tz)/tn))}
    gg.setDrawRange(0,ng);gg.attributes.position.needsUpdate=gg.attributes.gc.needsUpdate=true}
  function lamps(time,cz){all.length=0;const fx=st.x-Math.sin(st.yaw)*10,fz=cz-Math.cos(st.yaw)*13;
    for(const s of spots){if(!s.g.visible)continue;for(const l of s.P.lamps){const z=l.p[2]+s.dz,d=Math.hypot(l.p[0]-fx,(z-fz)*.8,(l.p[1]-3)*.4);if(d<75)all.push([d,l.p[0],l.p[1],z,l.r,l.c,l.I*how(l.on,0,time)*ss(.5,1,(reach-(cz-z))/34)])}const w=s.P.weld;if(w){const f=mod(Math.sin(Math.floor(time*24)*12.9)*43758.5,1)>.35?1:.1;all.push([6,w[0]-.1,w[1]+.1,w[2]+.3,10,[.62,.82,1],3.2*f]);glow(...w,.7,.88,1,3.4*f,.95)}}
    for(const l of leads)if(l.g.visible){const len=l.g.userData.len,ry=l.g.rotation.y,q=len+5;all.push([cz-l.z<40?4:60,l.g.position.x-Math.sin(ry)*q,l.g.position.y+1.1,l.z-Math.cos(ry)*q,13,[1,.90,.70],1.5*(.12+.88*L.lamp)])}
    all.sort((a,b)=>a[0]-b[0]);const edge=all[LAMPS]?.[0]??1e3;for(let i=0;i<LAMPS;i++){const l=all[i];if(!l){U.uLampC.value[i].set(0,0,0);U.uLamp.value[i].set(0,-99,0,.1);continue}U.uLamp.value[i].set(l[1],l[2],l[3],l[4]);const k=l[6]*Math.min(1,Math.max(0,(edge-l[0])/5))*1.7;U.uLampC.value[i].set(l[5][0]**1.6*k,l[5][1]**1.6*k,l[5][2]**1.6*k)}}
  function shade(cz){if(L.day<.012){U.uShOn.value=0;return}U.uShOn.value=1;const c=v3.set(st.x*.4,12,cz-46);const T=164/2048;sun.position.set(0,0,0);sun.up.set(0,1,0);sun.lookAt(-U.uSun.value.x,-U.uSun.value.y,-U.uSun.value.z);sun.updateMatrixWorld();const inv=new Matrix4().copy(sun.matrixWorld).invert(),p=c.clone().applyMatrix4(inv);p.x=Math.round(p.x/T)*T;p.y=Math.round(p.y/T)*T;p.z+=210;p.applyMatrix4(sun.matrixWorld);sun.position.copy(p);sun.updateMatrixWorld();sun.updateProjectionMatrix();sun.matrixWorldInverse.copy(sun.matrixWorld).invert();
    U.uSunM.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);scene.overrideMaterial=depthMat;renderer.setRenderTarget(shadow);renderer.clear();renderer.render(scene,sun);scene.overrideMaterial=null;renderer.setRenderTarget(null)}
  const paintSky=(time,f,cx,hy)=>{if(!su)return;sg.uniform2f(su.uRes,sky.width,sky.height);sg.uniform4f(su.uCam,f*sk,cx*sk,hy*sk,0);sg.uniform2f(su.uLook,st.yaw,st.pitch);sg.uniform1f(su.uDay,L.day);sg.uniform1f(su.uTime,time);sg.uniform3fv(su.uK,L.K);sg.uniform3fv(su.uSun,L.sun);sg.uniform3fv(su.uSunK,L.sunK);sg.uniform1f(su.uNt,L.night);sg.drawArrays(sg.TRIANGLES,0,3)};
  // wait for the graphics card without holding up the page
  const drain=async()=>{const g=renderer.getContext(),f=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush();for(let i=0;i<250;i++){const r=g.clientWaitSync(f,0,0);if(r===g.ALREADY_SIGNALED||r===g.CONDITION_SATISFIED||r===g.WAIT_FAILED)break;await rest(8)}g.deleteSync(f)};
  /* how bright the picture is behind the menu, from left to right, in a strip as high as its words. The strip is fetched from the graphics card a few frames later, so nothing waits for it */
  const row=new Float32Array(96).fill(-1);let pack=null,due=null,px=null;
  function heed(y,now){const g=renderer.getContext(),w=g.drawingBufferWidth,k0=g.drawingBufferHeight/H,rows=Math.max(3,Math.round(13*k0)),n=w*rows*4;
    // the sky is on a canvas of its own: the same colours and the same glow around the sun as in glsl.js, without the clouds
    const above=x=>{const e=(st.hy*H-y)/(st.f*H),o=(x-st.cx)*W/(st.f*H),n=Math.hypot(o,e,1),c=Math.cos(st.yaw),s=Math.sin(st.yaw),u=e/n,q=(a,b)=>ss(a,b,u),g=Math.max(0,((o*c-s)*L.sun[0]+e*L.sun[1]+(-o*s-c)*L.sun[2])/n),k=g**14*.34+g**120*.85,K=L.K;return[0,1,2].map(i=>{let c=K[i];c+=(K[3+i]-c)*q(0,.15);c+=(K[6+i]-c)*q(.12,.30);c+=(K[9+i]-c)*q(.27,.54);return Math.min(1,c+(K[12+i]-c)*q(.5,.95)+L.sunK[i]*k)*255})};
    const read=()=>{for(let i=0;i<row.length;i++){const sky=above((i+.5)/row.length);let a=0,c=0;for(let v=1;v<rows;v+=4)for(let x=Math.floor(i/row.length*w);x<(i+1)/row.length*w;x+=3,c++){const q=(v*w+x)*4,k=1-px[q+3]/255;a+=lum(px[q]+sky[0]*k,px[q+1]+sky[1]*k,px[q+2]+sky[2]*k)}row[i]=a/c}};
    if(px?.length!==n){px=new Uint8Array(n);if(due)g.deleteSync(due.f);due=null}const Y=Math.round((H-y)*k0-rows/2);
    if(now){g.readPixels(0,Y,w,rows,g.RGBA,g.UNSIGNED_BYTE,px);read();return}
    if(due){if(g.clientWaitSync(due.f,0,0)===g.TIMEOUT_EXPIRED)return;g.deleteSync(due.f);due=null;g.bindBuffer(g.PIXEL_PACK_BUFFER,pack);g.getBufferSubData(g.PIXEL_PACK_BUFFER,0,px);g.bindBuffer(g.PIXEL_PACK_BUFFER,null);read()}
    else if(frameN%6===0){pack??=g.createBuffer();g.bindBuffer(g.PIXEL_PACK_BUFFER,pack);g.bufferData(g.PIXEL_PACK_BUFFER,n,g.STREAM_READ);g.readPixels(0,Y,w,rows,g.RGBA,g.UNSIGNED_BYTE,0);g.bindBuffer(g.PIXEL_PACK_BUFFER,null);due={f:g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0)}}}
  const api={state:st,tap,spots,drain,tris:0,heed,
    seen:(x0,x1)=>row[0]<0?[]:row.subarray(Math.max(0,Math.floor(x0/W*row.length)),Math.ceil(x1/W*row.length)),
    ready:(async()=>{const up=skyReady().then(()=>onsky?.());// every program once, on a real shape: compiled side by side, then drawn one at a time, so nothing is left to do once things move
      const warm=new Scene(),had=new Set(),want=(m,g,kind)=>{const k=m.uuid+kind;if(had.has(k))return;had.add(k);const o=kind==='i'?new InstancedMesh(g,m,1):kind==='p'?new Points(g,m):new Mesh(g,m);o.frustumCulled=false;warm.add(o)};
      const small=leads[3].g.children.find(m=>m.isMesh&&m.material===mats.solid).geometry;scene.traverse(o=>{if(o.material)want(o.material,o.geometry.attributes.pivq?small:o.geometry,o.isInstancedMesh?'i':o.isPoints?'p':'m')});for(const m of[...Object.values(mats),depthMat])want(m,small,'m');want(depthMat,small,'i');
      const made=renderer.compileAsync(warm,cam);settle(await first);await Promise.all([made,up]);
      const each=[...warm.children];for(const o of each){warm.children=[o];renderer.render(warm,cam);await drain()}})(),
    // the rest of the route, between frames
    async fill(pause=()=>rest(8),onfloor){
      if(house.length){const warmed=new Set();sheet=canvasMap(walls(said),true);renderer.initTexture(sheet);
        // every new kind of shader once, on a small copy, so the first visit to a room is as smooth as the next
        const heat=async g=>{const w=new Scene();g.traverse(o=>{if(!o.isMesh)return;const k=[Object.keys(o.material.defines||{}),o.isInstancedMesh,!!o.instanceColor,o.material.type,o.material.blendDst].join();if(warmed.has(k))return;warmed.add(k);const q=o.isInstancedMesh?new InstancedMesh(o.geometry,o.material,1):new Mesh(o.geometry,o.material);if(o.instanceColor)q.setColorAt(0,new Vector3(1,1,1));q.frustumCulled=false;w.add(q)});
          if(w.children.length){await renderer.compileAsync(w,cam);const rt=new WebGLRenderTarget(4,4),each=[...w.children];for(const o of each){w.children=[o];renderer.setRenderTarget(rt);renderer.render(w,cam);renderer.setRenderTarget(null);await drain();await pause()}rt.dispose()}};
        facade(await build('vine'),await build('planter'));const top=await build('roof');roofG=new Group();roofG.userData.glows=top.glows;for(const k in top.b)roofG.add(new Mesh(unpack(top.b[k]),paint(k.toUpperCase(),{...house[0].u,uMap:{value:sheet},uLit:{value:1},uFl:{value:new Vector4(0,0,0,1e6)}})));own(roofG);stand();for(const o of[roofG,front.skin,front.vines])await heat(o);await api.touch({g:roofG,fl:new Group()},pause);scene.add(roofG);onfloor?.(-1);
        for(let i=0;i<house.length;i++){const P=await build(house[i].id);await pause();const f=raise(P,i);stand();f.g.visible=false;await heat(f.g);await api.touch({g:f.g,fl:new Group()},pause);onfloor?.(i)}}
      for(const n of order.slice(1)){const P=await build(n);await pause();const s=settle(P,n==='beyond'?MORNING:0);await pause();await api.touch(s,pause)}yard?.terminate();await pause();if(page==='home'){const one=spots[0],m=settle(one.P,MORNING,geos(one));await pause();await api.touch(m,pause)}api.full=true},
    // where the floors stand: {y, top, low} in metres, one number a floor
    stand,
    // the writing on the walls in another language
    say(w){said=w;if(sheet){sheet.image=walls(w);sheet.needsUpdate=true}for(const f of house)if(f.view)f.view.key=''},
    // send a new place to the graphics card before it is needed
    async touch(s,pause){const rt=new WebGLRenderTarget(4,4),list=[];s.g.traverse(m=>m.isMesh&&list.push(m));s.fl.traverse(m=>m.isMesh&&list.push(m));const solo=new Scene(),t=new Mesh(list[0].geometry,mats.solid);t.frustumCulled=false;solo.add(t);let c=0;for(const m of list){t.geometry=m.geometry;renderer.setRenderTarget(rt);renderer.render(solo,cam);renderer.setRenderTarget(null);if(m.geometry.attributes.position.count>8000||++c%12===0){await drain();await pause()}}rt.dispose();await drain()},
    resize(w,h,ratio){W=w;H=h;dpr=ratio;renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);const k=Math.min(.42,560/Math.max(W,H)/1);mirror.setSize(Math.max(2,Math.round(W*k)),Math.max(2,Math.round(H*k)));sk=Math.min(1,(still?1100:620)/Math.max(W,H*.7));sky.width=Math.max(2,Math.round(W*sk));sky.height=Math.max(2,Math.round(H*sk));sg&&sg.viewport(0,0,sky.width,sky.height)},
    mirror(v){mirOn=v},
    project(p){const v=new Vector3(...p).applyMatrix4(cam.matrixWorldInverse),s=st.f*H/Math.max(-v.z,.01);return{x:st.cx*W+v.x*s,y:st.hy*H-v.y*s,s,z:-v.z}},
    render(time,skyToo=true){const dt=Math.min(.1,Math.max(0,time-last));last=time;frameN++;const f=st.f*H,cx=st.cx*W,hy=st.hy*H,n=.25,cz=-st.d;L=light(st.t);renderer.info.reset();
      cam.position.set(st.x,st.y,cz);cam.rotation.set(st.pitch,st.yaw,0);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();cam.projectionMatrix.makePerspective(-cx/f*n,(W-cx)/f*n,hy/f*n,-(H-hy)/f*n,n,1100);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      U.uTime.value=time;U.uDay.value=L.day;U.uLampOn.value=L.lamp;U.uEve.value=L.eve;U.uHaze.value=L.haze;U.uNt.value=L.night;for(let i=0;i<5;i++)U.uK.value[i].fromArray(L.K,i*3);for(const[k,q]of[['uSun','sun'],['uSunC','sunC'],['uSunK','sunK'],['uUp','up'],['uGr','gr'],['uBk','bk']])U[k].value.set(...L[q]);U.uRoomC.value[0].set(.40,.40,.42);U.uRoomC.value[1].set(.50,.55,.62);
      U.uCamZ.value=cz;U.uReach.value=st.r;spots.floor.position.z=cz;step(time,dt);lamps(time,cz);uF.value=f*dpr;const s=renderer.getDrawingBufferSize(v3);U.uRes.value.set(s.x,s.y,0);const rx=U.uRes.value.x,ry=U.uRes.value.y;
      if(!blind&&(still||(st.lock>=1?frameN%24===0:frameN%2)))shade(cz);
      const wet=mirOn&&st.y<30&&!(st.lock>=1&&st.y>2.6);U.uMirOn.value=wet?1:0;if(wet){U.uFlip.value=-1;mir.projectionMatrix.copy(cam.projectionMatrix);mir.projectionMatrixInverse.copy(cam.projectionMatrixInverse);mir.matrixWorldInverse.multiplyMatrices(cam.matrixWorldInverse,FL);mir.matrixWorld.multiplyMatrices(FL,cam.matrixWorld);uF.value=st.f*mirror.height;renderer.setRenderTarget(mirror);renderer.clear();renderer.render(scene,mir);renderer.setRenderTarget(null);uF.value=f*dpr;U.uFlip.value=1}
      U.uRes.value.set(rx,ry,0);renderer.clear();renderer.render(scene,cam);
      if(skyToo&&!blind)paintSky(time,f,cx,hy)},
    sky(o){Object.assign(st,o);L=light(st.t);paintSky(6,st.f*H,st.cx*W,st.hy*H)},

    info:()=>({...renderer.info.render,geo:renderer.info.memory.geometries,prog:renderer.info.programs.length})};
  return api}

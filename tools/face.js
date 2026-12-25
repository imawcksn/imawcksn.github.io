// Imam's figure on its own, for the small picture in the menu and on the 30-second page, and for looking closely at the haircut. ?turn=.5&full
import {WebGLRenderer,Scene,PerspectiveCamera,ShaderMaterial,DoubleSide,Vector3,Vector4,DataTexture,RedFormat,RepeatWrapping,LinearFilter,LinearSRGBColorSpace} from 'three';
import {roomVert,roomFrag} from '../src/glsl.js';
import {person,live} from '../src/people.js';
const Q=new URLSearchParams(location.search),r=new WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(devicePixelRatio);r.setSize(innerWidth,innerHeight);r.outputColorSpace=LinearSRGBColorSpace;r.setClearColor(0,0);document.body.append(r.domElement);
const n=new DataTexture(new Uint8Array(4096).fill(128),64,64,RedFormat);n.wrapS=n.wrapT=RepeatWrapping;n.magFilter=n.minFilter=LinearFilter;n.needsUpdate=true;
const L=[[-1.2,2.6,1.9,[1.5,1.35,1.15]],[1.5,1.9,1.5,[.85,.85,.95]],[0,2.9,-1.2,[.8,.75,.7]]],U={uRaise:{value:1},uCamZ:{value:0},uReach:{value:150},uMap:{value:n},uNoise:{value:n},uFC:{value:new Vector3(1,1,1)},uFl:{value:new Vector4(0,0,0,1e6)},uAmb:{value:new Vector3(.42,.40,.42)},uLamp:{value:Array.from({length:7},(_,i)=>L[i]?new Vector4(L[i][0],L[i][1],L[i][2],9):new Vector4(0,-99,0,.1))},uLampC:{value:Array.from({length:7},(_,i)=>new Vector3(...(L[i]?.[3]||[0,0,0])))}};
const mk=d=>new ShaderMaterial({vertexShader:roomVert,fragmentShader:roomFrag,side:DoubleSide,defines:{[d]:1},uniforms:U}),mats={solid:mk('SOLID'),gloss:mk('GLOSS'),sign:mk('SIGN'),emit:mk('EMIT')};
const g=person(mats,{me:1,skin:0,hair:'fringe',hairC:0,top:'#ffc21a',leg:'#222a3a',k:.31,pose:'stand',act:[[-.05,0,-.08],[-.05,0,.08]]});live(g,0);g.userData.head.rotation.set(0,0,0);g.rotation.y=+(Q.get('turn')||0);const s=new Scene();s.add(g);
const full=Q.has('full'),c=new PerspectiveCamera(full?30:17,innerWidth/innerHeight,.1,20);c.position.set(0,full?1.0:1.60,full?4:1.62);c.lookAt(0,full?.86:1.555,0);r.render(s,c);window.ok=1;

import {BufferGeometry,BufferAttribute,Matrix4,Vector3,BoxGeometry,CylinderGeometry,SphereGeometry,CapsuleGeometry,LatheGeometry,TorusGeometry,Vector2,Quaternion} from 'three';
export const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const UP=new Vector3(0,1,0);
// Vertices for one material, in plain growing buffers: position, normal, colour, aux, uv.
const slot=()=>({n:0,cap:0,p:null,q:null,c:null,a:null,u:null});
function room(t,k){if(t.n+k<=t.cap)return;const cap=Math.max(1024,(t.n+k)*2);for(const[f,w]of[['p',3],['q',3],['c',3],['a',4],['u',2]]){const o=t[f];t[f]=new Float32Array(cap*w);if(o)t[f].set(o)}t.cap=cap}
export class Bag{
  constructor(){this.b={}}
  add(mat,geo,M,color,o={}){
    const g=geo.index?geo.toNonIndexed():geo,P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv?.array,k=P.length/3;
    const t=this.b[mat]??=slot();room(t,k);const c=typeof color==='string'?hex(color):color,{ao=1,seed=0,z=0,w=0}=o;const m=M?M.elements:ID;
    // cofactors of the upper 3x3 carry normals through any scale
    const a=m[0],b=m[1],d=m[2],e=m[4],f=m[5],h=m[6],l=m[8],r=m[9],s=m[10];const n0=f*s-h*r,n1=h*l-e*s,n2=e*r-f*l,n3=d*r-b*s,n4=a*s-d*l,n5=b*l-a*r,n6=b*h-d*f,n7=d*e-a*h,n8=a*f-b*e;const flip=a*n0+b*n1+d*n2<0?-1:1;
    for(let i=0;i<k;i++){const v=t.n++,x=P[i*3],y=P[i*3+1],q=P[i*3+2],X=N[i*3],Y=N[i*3+1],Z=N[i*3+2];
      t.p[v*3]=a*x+e*y+l*q+m[12];t.p[v*3+1]=b*x+f*y+r*q+m[13];t.p[v*3+2]=d*x+h*y+s*q+m[14];
      const nx=(n0*X+n3*Y+n6*Z)*flip,ny=(n1*X+n4*Y+n7*Z)*flip,nz=(n2*X+n5*Y+n8*Z)*flip,L=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);t.q[v*3]=nx*L;t.q[v*3+1]=ny*L;t.q[v*3+2]=nz*L;
      t.c[v*3]=c[0];t.c[v*3+1]=c[1];t.c[v*3+2]=c[2];t.a[v*4]=ao;t.a[v*4+1]=seed;t.a[v*4+2]=z;t.a[v*4+3]=w;if(U){t.u[v*2]=U[i*2];t.u[v*2+1]=U[i*2+1]}}
    return this}
  geometry(mat){const t=this.b[mat];if(!t)return null;const g=new BufferGeometry(),n=t.n;for(const[f,w,k]of[['p',3,'position'],['q',3,'normal'],['c',3,'color'],['a',4,'aux'],['u',2,'uv']])g.setAttribute(k,new BufferAttribute(t[f].slice(0,n*w),w));return g}
}
const ID=new Matrix4().elements;
const made=new Map(),once=(k,f)=>{let g=made.get(k);if(!g){g=f();if(g.index)g=g.toNonIndexed();made.set(k,g)}return g};
export function quad(bag,mat,p,color,o={}){ // counter-clockwise from the visible side
  const [A,B,C]=p;const e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],f=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const L=1/(Math.hypot(...n)||1);n=n.map(v=>v*L);
  const uv=o.uv||UV,t=bag.b[mat]??=slot(),c=typeof color==='string'?hex(color):color;room(t,6);
  for(const i of[0,1,2,0,2,3]){const v=t.n++;t.p.set(p[i],v*3);t.q.set(n,v*3);t.c.set(c,v*3);t.a[v*4]=o.aos?o.aos[i]:o.ao??1;t.a[v*4+1]=o.seed??0;t.a[v*4+2]=o.z??0;t.a[v*4+3]=o.w??0;t.u.set(uv[i],v*2)}}
const UV=[[0,0],[1,0],[1,1],[0,1]];
export const at=(x,y,z,ry=0,sx=1,sy=1,sz=1)=>new Matrix4().compose(new Vector3(x,y,z),new Quaternion().setFromAxisAngle(UP,ry),new Vector3(sx,sy,sz));
const under=(M,L)=>M?new Matrix4().multiplyMatrices(M,L):L;
export function box(bag,mat,M,u0,u1,v0,v1,w0,w1,color,o){bag.add(mat,once('box',()=>new BoxGeometry(1,1,1)),under(M,new Matrix4().makeScale(u1-u0,v1-v0,w1-w0).setPosition((u0+u1)/2,(v0+v1)/2,(w0+w1)/2)),color,o)}
export function rod(bag,mat,M,a,b,r,color,o={},r2=r,seg=8){const A=new Vector3(...a),B=new Vector3(...b),d=B.clone().sub(A),len=d.length(),k=r2/r;const g=once('rod'+seg+'|'+k.toFixed(3),()=>new CylinderGeometry(k,1,1,seg,1));
  bag.add(mat,g,under(M,new Matrix4().compose(A.add(B).multiplyScalar(.5),new Quaternion().setFromUnitVectors(UP,d.normalize()),new Vector3(r,len,r))),color,o)}
export function limb(bag,mat,M,a,b,r,color,o={}){const A=new Vector3(...a),B=new Vector3(...b);const d=B.clone().sub(A);const g=new CapsuleGeometry(r,Math.max(.001,d.length()),4,10);
  const q=new Quaternion().setFromUnitVectors(UP,d.clone().normalize());const L=new Matrix4().compose(A.add(B).multiplyScalar(.5),q,new Vector3(1,1,1));bag.add(mat,g,M?M.clone().multiply(L):L,color,o)}
export function ball(bag,mat,M,c,r,color,o={},s=[1,1,1],seg=14){const t0=o.t0??0,t1=o.t1??Math.PI,g=once(`ball${seg}|${t0}|${t1}`,()=>new SphereGeometry(1,seg,Math.ceil(seg*.7),0,6.2832,t0,t1));
  const L=new Matrix4().makeScale(r*s[0],r*s[1],r*s[2]);if(o.rx)L.premultiply(new Matrix4().makeRotationX(o.rx));L.setPosition(...c);bag.add(mat,g,under(M,L),color,o)}
export function lathe(bag,mat,M,prof,color,o={},seg=16){let g=new LatheGeometry(prof.map(p=>new Vector2(...p)),seg);if(o.flat){g=g.toNonIndexed();g.computeVertexNormals()}bag.add(mat,g,M,color,o)}
export function ring(bag,mat,M,c,R,r,color,o={},arc=6.2832){const g=new TorusGeometry(R,r,6,28,arc);if(o.rx)g.rotateX(o.rx);if(o.ry)g.rotateY(o.ry);if(o.rz)g.rotateZ(o.rz);g.translate(...c);bag.add(mat,g,M,color,o)}

const T=(M,u,v,w)=>new Vector3(u,v,w).applyMatrix4(M).toArray();
export function local(bag,mat,M,p,color,o){quad(bag,mat,p.map(q=>T(M,...q)),color,o)}
// A wall in its own u (along), v (up), w (out) space, with real openings cut into it.
export function wall(bag,M,o){const{w,h,color,mat='plaster',seed=0,holes=[],wear=1}=o;
  const us=[...new Set([0,w,...holes.flatMap(q=>[q.u,q.u+q.w])])].sort((a,b)=>a-b),vs=[...new Set([0,.9,h-1.2,h,...holes.flatMap(q=>[q.v,q.v+q.h])])].filter(v=>v>=0&&v<=h).sort((a,b)=>a-b);
  const ao=v=>Math.min(v<.9?.58+.42*v/.9:1,v>h-1.2?1-.5*(v-h+1.2)/1.2:1);
  for(let i=0;i<us.length-1;i++)for(let j=0;j<vs.length-1;j++){const cu=(us[i]+us[i+1])/2,cv=(vs[j]+vs[j+1])/2;if(holes.some(q=>cu>q.u&&cu<q.u+q.w&&cv>q.v&&cv<q.v+q.h))continue;
    local(bag,mat,M,[[us[i],vs[j],0],[us[i+1],vs[j],0],[us[i+1],vs[j+1],0],[us[i],vs[j+1],0]],color,{seed,z:wear,aos:[ao(vs[j]),ao(vs[j]),ao(vs[j+1]),ao(vs[j+1])]})}}
export function windowAt(bag,M,q,o={}){const{u,v,w,h}=q;const{trim='#ead9b8',frame='#e9dcc3',reveal='#cdb894',shutter,on=.5,seed=Math.random(),rows=3,flowers,casing=true,open=1}=o;const D=.24;
  local(bag,'plaster',M,[[u,v,-D],[u,v+h,-D],[u,v+h,0],[u,v,0]].reverse(),reveal,{ao:.7,z:0});local(bag,'plaster',M,[[u+w,v,-D],[u+w,v+h,-D],[u+w,v+h,0],[u+w,v,0]],reveal,{ao:.7,z:0});
  local(bag,'plaster',M,[[u,v+h,-D],[u+w,v+h,-D],[u+w,v+h,0],[u,v+h,0]],reveal,{ao:.45,z:0});
  local(bag,'glass',M,[[u,v,-D+.03],[u+w,v,-D+.03],[u+w,v+h,-D+.03],[u,v+h,-D+.03]],'#223',{seed,z:on});
  const f=.055,a=-D+.03,b=-D+.10;const B=(x0,x1,y0,y1,c=frame,w0=a,w1=b)=>box(bag,'wood',M,x0,x1,y0,y1,w0,w1,c,{ao:.92,seed});
  B(u,u+f,v,v+h);B(u+w-f,u+w,v,v+h);B(u,u+w,v,v+f);B(u,u+w,v+h-f,v+h);B(u+w/2-f*.55,u+w/2+f*.55,v,v+h);for(let i=1;i<rows;i++)B(u,u+w,v+h*i/rows-.018,v+h*i/rows+.018);
  if(casing){const c=.11;const C=(x0,x1,y0,y1)=>box(bag,'plaster',M,x0,x1,y0,y1,0,.035,trim,{seed,z:.2,ao:1});C(u-c,u,v-.02,v+h+c);C(u+w,u+w+c,v-.02,v+h+c);C(u,u+w,v+h,v+h+c)}
  box(bag,'plaster',M,u-.15,u+w+.15,v-.09,v,-.05,.13,trim,{seed,z:.2});
  if(shutter)for(const s of[-1,1]){const sw=w/2;const x0=s<0?u-.12-sw:u+w+.12;box(bag,'wood',M,x0,x0+sw,v-.01,v+h+.03,.05,.09,shutter,{seed,z:Math.round(h*11),ao:.95});
    for(const y of[v+.02,v+h*.5,v+h-.07])box(bag,'wood',M,x0,x0+sw,y,y+.07,.085,.105,shutter,{seed});for(const x of[x0,x0+sw-.06])box(bag,'wood',M,x,x+.06,v,v+h+.02,.085,.105,shutter,{seed})}
  if(flowers){box(bag,'wood',M,u-.05,u+w+.05,v-.02,v+.17,.02,.24,'#3b2a24',{});let r=seed*99;const R=()=>(r=(r*16807+11)%2147483647,(r%1000)/1000);
    for(let i=0;i<30*w;i++){const x=u+R()*w,y=v+.18+R()*.2;ball(bag,'flat',M,[x,y,.06+R()*.2],.035+R()*.04,R()<.5?flowers[Math.floor(R()*flowers.length)]:['#3f6b3a','#587f3f','#2f5433'][i%3],{w:.6,seed:R()},[1,.85,1],6)}}}
export function lantern(bag,M,p,out=.75){const [u,v]=p;const I='#17181f';const m=M;box(bag,'flat',m,u-.05,u+.05,v-.05,v+.55,0,.05,I,{w:.5});
  rod(bag,'flat',m,[u,v+.42,.03],[u,v+.52,out],.018,I,{w:.8});ring(bag,'flat',m,[u,v+.27,.17],.15,.012,I,{ry:Math.PI/2,w:.5},4.7);rod(bag,'flat',m,[u,v+.05,.03],[u,v+.44,out*.62],.013,I,{w:.5});rod(bag,'flat',m,[u,v+.52,out],[u,v+.40,out],.012,I,{});
  const L=m.clone().multiply(new Matrix4().makeTranslation(u,v-.16,out));
  lathe(bag,'flat',L,[[.02,.56],[.05,.54],[.045,.50],[.17,.40],[.19,.37],[.16,.36]],I,{flat:1,w:1},6);lathe(bag,'emit',L,[[.142,.36],[.095,0]],'#ffd58a',{flat:1,z:0,w:1.25},6);lathe(bag,'flat',L,[[.11,.01],[.105,-.03],[.03,-.06],[.012,-.11],[0,-.12]],I,{flat:1},6);
  for(let i=0;i<6;i++){const a=i/6*6.2832+.0;rod(bag,'flat',L,[Math.sin(a)*.147,.365,Math.cos(a)*.147],[Math.sin(a)*.1,-.005,Math.cos(a)*.1],.009,I,{},.009,4)}
  return new Vector3(u,v+.02,out).applyMatrix4(M)}

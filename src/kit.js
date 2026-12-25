import {BufferGeometry,BufferAttribute,Matrix4,Vector3,BoxGeometry,CylinderGeometry,SphereGeometry,CapsuleGeometry,LatheGeometry,TorusGeometry,ExtrudeGeometry,Shape,Vector2,Quaternion} from 'three';
export const hex=h=>(h.length===4?[1,2,3].map(i=>h[i]+h[i]):[1,3,5].map(i=>h.slice(i,i+2))).map(v=>parseInt(v,16)/255);
const UP=new Vector3(0,1,0);
// Vertices for one material, in plain growing buffers: position, normal, colour, aux, uv.
const slot=()=>({n:0,cap:0,p:null,q:null,c:null,a:null,u:null,r:null,i:new Uint32Array(1536),k:0});
const faces=(t,l)=>{if(t.k+l.length>t.i.length){const o=t.i;t.i=new Uint32Array((t.k+l.length)*2);t.i.set(o)}for(let j=0;j<l.length;j++)t.i[t.k++]=l[j]+t.base};const F=[['p',3,'position'],['q',3,'normal'],['c',3,'color'],['a',4,'aux'],['u',2,'uv'],['r',4,'piv']];
function room(t,k){if(t.n+k<=t.cap)return;const cap=Math.max(1024,(t.n+k)*2);for(const[f,w]of F){const o=t[f];t[f]=new Float32Array(cap*w);if(o)t[f].set(o)}t.cap=cap}
export class Bag{
  constructor(){this.b={};this.P=[1e6,0,0,-1e6]}
  // where the next pieces stand: z of the object, its place in the queue (0..1), its foot, and the camera z at which it leaves again
  rise(z,j=0,y=0,out=-1e6){this.P=[z,j,y,out];return this}
  // the same four numbers for a room: the point a piece moves around, how it moves (see roomVert) and its own rhythm, 0 to 1
  pin(x=0,y=0,z=0,kind=0,beat=0){this.P=[x*256,y*.25,z*8,(kind+beat*.99)*256];return this}
  add(mat,geo,M,color,o={}){
    const g=geo,P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv?.array,k=P.length/3;
    const t=this.b[mat]??=slot();room(t,k);t.base=t.n;faces(t,g.index?g.index.array:Uint32Array.from({length:k},(_,i)=>i));const c=typeof color==='string'?hex(color):color,{ao=1,seed=0,z=0,w=0}=o;const m=M?M.elements:ID;
    // cofactors of the upper 3x3 carry normals through any scale
    const a=m[0],b=m[1],d=m[2],e=m[4],f=m[5],h=m[6],l=m[8],r=m[9],s=m[10];const n0=f*s-h*r,n1=h*l-e*s,n2=e*r-f*l,n3=d*r-b*s,n4=a*s-d*l,n5=b*l-a*r,n6=b*h-d*f,n7=d*e-a*h,n8=a*f-b*e;const flip=a*n0+b*n1+d*n2<0?-1:1;
    for(let i=0;i<k;i++){const v=t.n++,x=P[i*3],y=P[i*3+1],q=P[i*3+2],X=N[i*3],Y=N[i*3+1],Z=N[i*3+2];
      t.p[v*3]=a*x+e*y+l*q+m[12];t.p[v*3+1]=b*x+f*y+r*q+m[13];t.p[v*3+2]=d*x+h*y+s*q+m[14];
      const nx=(n0*X+n3*Y+n6*Z)*flip,ny=(n1*X+n4*Y+n7*Z)*flip,nz=(n2*X+n5*Y+n8*Z)*flip,L=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);t.q[v*3]=nx*L;t.q[v*3+1]=ny*L;t.q[v*3+2]=nz*L;
      t.c[v*3]=c[0];t.c[v*3+1]=c[1];t.c[v*3+2]=c[2];t.a[v*4]=ao;t.a[v*4+1]=seed;t.a[v*4+2]=z;t.a[v*4+3]=w;t.r.set(this.P,v*4);if(U){t.u[v*2]=U[i*2];t.u[v*2+1]=U[i*2+1]}}
    return this}
  // small types: 44 bytes a corner instead of 76, and corners are shared
  pack(mat){const t=this.b[mat],n=t.n,i8=(s,m,T)=>{const o=new T(n*4);for(let v=0;v<n;v++)for(let j=0;j<3;j++)o[v*4+j]=Math.round(s[v*3+j]*m);return o},i16=(s,m)=>{const o=new Int16Array(n*4);for(let j=0;j<n*4;j++)o[j]=Math.max(-32767,Math.min(32767,Math.round(s[j]*m[j&3])));return o};
    return{position:t.p.slice(0,n*3),normal:i8(t.q,127,Int8Array),color:i8(t.c,255,Uint8Array),auxq:i16(t.a,[2048,2048,2048,2048]),pivq:i16(t.r,[8,8192,256,8]),uv:t.u.slice(0,n*2),index:n<65536?Uint16Array.from(t.i.subarray(0,t.k)):t.i.slice(0,t.k)}}
  geometry(mat){return this.b[mat]?unpack(this.pack(mat)):null}
}
export function unpack(k){const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(k.position,3));g.setAttribute('normal',new BufferAttribute(k.normal,4,true));g.setAttribute('color',new BufferAttribute(k.color,4,true));g.setAttribute('auxq',new BufferAttribute(k.auxq,4));g.setAttribute('pivq',new BufferAttribute(k.pivq,4));g.setAttribute('uv',new BufferAttribute(k.uv,2));g.setIndex(new BufferAttribute(k.index,1));return g}
const ID=new Matrix4().elements;
const made=new Map(),once=(k,f)=>{let g=made.get(k);if(!g){g=f();made.set(k,g)}return g};
export function quad(bag,mat,p,color,o={}){ // counter-clockwise from the visible side
  const [A,B,C]=p;const e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],f=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const L=1/(Math.hypot(...n)||1);n=n.map(v=>v*L);
  const uv=o.uv||UV,t=bag.b[mat]??=slot(),c=typeof color==='string'?hex(color):color;room(t,4);t.base=t.n;faces(t,SQ);
  for(let i=0;i<4;i++){const v=t.n++;t.p.set(p[i],v*3);t.q.set(n,v*3);t.c.set(c,v*3);t.a[v*4]=o.aos?o.aos[i]:o.ao??1;t.a[v*4+1]=o.seed??0;t.a[v*4+2]=o.z??0;t.a[v*4+3]=o.w??0;t.u.set(uv[i],v*2);t.r.set(bag.P,v*4)}}
const UV=[[0,0],[1,0],[1,1],[0,1]],SQ=[0,1,2,0,2,3];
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

const T=(M,u,v,w)=>M?new Vector3(u,v,w).applyMatrix4(M).toArray():[u,v,w];
export function local(bag,mat,M,p,color,o){quad(bag,mat,p.map(q=>T(M,...q)),color,o)}
// A side profile (forward, up) pulled across the width, with softened edges: cabs, car bodies, trains.
export function slab(bag,mat,M,pts,x0,x1,color,o={},b=.05){const g=new ExtrudeGeometry(new Shape(pts.map(p=>new Vector2(...p))),{depth:Math.max(.001,x1-x0-2*b),bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:2,curveSegments:6});g.translate(0,0,x0+b);
  bag.add(mat,g,under(M,FWD),color,o)}
const FWD=new Matrix4().set(0,0,1,0, 0,1,0,0, -1,0,0,0, 0,0,0,1);
// A tube with a superellipse section along z. uvOf(side,along 0..1,up 0..1) places a livery on it.
export function tube(bag,mat,M,{cx=0,cy,hw,hh,z0,z1,n=2.6,cap=.18,seg=40,rows,color,uvOf,o={}}){const pt=(a,k)=>{const c=Math.cos(a),s=Math.sin(a);return[cx+Math.sign(c)*Math.abs(c)**(2/n)*hw*k,cy+Math.sign(s)*Math.abs(s)**(2/n)*hh*k]};
  const R=rows||[[z0,.90],[z0+cap*.35,.965],[z0+cap,1],[z1-cap,1],[z1-cap*.35,.965],[z1,.90]];
  for(let i=0;i<R.length-1;i++)for(let j=0;j<seg;j++){const a=j/seg*6.28319,b=(j+1)/seg*6.28319,P=[pt(a,R[i][1]),pt(b,R[i][1]),pt(b,R[i+1][1]),pt(a,R[i+1][1])],z=[R[i][0],R[i][0],R[i+1][0],R[i+1][0]];const q=P.map((p,k)=>[p[0],p[1],z[k]]);
    const m=(a+b)/2,side=Math.cos(m)>=0?1:-1,up=q=>{const v=(q[1]-cy)/hh;return Math.asin(Math.max(-1,Math.min(1,v)))/3.14159+.5};
    const t=bag.b[mat]??=slot();room(t,4);t.base=t.n;faces(t,SQ);const nr=k=>{const A=k===0||k===3?a:b,c=Math.cos(A),s=Math.sin(A);const x=Math.sign(c)*Math.abs(c)**(2-2/n)/hw,y=Math.sign(s)*Math.abs(s)**(2-2/n)/hh,l=Math.hypot(x,y)||1;return[x/l,y/l,0]};
    const c=typeof color==='string'?hex(color):color;for(let k=0;k<4;k++){const v=t.n++;const e=M?T3(M,q[k]):q[k],N=M?D3(M,nr(k)):nr(k);t.p.set(e,v*3);t.q.set(N,v*3);t.c.set(c,v*3);t.a.set([o.ao??(.55+.45*Math.min(1,(up(q[k])+.25))),o.seed??0,o.z??0,o.w??0],v*4);t.u.set(uvOf?uvOf(side,(z[k]-z0)/(z1-z0),up(q[k])):[0,0],v*2);t.r.set(bag.P,v*4)}}}
const T3=(M,p)=>new Vector3(...p).applyMatrix4(M).toArray(),D3=(M,p)=>new Vector3(...p).transformDirection(M).toArray();
export function disc(bag,mat,M,c,rx,ry,color,o={},n=2.6,seg=36,dir=1){for(let j=0;j<seg;j++){const f=a=>{const x=Math.cos(a),y=Math.sin(a);return[c[0]+Math.sign(x)*Math.abs(x)**(2/n)*rx,c[1]+Math.sign(y)*Math.abs(y)**(2/n)*ry,c[2]]};const a=f(j/seg*6.28319),b=f((j+1)/seg*6.28319);local(bag,mat,M,dir>0?[c,a,b,b]:[c,b,a,a],color,o)}}

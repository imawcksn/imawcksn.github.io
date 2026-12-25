// What happens in the rooms. Imam comes out of the lift, the lights come on around him, and the work starts. When the page moves to another floor he leaves for it and the lights go down.
// f is a room: k its slow values, t the seconds he has been at work in it, J the visitor's answer, ja the seconds since that answer.
import {Group,Mesh,InstancedMesh,BoxGeometry,PlaneGeometry,Shape,ShapeGeometry,BufferAttribute,DynamicDrawUsage,Matrix4,Quaternion,Euler,Vector3,OneMinusSrcAlphaFactor} from 'three';
import {hex} from './kit.js';
import {figure,want,pose,DO,SIT} from './figure.js';
import {uv} from './walls.js';
const S=Math.sin,PI=Math.PI,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k),out=k=>1-(1-k)**3,span=(t,a,b)=>cl((t-a)/(b-a)),back=k=>{const q=k-1;return k<=0?0:1+2.7*q*q*q+1.7*q*q},lerp=(a,b,k)=>a+(b-a)*k,frac=v=>v-Math.floor(v);
const YELLOW=hex('#ffc21a'),CREAM=[hex('#f3ecdd'),hex('#e6dcc6'),hex('#f8f5ee'),hex('#d9cbb0')],BLOCK=['#e9e0cf','#c9a878','#8c6a54','#76808b','#4d545f'].map(hex);
const m4=new Matrix4(),q4=new Quaternion(),eu=new Euler(),v1=new Vector3(),v2=new Vector3(),DOWN=new Vector3(0,-1,0);
// what the room shader wants to know about a shape made here
function dress(G,{seed=0,w=0,z=0}={},map){const n=G.attributes.position.count;G.setAttribute('color',new BufferAttribute(new Float32Array(n*3).fill(1),3));G.setAttribute('auxq',new BufferAttribute(new Int16Array(Array.from({length:n},()=>[2048,seed*2048,z*2048,w*2048]).flat()),4));G.setAttribute('pivq',new BufferAttribute(new Int16Array(n*4),4));
  if(map){const c=uv(map),u=G.attributes.uv;for(let i=0;i<n;i++){const x=u.getX(i),y=u.getY(i);u.setXY(i,lerp(c[0][0],c[1][0],x),lerp(c[0][1],c[3][1],y))}}return G}
function swarm(f,n,G,mat){const I=new InstancedMesh(G,mat,n);I.instanceMatrix.setUsage(DynamicDrawUsage);for(let i=0;i<n;i++){I.setColorAt(i,v1.set(1,1,1));put(I,i,0,0,0,0,0,0,0)}f.g.add(I);return I}
const put=(I,i,x,y,z,rx=0,ry=0,rz=0,s=1)=>{I.setMatrixAt(i,m4.compose(v1.set(x,y,z),q4.setFromEuler(eu.set(rx,ry,rz)),v2.set(s,s,s)));I.instanceMatrix.needsUpdate=true};
const tint=(I,i,c,k=1)=>{I.setColorAt(i,v1.set(c[0]*k,c[1]*k,c[2]*k));I.instanceColor.needsUpdate=true};
// a speech bubble with one small drawing in it
let shape=null;const pic={};
function bubble(f){if(!shape){const s=new Shape(),w=.25,h=.20,r=.11;s.moveTo(-w+r,-h);s.lineTo(-.07,-h);s.lineTo(-.02,-h-.12);s.lineTo(.07,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);shape=dress(new ShapeGeometry(s,8),{seed:5})}
  const g=new Group(),a=new Mesh(shape,f.set.solid),b=new Mesh(new PlaneGeometry(.26,.26),f.set.sign);b.position.z=.012;g.add(a,b);g.visible=false;f.g.add(g);let now='';
  return(icon,x,y,z,k,t=0)=>{g.visible=k>.02;if(!g.visible)return;if(icon!==now){now=icon;b.geometry=pic[icon]??=dress(new PlaneGeometry(.26,.26),{seed:5},icon)}const s=back(k)*1.12;g.position.set(x,y+.34*s+.018*S(t*2.4),z+.1);g.rotation.z=.05*S(t*1.7);g.scale.setScalar(s)}}
const over=(q,h)=>[q.position.x+.1,q.position.y+(h??(q.userData.p.sit?1.22:1.62)),q.position.z];
// turn the head, and a little of the body, towards a point in the room
function look(q,w,x,z,k=1){let a=Math.atan2(x-q.position.x,z-q.position.z)-q.rotation.y;a=cl(Math.atan2(S(a),Math.cos(a)),-1.25,1.25)*k;w.ny+=a*.78;w.by+=a*.16}

const ROOMS=['users','demo','decide','guard','cleanup','watch','next'],tell=(type,o)=>dispatchEvent(new CustomEvent('scene',{detail:{type,...o}}));
const ACTS={
  // needs become notes, and the notes become a tidy list
  users:{open(f){f.notes=swarm(f,15,dress(new PlaneGeometry(.44,.38),{w:.12},'note'),f.set.sign);for(let i=0;i<14;i++)tint(f.notes,i,CREAM[(i*3)%4]);tint(f.notes,14,YELLOW);f.said=bubble(f);
      const R=i=>frac(S(i*91.7)*437.5)-.5;f.slot=i=>[-3.06+(i%5)*.655+R(i)*.10,2.18-Math.floor(i/5)*.42+R(i+9)*.07,R(i+20)*.26];f.tidy=i=>[-2.95+(i%3)*1.2,2.19-Math.floor(i/3)*.225,0]},
    play(f,c){const{t}=f,[me,...L]=f.folk,n=Math.floor(t/2.1),u=frac(t/2.1),who=L[[0,2,1,2,0,1][n%6]],icon=['clock','phone','paper','pin','coin','chart'][n%6],busy=c.in&&f.ja>3.2,B=over(who);
      const say=!c.in||!busy?0:u<.56?span(u,.04,.18):1-span(u,.56,.64);f.said(n<6?icon:'dots',...B,say,c.time);
      for(let i=0;i<15;i++){const z=-5.47+i*.004;if(i===14){const k=f.J===1?cl(f.ja/.75):0,e=ease(k),a=over(L[1]);put(f.notes,14,lerp(a[0],-1.75,e),lerp(a[1],1.72,e)+S(e*PI)*.5,lerp(a[2],-5.30,e),0,0,(1-e)*3,k*1.75);continue}
        const[x,y,r]=f.slot(i),T=f.tidy(i),s=ease(span(t,13.2+i*.07,14.1+i*.07)),X=lerp(x,T[0],s),Y=lerp(y,T[1],s)+S(s*PI)*.12;let k=1,e=1;if(i>7){k=span(t/2.1,i-8+.56,i-8+.96);e=ease(k)}if(i>7&&k<=0){put(f.notes,i,0,0,0,0,0,0,0);continue}
        const a=over(L[[0,2,1,2,0,1][(i+4)%6]]);put(f.notes,i,lerp(a[0],X,e),lerp(a[1]+.35,Y,e)+S(e*PI)*.45,lerp(a[2],z+S(s*PI)*.2,e),0,(1-e)*2.5,lerp(r,0,s)+(1-e)*4,lerp(.5,1,e)*(1-.12*s))}
      c.pose(me,SIT,w=>{if(!busy){look(me,w,L[1].position.x,L[1].position.z);if(f.ja<3)f.J===1?DO.nod(w,c.time):DO.talk(w,c.time)}else{u<.6?look(me,w,who.position.x,who.position.z,.9):DO.write(w,c.time);if(u<.6){w.ax=-.5;w.ae=-1.1;w.ai=.5}}});
      L.forEach((q,i)=>c.pose(q,SIT,w=>{if(!busy){look(q,w,me.position.x,me.position.z);f.J===1?DO.clap(w,c.time,i*.3):f.ja<2&&DO.no(w,c.time+i*.2);return}if(q===who&&c.in){look(q,w,me.position.x,me.position.z,.8);DO.talk(w,c.time,i)}else{look(q,w,who.position.x,who.position.z,c.in?.8:0);i===2&&DO.sip(w,c.time,.4)}}))}},
  // curtain, spotlights, a slide that runs, and a hall that answers
  demo:{open(f,c){f.beams=f.P.beams.map(()=>{const b=c.wire(0);b.geometry=new PlaneGeometry(1,1).translate(0,-.5,0);b.material.uniforms.uC.value.set(1,.93,.80);f.g.add(b);return b});f.bits=swarm(f,80,dress(new PlaneGeometry(.10,.15),{seed:5}),f.set.solid);for(let i=0;i<80;i++)tint(f.bits,i,i%3?CREAM[i%4]:YELLOW)},
    play(f,c){const{t,ja}=f,me=f.folk[0],run=f.J>0,won=run&&ja>2.5&&ja<6.5,A=f.u.uAct.value,p=me.position;A.x=ease(f.k.open=c.to(f.k.open??0,f.r>2.2?1:0,3.2));A.y=c.to(A.y,run&&ja>1.4?(ja<7?1:.2):.10+.07*S(c.time*.6),3);A.z=c.to(A.z,won?1:0,4);
      // he walks the stage while he talks
      f.goal=run&&ja<7?[-1.35,-6.9]:frac(t/11)<.5?[-1.35,-6.9]:[1.25,-6.75];
      c.pose(me,null,w=>{if(won){ja<4.7?DO.cheer(w,c.time):(w.bx=.75,w.nx=.35,w.cx=-1,w.ce=-1.5,w.ci=.8);return}if(run&&ja<2.5){DO.point(w,'c',0,2.2);look(me,w,.4,-9,.9);return}const u=frac(t/3.4);if(u<.45)DO.point(w,p.x>.4?'a':'c',0,2.1+.12*S(c.time*3));else DO.talk(w,c.time);w.ny+=.25*S(c.time*.9)});
      // before the demo the truck only gets half way
      const v=run?1-(1-span(ja,.1,2.5))**1.6:.62*ease(span(frac(t/7)*7,.6,4.6)),K=Math.round((c.in||run?v:0)*150)/150;show(f,c,K+'',{k:K});
      const aim=span(t,.2,1.6);f.beams.forEach((b,i)=>{const[x,y,z]=f.P.beams[i],s=(1-ease(aim))*S(c.time*2.3+i*2.1)*3.4,tx=lerp(s+x*.4,p.x+(i-1)*.15,ease(aim)),dx=tx-x,dy=p.y-y,dz=p.z-z,L=Math.hypot(dx,dy,dz),on=c.lit*f.k.open;b.visible=on>.02;b.position.set(x,y,z);b.quaternion.setFromUnitVectors(DOWN,v1.set(dx/L,dy/L,dz/L));b.scale.set(1.5,L+.2,1);b.material.uniforms.uA.value=(i===1?.17:.11)*on});c.lamp(0,p.x,4.2,-5.4);
      // cameras flash in the dark, and paper falls when it works
      for(let i=0;i<4;i++){const n=Math.floor(c.time*1.6+i*.37),h=frac(S(n*17.3+i*5.1)*913.7),u=frac(c.time*1.6+i*.37);if(h<(won?.9:.3)&&u<.16)c.glow(-4+8*frac(h*37),1.15+.3*frac(h*91),-1.4-3*frac(h*53),[1,.97,.9],1.1*(1-u/.16),.8)}
      for(let i=0;i<80;i++){const u=run?span(ja,2.5+(i%16)*.05,5.6+(i%7)*.28):0,a=i*2.4;u>0&&u<1?put(f.bits,i,-4+8*frac(i*.618)+S(ja*2+a)*.25,6.0-u*(5.6-1.6*frac(i*.37)),-2.6-4.6*frac(i*.271),ja*4+a,ja*3+a,0,1):put(f.bits,i,0,0,0,0,0,0,0)}}},
  // three cards; the one he recommends comes forward, the others fall off the wall
  decide:{open(f){f.cards=['A','B','C'].map((n,i)=>{const g=new Group(),a=new Mesh(dress(new BoxGeometry(1.16,1.52,.045),{seed:2}),f.set.solid),b=new Mesh(dress(new PlaneGeometry(1.14,1.50),{w:.10,z:.05},'card'+n),f.set.sign);b.position.z=.026;g.add(a,b);f.g.add(g);return g});f.said=[bubble(f),bubble(f)]},
    play(f,c){const{t,J,ja}=f,[me,...L]=f.folk,turn=Math.floor(t/2.3)%3,u=frac(t/2.3),at=J>=0?J:c.in?turn:-1;f.cards.forEach((g,i)=>{const[x,y,z]=f.P.cards[i],k=c.k('card'+i,i===at?1:0,7),drop=J===1&&i!==1?ja-.35-i*.12:-1;let[dy,r,dz]=g.userData.fell??=[0,0,0];if(drop>0){r=(i?-1:1)*Math.min(1.45,drop*drop*9);const q=Math.max(0,drop-.42),fall=4.9*q*q;dy=-Math.min(1.35,fall);if(fall>=1.35){const b=q-.525;dy=-1.35+Math.abs(S(b*9))*Math.exp(-b*5)*.28}dz=.12}else{dy=c.to(dy,0,7);r=c.to(r,0,7);dz=c.to(dz,0,7)}g.userData.fell=[dy,r,dz];
        const no=J===i&&J!==1&&ja<.9?S(ja*30)*.10*(1-ja/.9):0;g.position.set(x+no*2,y+dy+(drop<0?k*.05:0),z+dz+k*.42+(J===i?k*.20:0));g.rotation.set(-k*.05,k*(x<-1?.10:-.10),r+no);g.scale.setScalar(1+k*.06)});
      const x=f.P.cards[at<0?1:at][0];c.pose(me,null,w=>{if(J===1&&ja>.9&&ja<3.6){DO.cheer(w,c.time);return}DO.point(w,'c',0,[2.05,1.92,1.80][at<0?1:at]+.05*S(c.time*5));w.ax=-.5;w.ae=-1.2;w.ai=.4;frac(t/4.6)<.5||J>=0?look(me,w,L[0].position.x,L[0].position.z,.7):look(me,w,x,-5.4,.8);if(J>=0&&J!==1&&ja<1.4)DO.no(w,c.time)});
      const who=turn,ic=['coin','clock','shield'][turn];f.said[0](ic,...over(L[who]),c.in&&J<0?(u<.75?span(u,.1,.22):1-span(u,.75,.85)):0,c.time);f.said[1](J===1?'check':'no',...over(me),J>=0&&ja<2.6?span(ja,.15,.4):0,c.time);
      L.forEach((q,i)=>c.pose(q,SIT,w=>{if(J===1&&ja<3.6){look(q,w,x,-5.4,.6);DO.clap(w,c.time,i*.3);return}look(q,w,x,-5.4,.75);if(J>=0&&ja<1.6)DO.no(w,c.time+i*.3);else if(i===who&&c.in)DO.talk(w,c.time,i)}))}},
  // the bad line is caught on the screen and thrown in the bin
  guard:{open(f){f.bad=swarm(f,9,dress(new BoxGeometry(.46,.10,.07),{}),f.set.solid);for(let i=0;i<9;i++)tint(f.bad,i,i%4===3?hex('#8f2a33'):hex('#d23440'));f.said=bubble(f);f.turn=0},
    play(f,c){const{J,ja}=f,[me,a,b]=f.folk;if(ja===0&&J===1)f.turn=Math.floor(f.turn/6)*6+2.1;else if(c.in)f.turn+=c.dt;const u=f.turn%6,won=J===1&&ja<4.5,seen=u>2.9&&u<3.35?2.9:u>4.1&&u<5.5?4.1:u>5.8?5.8:u,n=Math.floor(f.turn/6);show(f,c,n+'|'+Math.floor(seen*20)+'|'+(won&&ja>1.4),{t:n*6+seen,ok:won&&ja>1.4});
      const from=[.35,1.62,-2.12],to=[f.P.bin[0],.42,f.P.bin[2]];for(let i=0;i<9;i++){const d=i?won?ja-1.2-i*.11:-1:u-3.35,k=cl(d/.8);if(d<=0||k>=1){put(f.bad,i,0,0,0,0,0,0,0);continue}const h=i?(frac(i*.618)-.5)*1.9:0;put(f.bad,i,lerp(from[0]+h,to[0],k),lerp(from[1]+(i?frac(i*.37)*.5-.1:0),to[1],k)+S(k*PI)*(.75+.05*i),lerp(from[2],to[2],k),k*5,k*7,k*4,1-.35*k)}
      const hit=u>3.0&&u<3.7,talk=frac(c.time/5)<.5;f.said(J===1?'check':J>=0?'no':'alert',...over(a),J>=0&&ja<2.4?span(ja,.1,.3):u>2.5&&u<3.3?span(u,2.5,2.65):0,c.time);
      c.pose(me,null,w=>{look(me,w,.35,-2.2,.7);if(won&&ja>1.6){DO.cheer(w,c.time);return}if(J>=0&&J!==1&&ja<1.5){DO.no(w,c.time);return}hit?(w.cx=-1.55,w.ce=-.05,w.cz=.05,w.bx=.12):DO.point(w,'c',.12,1.66+.12*S(c.time*2));w.ax=-.3;w.ae=-1.3;w.ai=.5},hit?22:10);
      c.pose(a,null,w=>{look(a,w,.35,-2.2,.6);if(won){DO.clap(w,c.time);return}if(talk){DO.point(w,'a',.25,1.2+.15*S(c.time*2.6));w.cx=-.4;w.ce=-1.2;w.ci=.5}else{w.ax=w.cx=-.35;w.ae=w.ce=-1.5;w.ai=w.ci=.75}});c.pose(b,null,w=>{look(b,w,talk?.35:me.position.x,-2.2,.7);if(won){DO.clap(w,c.time,.4);return}if(!talk)DO.talk(w,c.time,.6);else{w.ax=-.2;w.ae=-1.6;w.ai=.7;w.nx+=.05}})}},
  // a row at a time from the tangle to the shelf
  cleanup:{open(f){f.cube=swarm(f,25,dress(new BoxGeometry(.27,.27,.27),{seed:2}),f.set.solid);f.P.blocks.forEach((b,i)=>tint(f.cube,i,BLOCK[b.row]));f.bar=swarm(f,12,dress(new PlaneGeometry(1,1),{seed:5}),f.set.solid);f.row=[0,0,0,0,0];f.said=bubble(f);const s=f.props.solid_seat,g=f.props.gloss_seat;f.spin=a=>{const x=-.1,z=-2.7;for(const m of[s,g]){m.position.set(x-(x*Math.cos(a)+z*S(a)),0,z-(-x*S(a)+z*Math.cos(a)));m.rotation.y=a}}},
    play(f,c){const{J,ja}=f,me=f.folk[0],done=J>=5,win=done&&ja<4.2;for(let r=0;r<5;r++){const to=r<J&&f.p>.7?1:0;f.row[r]=c.still?to:to>f.row[r]?Math.min(1,f.row[r]+c.dt/1.05):Math.max(0,f.row[r]-c.dt/.9)}
      const col=[0,0,0,0,0];f.P.blocks.forEach((b,i)=>{const j=col[b.row]++,u=cl(f.row[b.row]*1.6-j*.15),e=ease(u),A=b.from,B=b.to,n=c.time*(1.1+.5*frac(i*.618))+i*2.4,hop=(1-u)*Math.max(0,S(n))**14*.22,w=win?Math.max(0,S(ja*7-j*.7-b.row*.5))*.16*(1-ja/4.2):0,land=u>.9?1-.18*S(span(u,.9,1)*PI):1;
        put(f.cube,i,lerp(A[0]+.035*S(n*1.7)*(1-e),B[0],e),lerp(A[1],B[1],e)+S(u*PI)*(1.0+.12*j)+hop+w,lerp(A[2],B[2],e)+S(u*PI)*.55,A[4]*(1-e)+u*(1-u)*8+.10*S(n*2.1)*(1-u),A[3]*(1-e)+u*(1-u)*9,.10*S(n*1.4)*(1-u),land)});
      f.P.bars.forEach(([x,y,z,w,h,k],i)=>{const g=frac(c.time*.045+k),v=done?1:J>2?Math.max(g,(J-2)*.3):g,W=Math.max(.001,w*v*(f.r>3?1:0));m4.makeScale(W,h,1).setPosition(x+W/2,y-h*.5,z);f.bar.setMatrixAt(i,m4);tint(f.bar,i,v>.985?YELLOW:i%2?hex('#8d95a1'):hex('#c9ccd2'));const s=v>.985?.075:.045;m4.makeScale(s,s,1).setPosition(x+w+.36,y-h*.5,z);f.bar.setMatrixAt(6+i,m4);tint(f.bar,6+i,v>.985?YELLOW:hex('#565c67'))});f.bar.instanceMatrix.needsUpdate=true;
      f.turned=win?ease(span(ja,.5,2.4))*PI*4:c.to((f.turned||0)%(PI*2),(f.turned||0)%(PI*2)>PI?PI*2:0,6);f.spin(f.turned);f.said(done?'check':'tags',...over(me),done?(win&&ja>2.3?span(ja,2.3,2.5):0):J>2&&ja<1.5?span(ja,.05,.2):0,c.time);
      c.pose(me,SIT,w=>{if(win&&ja>.4){DO.cheer(w,c.time);return}DO.type(w,c.time);const s=frac(c.time/6);if(ja<1.4)look(me,w,1.6,-1.2,.8);else if(s<.3)look(me,w,s<.15?-2.6:2.4,-1.3,.6)})}},
  // the alarm goes until somebody finds what changed
  watch:{open(f){f.said=[bubble(f),bubble(f)]},
    play(f,c){const{J,ja}=f,[me,a]=f.folk,fix=J===1,calm=f.k.calm=c.to(f.k.calm??0,fix?1:0,2.2),b=.5+.5*S(c.time*5.2),beat=Math.floor(c.time*5.2/6.2832-.25);if(beat!==f.beat){f.beat=beat;if(!fix&&c.lit>.6)tell('alarm')}f.dim(0,(1-calm)*(.45+1.0*b*b));f.dim(1,.4+1.1*calm);show(f,c,calm>.995?'':Math.floor(c.time*14)+'|'+calm.toFixed(2),{calm:calm>.995?1:calm,t:c.time});f.said[0]('alert',1.55,1.92+.06*Math.abs(S(c.time*5.2)),-4.2,(1-calm)*(c.lit>.5?1:0)*span(f.r,4,5),c.time);f.said[1](fix?'check':'no',...over(me),J>=0&&ja<2.6?span(ja,.15,.4):0,c.time);
      const u=frac(c.time/6.4);c.pose(me,null,w=>{if(fix&&ja>.5&&ja<3.4){DO.cheer(w,c.time);return}if(J>=0&&!fix&&ja<1.5){DO.no(w,c.time);return}if(fix||u>.62){look(me,w,a.position.x,a.position.z,.9);DO.talk(w,c.time)}else{DO.point(w,'c',0,2.15+.10*S(c.time*6));look(me,w,.9,-4.4,.9);w.ax=-.2;w.ae=-1.7;w.ai=.7}});
      c.pose(a,SIT,w=>{if(fix&&ja>.5&&ja<3.4){DO.clap(w,c.time);return}DO.type(w,c.time,.2);if(u>.62)look(a,w,me.position.x,me.position.z,.8);else if(u<.12)look(a,w,.9,-4.4,.7)})}},
  // a conversation
  next:{open(f){f.said=[bubble(f),bubble(f)]},
    play(f,c){const[me,b]=f.folk,t=c.in?f.t:0,n=Math.floor(t/3),u=frac(t/3),mine=n%2===0,k=c.in?(u<.8?span(u,.06,.18):1-span(u,.8,.9)):0,q=mine?me:b;f.said[mine?0:1](['people','dots','chart','coin','tags','check'][n%6],...over(q),k,c.time);f.said[mine?1:0]('dots',0,0,0,0);
      c.pose(me,SIT,w=>{look(me,w,b.position.x,b.position.z,.7);mine&&c.in?DO.talk(w,c.time):u<.4&&c.in&&DO.nod(w,c.time*.8)});c.pose(b,SIT,w=>{look(b,w,me.position.x,me.position.z,.7);!mine&&c.in?DO.talk(w,c.time,.5):DO.sip(w,c.time,.3)});
      for(const[x,y,z]of f.P.steam)for(let i=0;i<5;i++){const h=frac(c.time*.32+i/5);c.glow(x+.035*S(c.time*1.6+i*2+h*4),y+h*.42,z,[1,.96,.9],.10+.16*h,.15*S(h*PI))}}}};

// a screen is drawn again only when what it shows has changed
const show=(f,c,key,state)=>{const v=f.view;if(key===v.key)return;v.key=key;v.s.draw(state,c.words);v.map.needsUpdate=true};
// called once, when the room has been built
export function open(f,c){const W=f.P.way,[x,z]=W[0];f.folk=f.P.folk.map(q=>{const o=figure(f.set,q.p);o.position.set(...q.at);o.rotation.y=q.ry;f.g.add(o);return o});f.folk[0].position.set(x,f.P.y,z);
  Object.assign(f,{at:0,p:0,r:-1,t:0,ph:0,run:0,wave:-99,ja:99,lit:.5,ry:f.P.folk[0].ry,far:Math.hypot(4.7+Math.abs(W.at(-1)[0]),f.h,f.h>5?10:6.5)+.6});f.dim=(j,v)=>f.u.uLampC.value[j].copy(f.base[j]).multiplyScalar(v);if(f.P.ring){f.ring=c.wire(3);f.ring.material.blendDst=OneMinusSrcAlphaFactor;f.ring.material.uniforms.uC.value.set(1,.76,.08);f.g.add(f.ring);f.ring.visible=false}ACTS[f.id].open(f,c)}

/* one frame of one room. o.on is 1 once the floor has been reached and 2 when it was passed, o.here when it is the floor the visitor is on */
export function play(f,o){const{time,dt,still}=o,W=f.P.way,n=W.length-1,me=f.folk[0],p=me.position,J=o.J??-1;if(J!==f.J){f.ja=f.J===undefined?99:0;f.J=J;if(!f.ja&&(J===(f.id==='cleanup'?5:1)))f.wave=0;if(!f.ja)f.rush=true}else f.ja+=dt;
  const to=(a,b,v)=>a+(b-a)*(still?1:1-Math.exp(-dt*v)),inn=o.on&&o.here,jump=still||o.on===2&&f.p<1;
  // where he walks: from the lift to his place and back, or about the room once he is there
  const T=inn?n:0,next=f.at<T?f.at+1:f.at>T?f.at-1:f.at,g=f.at===n&&inn&&f.goal||W[next];if(jump&&inn){f.at=n;p.x=W[n][0];p.z=W[n][1]}let dx=g[0]-p.x,dz=g[1]-p.z,L=Math.hypot(dx,dz),v=(f.goal&&f.at===n?1.15:f.p<1?3.0:2.5)*(f.rush&&f.at<n?3:1)*dt,walk=L>v+.001;if(walk){p.x+=dx/L*v;p.z+=dz/L*v;f.ph+=v*3.5}else{p.x=g[0];p.z=g[1];f.at=next}
  let a=(walk?Math.atan2(dx,dz):f.ry)-me.rotation.y;a=Math.atan2(S(a),Math.cos(a));me.rotation.y+=a*(still?1:1-Math.exp(-dt*(walk?11:7)));me.visible=inn||f.at>0||walk;const there=inn&&f.at===n;let inside=false;
  if(f.props.gloss_doora){f.door=to(f.door??0,(inn?f.at===0:me.visible&&f.at<2)?1:0,9);f.props.gloss_doora.position.z=-.47*f.door;f.props.gloss_doorb.position.z=.47*f.door}
  // the light: a small circle that walks in with him, then the whole room
  if(o.on&&f.p===0&&!jump)tell('light',{i:ROOMS.indexOf(f.id)});if(o.on&&f.p<1)f.p=jump?1:Math.min(1,f.p+dt/2.3*(f.rush?3:1));const F=f.u.uFl.value,C=o.at;if(f.p>0&&f.p<1){const x=C[0]+p.x,y=C[1]+p.y+1.1,z=C[2]+p.z,k=span(f.p,.30,1),b=1.15*back(cl(f.p/.13));if(k>0)f.run+=Math.hypot(x-F.x,y-F.y,z-F.z);F.x=x;F.y=y;F.z=z;f.r=b+(k>0?f.run+(f.far-1.1)*(k<.5?2*k*k:1-(2-2*k)**2/2):0)}else f.r=f.p>=1?1e3:-1;F.w=f.r;
  if(inside=there&&(f.p>=.72))f.t+=dt;
  f.lit=to(f.lit,o.here||f.p<1?1:.30,o.here?5:3);f.u.uLit.value=f.lit;f.wave=f.wave<0||f.wave>16?-99:f.wave+dt*8;f.u.uAct.value.w=f.p>0?(f.age=(f.age||0)+dt):0;f.u.uWave.value=f.wave;
  const c={...o,in:inside,lit:f.lit*cl(f.r/4),to,k:(n,b,v)=>f.k[n]=to(f.k[n]??0,b,v),glow:(x,y,z,col,s,q)=>o.glow(C[0]+x,C[1]+y,C[2]+z,...col,s,q*f.lit*cl(f.r/4)),lamp:(j,x,y,z)=>{const l=f.u.uLamp.value[j];l.x=C[0]+x;l.y=C[1]+y;l.z=C[2]+z},
    pose:(q,base,fn,v=10)=>{const w=base?want(base):want(),k=q.userData.p.k;if(q===me&&!there){Object.assign(w,want());walk?DO.walk(w,f.ph):DO.idle(w,time,k)}else if(q===me&&walk){DO.idle(w,time,k);fn(w);const u=want();DO.walk(u,f.ph);for(const n of['h','bx','by','lx','lk','rx','rk'])w[n]=u[n]}else{DO.idle(w,time,k);fn(w)}
      if(q===me&&there&&f.turned>.01)me.rotation.y=f.ry+f.turned;pose(q,w,still?9:dt,q===me&&walk?24:v);
      if(q!==me){const d=Math.hypot(C[0]+q.position.x-F.x,C[1]+q.position.y+.9-F.y,C[2]+q.position.z-F.z),k=cl((f.r-d)/1.5),j=-.42*S(k*6.283)*(1-k)+.22*Math.exp(-(((d-f.wave)*1.5)**2));q.scale.set(1-j*.4,1+j,1-j*.4)}}};
  if(f.ring){const l=f.P.ring,q=l[l.length>1?J:J===1?0:9],k=q?span(f.ja,.6,1.15):0;f.ring.visible=k>0;if(k>0){f.ring.position.set(q[0],q[1],q[2]);f.ring.scale.set(q[3]*2,q[4]*2,1);f.ring.material.uniforms.uP.value=out(k)}}
  ACTS[f.id].play(f,c);if(there)f.rush=false}

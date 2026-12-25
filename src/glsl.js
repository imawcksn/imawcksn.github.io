export const SKY=`
uniform vec3 uK[5];uniform vec3 uSun,uSunK;uniform float uNt;
vec3 skyBase(vec3 r){float e=r.y;vec3 k=mix(uK[0],uK[1],smoothstep(.0,.15,e));k=mix(k,uK[2],smoothstep(.12,.30,e));k=mix(k,uK[3],smoothstep(.27,.54,e));k=mix(k,uK[4],smoothstep(.50,.95,e));
  float g=max(dot(r,uSun),0.);return k+uSunK*(pow(g,14.)*.34+pow(g,120.)*.85);}
`;
const HASH=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
export const skyFrag=`precision highp float;
uniform vec2 uRes,uLook;uniform vec4 uCam;uniform float uTime,uDay;
${SKY}${HASH}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){s+=a*vn(p);p=m*p;a*=.5;}return s;}
float fb3(vec2 p){float s=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<3;i++){s+=a*vn(p);p=m*p;a*=.5;}return s+.0625;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);vec3 r=normalize(vec3((p.x-uCam.y)/uCam.x,(uCam.z-p.y)/uCam.x,-1.));
  float cp=cos(uLook.y),sp=sin(uLook.y);r=vec3(r.x,r.y*cp-r.z*sp,r.y*sp+r.z*cp);float cy=cos(uLook.x),sy=sin(uLook.x);r=vec3(r.x*cy+r.z*sy,r.y,-r.x*sy+r.z*cy);
  vec3 c=skyBase(r);float e=max(r.y,0.),prox=max(dot(r,uSun),0.),halo=pow(prox,6.)*uDay;
  // tall monsoon cloud: a broken sheet overhead whose streets run towards the sun
  vec2 q=r.xz/(e+.30);float w=uTime*.006;vec2 u=vec2(q.x*.95+w,q.y*.55);vec2 wp=vec2(fb3(u*1.5+3.1),fb3(u*1.5+9.7))-.5;vec2 v=u*1.7+wp*.9+vec2(0.,w*.6);
  float a=fbm(v),b=fbm(v+vec2(.05,-.16)),fine=fb3(v*4.1+wp*1.5),big=fb3(u*.5+21.);
  float dens=a*.80+(fine-.5)*.24+big*.42,cov=smoothstep(.585,.73,dens)*smoothstep(.01,.12,e),lit=clamp((a-b)*5.+.48+(fine-.5)*1.2,0.,1.),edge=cov*(1.-cov)*4.,hi=smoothstep(.16,.5,e);
  vec3 hot=mix(uK[1]*1.08+vec3(.10,.10,.08)*uDay,uK[0]*1.05,halo);hot=mix(hot,mix(uK[2],uK[1],.35),hi*.7);vec3 cool=mix(mix(uK[2],uK[3],.55),mix(uK[2],uK[1],.4),halo);cool=mix(cool,mix(uK[3],uK[4],.35),hi*.8);
  float mo=step(.9,uDay)*step(.3,uSunK.z);hot=mix(hot,vec3(1.,.985,.96),mo*.8);cool=mix(cool,vec3(.66,.78,.92),mo*.75);
  c=mix(c,mix(cool,hot,smoothstep(.08,.92,lit)),cov*mix(.90,.55,uNt));c+=edge*halo*vec3(.5,.30,.12);
  float ci=fb3(vec2(q.x*.4-w*2.+q.y*.1,q.y*1.4)*1.9+wp*.9);ci=smoothstep(.52,.82,ci)*smoothstep(.1,.32,e)*(1.-cov);c=mix(c,mix(hot,uK[2]*1.5,uNt),ci*mix(.34,.16,uNt)*(1.-hi*.6));
  if(uNt>0.){vec2 g=vec2(atan(r.x,-r.z),r.y)*88.;vec2 id=floor(g);float h=h21(id);vec2 o=vec2(h21(id+7.),h21(id+13.))*.7+.15;float d=length(fract(g)-o);
    float band=exp(-pow((r.y-.55-r.x*.5)*3.2,2.));c+=uNt*(1.-cov)*(step(.90-.10*band,h)*smoothstep(.07+.06*h21(id+3.),0.,d)*(.65+.35*sin(uTime*(1.+2.*h)+h*40.))*vec3(1.,.95,.88)*smoothstep(.06,.3,e)+band*vec3(.05,.06,.12)*(.4+fb3(g*.09)));
    vec3 md=normalize(vec3(-.34,.42,-1.));float ma=dot(r,md);c+=uNt*(vec3(.36,.38,.5)*pow(max(ma,0.),700.)*.5+vec3(.15,.18,.30)*pow(max(ma,0.),50.)*.5);c=mix(c,vec3(1.,.96,.86),uNt*smoothstep(.99955,.99968,ma)*(1.-smoothstep(.99950,.99975,dot(r,normalize(md+vec3(-.016,.012,0.))))));}
  c*=mix(vec3(1.),vec3(.78,.62,.84),smoothstep(.14,.38,e)*uDay*(1.-mo));
  c+=(h21(gl_FragCoord.xy+fract(uTime))-.5)/150.;gl_FragColor=vec4(c,1.);}`;

// Every solid thing scales up out of the ground once it comes within uReach metres, and can sink again behind the camera.
export const RISE=`attribute vec4 pivq;
#define piv (pivq/vec4(8.,8192.,256.,8.))
uniform float uCamZ,uReach;
float back(float k){float q=k-1.;return 1.+2.4*q*q*q+1.4*q*q;}
mat4 place(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=m*instanceMatrix;
#endif
return m;}
float grow(float z){float k=clamp((uReach-(uCamZ-piv.x-z))/34.-piv.y*.8,0.,1.);float o=clamp((uCamZ-piv.w-z)/26.,0.,1.);return (k<=0.?0.:back(k))*o*o*(3.-2.*o);}
`;
export const paintVert=`attribute vec3 color;attribute vec4 auxq;
#define aux (auxq/2048.)
${RISE}uniform float uTime;
varying vec3 vW,vN,vC;varying vec4 vA;varying vec2 vU;
void main(){mat4 M=place();vec3 p=position;p.y=piv.z+(p.y-piv.z)*grow(M[3].z);vec4 w=M*vec4(p,1.);
#ifdef LEAF
  w.x+=sin(uTime*1.3+w.z*.5+aux.y*9.)*.05*aux.w;w.y+=sin(uTime*1.7+w.x*.7)*.03*aux.w;
#endif
  vW=w.xyz;vN=normalize(mat3(M)*normal);vC=color;vA=aux;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const depthVert=`${RISE}void main(){mat4 M=place();vec3 p=position;p.y=piv.z+(p.y-piv.z)*grow(M[3].z);gl_Position=projectionMatrix*viewMatrix*M*vec4(p,1.);}`;
export const depthFrag=`void main(){gl_FragColor=vec4(1.);}`;
// aux: x ambient occlusion, y seed, z kind, w amount
export const paintFrag=`precision highp float;
#define LAMPS 12
uniform sampler2D uMap,uShadow,uNoise,uMir;uniform mat4 uSunM;uniform vec2 uRes;uniform float uTime,uDay,uLampOn,uEve,uHaze,uFlip,uMirOn,uShOn;uniform vec3 uSunC,uUp,uGr,uBk;uniform vec4 uLamp[LAMPS];uniform vec3 uLampC[LAMPS];uniform vec4 uRoom[2];uniform vec3 uRoomC[2];
varying vec3 vW,vN,vC;varying vec4 vA;varying vec2 vU;
${SKY}${HASH}
float tn(vec2 p){return texture2D(uNoise,p/64.).r;}
vec3 env(vec3 r){vec3 b=mix(uK[2],uK[4],clamp(abs(r.y)*1.3+.12,0.,1.));vec3 f=clamp(skyBase(normalize(vec3(r.x,abs(r.y)+.02,min(r.z,-.05)))),0.,1.3);return pow(mix(f,b,smoothstep(-.30,.30,r.z)),vec3(2.1));}
float shade(vec3 w,vec3 n){vec4 p=uSunM*vec4(w+n*.25,1.);vec3 q=p.xyz*.5+.5;if(uShOn<.5||q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;float s=0.;for(int i=0;i<4;i++){vec2 o=(vec2(float(i%2),float(i/2))-.5)*1.5/2048.;s+=step(q.z-.0009,textureLod(uShadow,q.xy+o,0.).r);}return s*.25;}
void main(){
  if(uFlip<0.&&vW.y<.02)discard;
  vec3 N=normalize(vN);if(gl_FrontFacing!=(uFlip>0.))N=-N;vec3 V=normalize(cameraPosition-vW);float dist=length(cameraPosition-vW);
  vec3 alb=pow(vC,vec3(2.2));float ao=vA.x,refl=0.,nv=max(dot(N,V),0.);vec3 add=vec3(0.),base=N;
  vec3 an=abs(N);vec2 u=an.y>.6?vW.xz:(an.x>an.z?vW.zy:vW.xy);
#ifdef SOLID
  float n1=tn(u*1.3),n2=tn(u*7.+.5);alb*=.84+.22*n1+.12*n2;alb*=mix(1.,.80+.2*tn(vec2(u.x*2.2,u.y*.18)),step(an.y,.6)*.7);refl=.02;
#endif
#ifdef GLOSS
  refl=mix(.05,.75,pow(1.-nv,4.));if(vA.z>.5){alb*=.25;refl=mix(.16,.9,pow(1.-nv,3.));}
#endif
#ifdef SIGN
  vec4 tx=texture2D(uMap,vU);if(tx.a<.5)discard;alb=pow(tx.rgb,vec3(2.2));refl=mix(.04,.6,pow(1.-nv,4.))*vA.z;
#endif
#ifdef LEAF
  float lf=(tn(vW.xy*5.5+vA.y*9.)+tn(vW.zy*5.5+3.)+tn(vW.xz*5.5+7.))/3.,lg=tn(vW.xy*1.7+vW.z*1.3);if(lf>.40+nv*.55)discard;alb*=.42+1.05*lf+.35*lg;ao*=.50+.50*smoothstep(-.7,.8,N.y);N=normalize(N+(vec3(tn(vW.zy*4.),tn(vW.xz*4.),tn(vW.xy*4.))-.5)*.9);
#endif
  float wet=0.;
#ifdef GROUND
  // kind: 0 road with lanes, 1 paving, 2 shop floor, 3 grass, 4 earth and sand. w: how wet
  float k=vA.z,n1=tn(vW.xz*.21),n2=tn(vW.xz*1.7),n3=tn(vW.xz*9.);vec2 fw=max(fwidth(vU),vec2(.001));
  float pud=smoothstep(.40,.64,n1*.65+tn(vW.xz*.55+7.)*.35);
  if(k<.5){alb=vec3(.052,.054,.062)*(.72+.35*n2+.35*n3)*(1.-.18*smoothstep(.35,.0,abs(fract(vU.x/3.5)-.5)));float L=vA.y*3.5,x=vU.x;float d=abs(fract(x/3.5+.5)-.5)*3.5,inside=step(1.8,x)*step(x,L-1.8);
    float ln=smoothstep(.075+fw.x,.075,d)*inside*smoothstep(fw.y/9.,-fw.y/9.,fract(vU.y/9.)-.36);float ed=smoothstep(.08+fw.x,.08,min(abs(x-.3),abs(x-L+.3)));alb=mix(alb,vec3(.72,.72,.68)*(.62+.5*n3),max(ln,ed)*.86);wet=mix(.42,1.,pud);}
  else if(k<1.5){vec2 g=vU/vec2(.6,.3);g.x+=.5*step(.5,fract(g.y*.5));vec2 f=abs(fract(g)-.5);float id=h21(floor(g));vec2 gw=fw/vec2(.6,.3);float j=max(smoothstep(.5-.05-gw.x,.5-.03,f.x),smoothstep(.5-.09-gw.y,.5-.05,f.y))*(1.-smoothstep(.3,.9,gw.y));alb*=(.80+.28*id)*(.78+.3*n2)*(1.-.45*j);wet=mix(.10,.85,pud);}
  else if(k<2.5){alb*=.80+.18*n1+.12*n3;vec2 f=abs(fract(vU/6.)-.5);alb*=1.-.4*smoothstep(.5-fw.x/6.-.004,.5,max(f.x,f.y));wet=.55+.35*n1;}
  else if(k<3.5){alb*=.55+.55*n1+.35*n2+.25*n3;wet=0.;}
  else{alb*=.72+.3*n1+.22*n3;wet=.12*pud;}
  wet*=vA.w;N=normalize(N+vec3(n3-.5,0.,n2-.5)*mix(.20,.045,wet)*(1.-smoothstep(30.,90.,dist)));alb*=mix(1.,.60,wet);
#endif
#ifdef WATER
  float a1=tn(vW.xz*.42+uTime*vec2(.30,.18)),a2=tn(vW.xz*1.35-uTime*vec2(.42,.55)),a3=tn(vW.xz*.11+uTime*.06);wet=1.;alb=mix(vec3(.010,.035,.055),vec3(.02,.10,.12),uDay);float fa=1.-smoothstep(40.,220.,dist);
  N=normalize(vec3((a1-.5)*.34+(a2-.5)*.24,1.,(a1+a2-1.)*.30)*vec3(.25+.75*fa,1.,.25+.75*fa));alb+=vec3(.25)*smoothstep(.70,.78,a1*.55+a2*.45)*smoothstep(.5,.62,a3)*.3*fa;
#endif
  // light
  vec3 am=mix(uGr,uUp,N.y*.5+.5)+uBk*max(N.z,0.)*.45+uK[0]*uDay*max(-N.z,0.)*.20;
  for(int i=0;i<2;i++){vec4 q=uRoom[i];float in_=smoothstep(q.x+1.5,q.x-1.5,vW.z)*smoothstep(q.y-1.5,q.y+1.5,vW.z)*smoothstep(q.z+.6,q.z-.6,abs(vW.x-q.w));am=mix(am,uRoomC[i]*(.72+.28*N.y),in_);}
  float nl=max(dot(N,uSun),0.),sh=uDay>.01?shade(vW,normalize(vN)*sign(dot(normalize(vN),V))):0.;
#ifdef LEAF
  nl=nl*.7+.3+.5*pow(max(dot(-V,uSun),0.),3.);
#endif
  vec3 lit=am*ao+uSunC*sh*pow(nl,.8);float rim=pow(1.-nv,3.)*pow(max(dot(-V,uSun),0.),2.);lit+=uSunC*rim*.22*mix(.4,1.,sh);
  vec3 spec=vec3(0.);
  for(int i=0;i<LAMPS;i++){vec3 d=uLamp[i].xyz-vW;float r2=dot(d,d),r=uLamp[i].w;if(r2>r*r)continue;float fa=1.-r2/(r*r);fa*=fa;vec3 l=d/sqrt(r2);lit+=uLampC[i]*max(dot(N,l)*.86+.14,0.)*fa/(.6+r2*.09)*mix(.6,1.,ao);
    if(refl+wet>.03){vec3 h=normalize(l+V);spec+=uLampC[i]*pow(max(dot(N,h),0.),mix(40.,180.,step(.5,refl+wet)))*fa*(refl+wet*.6)*.5/(1.+r2*.02);}}
  vec3 R=reflect(-V,N);
#ifdef TOWER
  // facades: vU in metres, z picks the building type, w how many rooms work late, y the building
  float ty=floor(vA.z+.01),sd=vA.y*91.7;vec2 cell=ty<.5?vec2(1.5,3.9):ty<1.5?vec2(2.7,3.7):ty<2.5?vec2(1.2,4.1):vec2(3.1,3.3);vec2 g=vU/cell,id=floor(g),f=fract(g),fw=fwidth(g);
  vec4 m=ty<.5?vec4(.035,.035,.06,.02):ty<1.5?vec4(.03,.03,.40,.04):ty<2.5?vec4(.15,.15,.10,.03):vec4(.20,.20,.30,.14);// left right bottom top walls
  float o=smoothstep(m.x,m.x+fw.x,f.x)*smoothstep(1.-m.y,1.-m.y-fw.x,f.x)*smoothstep(m.z,m.z+fw.y,f.y)*smoothstep(1.-m.w,1.-m.w-fw.y,f.y);float mean=(1.-m.x-m.y)*(1.-m.z-m.w),far=smoothstep(.35,1.1,max(fw.x,fw.y));o=mix(o,mean,far);
  vec3 T=normalize(cross(vec3(0.,1.,0.),N));vec2 rid=vec2(floor(g.x/2.),id.y)+sd;float rh=h21(rid),rh2=h21(rid+3.7);
  float on=step(rh,vA.w*uEve)*step(.0,vU.y);on=mix(on,vA.w*uEve*.8,far*.7);
  vec3 rd=vec3(dot(-V,T)/(cell.x*2.),-V.y/cell.y,max(dot(-V,-N),.02)/5.);vec3 ro=vec3(fract(g.x/2.),f.y,0.);vec3 tt=vec3(((rd.x>0.?1.:0.)-ro.x)/rd.x,((rd.y>0.?1.:0.)-ro.y)/rd.y,1./rd.z);float th=min(tt.x,min(tt.y,tt.z));vec3 hp=ro+rd*th;
  vec3 tint=mix(vec3(1.,.70,.40),vec3(.86,.95,1.),step(.45,rh2));vec3 wallc=mix(vec3(.62,.52,.44),vec3(.40,.50,.60),h21(rid+9.));
  vec3 room=th==tt.y?(rd.y>0.?vec3(.55)+1.9*step(.30,fract(hp.x*2.))*step(fract(hp.x*2.),.60)*step(.2,fract(hp.z*2.)):vec3(.16)):wallc*(.75+.35*hp.y)*(th==tt.z?mix(.35,1.,smoothstep(.30,.34,hp.y)):.8);
  room*=tint*(1.05-.45*hp.z);room=mix(room,tint*.62,far);
  float pane=h21(id+sd)-.5;vec3 Rn=reflect(-V,normalize(N+T*pane*.05+vec3(0.,(h21(id+sd+2.)-.5)*.03,0.)));vec3 sk=env(Rn)*(.72+.5*tn(Rn.xy*26.+id*.4+sd));
  float fr=.20+.80*pow(1.-nv,2.6);vec3 gl=alb*.10*lit+sk*fr*mix(vec3(1.),vC*1.5,.55);gl=mix(gl,room*.62+sk*fr*.22,on);
  vec3 c=mix(alb*lit*(.85+.2*tn(u*2.)),gl,o);c+=spec*.4;
#else
  vec3 c=alb*lit+spec;
  if(refl>0.){vec3 sk=mix(uGr*.35,env(R),smoothstep(-.25,.12,R.y));c=c*(1.-refl*.5)+sk*refl*(.55+.45*ao);c+=uSunC*sh*pow(max(dot(R,uSun),0.),60.)*refl*1.6;}
#endif
#if defined(GROUND)||defined(WATER)
  if(wet>.02){float fr=.035+.965*pow(1.-max(V.y,0.),5.);
  #ifdef WATER
    fr=.04+.80*pow(1.-max(dot(N,V),0.),4.);
  #endif
    vec3 sk=env(R);vec2 s=gl_FragCoord.xy/uRes;float ro=mix(.030,.007,wet)*smoothstep(1.,14.,dist);vec2 of=N.xz*vec2(.16,.10)/(1.+dist*.02);
    if(uMirOn>.5){vec4 a=vec4(0.);float j=h21(gl_FragCoord.xy)-.5;for(int i=0;i<5;i++)a+=texture2D(uMir,s+of+vec2(0.,(float(i)-2.+j)*ro));a*=.2;sk=sk*(1.-a.a)+pow(a.rgb,vec3(2.1))*1.12;}
    c=mix(c,sk,clamp(fr*wet*1.25,0.,.93));c+=uSunC*sh*pow(max(dot(R,uSun),0.),70.)*wet*.6;}
#endif
#ifdef EMIT
  // kind: 0 always on, 1 street and shop lamps, 2 aircraft warning blink, 3 welding, 4 daytime runner
  float e=vA.z<.5?1.:vA.z<1.5?uLampOn:vA.z<2.5?step(.55,fract(uTime*.55+vA.y))*(.25+uLampOn):vA.z<3.5?step(.35,h21(vec2(floor(uTime*24.),vA.y))):1.;c=alb*(.25+2.6*e*vA.w)+vec3(.5)*alb*lit*.3;
#endif
#ifdef SIGN
  c+=pow(tx.rgb,vec3(2.2))*vA.w*mix(.55,1.25,uLampOn);
#endif
  vec3 hz=pow(clamp(skyBase(normalize(vec3(-V.x,.045,-V.z))),0.,1.1),vec3(2.1));float fg=(1.-exp(-max(dist-16.,0.)*uHaze))*mix(1.,.45,smoothstep(20.,150.,vW.y));c=mix(c,hz*.92,fg);
  c=c*(1.+c*.12)/(1.+c*.62);c=pow(max(c,0.),vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c+=(h21(gl_FragCoord.xy)-.5)/200.;
  gl_FragColor=vec4(c,1.);}`;
export const glowVert=`attribute vec4 gc;uniform float uF;varying vec3 vC;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float d=-p.z;p.z+=.4;gl_Position=projectionMatrix*p;gl_PointSize=min(gc.w*uF/max(d,.8),900.);vC=gc.rgb*smoothstep(.6,3.,d)*(1.-smoothstep(120.,260.,d));}`;
export const glowFrag=`precision highp float;varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-r,0.),2.6)*.42+pow(max(1.-r,0.),10.)*.75;gl_FragColor=vec4(vC*a,0.);}`;
// thin glowing lines: signal rings, inspection marks, light cones
export const wireVert=`varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const wireFrag=`precision highp float;uniform vec3 uC;uniform float uA,uKind,uP;varying vec2 vU;varying vec3 vW;void main(){float a=1.;if(uKind<.5)a=smoothstep(1.,.0,1.-vU.y)*pow(1.-abs(vU.x*2.-1.),1.6);else if(uKind<1.5){float r=length(vU-.5)*2.;a=smoothstep(.10,.0,abs(r-uP))*(1.-uP);}else if(uKind>2.5){float r=length(vU-.5)*2.,g=atan(vU.y-.5,vU.x-.5)/6.2832+.5;float t=.030+.012*sin(g*9.+1.);r+=.02*sin(g*12.6+.6);a=smoothstep(t+.02,t,abs(r-.90))*step(g,uP);}else{float r=length(vU-.5)*2.,g=atan(vU.y-.5,vU.x-.5)/6.2832+.5;a=smoothstep(.09,.05,abs(r-.86))*step(g,uP)+smoothstep(.075,.04,abs(r-.86))*.85*(1.-step(g,uP));}gl_FragColor=vec4(uC*a*uA,uKind>1.5?a*uA:0.);}`;
// the water the ferry leaves behind: two arms that spread, and the churn of its screws between them
export const wakeVert=`varying vec2 vU,vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const wakeFrag=`precision highp float;uniform sampler2D uNoise;uniform float uTime,uA;uniform vec3 uK[5];varying vec2 vU,vW;float tn(vec2 p){return texture2D(uNoise,p/64.).r;}
void main(){float y=vU.y,e=abs(vU.x*2.-1.)/mix(.40,1.,sqrt(y)),n=tn(vW*vec2(1.3,.42)+vec2(0.,uTime*1.3))*.55+tn(vW*vec2(3.1,1.3)+vec2(uTime*.4,-uTime*.8))*.45,lace=smoothstep(.74,.98,1.-abs(2.*n-1.));
  float arm=smoothstep(.30,0.,abs(e-.70))*pow(1.-y,1.6),churn=smoothstep(.66,.0,e)*exp(-y*5.),a=clamp((arm*(.10+.90*lace)+churn*(.30+.70*lace))*smoothstep(0.,.03,y)*uA,0.,.85);
  gl_FragColor=vec4(mix(uK[0],vec3(1.,.97,.98),.40)*a,a);}`;
// The rooms of the office. A room lies in the last light of the evening until its lamps reach it: uFl is where the light starts and how far it has come.
// pivq holds the point a piece moves around and, in its last number, how it moves (office.js) and its own rhythm. uAct: curtain, raised hands, applause, seconds since the light came on.
// uWave is a ripple that runs out from Imam after a right answer
export const roomVert=`uniform float uRaise,uTime,uWave;uniform vec4 uFl,uAct;attribute vec3 color;attribute vec4 auxq,pivq;varying vec3 vW,vN,vC;varying vec4 vA;varying vec2 vU;
void main(){mat4 M=modelMatrix;vec3 p=position;
#ifdef USE_INSTANCING
  M=M*instanceMatrix;
#endif
  float m=pivq.w/2048.,kd=floor(m+.0005),ph=fract(m+.0005);
  if(kd>.5){vec3 o=pivq.xyz/2048.;float d=distance((M*vec4(o,1.)).xyz,uFl.xyz),k=clamp((uFl.w-d)/1.5,0.,1.),x=(d-uWave)*1.5,j=-.42*sin(k*6.283)*(1.-k)+.30*exp(-x*x);vec3 q=p-o;
    if(kd<1.5){q*=vec3(1.-j*.4,1.+j,1.-j*.4);q.y+=max(0.,sin(k*3.1416-.6))*(1.-k)*.55*step(.001,k)+max(j,0.)*.18;}
    else if(kd<2.5){float a=.55*exp(-uAct.w*.9)*sin(uAct.w*4.2)*step(.01,uAct.w)+.014*sin(uTime*1.1+ph*6.28)+j*.14,c=cos(a),s=sin(a);q=vec3(q.x*c-q.y*s,q.x*s+q.y*c,q.z);}
    else if(kd<3.5){q*=1.+j;q.x+=(sin(uTime*1.3+ph*6.28)*.03+j*.12)*q.y;q.z+=cos(uTime*1.1+ph*6.28)*.02*q.y;}
    else if(kd<4.5){q.y+=.014*sin(uTime*1.7+ph*6.28)+uAct.z*.09*abs(sin(uTime*7.+ph*6.28))+j*.2;q.x+=.022*sin(uTime*.7+ph*40.)*q.y;}
    else if(kd<5.5){float u=smoothstep(ph*.8,ph*.8+.2,uAct.y);q.y+=-.85*(1.-u)+uAct.z*.07*abs(sin(uTime*7.+ph*30.));q.x+=u*q.y*(.06+.16*uAct.z)*sin(uTime*(3.+6.*uAct.z)+ph*30.);}
    else{float w=mix(3.05,1.,uAct.x);q.x=q.x*w+.05*sin(uTime*1.3+p.y*1.6+ph*9.)*(.35+uAct.x*(1.-uAct.x)*8.);}
    p=o+q;}
  vec4 w=M*vec4(p,1.);w.y*=uRaise;vW=w.xyz;vN=normalize(mat3(M)*normal);vC=color;
#ifdef USE_INSTANCING_COLOR
  vC*=instanceColor;
#endif
  vA=auxq/2048.;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
// uLed: the ledges of the building, how high each one is and how bright the light under it
export const roomFrag=`precision highp float;
#define LAMPS 7
uniform sampler2D uMap,uNoise;uniform vec4 uLamp[LAMPS];uniform vec3 uLampC[LAMPS];uniform vec4 uFl,uLed[9];uniform vec3 uPa,uAmb;uniform float uLit,uTime,uWin;
varying vec3 vW,vN,vC;varying vec4 vA;varying vec2 vU;
float tn(vec2 p){return texture2D(uNoise,p/64.).r;}
// sandstone in the evening sun: slabs, the shade under each ledge, the lamps in it, and clouds that pass over
vec3 stone(vec3 w,vec3 N){vec2 p=vec2(w.x+32.,w.y);
  if(N.z<.5)return uPa*(N.y>.5?vec3(1.06,1.05,1.02):N.y<-.5?vec3(.60,.47,.50):N.x>.5?vec3(.80,.64,.66):vec3(.66,.52,.60));
  float up=1e3,on=0.;for(int i=0;i<9;i++){float d=uLed[i].x-w.y;if(d>0.&&d<up){up=d;on=uLed[i].y;}}
  vec2 s=vec2(2.1,1.05),g=p/s;g.x+=.5*step(.5,fract(floor(g.y)*.5));vec2 e=(.5-abs(fract(g)-.5))*s,fw=fwidth(p);
  float j=1.-smoothstep(.007,.007+max(fw.x,fw.y),min(e.x,e.y)),id=fract(sin(dot(floor(g),vec2(12.9,78.2)))*43758.5);
  float k=1.+((id-.5)*.035+(tn(p*1.7)-.5)*.05+(tn(p*vec2(9.,13.))-.5)*.05-.10*j);
  vec3 c=uPa*k*mix(vec3(1.),vec3(.955,.925,.945),smoothstep(.35,.75,tn(p*.42+vec2(uTime*.03,3.))));
  c*=1.-.26*exp(-up*8.);
  float x=(fract(p.x/1.3+.5)-.5)*1.3,r=up+.03,a=x/(r*.52+.03);c+=vec3(.95,.74,.44)*on*exp(-a*a)*exp(-r*1.25)*.34;
  return c;}
void main(){
  vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-vW);float nv=max(dot(N,V),0.);
  float d=distance(vW,uFl.xyz),e=max(.01,fwidth(d)*.75),on=uFl.w<=0.?0.:smoothstep(-e,e,uFl.w-d);
#ifdef SOFT
  vec2 q=vU*2.-1.;gl_FragColor=vec4(0.,0.,0.,pow(max(1.-dot(q,q),0.),1.4)*vA.w*on);return;
#endif
#ifdef SIGN
  vec4 tx=texture2D(uMap,vU);if(tx.a<.5)discard;
  if(vA.y>4.5){gl_FragColor=vec4(tx.rgb,1.);return;}
#endif
  if(vA.y>5.5){gl_FragColor=vec4(vC*vA.x*mix(vec3(.46,.33,.42),vec3(1.10,.98,.88),dot(N,vec3(.30,.76,.57))*.5+.5),1.);return;}
  if(vA.y>4.5){gl_FragColor=vec4(vC*mix(.45,1.,uLit),1.);return;}
  if(vA.y>3.5){gl_FragColor=vec4(stone(vW,N),1.);return;}
  // how much of what we see is lamp light; the rest is the evening
  float lamp=(vA.y>2.5?1.:on)*uLit;
  vec3 alb=pow(vC,vec3(2.2)),spec=vec3(0.),an=abs(N);vec2 u=an.y>.6?vW.xz:(an.x>an.z?vW.zy:vW.xy);float ao=vA.x,refl=0.;
#ifdef SOLID
  float gr=(.88+.16*tn(u*1.3)+.10*tn(u*7.+.5))*mix(1.,.84+.16*tn(vec2(u.x*2.2,u.y*.18)),step(an.y,.6)*.7);alb*=mix(gr,1.,vA.z);
#endif
#ifdef GLOSS
  refl=mix(.05,.75,pow(1.-nv,4.));if(vA.z>.5){alb*=.25;refl=mix(.16,.9,pow(1.-nv,3.));}
#endif
#ifdef SIGN
  tx.rgb*=vC;alb=pow(tx.rgb,vec3(2.2));refl=mix(.04,.6,pow(1.-nv,4.))*vA.z;
#endif
  vec3 lit=uAmb*(.72+.28*N.y)*ao;
  if(lamp>0.)for(int i=0;i<LAMPS;i++){vec3 q=uLamp[i].xyz-vW;float r2=dot(q,q),r=uLamp[i].w;if(r2>r*r)continue;float fa=1.-r2/(r*r);fa*=fa;vec3 l=q/sqrt(r2);lit+=uLampC[i]*max(dot(N,l)*.86+.14,0.)*fa/(.6+r2*.09)*mix(.6,1.,ao);
#ifndef SOLID
    vec3 h=normalize(l+V);spec+=uLampC[i]*pow(max(dot(N,h),0.),40.)*fa*refl*.5/(1.+r2*.02);
#endif
  }
  // the evening: violet from the sky in front, orange through the windows behind
  float zi=vW.z+20.;vec3 eve=mix(vec3(.30,.17,.26),vec3(.52,.34,.40),N.y*.5+.5)*mix(1.,.72,smoothstep(0.,-6.,zi))*mix(.55,1.,ao)+uWin*vec3(1.05,.42,.18)*smoothstep(-1.6,-6.2,zi)*(.25+.75*max(dot(N,vec3(0.,.55,-.83)),0.));
  vec3 c=mix(alb*eve,alb*lit+spec,lamp);
#ifndef SOLID
  c=c*(1.-refl*.5)+mix(vec3(.05,.05,.055),vec3(.44,.42,.42),smoothstep(-.35,.8,reflect(-V,N).y))*refl*(.55+.45*ao)*mix(vec3(.8,.5,.5),vec3(1.),lamp);
#endif
#ifdef EMIT
  c=mix(alb*eve,alb*(.25+2.6*vA.w)+alb*lit*.15,lamp);
#endif
#ifdef SIGN
  c+=pow(tx.rgb,vec3(2.2))*vA.w*.95*mix(.12,1.,lamp);
#endif
  // the edge of the light is a little brighter than what it leaves behind
  c+=vec3(1.,.78,.46)*exp(-max(uFl.w-d,0.)*5.)*.55*step(uFl.w,900.)*on;
  c=c*(1.+c*.12)/(1.+c*.62);c=pow(max(c,0.),vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.08);gl_FragColor=vec4(c,1.);}`;

// One sky function is shared by the sky itself, the haze and the wet cobbles, so they always agree.
export const SKY=`
const vec3 SUN=normalize(vec3(.075,.13,-1.));
vec3 ramp(float e,vec3 a,vec3 b,vec3 c,vec3 d,vec3 f){
  vec3 k=mix(a,b,smoothstep(.02,.20,e));k=mix(k,c,smoothstep(.17,.33,e));k=mix(k,d,smoothstep(.30,.52,e));return mix(k,f,smoothstep(.48,.92,e));}
vec3 skyBase(vec3 r,float t){
  float e=r.y;float toSun=max(dot(normalize(vec3(r.x,0.,r.z)),normalize(vec3(SUN.x,0.,SUN.z))),0.);
  vec3 s=ramp(e,vec3(1.,.76,.45),vec3(1.,.58,.38),vec3(.90,.44,.47),vec3(.40,.36,.64),vec3(.10,.22,.50));
  vec3 d=ramp(e,vec3(.98,.55,.42),vec3(.86,.40,.48),vec3(.50,.31,.60),vec3(.22,.23,.54),vec3(.07,.13,.36));
  vec3 n=ramp(e,vec3(.21,.25,.46),vec3(.13,.19,.41),vec3(.075,.13,.33),vec3(.04,.085,.25),vec3(.022,.05,.17));
  vec3 k=mix(mix(s,d,smoothstep(.12,.48,t)),n,smoothstep(.46,.88,t));
  float g=max(dot(r,SUN),0.);float day=1.-smoothstep(.10,.50,t);
  k+=day*(vec3(1.,.58,.22)*pow(g,20.)*.42+vec3(1.,.80,.50)*pow(g,150.)*.9);
  k*=mix(1.,.86+.14*toSun,.8);return k;}
`;
export const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){s+=a*vn(p);p=m*p;a*=.5;}return s;}
float fb3(vec2 p){float s=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<3;i++){s+=a*vn(p);p=m*p;a*=.5;}return s+.0625;}
`;
export const skyFrag=`precision highp float;
uniform vec2 uRes;uniform vec4 uCam;uniform vec2 uLook;uniform float uT,uTime;
${SKY}${NOISE}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec3 r=normalize(vec3((p.x-uCam.y)/uCam.x,(uCam.z-p.y)/uCam.x,-1.));
  float cp=cos(uLook.y),sp=sin(uLook.y);r=vec3(r.x,r.y*cp-r.z*sp,r.y*sp+r.z*cp);
  float cy=cos(uLook.x),sy=sin(uLook.x);r=vec3(r.x*cy+r.z*sy,r.y,-r.x*sy+r.z*cy);
  vec3 c=skyBase(r,uT);float e=max(r.y,0.);
  float day=1.-smoothstep(.15,.55,uT),nt=smoothstep(.5,.9,uT);
  float prox=max(dot(r,SUN),0.),halo=pow(prox,7.);
  // the main deck: a sheet overhead, so its streets of cloud run away towards the sun
  vec2 q=r.xz/(e+.20);float w=uTime*.0055;vec2 u=vec2(q.x*1.05+w,q.y*.62);
  vec2 wp=vec2(fb3(u*1.6+3.1),fb3(u*1.6+9.7))-.5;vec2 v=u*1.9+wp*.95+vec2(0.,w*.6);
  float a=fbm(v),b=fbm(v+vec2(.03,-.15)),fine=fb3(v*4.3+wp*1.5),big=fb3(u*.55+21.);
  float dens=a*.80+(fine-.5)*.26+big*.42;float cov=smoothstep(.565,.70,dens)*smoothstep(.015,.10,e);
  float lit=clamp((a-b)*5.5+.46+(fine-.5)*1.3,0.,1.);float edge=cov*(1.-cov)*4.;
  float hi=smoothstep(.17,.42,e);
  vec3 hot=mix(vec3(1.,.54,.40),vec3(1.,.80,.50),halo);hot=mix(hot,vec3(.64,.31,.45),hi);hot=mix(vec3(.84,.40,.50),hot,day);
  vec3 cool=mix(vec3(.56,.32,.50),vec3(.82,.38,.40),halo*day);cool=mix(cool,vec3(.31,.26,.50),hi);
  hot=mix(hot,vec3(.15,.21,.42),nt);cool=mix(cool,vec3(.045,.085,.23),nt);
  c=mix(c,mix(cool,hot,smoothstep(.10,.90,lit)),cov*mix(.92,.50,nt));
  c+=edge*halo*day*vec3(.55,.34,.14);
  // brushed cirrus above it
  vec2 cq=vec2(q.x*.42-w*2.2+q.y*.10,q.y*1.5);float ci=fb3(cq*1.9+wp*.9);ci=smoothstep(.50,.80,ci)*smoothstep(.10,.32,e)*(1.-cov);
  c=mix(c,mix(vec3(.98,.62,.55),vec3(.16,.22,.42),nt),ci*mix(.42,.20,nt)*(1.-hi*.72));
  // stars arrive after the colour leaves
  float st=smoothstep(.62,.95,uT);if(st>0.){vec2 g=vec2(atan(r.x,-r.z),r.y)*95.;vec2 id=floor(g);float h=h21(id);vec2 o=vec2(h21(id+7.),h21(id+13.))*.7+.15;float d=length(fract(g)-o);
    c+=st*(1.-cov)*step(.86,h)*smoothstep(.075+.05*h21(id+3.),0.,d)*(.65+.35*sin(uTime*(1.+2.*h)+h*40.))*vec3(1.,.95,.85)*smoothstep(.08,.35,e);}
  // a young moon over the church
  if(st>0.){vec3 md=normalize(vec3(.40,.50,-1.));float ma=dot(r,md);float disc=smoothstep(.99955,.99968,ma);float bite=smoothstep(.99950,.99975,dot(r,normalize(md+vec3(-.016,.012,0.))));
    c+=st*(vec3(.36,.36,.46)*pow(max(ma,0.),900.)*.55+vec3(.16,.18,.30)*pow(max(ma,0.),60.)*.5);c=mix(c,vec3(1.,.95,.82),st*disc*(1.-bite));}
  c+=(h21(gl_FragCoord.xy+fract(uTime))-.5)/160.;
  gl_FragColor=vec4(c,1.);}`;

export const paintVert=`
attribute vec3 color;attribute vec4 aux;
varying vec3 vW,vN,vC;varying vec4 vA;varying vec2 vU;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;vA=aux;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
// aux: x ao, y seed, z material-specific, w emissive
export const paintFrag=`precision highp float;precision highp sampler2D;
#define LAMPS 14
uniform sampler2D uMap,uShadow,uBrick;uniform mat4 uSunM;uniform float uT,uTime,uNearFade;uniform vec4 uLamp[LAMPS];uniform vec3 uLampC[LAMPS];uniform float uSc;
varying vec3 vW,vN,vC;varying vec4 vA;varying vec2 vU;
${SKY}${NOISE}
float shade(vec3 w,vec3 n){vec4 p=uSunM*vec4(w+n*.10,1.);vec3 q=p.xyz*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;float s=0.;
  for(int i=0;i<9;i++){vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*1.6/2048.;s+=step(q.z-.0016,textureLod(uShadow,q.xy+o,0.).r);}return s/9.;}
void main(){
  vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-vW);float dist=length(cameraPosition-vW);
  vec3 alb=pow(vC,vec3(2.2));float ao=vA.x;float wet=0.,gloss=0.;vec3 emi=vec3(0.);
  vec3 an=abs(N);vec2 u=an.y>.6?vW.xz:(an.x>an.z?vW.zy:vW.xy);
  vec3 tU=an.y>.6?vec3(1,0,0):(an.x>an.z?vec3(0,0,1):vec3(1,0,0));vec3 tV=an.y>.6?vec3(0,0,1):vec3(0,1,0);
#ifdef TEX
  vec2 t=u*uSc+vA.y*vec2(.37,.61);vec3 m=texture2D(uMap,t).rgb;float ee=.0032;
  float hx=texture2D(uMap,t+vec2(ee,0.)).g-m.g,hy=texture2D(uMap,t+vec2(0.,ee)).g-m.g;
  float fade=1.-smoothstep(14.,60.,dist);
  #ifdef PLASTER
    // limewash over render over brick: broad tone, trowel grain, rain runs, and places where it has let go
    float broad=fb3(u*.33+vA.y*17.);float run=texture2D(uMap,vec2(u.x*.55,u.y*.045)+vA.y).r;
    vec3 m2=texture2D(uMap,t*2.7+.37).rgb;
    N=normalize(N-(tU*hx+tV*hy)*3.4*fade);
    alb*=.70+.44*m.r;alb*=.84+.30*m2.r;alb*=.78+.44*broad;alb*=mix(1.,.76,smoothstep(.62,.42,run)*.85);
    float pat=smoothstep(.50,.72,m.b*.42+fb3(u*.62+vA.y*29.)*.75);alb=mix(alb,alb*vec3(1.22,1.17,1.08)+.012,pat*.40*vA.z);
    float low=smoothstep(1.9,.2,u.y+broad*.8);alb*=mix(vec3(1.),vec3(.62,.60,.66),low*.75);
    if(vA.z>.9){float lose=fbm(u*.52+vA.y*41.)+.16*m2.r+.135*smoothstep(2.1,.8,u.y)-.17*smoothstep(2.0,3.2,u.y);float ex=smoothstep(.775,.79,lose),lip=smoothstep(.745,.775,lose)*(1.-ex);
      vec3 br=texture2D(uBrick,u*.62).rgb;vec3 bc=vec3(.40,.135,.075)*(.35+1.15*br.r)*(.60+.5*smoothstep(0.,.5,br.g));alb=mix(alb*(1.+lip*.35),bc,ex);ao*=1.-.35*ex*smoothstep(.83,.785,lose);}
  #endif
  #ifdef BRICK
    N=normalize(N-(tU*hx+tV*hy)*2.2*fade);alb=mix(alb*vec3(.80,.66,.58),alb,.35+.65*m.b);alb*=.45+.85*m.r;alb*=.72+.28*smoothstep(.0,.5,m.g);
  #endif
  #ifdef TILE
    N=normalize(N-(tU*hx+tV*hy)*2.4*fade);alb*=.45+1.15*m.r;alb*=.55+.6*m.g;
  #endif
  #ifdef COBBLE
    float big=fb3(vW.xz*.23+4.);N=normalize(N-(vec3(1,0,0)*hx+vec3(0,0,1)*hy)*3.0*fade);alb*=.62+.72*m.r;alb*=.80+.40*fb3(vW.xz*.6);ao*=mix(1.,.30+.70*smoothstep(.05,.50,m.g),mix(.45,1.,fade));
    wet=mix(.40,1.,smoothstep(.34,.62,big))*(.60+.40*(1.-m.g));gloss=1.;
  #endif
#endif
#ifdef WOOD
  float sl=vA.z;if(sl>0.){float f=fract(vU.y*sl);alb*=.58+.52*smoothstep(.0,.22,f)*smoothstep(1.,.75,f)+.1;}
  alb*=.88+.24*vn(u*vec2(26.,7.)+vA.y*9.);
#endif
#ifdef COPPER
  float st=fbm(vec2(u.x*1.6,u.y*.16));alb=mix(alb,alb*vec3(.55,.62,.62),smoothstep(.5,.72,st));alb=mix(alb,vec3(.42,.72,.62),smoothstep(.42,.25,st)*.5);
#endif
  // light
  float day=1.-smoothstep(.10,.46,uT),dusk=smoothstep(.1,.5,uT),nt=smoothstep(.46,.92,uT);
  vec3 up=mix(mix(vec3(.52,.47,.66),vec3(.42,.31,.64),dusk),vec3(.13,.17,.40),nt);
  vec3 gr=mix(mix(vec3(.46,.29,.22),vec3(.24,.17,.28),dusk),vec3(.045,.05,.12),nt);
  vec3 bk=mix(mix(vec3(.62,.50,.62),vec3(.38,.33,.56),dusk),vec3(.10,.15,.33),nt);
  vec3 am=mix(gr,up,N.y*.5+.5)+bk*max(N.z,0.)*.45+mix(vec3(.62,.30,.14),vec3(.02,.03,.07),smoothstep(.1,.7,uT))*max(-N.z,0.)*.8;
  vec3 L=SUN;float nl=max(dot(N,L),0.);float sh=day>0.?shade(vW,normalize(vN)):0.;
  vec3 sunC=vec3(3.6,1.72,.62);
  vec3 lit=am*ao+sunC*day*sh*pow(nl,.72);
  float rim=pow(1.-max(dot(N,V),0.),2.6)*pow(max(dot(-V,L),0.),2.);lit+=sunC*day*rim*vA.w*.9*mix(.35,1.,sh);
  vec3 spec=vec3(0.);
  for(int i=0;i<LAMPS;i++){vec3 d=uLamp[i].xyz-vW;float r2=dot(d,d);float r=uLamp[i].w;if(r2>r*r)continue;float fa=1.-r2/(r*r);fa*=fa;vec3 l=d/sqrt(r2);
    float w=max(dot(N,l)*.82+.18,0.);lit+=uLampC[i]*w*fa/(.45+r2*.55)*mix(.7,1.,ao);
    if(gloss>0.){vec3 h=normalize(l+V);spec+=uLampC[i]*pow(max(dot(N,h),0.),46.)*fa*.34*wet/(1.+r2*.05);}}
  vec3 c=alb*lit;
  if(gloss>0.){vec3 R=reflect(-V,normalize(mix(vec3(0.,1.,0.),N,.40)));R.y=abs(R.y);float fr=.05+.95*pow(1.-max(dot(vec3(0,1,0),V),0.),4.);
    vec3 sk=pow(skyBase(normalize(R),uT),vec3(2.0));c+=sk*fr*wet*.62*ao;float g=pow(max(dot(R,L),0.),26.);c+=sunC*day*g*wet*.55*mix(.12,1.,sh)*ao;c+=spec*1.4;}
#ifdef GLASS
  // vA.z when this window is lit (0..1 of the walk), vA.y seed
  float on=smoothstep(vA.z,vA.z+.045,uT);on*=1.-.5*step(.0,on)*step(on,.98)*step(.5,fract(uTime*9.+vA.y*7.))*step(.01,on);
  vec3 R=reflect(-V,normalize(vN));vec3 sk=pow(skyBase(normalize(vec3(R.x,abs(R.y)+.08,-abs(R.z))),uT),vec3(2.1));float fr=.10+.9*pow(1.-max(dot(normalize(vN),V),0.),3.);
  vec2 g=vU;float cur=smoothstep(.30,.24,abs(abs(g.x-.5)-.5)+.05*sin(g.y*9.+vA.y*6.)*0.);float fold=.75+.25*sin(g.x*60.+vA.y*20.);
  vec3 room=mix(vec3(1.35,.62,.18),vec3(1.7,.98,.42),smoothstep(.0,.9,g.y))*(.72+.5*smoothstep(.75,.1,length(g-vec2(.5,.72))));
  room=mix(room,room*vec3(1.05,.95,.85)*fold,cur);
  c=vec3(.012,.014,.03)+sk*fr*.75;c=mix(c,room*.95+sk*fr*.2,on);
#endif
  c+=pow(vC,vec3(2.2))*emi;
#ifdef EMIT
  float o=smoothstep(vA.z,vA.z+.03,uT);c=mix(c*.6+vec3(.02),vec3(2.4,.86,.25)*vA.w,o);
#endif
  // haze thickens towards the light, and thins out above the roofs
  vec3 hz=pow(clamp(skyBase(normalize(vec3(-V.x,.05,-V.z)),uT),0.,1.),vec3(2.1));hz=mix(hz,vec3(1.,.42,.17),.62*(1.-smoothstep(.08,.34,uT)));float fg=1.-exp(-max(dist-9.,0.)*mix(.0135,.0085,nt));fg*=mix(1.,.34,smoothstep(12.,46.,vW.y));
  c=mix(c,hz*mix(.95,.8,nt),fg);
  c=c*(1.+c*.12)/(1.+c*.62);c=pow(max(c,0.),vec3(1./2.2));
  float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.10);c+=(h21(gl_FragCoord.xy)-.5)/200.;
  gl_FragColor=vec4(c,1.);}`;

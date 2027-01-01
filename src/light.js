import {T,V,atlas} from './model.js';
// All swatches, signs and intermediate buffers are painted in display RGB.
// The last pass adds a fine blue pencil at depth breaks, contact shadows and paper grain.
export const U={
  seaRooms:{value:Array.from({length:3},()=>new T.Vector4())},
  strandFrame:{value:new T.Vector4()},
  taskLight:{value:new T.Vector4(0,0,0,0)},taskAxis:{value:V(0,0,-1)},
  taskMap:{value:null},taskMatrix:{value:new T.Matrix4()},
  bowLight:{value:new T.Vector4()},bowAxis:{value:V(1,0,0)},
  bowMap:{value:null},bowMatrix:{value:new T.Matrix4()},
  offshore:{value:0},solar:{value:V(1,0,0)},sunPath:{value:V()},
  marine:{value:V()}, // cloud cover, prevailing wind, sea mist
  time:{value:0}, gust:{value:-50}, cloud:{value:90}, shower:{value:.6},sunPower:{value:1},
  skyDir:{value:V(.61,.93,.44).normalize()}, inkMap:{value:atlas},
  sunMap:{value:null}, sunMatrix:{value:new T.Matrix4()},clipY:{value:-1000},
  waterImage:{value:null},dockImage:{value:null},waterMatrix:{value:new T.Matrix4()},dockMatrix:{value:new T.Matrix4()},
  deskLight:{value:1},lamp:{value:0},waveTrail:{value:Array.from({length:38},()=>new T.Vector4())},
  houseFrames:{value:Array.from({length:3},()=>new T.Vector4())},
  houseSizes:{value:Array.from({length:3},()=>new T.Vector4())},
  wakeAge:{value:-30},flare:{value:0}, arco:{value:0}, resolution:{value:new T.Vector2()},
};
export const glsl=`
uniform float time, gust,cloud,shower,sunPower,lamp,arco,deskLight,offshore;
uniform vec3 skyDir,marine,solar,sunPath;
uniform vec4 strandFrame,seaRooms[3];
vec2 serviceLocal(vec3 p,vec4 f){
 vec2 delta=p.xz-f.xy;
 return vec2(dot(delta,f.zw),dot(delta,vec2(-f.w,f.z)));
}
// daylight, warm low-angle light and artificial lighting at dusk
float poolAt(vec3 p,vec3 light){
 vec3 delta=p-light;
 return exp(-.145*dot(delta.xz,delta.xz)-.041*delta.y*delta.y);
}
float harbourLights(vec3 p){
 vec2 rel=p.xz-strandFrame.xy;
 if(dot(rel,rel)<1089.&&strandFrame.z>0.){
   vec3 q=vec3(abs(dot(rel,strandFrame.wz)),p.y,dot(rel,vec2(strandFrame.z,-strandFrame.w)));
   return .61*(poolAt(q,vec3(1.018,1.66,12.7))+poolAt(q,vec3(1.018,1.66,20.432)))+
         .26*poolAt(q,vec3(1.16,2.23,25.21));
 }
 if(p.x>30.){
   float glow=0.;
   for(int i=0;i<3;i++){
     vec4 f=seaRooms[i];vec2 r=serviceLocal(p,f);
     if(dot(r,r)>164.)continue;
     float h=i==0?3.21:i==1?2.39:4.35;
     vec3 q=vec3(r.x,(p.y-h)*(i==2?.89:1.42),r.y);
     glow+=1.18*poolAt(q,vec3(0.));
     if(i==2)glow+=.83*poolAt(q,vec3(3.4,-1.47,-2.79))+.59*poolAt(q,vec3(6.4,-.36,0.));
   }
   return glow;
 }
 if(p.x>10.||p.x< -27.||abs(p.z)>21.)return 0.;
 return poolAt(p,vec3(-6.72,5.,5.58))+poolAt(p,vec3(-6.87,5.,-4.88))
       +poolAt(p,vec3(-1.67,5.,-9.51))+poolAt(p,vec3(4.67,5.,12.6))
       +poolAt(p,vec3(-21.46,5.,-2.22))+poolAt(p,vec3(-21.46,5.,8.72))
       +poolAt(p,vec3(-21.,2.6,5.))+poolAt(p,vec3(-12.,3.,-.5))
       +poolAt(p,vec3(-12.,3.,8.))+poolAt(p,vec3(4.94,4.,-9.78));
}
vec3 horizonTint(){
 vec3 day=mix(vec3(.804,.936,.952),vec3(.575,.686,.735),marine.z);
 return mix(mix(vec3(.092,.183,.289),day,solar.x),vec3(1.,.576,.378),solar.y*(1.-marine.x*.8));
}
float seaHaze(float d){
 float range=max(0.,d-.6*max(cameraPosition.y-12.,0.));
 return smoothstep(45.-34.*marine.z,287.-146.*marine.z,range);
}
uniform vec4 houseFrames[3],houseSizes[3];
vec3 roomPosition(int i,vec3 p){
 vec4 h=houseFrames[i];
 vec2 d=p.xz-h.xy;
 return vec3(h.z*d.x-h.w*d.y,p.y-houseSizes[i].z,h.w*d.x+h.z*d.y);
}
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
// Longitudinal distance and lateral offset on the service road. The
// roof test for rain uses the same arc as the tunnel's light pools.
vec2 roadFrame(vec3 p){
 float d=-25.4-p.x,x=12.58-p.z;
 if(d<=3.)return vec2(d,x);
 if(x>9.)return vec2(17.13717+x-9.,12.-d);
 vec2 a=vec2(9.-x,d-3.);
 return vec2(3.+9.*atan(a.y,a.x),9.-length(a));
}
float hash12(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(hash12(a),hash12(a+vec2(1.,0.)),b.x),mix(hash12(a+vec2(0.,1.)),hash12(a+1.),b.x),b.y);
}
float fbm(vec2 p){
 return .5*noise(p)+.29*noise(mat2(1.81,1.,-1.,1.81)*p+13.)+.14*noise(p*4.3+15.)+.07*noise(p*9.1);
}
float windStop(vec3 p){
 float d=dot(p.xz,vec2(.87,.5))-gust;
 if(offshore>.5){
   d=mod(d+80.85,161.7)-80.85;
   return .39*marine.y+(.51+.53*marine.y)*exp(-.012*d*d);
 }
 return exp(-.017*d*d);
}
float sunlight(vec3 p){
 float d=dot(p.xz,vec2(.85,.46))-cloud+(noise(p.xz*.19+time*.1)-.5)*3.4;
 float direct=1.-.64*(1.-smoothstep(3.,14.,abs(d)));
 if(offshore>.5){
   float pattern=noise(p.xz*.027+vec2(time*.046,time*.021));
   float shade=smoothstep(.54,.79,pattern*.62+marine.x*.65);
   direct=(1.-.44*shade)*(1.-.91*smoothstep(.16,1.,marine.x))*(.15+.85*solar.x);
 }
 return direct;
}
float caustic(vec2 p,float t){
 p*=2.1;
 p+=.25*vec2(sin(p.y*1.9+t)+sin(p.x*1.6+t*.3),cos(p.x*2.+t*.72));
 float f=abs(sin(p.x*2.1+t)+sin(p.y*1.94+t*.35)+.73*cos(p.x*1.8+p.y*1.9+t*.55));
 return .3*(1.-smoothstep(.06,.52,f))+.7*(1.-smoothstep(.01,.16,f));
}
`;
export const shadowLib=`
uniform vec4 taskLight;
uniform sampler2D taskMap;
uniform mat4 taskMatrix;
uniform vec4 bowLight;
uniform sampler2D bowMap;
uniform mat4 bowMatrix;
float beamAt(vec3 p,mat4 projection,sampler2D depths,float rangeM){
 if(rangeM<.1)return 0.;
 vec4 clip=projection*vec4(p,1.);
 if(clip.w<.13||clip.w>rangeM)return 0.;
 vec3 q=clip.xyz/clip.w;
 float f=length(q.xy);
 if(f>=.994)return 0.;
 vec3 st=q*.5+.5;
 float z=st.z-.00007-.00049/clip.w;
 vec2 k=vec2(.00071,0.);
 float v=step(z,texture2D(depths,st.xy+k).r)+step(z,texture2D(depths,st.xy-k).r);
 v+=step(z,texture2D(depths,st.xy+k.yx).r)+step(z,texture2D(depths,st.xy-k.yx).r);
 float t=clip.w/rangeM;
 return .25*v*(1.-smoothstep(.18,.985,f))*(1.-smoothstep(.15,1.,t))/(1.+1.35*t*t);
}
float localBeam(vec3 p){
 return beamAt(p,taskMatrix,taskMap,taskLight.w)+beamAt(p,bowMatrix,bowMap,bowLight.w);
}
uniform sampler2D sunMap;
uniform mat4 sunMatrix;
float shadeAt(vec3 xyz){
 vec3 p=(sunMatrix*vec4(xyz,1.)).xyz*.5+.5;
 if(max(abs(p.x-.5),abs(p.y-.5))>.499)return 1.;
 float d=p.z-.00011;
 vec2 u=p.xy*4096.-.5;vec2 w=fract(u);vec2 a=(floor(u)+.5)/4096.;
 vec2 k=vec2(1./4096.,0.);
 float e00=step(d,texture2D(sunMap,a).r),e10=step(d,texture2D(sunMap,a+k.xy).r);
 float e01=step(d,texture2D(sunMap,a+k.yx).r),e11=step(d,texture2D(sunMap,a+k.xx).r);
 float occlusion=mix(mix(e00,e10,w.x),mix(e01,e11,w.x),w.y);
 if(offshore>.5)occlusion=mix(occlusion,1.,smoothstep(.365,.495,max(abs(p.x-.5),abs(p.y-.5))));
 return occlusion;
}
`;
const vertexShader=glsl+`
attribute vec4 tint;
attribute float kind;
varying vec4 paintColor;
varying vec3 W,N;
varying vec2 inkUV;
varying float code;
void main(){
 vec3 p=(modelMatrix*vec4(position,1.)).xyz;
 float wind=windStop(p);
 if(kind==7.){
   float gustFactor=.022+.135*wind;
   float s=sin(time*1.85+p.x*.62+p.z*.7+p.y*.38)+.5*sin(time*3.91+p.y*2.);
   p.x+=gustFactor*(s*.57-.84)*smoothstep(2.,7.,p.y);
   p.z+=gustFactor*.44*s;
   p.y+=gustFactor*.27*sin(p.x*2.+time*2.96+p.y);
 }
 if(kind==8.||kind==19.){
   float flex=smoothstep(0.,.83,uv.y);
   float t=(kind==19.?1.:.55)*flex;
   p.x+=t*.15*sin(time*1.43+p.x*1.7+p.y*3.3+p.z)*smoothstep(-3.1,-1.9,p.y);
   p.z+=flex*.06*cos(p.y*2.8+time+p.x);
 }
 if(kind==15.){
  p.y+=.05*sin(time*1.8+p.x*3.3+p.z)*cos(time*.75+p.z*1.2);
  p.z+=.04*sin(time*1.37+p.x*2.7+p.z);
 }
 if(kind==29.||kind==33.){
   float a=(.011+.037*wind)*smoothstep(0.,.98,uv.y);
   // Only the indoor curtains are gathered under a tie.
   if(kind==33.)a*=.59*smoothstep(.0,.24,abs(uv.y-.695));
   float s=sin(time*2.56+p.x*2.35+p.y*3.97+p.z*2.3)+.32*sin(p.y*10.-time*4.41);
   p.x-=a*(1.1+s);p.z+=a*(s-.63);p.y+=a*.23*s;
 }
 if(kind==20.||kind==21.||kind==27.){
   float s=sin(time*3.2+p.z*2.4+p.x*2.3)+.4*sin(time*5.-p.x*5.1);
   float a=(kind==21.?.018:.047)*(1.+wind*3.1);
   // On the boats, pin the luff to its mast and scale the flutter to the flag.
   if(kind==27.)a*=uv.y*length(modelMatrix[0].xyz);
   p.z+=a*s;p.x-=a*(.6*s+1.);
   p.y+=a*.4*sin(p.x*2.+p.y*1.9+time*4.);
 }
 paintColor=tint;inkUV=uv;code=kind;
 N=normalize(mat3(modelMatrix)*normal);W=p;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`;
const fragmentShader=glsl+shadowLib+`
uniform sampler2D inkMap;
uniform float clipY;
varying vec4 paintColor;
varying vec3 W,N;
varying vec2 inkUV;
varying float code;
void main(){
 if(W.y<clipY)discard;
 vec4 c=paintColor;
 if(inkUV.x>0.){
   vec4 ink=texture2D(inkMap,inkUV);
   if(ink.a<.35)discard;
   c.rgb*=ink.rgb;
 }
 vec3 n=normalize(N),v=normalize(cameraPosition-W);
 if(dot(n,v)<0.)n=-n;
 int k=int(code+.5);
 if(k==32){
   gl_FragColor=vec4(c.rgb,c.a*(1.-smoothstep(.16,1.,inkUV.y)));
   return;
 }
 vec3 albedo=c.rgb;
 float nl=dot(n,skyDir),facing=sat(dot(n,v));
 float lam=sat(nl),fres=pow(1.-facing,3.);
 vec2 q=abs(n.y)>.65?W.xz:(abs(n.z)>.65?W.xy:W.zy);
 float shade=shadeAt(W+n*.014);
 float sun=sunlight(W),l=shade*sun;
 float spec=pow(sat(dot(n,normalize(v+skyDir))),46.);
 float a=noise(q*1.7);
 float grain=hash12(floor(q*140.))-.5;
 float density=clamp(1.-max(fwidth(q.x),fwidth(q.y))*3.,0.,1.);
 float sparkle=0.;
 if(k==1||k==5||k==18||k==16||k==38){
   float b=fbm(q*4.7);
   float d=fbm(q*.81+vec2(3.1,8.7));
   float porous=step(.81,noise(q*47.))*density;
   albedo+=.065*(a-.5)+.065*(b-.5)+.04*grain*density-.088*porous;
   float mark=smoothstep(.53,.59,d+.13*(b-.5));
   albedo=mix(albedo,albedo*vec3(.83,.896,.91),.77*mark);
   if(k==5){
     float tide=W.y+(b-.5)*.23+.028*sin(q.x*7.);
     albedo*=mix(vec3(.43,.65,.63),vec3(.78,.87,.82),smoothstep(-.28,-.22,tide));
     albedo*=mix(vec3(.86,.93,.89),vec3(1.12,1.07,1.08),smoothstep(.16,.19,tide));
     albedo*=mix(vec3(.94,.99,.99),vec3(1.07,1.04,1.03),smoothstep(.47,.51,tide));
     if(tide<.25&&b>.62)albedo=mix(albedo,vec3(.21,.42,.32),.54);
   }
   if(n.y>.64){
     float wet=mark*.52+.24+step(17.5,code)*.16;
     sparkle=wet*(.12+.25*spec+.27*fres)*(.6+.4*b);
     albedo+=.025*smoothstep(.63,.66,b);
   }
 }else if(k==30||k==31){
   vec3 rp=roomPosition(0,W);
   vec2 reed=k==30?rp.xz:rp.zx;
   float fine=1.-smoothstep(.0014,.0047,fwidth(reed.x));
   float weave=.042*cos(980.*reed.x+.53*sin(reed.y*329.))*fine;
   weave-=.092*step(.924,fract(23.2*reed.x))*(1.-smoothstep(.004,.024,fwidth(reed.x)));
   albedo+=weave+.064*(noise(reed*vec2(39.,3.3))-.5);
 }else if(k==2){
   float b=fbm(q*vec2(2.,39.)+a*.61);
   albedo*=.925+.15*b+.051*grain*density;
   albedo-=.045*step(.7,b);
 }else if(k==3||k==4||k==22){
   sparkle=.052*fres+spec*.34+.05*smoothstep(.62,.65,dot(v,reflect(-skyDir,n)));
   if(k==4){
    float grain2=fbm(q*22.);
    albedo-=.045*(1.-a)*smoothstep(.62,.72,grain2);
    if(W.y<.23)albedo*=vec3(.73,.93,.93);
   }
 }else if(k==7){
   albedo+=.045*step(.5,a);
 }else if(k==11){
   float f=fract((W.x*1.32+W.y+W.z*1.16)*23.);
   albedo*=1.-.18*smoothstep(.28,.53,f)*density;
 }else if(k==12){
   float f=fbm(12.*q)+.32*noise(q*vec2(24.,1.9));
   albedo=mix(albedo,mix(vec3(.43,.22,.15),vec3(.8,.38,.15),a),smoothstep(.68,.76,f));
   albedo+=grain*.065*density;
 }else if(k==26){
   float d=fbm(vec2(q.x*.526,q.y*1.414));
   float level=q.y+.24*sin(q.x*.611)+.316*(d-.5)+.02*grain;
   float s=fract(level*1.83);
   albedo=mix(vec3(.476,.434,.377),vec3(.73,.66,.52),smoothstep(.0,.07,s));
   albedo*=.92+.14*d+.12*step(.51,s)+.093*grain*density-.06*step(.78,noise(q*8.));
   if(level<3.33)albedo*=vec3(.82,.87,.975);
 }else if(k==13){
   albedo*=(.94+.11*noise(q*3.));
   sparkle=spec*.16;
 }
 // Cool skylight, a narrow transition into direct sunlight and a warm upper plane.
 float nd=.12+.34*lam+.32*smoothstep(-.06,.045,nl)+.22*smoothstep(.56,.65,nl);
 float band=nd*l;
 vec3 ambient=mix(vec3(.59,.72,.81),vec3(.78,.875,.955),n.y*.5+.5);
 ambient*=mix(vec3(.835,.909,.986),vec3(1.),sunPower);
 vec3 light=ambient+band*vec3(.355,.237,.115);
 vec3 col=albedo*light+vec3(.025,.044,.061)*(1.-band)*(.82-.25*n.y);
 col+=vec3(.98,.94,.73)*sparkle*(.19+.81*l);
 // Daylight from the opening and warm light bounced from the timber.
 // All three rooms perform this test in their own metre-based frame.
 if(W.x< -7.5&&W.z< -6.44&&W.y>4.){
   for(int i=0;i<3;i++){
     vec4 b=houseSizes[i];
     vec3 p=roomPosition(i,W);
     if(abs(p.x)<b.x-.058&&abs(p.z)<b.y-.061&&p.y>-.056&&p.y<b.w+.005){
       vec3 pos=i==0?vec3(-.413,1.921,.144):(i==1?vec3(-.51,1.81,.224):vec3(.293,1.034,-.832));
       vec3 toLamp=pos-p;
       vec2 a=houseFrames[i].zw;
       vec3 localN=vec3(dot(n.xz,vec2(a.x,-a.y)),n.y,dot(n.xz,a.yx));
       float glow=(.53+.47*sat(dot(localN,normalize(toLamp))))/(1.+dot(toLamp,toLamp)*(i==2?3.8:.69));
       if(i==2)glow*=deskLight;
       float opening=sat((p.z+b.y)/(b.y*2.));
       vec2 space=b.xy-abs(p.xz)-.118;
       vec2 rim=vec2(1.)-smoothstep(vec2(.0),vec2(.36),space);
       float border=max(rim.x,rim.y);
       float edge=1.-smoothstep(.03,.45,min(p.y,b.w-p.y));
       float occlusion=border*edge+rim.x*rim.y;
       float below=i==1?1.-smoothstep(.05,.84,p.y):1.-smoothstep(.02,.39,p.y);
       float back=1.-smoothstep(.24,.92,p.z+b.y);
       float bounce=1.-.108*occlusion-.097*below*back;
       col*=vec3(1.035,.984,.934);
       col+=albedo*(vec3(.078,.064,.034)+glow*vec3(.33,.203,.076)+opening*vec3(.04,.066,.077))*(1.-band);
       col+=glow*vec3(.063,.035,.012);
       if(i==1){
         vec3 hood=p-vec3(-1.08,1.59,-.756);
         col+=vec3(.112,.081,.039)*sat(-hood.y*4.)/(1.+dot(hood,hood)*2.7);
       }
       col*=bounce;
       // Gently roll off paper, enamel and porcelain highlights in the
       // shade. This keeps the markings legible beside an open window.
       col-=max(col-.858,vec3(0.))*.43;
     }
   }
 }
 if(W.x>3.68&&W.x<6.2&&W.y>1.832&&W.y<4.55&&abs(W.z+9.78)<1.19){
   vec3 p=W-vec3(4.94,1.35,-9.78);
   if(length(p.xz)<1.248-.076*p.y){
     vec3 lampDir=vec3(.19,2.621,-.132)-p;
     float beam=(.42+.58*sat(dot(n,normalize(lampDir))))/(1.+dot(lampDir,lampDir)*.96);
     col*=vec3(1.019,.986,.924);
     col+=(albedo*vec3(.52,.336,.142)+vec3(.084,.043,.009))*beam;
     col*=.88+.12*smoothstep(.49,.96,p.y);
     col-=max(col-.878,vec3(0.))*.48;
   }
 }
 if(k==7)col=albedo*(mix(vec3(.62,.79,.85),vec3(1.14,1.075,.98),band))+.025;
 if(k==6)col+=vec3(.05,.052,.045);
 if(k==9)col=albedo*vec3(1.03,1.04,1.)+.028;
 if(k==17){
   col=mix(col,vec3(.97,1.,1.),fres+.135+.5*spec);
   c.a=sat(c.a+fres*.41+spec*.35);
 }
 if(k==22)col=mix(col,vec3(.77,1.,1.),.38)+fres*.22;
 if(k==24)col+=vec3(.95,.60,.16)*lamp;
 if(k==25)col=vec3(1.,.985,.84)*(.86+.25*sun);
 if(k==34||k==35){
   vec2 road=roadFrame(W);
   float d=max(0.,road.x+.5);
   float daylight=exp(-.36*d);
   float lampDist=mod(road.x-.84+1.725,3.45)-1.725;
   float wall=sat((W.y-1.35)*.33);
   float warm=exp(-sq(lampDist)*(.35+wall*.99)-sq(road.y)*.14);
   float roofGlow=warm/(.23+sq(5.68-W.y));
   vec3 dark=vec3(.124,.163,.214)+(.97-.51*wall)*vec3(.27,.153,.062)*warm;
   vec3 pools=albedo*(dark+vec3(.26,.151,.052)*roofGlow)+vec3(.019,.048,.074);
   col=mix(pools,albedo*vec3(.94,1.,1.04)+.026,daylight*.89);
   col=mix(col,vec3(.06,.091,.136),.72*smoothstep(7.,21.,d));
   if(k==35)col=albedo*(.56+.49*exp(-.067*d))+.09;
 }
 if(k==36){
   vec2 p=vec2(W.x+37.4,W.y-5.03);
   float pool=exp(-.58*sq(p.x)-.28*sq(p.y));
   col=albedo*(vec3(.32,.39,.48)+pool*vec3(.69,.52,.29))+vec3(.016,.032,.048);
 }
 if(k==38){
   float tide=.135+.095*sin(time*1.86+noise(q*.6));
   float wet=1.-smoothstep(tide-.052,tide+.236,W.y+.1*(a-.5));
   float ripple=noise(vec2(W.x*6.7+W.z*4.6,W.z*.87)+.64*a);
   col*=mix(vec3(.926,.926,.906),vec3(.782,.803,.839),wet)*(.964+.065*ripple);
   col+=vec3(.12,.16,.15)*fres*wet;
 }
 if(k==10 || (k!=38&&W.y<1.2&&W.y>0.&&abs(n.y)<.9)){
   float ref=caustic(q+W.xz*.16,time*.84);
   float factor=k==10?.36:.155*sat(1.3-W.y);
   col+=vec3(.42,.92,.93)*(.24+ref)*factor*sun;
 }
 if(W.y<0. && (W.y>-3.24||offshore>.5) && k!=23){
   // Under the surface a short sight line preserves the shell and sand colours.
   float depthTint=.22+.78*smoothstep(0.,4.7,length(cameraPosition-W));
   float water=sat(-W.y*.9)*mix(1.,depthTint,smoothstep(0.,1.37,-cameraPosition.y));
   col*=mix(vec3(1.),vec3(.65,.93,.93),water);
   col=mix(col,vec3(.044,.52,.57),.22*water);
   vec2 pool=W.xz+W.y*.13;
   if(offshore>.5)pool+=.69*W.y*n.xz;
   col+=vec3(.5,.91,.83)*caustic(pool,time*.81)*(.055+.16*l)*(1.-smoothstep(3.3,12.,-W.y));
   if(offshore>.5){
     float murk=1.-exp(-.12*max(0.,-W.y-3.3)-.048*max(0.,-cameraPosition.y)*length(W-cameraPosition)*.34);
     col=mix(col,vec3(.029,.246,.385),murk);
     if(cameraPosition.y>=0.){
       float pathInWater=length(cameraPosition-W)*(-W.y)/(cameraPosition.y-W.y);
       col=mix(col,vec3(.028,.426,.513),.94*smoothstep(7.,27.,pathInWater));
     }
   }
 }
 if(k==14)col=mix(col,vec3(.77,.93,.955),.47);
 if(k==28){
   float rim=1.-smoothstep(.22,.62,facing);
   float gleam=smoothstep(.94,.99,dot(n,normalize(v+skyDir)));
   col=mix(vec3(.30,.83,.91),vec3(.96,1.,1.),sat(rim+.57*gleam));
   c.a=sat(.13+.65*rim+.72*gleam);
 }
 float dist=length(cameraPosition-W);
 col=mix(col,vec3(.78,.94,.98),.115*smoothstep(10.,83.,dist));
 if(offshore>.5){
   if(k!=9&&k!=25&&k!=35&&k!=36){
     vec3 dusk=vec3(1.11,.763,.602)*(.78+.32*shade*lam);
     vec3 moon=vec3(.233,.359,.553)+vec3(.133,.169,.201)*shade*lam;
     vec3 tint=mix(moon,vec3(1.),solar.x);
     tint=mix(tint,dusk,solar.y*.79);
     if(k==34)tint=mix(tint,vec3(1.),.73);
     col*=tint;
     if(solar.z>.001){
       if(k==37)col=mix(col,vec3(1.,.757,.387)*(.82+.17*noise(2.1*q)),solar.z);
       float lamps=harbourLights(W);
       if(W.x< -7.&&W.z< -5.&&W.y>3.){
         for(int i=0;i<3;i++){
           vec3 r=roomPosition(i,W);
           vec4 b=houseSizes[i];
           if(abs(r.x)<b.x+.08&&abs(r.z)<b.y+.08&&r.y>-.1&&r.y<b.w+.03)
             lamps+=.96*(i==2?deskLight:1.);
         }
       }
       float nearLight=.19*(1.-smoothstep(.55,3.3,dist));
       col+=solar.z*(albedo+.05)*(vec3(.887,.548,.224)*min(1.15,lamps)+vec3(.79,.84,1.)*nearLight);
       if(k==24)col+=solar.z*vec3(.83,.5,.17)*lamp;
     }
   }
   if((taskLight.w>.1||bowLight.w>.1)&&k!=9&&k!=25){
     vec3 point=W+n*.011;
     float level=0.;
     if(taskLight.w>.1)level+=beamAt(point,taskMatrix,taskMap,taskLight.w)*(.29+.71*max(0.,dot(normalize(taskLight.xyz-W),n)));
     if(bowLight.w>.1)level+=beamAt(point,bowMatrix,bowMap,bowLight.w)*(.29+.71*max(0.,dot(normalize(bowLight.xyz-W),n)));
     vec3 litSurface=col+vec3(1.,.941,.746)*(albedo+.1)*level*(.827-.437*solar.x);
     vec3 glare=max(litSurface-.856,vec3(0.));
     col=mix(litSurface,litSurface-glare+glare/(1.+6.74*glare),smoothstep(.0,.23,level));
   }
   // A shallow view through the shelf can hit the bed hundreds of metres
   // away. Distant water has its own extinction, never peach-coloured fog.
   float haze=seaHaze(dist);
   col=mix(col,horizonTint(),haze*smoothstep(-1.35,0.,W.y));
   if(clipY>0.)c.a*=1.-smoothstep(.06,.91,haze);
   // The reflection camera also lies below zero, looking up at dry land.
   if(cameraPosition.y<0.&&clipY<0.)col=mix(col,vec3(.029,.246,.385),smoothstep(7.,46.,dist));
 }
 gl_FragColor=vec4(col,c.a);
}
`;
const skyVert=`
varying vec3 direction;
void main(){
 direction=position;
 vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
 gl_Position=p.xyww;
}`;
const skyFrag=glsl+`
varying vec3 direction;
void main(){
 vec3 v=normalize(direction);
 vec3 col=mix(vec3(.976,.994,.958),vec3(.49,.853,.946),smoothstep(-.145,.55,v.y));
 vec2 st=v.xz/max(.085,v.y+.14);
 float a=fbm(st*.72+vec2(time*.008,0.));
 float cloudForm=fbm(st*vec2(2.3,1.7)+time*.014+a*1.45);
 float cover=smoothstep(.52,.63,cloudForm)*smoothstep(-.04,.07,v.y);
 col=mix(col,vec3(.996,1.,.97)-.06*smoothstep(.64,.73,cloudForm),cover*.8);
 col+=.075*pow(sat(dot(v,skyDir)),6.);
 col=mix(col*vec3(.717,.843,.934),col,sunPower);
 if(offshore>.5){
  float cloudBank=fbm(st*.44+vec2(time*.016,-time*.004));
  float extent=cloudForm*.45+cloudBank*.55+marine.x*.58;
  float clouds=smoothstep(.56,.685,extent);
  vec3 blue=mix(vec3(.44,.817,.96),vec3(.329,.488,.623),marine.x);
  vec3 zenith=mix(blue,vec3(.96,.969,.935),.63*(1.-smoothstep(.04,.61,v.y)));
  vec3 cloudTone=mix(vec3(1.,1.,.974),vec3(.38,.495,.596),smoothstep(.55,1.21,extent));
  cloudTone+=.089*(cloudForm-.47)-.088*marine.z;
  col=mix(zenith,cloudTone,clouds);
  col+=vec3(.16,.13,.097)*pow(sat(dot(v,skyDir)),6.)*sunPower;
  if(arco>0.){
   float r=(length(vec2(v.y+.135,dot(v.xz,vec2(-.165,.986))))-.52)*21.;
   vec3 arcColor=.56+.4*cos(vec3(1.45,3.11,4.85)+3.3*r);
   col=mix(col,arcColor,arco*(1.-smoothstep(.32,1.,abs(r)))*.159*smoothstep(.1,.5,v.x));
  }
  float sundot=max(0.,dot(v,sunPath)),moondot=max(0.,dot(v,-sunPath));
  float clearSky=1.-clouds*.89;
  vec3 night=mix(vec3(.084,.158,.281),vec3(.012,.031,.113),smoothstep(.02,.64,v.y));
  night+=clouds*vec3(.051,.058,.077);
  vec2 cell=v.xz*188./(.72+abs(v.y));
  float star=hash12(floor(cell));
  float starShape=1.-smoothstep(.016,.22,length(fract(cell)-.5));
  night+=vec3(.79,.92,1.)*starShape*step(.975,star)*clearSky*smoothstep(.05,.43,v.y)*(.73+.25*sin(star*1094.+time*1.4));
  night+=vec3(.22,.35,.56)*pow(moondot,98.)*clearSky;
  col=mix(night,col,solar.x);
  vec3 sunset=mix(vec3(1.,.474,.286),vec3(.266,.277,.539),smoothstep(.02,.62,v.y));
  sunset+=clouds*vec3(.216,.158,.114)*(.28+pow(sundot,3.));
  col=mix(col,sunset,solar.y*(1.-.72*marine.x));
  col=mix(horizonTint(),col,smoothstep(-.003,.161,v.y));
  float air=smoothstep(-.025,.055,v.y)*clearSky;
  col+=vec3(1.,.63,.277)*(.38*pow(sundot,32.)+.51*pow(sundot,380.))*air;
  col=mix(col,vec3(1.,.984,.815),air*smoothstep(.99932,.99948,sundot));
  col=mix(col,vec3(.894,.957,1.),air*smoothstep(.99948,.99957,moondot));
  if(cameraPosition.y<0.)col=vec3(.029,.246,.385);
 }else if(v.y<-.0001){
  vec2 g=cameraPosition.xz+v.xz*(-3.89-cameraPosition.y)/v.y;
  vec2 dist=abs(g+vec2(.87,.65))-vec2(15.8);
  float d=length(max(vec2(0.),dist));
  float s=exp(-d*.26)*.15+exp(-d*.72)*.17;
  vec3 base=mix(vec3(.81,.938,.952),vec3(.942,.984,.965),smoothstep(-40.,38.,dot(g,vec2(1.,.55))));
  base*=mix(vec3(.86,.921,.982),vec3(1.),sunPower);
  base-=s*vec3(.99,.58,.48);
  col=mix(col,base,smoothstep(.0,.29,-v.y));
 }
 gl_FragColor=vec4(col,1.);
}
`;
const postFrag=glsl+`
uniform sampler2D image, zBuf;
uniform vec2 texel;
uniform float focalPx,nearZ,farZ;
varying vec2 tc;
float viewZ(vec2 u){
 float z=texture2D(zBuf,u).r;
 return nearZ*farZ/(farZ-z*(farZ-nearZ));
}
float edge(vec2 d,float z){
 float a=viewZ(tc+d),b=viewZ(tc-d);
 return sat((max(a,b)-z-abs(min(a,b)-z)*1.14)*focalPx/z*.19-.28);
}
void main(){
 vec4 beauty=texture2D(image,tc);
 vec3 col=beauty.rgb;
 float z=viewZ(tc);
 if(z<min(farZ*.98,300.)){
   // The second difference rejects sloping surfaces, keeping the fine outer contour.
   vec2 d=texel*clamp(focalPx*.00067,.78,2.25);
   float e=max(edge(vec2(d.x,0.),z),edge(vec2(0.,d.y),z));
   float e2=max(edge(d*.72,z),edge(vec2(d.x,-d.y)*.72,z));
   float pen=(.6*e+.4*e2)*smoothstep(.04,.82,beauty.a);
   if(farZ>200.)pen*=1.-smoothstep(.01,.63,seaHaze(z));
   float ao=0.;
   // Rotate the sampling disk and jitter each radius, so the wall behind a
   // small projecting object receives a soft contact shadow without rings.
   float jitter=hash12(gl_FragCoord.xy+vec2(103.7,14.62));
   float rotation=jitter*3.141593;
   float span=clamp(focalPx*.314/z,3.,88.);
   for(int j=0;j<10;j++){
     float a=rotation+2.39996*float(j);
     vec2 dir=vec2(cos(a),sin(a))*texel;
     float r=1.21+span*(.033+.944*sq((float(j)+fract(.759*float(j)+jitter*4.37))*.1));
     float p=(z-viewZ(tc+r*dir)),q=(z-viewZ(tc-r*dir));
     float scale=focalPx/(z*r);
     float diff=sat((max(p,q)-abs(min(p,q))*.87)*scale*.85-.13);
     ao+=diff*(1.-smoothstep(.07,.72,max(p,q)));
   }
   col*=1.-vec3(.032,.026,.021)*ao*(.15+.85*beauty.a);
   vec3 lineColor=col*vec3(.34,.44,.51)+vec3(.035,.085,.116);
   col=mix(col,lineColor,pen*.74);
 }
 vec3 wet=vec3(0.);
 for(int i=0;i<6;i++){
   vec2 r=vec2(cos(1.0472*float(i)),sin(1.0472*float(i)));
   vec3 b=texture2D(image,tc+texel*r*3.6).rgb;
   wet+=max(b-.856,0.)*smoothstep(.79,1.,dot(b,vec3(.36,.5,.14)));
 }
 col+=wet*.069;
 // A light print finish, preserving both turquoise shadows and cream highlights.
 col=mix(vec3(dot(col,vec3(.27,.59,.14))),col,1.077);
 col=(col-.53)*1.038+.529;
 col+=(hash12(gl_FragCoord.xy)-.5)*.011;
 gl_FragColor=vec4(col,1.);
}
`;
function depthRT(w,h,samples=0){
 const rt=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),samples,stencilBuffer:false});
 rt.depthTexture.minFilter=T.NearestFilter;rt.depthTexture.magFilter=T.NearestFilter;return rt;
}
export function stage(){
 const renderer=new T.WebGLRenderer({powerPreference:'high-performance',antialias:false,alpha:false,preserveDrawingBuffer:true});
 renderer.autoClear=true;renderer.setClearColor(0x000000,0);
 document.body.appendChild(renderer.domElement);
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(32,1,.065,190);
 camera.layers.enableAll();scene.add(camera);
 const common={vertexShader,fragmentShader,uniforms:U,side:T.DoubleSide};
 const solid=new T.ShaderMaterial(common),translucent=new T.ShaderMaterial({...common,transparent:true,depthWrite:false,forceSinglePass:true});
 const materials=[solid,translucent,translucent,solid];
 const sun=new T.OrthographicCamera(-23,23,23,-23,1,86);
 sun.position.copy(U.skyDir.value).multiplyScalar(45);sun.lookAt(0,0,0);sun.updateMatrixWorld();
 const spot=new T.PerspectiveCamera(48,1,.117,36),spotTarget=V(),spotRT=depthRT(768,768);
 const bowRT=depthRT(768,768);
 U.taskMap.value=spotRT.depthTexture;U.bowMap.value=bowRT.depthTexture;
 function drawBeam(beam,axis,matrix,rt){
   if(!beam.w)return;
   spot.position.set(beam.x,beam.y,beam.z);
   spot.lookAt(spotTarget.copy(spot.position).add(axis));
   spot.updateMatrixWorld();
   matrix.multiplyMatrices(spot.projectionMatrix,spot.matrixWorldInverse);
   renderer.setRenderTarget(rt);renderer.render(scene,spot);
 }
 const shadows=depthRT(4096,4096);
 U.sunMap.value=shadows.depthTexture;U.sunMatrix.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
 const depth=new T.ShaderMaterial({uniforms:{time:U.time,gust:U.gust,marine:U.marine,offshore:U.offshore},side:T.DoubleSide,vertexShader,
  fragmentShader:'void main(){gl_FragColor=vec4(1.);}',colorWrite:false});
 const sky=new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({uniforms:U,vertexShader:skyVert,fragmentShader:skyFrag,side:T.BackSide,depthWrite:false}));
 sky.layers.set(2);sky.frustumCulled=false;sky.renderOrder=-500;scene.add(sky);
 const mirror=new T.PerspectiveCamera();mirror.layers.set(0);mirror.layers.enable(1);mirror.layers.enable(3);
 const seaRT=new T.WebGLRenderTarget(1,1),pierRT=new T.WebGLRenderTarget(1,1);
 U.waterImage.value=seaRT.texture;U.dockImage.value=pierRT.texture;
 function reflection(y,rt,mat){
  const dir=camera.getWorldDirection(V());dir.y*=-1;
  mirror.position.copy(camera.position);mirror.position.y=y*2-camera.position.y;
  mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);mirror.up.y*=-1;
  mirror.lookAt(mirror.position.clone().add(dir));mirror.projectionMatrix.copy(camera.projectionMatrix);
  mirror.updateMatrixWorld(true);
  mat.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  U.clipY.value=y+.021;
  renderer.setRenderTarget(rt);renderer.render(scene,mirror);U.clipY.value=-1000;
 }
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const canvasRT=depthRT(2,2,4);
 // Desktop preview uses multisampling. For capture, shade 2x2 distinct subpixels
 // all the way through the pencil pass and box-filter into each output pixel.
 const resolved=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
 const output=new T.Scene();
 const finish=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:{sheet:{value:resolved.texture}},depthWrite:false,depthTest:false,
   vertexShader:'varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:'varying vec2 tc;uniform sampler2D sheet;void main(){gl_FragColor=texture2D(sheet,tc);}'
 }));
 finish.frustumCulled=false;output.add(finish);
 const post={...U,image:{value:canvasRT.texture},zBuf:{value:canvasRT.depthTexture},texel:{value:new T.Vector2()},focalPx:{value:0},nearZ:{value:camera.near},farZ:{value:camera.far}};
 const pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:post,depthTest:false,depthWrite:false,vertexShader:'varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:postFrag}));
 pass.frustumCulled=false;screen.add(pass);
 let sw=0,sh=0,exporting=false,ss=1;
 function lockFrame(on){
   if(exporting===on)return;
   exporting=on;sw=0;
   canvasRT.dispose();canvasRT.samples=on?0:4;
   resize();
 }
 function resize(){
  const w=Math.max(2,window.innerWidth),h=Math.max(2,window.innerHeight);
  let px=Math.min(window.devicePixelRatio||1,2,4096/Math.max(w,h));
  const a=Math.floor(w*px),b=Math.floor(h*px);
  if(sw===a&&sh===b)return;
  sw=a;sh=b;renderer.setPixelRatio(px);renderer.setSize(w,h);
  ss=exporting&&Math.max(a,b)*2<=renderer.capabilities.maxTextureSize?2:1;
  camera.aspect=w/h;camera.updateProjectionMatrix();U.resolution.value.set(sw*ss,sh*ss);
  canvasRT.setSize(a*ss,b*ss);post.texel.value.set(1/(a*ss),1/(b*ss));
  resolved.setSize(ss===2?a*ss:1,ss===2?b*ss:1);
  let scale=exporting?Math.min(1.125,3100/a):Math.min(.76,1850/a);
  seaRT.setSize(Math.floor(a*scale),Math.floor(b*scale));
  pierRT.setSize(Math.floor(a*scale*.78),Math.floor(b*scale*.78));
 }
 function draw(){
   resize();camera.updateMatrixWorld();scene.updateMatrixWorld();
   const sea=camera.far>200;
   U.offshore.value=sea?1:0;post.farZ.value=camera.far;
   // At deck height follow the ship. From above follow the part of the
   // sea in view, so the port keeps its shadows when the camera pulls back.
   let cx=0,cz=0;
   if(sea){
     const q=camera.position,dir=camera.getWorldDirection(V());
     const look=T.MathUtils.smoothstep(q.y,7,26)*Math.max(q.y,0)/Math.max(.22,-dir.y);
     const x=q.x+dir.x*look,z=q.z+dir.z*look;
     const pan=T.MathUtils.smoothstep(Math.hypot(x,z),12,24);
     cx=Math.round(x*pan);cz=Math.round(z*pan);
   }
   sun.position.copy(U.skyDir.value).multiplyScalar(45);
   sun.position.x+=cx;sun.position.z+=cz;sun.lookAt(cx,0,cz);sun.updateMatrixWorld();
   U.sunMatrix.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
   renderer.setRenderTarget(shadows);scene.overrideMaterial=depth;renderer.render(scene,sun);
   if(sea){
     drawBeam(U.taskLight.value,U.taskAxis.value,U.taskMatrix.value,spotRT);
     drawBeam(U.bowLight.value,U.bowAxis.value,U.bowMatrix.value,bowRT);
   }
   scene.overrideMaterial=null;
   if(camera.position.y>0)reflection(0,seaRT,U.waterMatrix);
   if(camera.position.y>1.35&&(!sea||camera.position.length()<75))reflection(1.358,pierRT,U.dockMatrix);
   renderer.setRenderTarget(canvasRT);renderer.render(scene,camera);
   post.focalPx.value=sh*ss*.5*camera.projectionMatrix.elements[5];
   renderer.setRenderTarget(ss===2?resolved:null);renderer.render(screen,ortho);
   if(ss===2){renderer.setRenderTarget(null);renderer.render(output,ortho)}
 }
 resize();return {renderer,camera,scene,materials,draw,resize,lockFrame};
}

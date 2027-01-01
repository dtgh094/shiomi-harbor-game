import {T,V,PI,TAU,H,rnd,geoData,D,sin,cos} from './model.js';
import {U,glsl,shadowLib} from './light.js';
export const swell=`
float swell(vec2 p){
 float w=windStop(vec3(p.x,0.,p.y));
 return (.029*sin(p.x*1.47+p.y*.56+time*1.3)+.023*sin(p.y*2.18-.82*p.x-time*1.81)+.014*cos(p.y*4.2+p.x*2.4+time*2.07))*(1.+.72*w);
}
`;
const waterVertex=glsl+swell+`
varying vec3 W;
varying vec2 coord;
void main(){
 vec3 w=(modelMatrix*vec4(position,1.)).xyz;
 #ifdef BAY
  w.y+=swell(w.xz);
 #endif
 #ifdef CUT
  w.y+=smoothstep(-.6,0.,w.y)*swell(w.xz);
 #endif
 W=w;coord=uv;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
export const rainMarks=`
vec2 rainMarks(vec2 p,float spd){
 vec2 cell=floor(p);
 float phase=hash12(cell);
 float t=fract(time*spd*(.81+.41*phase)+phase*14.);
 vec2 center=vec2(hash12(cell+3.9),hash12(cell+6.31));
 float r=length(fract(p)-.26-center*.48);
 float width=clamp(fwidth(r),.004,.053);
 vec2 z=abs(r-vec2(.27*t,.27*t-.047));
 float activeRain=smoothstep(.1,.15,t)*(1.-smoothstep(.45,1.,t))*step(phase,offshore>.5?shower:.16+shower*.76);
 float a=1.-smoothstep(width*.6,.009+width*1.7,z.x);
 float b=1.-smoothstep(width*.3,.007+width*1.4,z.y);
 return vec2((a+.48*b)*activeRain,(1.-smoothstep(.005,.028+width,r))*step(t,.13)*step(phase,shower));
}
`;
const waterFrag=glsl+shadowLib+swell+rainMarks+`
uniform sampler2D waterImage,dockImage;
uniform mat4 waterMatrix,dockMatrix;
uniform vec4 waveTrail[38];
uniform float wakeAge;
varying vec3 W;
varying vec2 coord;
vec2 mirrorUV(mat4 mat,vec3 p){
 vec4 pos=mat*vec4(p,1.);
 return pos.xy/pos.w*.5+.5;
}
float strips(vec2 q,float t){
 float n=noise(q*vec2(1.,6.)+t*.51);
 return noise(q*vec2(2.1,9.1)+vec2(.38*sin(t+q.y*2.4),n*.87-t*.62));
}
void main(){
 float sun=sunlight(W),occl=shadeAt(W+vec3(0.,.012,0.));
 vec3 V=normalize(cameraPosition-W);
 vec2 p=W.xz;
 float t=time*.76,wind=windStop(W);
 float glimmer=(.12+occl*.88)*sun;
 #ifdef CUT
    float y=coord.y;
    float depth=sat(-W.y*.315);
    vec2 a=vec2(W.x+W.z,W.y);
    float light=fbm(vec2(1.42*a.x+sin(time*.94+a.y*2.61)*.23,.72*a.y-.55*t));
    float beam=smoothstep(.51,.71,light);
    vec3 col=mix(vec3(.079,.716,.747),vec3(.026,.321,.454),depth*.94);
    col+=vec3(.062,.19,.165)*beam*(1.-depth*.75);
    col+=.06*caustic(a*vec2(.78,.52),t)*(1.-depth);
    float edge=smoothstep(.959,.992,y);
    col=mix(col,vec3(.54,.956,.938),edge*.58);
    col+=vec3(.29,.33,.28)*smoothstep(.992,.997,y);
    float alpha=.36+.18*depth+.14*edge;
    if(cameraPosition.y<1.65)alpha*=mix(.50,.72,smoothstep(.22,2.05,length(cameraPosition-W)));
    if(!gl_FrontFacing)discard;
    gl_FragColor=vec4(col,alpha);return;
 #endif
 #ifdef PUDDLE
   if(cameraPosition.y<=1.35)discard;
   vec2 drops=rainMarks(p*1.8,.90)+rainMarks(p*1.52+17.5,1.24)*.54;
   vec2 q=p*4.5;
   vec2 uv=mirrorUV(dockMatrix,vec3(p.x,1.358,p.y));
   uv+=vec2(noise(q),noise(q+2.31))*.00086+vec2(.0011,.0048)*drops.x;
   vec4 refl=texture2D(dockImage,uv);
   vec3 reflected=mix(vec3(.78,.922,.994),refl.rgb,refl.a);
   float e=1.-smoothstep(.89,1.,length(coord*2.-1.));
   vec3 c=mix(vec3(.72,.83,.876),reflected,.92);
   c+=vec3(.054,.048,.028)*sun+.29*drops.x+.27*drops.y;
   c+=.092*(1.-e);
   if(offshore>.5)c=mix(c,mix(horizonTint(),refl.rgb,refl.a)+.08*drops.x,1.-solar.x);
   float opacity=clamp(.76-V.y*.31,.35,.81);
   gl_FragColor=vec4(c,opacity);return;
 #endif
 #ifdef BAY
   vec2 rain=rainMarks(p*.96,.83)+rainMarks(p*1.37+vec2(17.7,7.),1.067)*.61;
   float f=fbm(p*vec2(.66,1.11)+vec2(t*.21,-t*.33));
   float g=fbm(p*vec2(1.26,2.84)-vec2(t*.28,-t*.52));
   float waves=strips(p+f*.22,t);
   float small=strips(p*2.4+7.9,t*2.);
   float broad=noise(p*vec2(.42,.81)-t*.29);
   float b=.35*broad+.28*waves+.37*f;
   float n=g*.72+waves*.28-.5;
   vec2 offset=vec2(f-.5+.7*n,(g-.5)*1.4+.72*(waves-.5));
   offset+=wind*.52*vec2(small-.5,waves-.5);
   offset+=.23*vec2(rain.x,-rain.x);
   vec2 uv=mirrorUV(waterMatrix,vec3(p.x,0.,p.y));
   float scale=clamp(24./max(5.,length(cameraPosition-W)),.42,2.2);
   uv+=scale*vec2(.052,.116)*(floor(offset*24.)/24.);
   vec4 r=texture2D(waterImage,clamp(uv,.002,.998));
   float refl=r.a*smoothstep(0.,.025,min(uv.x,1.-uv.x))*smoothstep(0.,.045,min(uv.y,1.-uv.y));
   float shade=(1.-occl)*.74+(1.-sun)*.55;
   // A block-printed sea. The value of the actual reflected paint picks the colour.
   vec3 deep=vec3(.048,.587,.67),mid=vec3(.087,.756,.785),crest=vec3(.412,.904,.868);
   float bands=(floor(b*8.)/8.)*.54+.46*b;
   vec3 bay=mix(deep,mid,smoothstep(.18,.55,bands));
   bay=mix(bay,crest,smoothstep(.48,.79,bands));
   bay+=vec3(.045,.035,.029)*step(.62,g);
   bay=mix(bay,vec3(.027,.393,.509),shade*.8);
   bay=mix(bay,vec3(.65,.892,.947),pow(1.-abs(V.y),3.)*.6);
   float val=dot(r.rgb,vec3(.275,.59,.135));
   float lightness=val+.22*n+.035*(waves-.5);
   vec3 image=mix(vec3(.045,.318,.435),vec3(.05,.51,.602),step(.28,lightness));
   image=mix(image,vec3(.19,.702,.735),step(.56,lightness));
   image=mix(image,vec3(.745,.974,.942),step(.776,lightness));
   image=mix(image,vec3(.935,1.,.957),step(.94,lightness));
   image=mix(image,r.rgb,.193+.27*smoothstep(.14,.46,r.r-r.b));
   image*=1.-.22*shade;
   float weight=refl*(.58+.29*step(.31,waves)+.08*g);
   vec3 col=mix(bay,image,weight);
   float gl=smoothstep(.718,.78,waves*.49+small*.23+g*.28);
   float fl=step(.66,waves*.59+g*.41)*step(.72,broad);
   float specular=gl+.33*fl+.5*wind*smoothstep(.67,.78,small);
   float twinkle=smoothstep(.80,.85,small)*step(.56,f)*step(.54,waves);
   col=mix(col,vec3(.962,1.,.98),sat((specular+twinkle)*glimmer));
   col+=vec3(.28,.24,.14)*twinkle*glimmer;
   float shore=abs(W.x+6.);
   if(W.x<6.)shore=min(shore,abs(W.z-10.));
   if(W.z>9.9)shore=min(shore,abs(W.x-6.));
   if(W.x<6.5)shore=min(shore,abs(abs(W.z+9.7)-1.24));
   float pods=abs(length((W.xz-vec2(5.,-9.8))*vec2(.8,1.)) - 2.35);
   float foam=(1.-smoothstep(.0,.47+.45*f,shore))*.81+(1.-smoothstep(.05,.83,pods))*.98;
   float contour=foam*step(.51,g*.65+waves*.35);
   // Delayed V-waves. Each sample is the position of the stern in the past.
   float wake=0.,wakeFoam=0.,boundary=30.,strength=0.;
   if(wakeAge>0.){
    for(int j=0;j<37;j++){
      vec4 a=waveTrail[j],q=waveTrail[j+1];
      vec2 seg=q.xy-a.xy;
      float h=sat(dot(p-a.xy,seg)/max(.0001,dot(seg,seg)));
      float d=length(p-mix(a.xy,q.xy,h));
      float age=(float(j)+h)*.5;
      float extent=.72+age*1.09;
      float field=mix(a.z,q.z,h)*(1.-smoothstep(1.5,19.5,age));
      float edge=d-extent;
      if(edge<boundary&&field>.02){boundary=edge;strength=field;}
      wakeFoam=max(wakeFoam,field*(1.-smoothstep(.18,.86+age*.115,d))*(1.-smoothstep(.13,5.9,age)));
    }
    float ridge=abs(boundary+.68*n);
    float crests=1.-smoothstep(.024,.23,ridge);
    wake=strength*(crests+.43*(1.-smoothstep(.022,.143,abs(boundary+.57+.51*n))));
   }
   float white=contour+sat(wake*(.2+.68*g)*smoothstep(.31,.63,small)+wakeFoam*smoothstep(.18,.53,small)*1.35);
   col=mix(col,vec3(.96,1.,.977),sat(white));
   col+=vec3(.16,.17,.127)*(rain.x*.62+rain.y)*(.55+glimmer);
   if(cameraPosition.y<=0.){
      // The sea reflection pass is skipped below the waterline.
      weight=0.;
      col=vec3(.33,.881,.889)+.28*gl+.12*f;
   }
   float opacity=.726+weight*.23+.08*specular+.12*white+.1*pow(1.-abs(V.y),2.);
   gl_FragColor=vec4(col,sat(opacity));
 #endif
}`;
function surface(parent,geometry,mode,order){
 let mat=new T.ShaderMaterial({uniforms:U,defines:{[mode]:1},vertexShader:waterVertex,fragmentShader:waterFrag,
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
 // Leave a water coverage mask in alpha so submerged edges receive a softer line.
 if(mode!=='PUDDLE'){
   mat.blending=T.CustomBlending;mat.blendSrc=T.SrcAlphaFactor;mat.blendDst=T.OneMinusSrcAlphaFactor;
   mat.blendSrcAlpha=T.ZeroFactor;mat.blendDstAlpha=T.OneMinusSrcAlphaFactor;
 }
 let m=new T.Mesh(geometry,mat);m.layers.set(2);m.renderOrder=order;parent.add(m);return m;
}
export function harborWater(parent){
 let plane=new T.PlaneGeometry(31.99,31.99,168,168);plane.rotateX(-H);
 surface(parent,plane,'BAY',1);
 let side=new T.PlaneGeometry(32,3.23,168,3);
 surface(parent,new T.PlaneGeometry(10,3.23,56,3),'CUT',2).position.set(11,-1.615,16.001);
 const flank=surface(parent,side,'CUT',2);flank.position.set(16.002,-1.615,0);flank.rotation.y=H;
 let rear=surface(parent,new T.PlaneGeometry(22,3.23,119,3),'CUT',2);rear.position.set(5,-1.615,-16.001);rear.rotation.y=PI;
}
export function puddle(p,x,z,rx,rz,angle=0,y=D+.009){
 let pos=[0,0,0],idx=[],uv=[.5,.5],phase=rnd(0,TAU);
 const n=92;
 for(let i=0;i<n;i++){
  let t=TAU*i/n;
  let a=.91+.13*cos(t*3+phase)+.08*sin(t*6)+.036*sin(t*13+phase)+rnd(-.034,.034);
  pos.push(cos(t)*a*rx,0,sin(t)*a*rz);uv.push(.5+.5*cos(t),.5+.5*sin(t));
  idx.push(0,1+(i+1)%n,i+1);
 }
 let m=surface(p,geoData(pos,idx,uv),'PUDDLE',2);
 m.position.set(x,y,z);m.rotation.y=angle;return m;
}


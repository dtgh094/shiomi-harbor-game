import {T,D,PI,TAU,cos,sin,rnd,motion,geoData,lerp,smooth,pulse,randomStream} from './model.js';
import {U,glsl,shadowLib} from './light.js';
import {swell} from './water.js';
import {boats} from './sailing.js';
import {beamLight} from './carpentry.js';
// Share one forecast across the entire playable world. It runs on the
// simulation clock, so pausing, changing views and recording a reel don't
// roll new weather. Keep the diorama's scripted sunshower independent.
const skies=[
 {name:'晴朗',rain:0,cloud:.04,wind:.13},
 {name:'多云',rain:0,cloud:.47,wind:.32},
 {name:'太阳雨',rain:.42,cloud:.21,wind:.35},
 {name:'阵雨',rain:.62,cloud:.68,wind:.57},
 {name:'大雨',rain:.96,cloud:.95,wind:.88}
];
const roll=randomStream(Math.floor(Math.random()*4294967296));
const spells=[{id:roll()<.63?2:0,start:0,fade:0,end:roll(17,29)}];
function nextSpell(){
 const prev=spells.at(-1);
 const options=[[1,2,2,3],[0,2,3,4],[0,0,1,3,4],[0,1,2,4],[0,1,2]][prev.id];
 const id=options[Math.floor(roll(0,options.length))],start=prev.end,fade=roll(8,15);
 spells.push({id,start,fade,end:start+fade+(id===4?roll(14,25):roll(23,48))});
}
export const skyNames=skies.map(s=>s.name);
export const conditions={name:'',locked:false};
let preset=null,lastTime=0;
export function setWeather(name,locked){
 const id=skyNames.indexOf(name);
 if(id<0)return;
 // A selection starts a fresh spell. Unlocking gives that sky time
 // to settle before the next natural cross-fade.
 conditions.locked=locked;
 preset=locked?{...skies[id],arc:0}:null;
 if(!locked)spells.splice(0,spells.length,{id,start:lastTime,fade:0,end:lastTime+roll(23,44)});
 conditions.name=name;
 try{
   if(locked)localStorage.setItem('shiomi.sky',name);
   else localStorage.removeItem('shiomi.sky');
 }catch{}
}
try{setWeather(localStorage.getItem('shiomi.sky'),true)}catch{}
export function weatherAt(t){
 if(preset)return preset;
 while(t>=spells.at(-1).end)nextSpell();
 let i=spells.length-1;
 while(i&&t<spells[i].start)i--;
 const {id,start,fade}=spells[i],a=skies[spells[i?i-1:0].id],b=skies[id];
 const u=t-start,k=fade?u/fade:1;
 const clearing=a.rain>b.rain;
 const cover=smooth(clearing?.24:0,clearing?1:.75,k);
 const rain=lerp(a.rain,b.rain,smooth(clearing?0:.23,clearing?.73:1,k));
 return {
   name:k<.5?a.name:b.name,
   rain:rain*(.96+.072*sin(.417*t)+.047*sin(.78*t)),
   cloud:lerp(a.cloud,b.cloud,cover),
   wind:lerp(a.wind,b.wind,smooth(0,.91,k)),
   arc:clearing&&b.cloud<.34?pulse(u-fade,-3,1,7,15):0
 };
}
export function seaWeather(t){
 lastTime=t;
 const w=weatherAt(t);
 conditions.name=w.name;
 U.shower.value=w.rain;
 U.sunPower.value=1-.9*smooth(.19,1,w.cloud);
 U.marine.value.set(w.cloud,w.wind,w.rain*.66+w.cloud*.34);
 U.arco.value=w.arc;
}
const shelterCenters=Array.from({length:3},()=>new T.Vector4());
const weatherU={...U,shelterCenters:{value:shelterCenters}};
const rainVert=glsl+`
attribute vec4 seed;
uniform vec2 resolution;
uniform vec4 shelterCenters[3];
varying vec2 rainCoord;
varying float alpha,warm;
bool insideHouse(int i,vec3 pos){
  vec3 q=roomPosition(i,pos);vec4 s=houseSizes[i];
  return q.y<s.w+.05&&abs(q.x)<s.x+.238&&abs(q.z)<s.y+.241;
}
bool roof(vec3 pos){
  vec2 p=pos.xz;
  bool covered=pos.y<9.33&&length(p-vec2(4.94,-9.78))<(pos.y<7.27?1.55:1.05);
  if(p.x< -7.&&p.y< -6.)covered=insideHouse(0,pos)||insideHouse(1,pos)||insideHouse(2,pos);
  if(pos.y<5.51&&p.x< -9.82&&p.x> -15.96&&(abs(p.y+.302)<4.07||abs(p.y-8.017)<3.356))covered=true;
  if(pos.y<3.95&&p.x< -9.41&&p.x> -11.25&&abs(p.y-4.221)<.89)covered=true;
  if(offshore>.5&&pos.y<5.94&&p.x< -24.76&&p.x> -40.1){
    vec2 q=roadFrame(pos);
    if(q.x<20.&&abs(q.y)<2.34)covered=true;
  }
  if(pos.y<2.54&&abs(p.x+5.54)<2.14&&abs(p.y-8.)<.826)covered=true;
  if(pos.y<2.23&&length(p-vec2(1.62,10.737))<.721)covered=true;
  if(pos.y<2.756)for(int i=0;i<3;i++){
    vec4 b=shelterCenters[i];vec2 d=p-b.xy;
    vec2 q=mat2(b.z,b.w,-b.w,b.z)*d;
    if(abs(q.x)<1.13&&abs(q.y+.39)<1.254)covered=true;
  }
  if(offshore>.5&&p.x>30.){
    vec2 p1=abs(serviceLocal(pos,seaRooms[0]));
    vec2 p2=abs(serviceLocal(pos,seaRooms[1]));
    vec2 p3=abs(serviceLocal(pos,seaRooms[2]));
    if((pos.y<4.05&&p1.x<2.06&&p1.y<1.58)||(pos.y<3.24&&p2.x<2.19&&p2.y<1.409)
       ||(pos.y<6.91&&p3.x<2.26&&p3.y<1.96))covered=true;
  }
  if(abs(p.x+21.21)<.77&&abs(p.y-5.99)<.64&&pos.y<3.16)covered=true;
  return covered;
}
void main(){
 float t=fract(seed.w+time*(.364+.173*seed.z));
 float height=(1.-t)*13.;
 vec2 base=seed.xy;
 // Wrap the seeded world-space rain volume at its transparent edges.
 // The falling streaks don't turn with the camera or follow a moving boat.
 float floorY=0.;
 vec2 period=vec2(37.4,35.);
 if(offshore>.5){
   floorY=max(0.,cameraPosition.y-6.5);
   height=floorY+mod(height-floorY,13.);
   base+=period*floor((cameraPosition.xz-base)/period+.5);
 }
 float wind=windStop(vec3(base.x,height,base.y));
 float slant=.297+.054*sin(time*.67)+.491*wind;
 vec2 p=base+(height-4.)*vec2(slant,-.062+.069*wind);
 if(offshore>.5){
   slant=.119+.215*marine.y+.243*wind+.042*sin(time*.67+seed.w);
   p=base+vec2(slant,-.062+.069*wind)*(height-floorY-5.);
 }
 float street=(p.x< -6.||p.x<6.&&p.y>10.||p.x<6.4&&abs(p.y+9.7)<1.3)?1.35:.04;
 if(offshore>.5&&(abs(p.y)>16.||p.x>16.))street=.04;
 vec3 point=vec3(p.x,height,p.y);
 float gap=height-street;
 float fade=smoothstep(0.,.062,gap)*(1.-smoothstep(8.,12.9,height));
 float strength=smoothstep(.11,.19,.364+.71*shower-seed.z);
 float dist=distance(cameraPosition,point);
 if(offshore>.5){
   float h=height-floorY;
   fade=smoothstep(0.,.095,gap)*smoothstep(0.,1.35,h)*(1.-smoothstep(10.7,12.99,h));
   fade*=1.-smoothstep(10.2,14.45,length(p-cameraPosition.xz));
   strength=smoothstep(-.055,.055,shower-seed.z)*fade*smoothstep(.0,.08,shower);
   strength*=smoothstep(.0,.42,cameraPosition.y)*(1.-.66*smoothstep(18.,62.,cameraPosition.y));
 }else{
   strength*=fade*(1.-smoothstep(15.1,16.2,max(abs(point.x),abs(point.z))));
 }
 if(roof(point))strength=0.;
 strength*=smoothstep(.54,2.,dist);
 float le=(.167+.263*seed.w)*clamp(dist*.141,.505,1.1);
 if(offshore>.5)le*=.78+.49*marine.y;
 vec3 vel=vec3(slant,1.,-.062+.069*wind);
 vec4 p0=projectionMatrix*viewMatrix*vec4(point,1.);
 vec4 dv=projectionMatrix*viewMatrix*vec4(vel*le,0.);
 vec4 q=p0+dv*uv.y;
 vec2 dir=(dv.xy*p0.w-p0.xy*dv.w)*resolution;
 vec2 normal=normalize(vec2(-dir.y,dir.x)+1.e-6);
 float width=(2.143+.48*seed.z+.89*seed.w)*max(.68,resolution.y/1008.);
 if(offshore>.5)width*=.76;
 q.xy+=normal*(uv.x-.5)*width*2.*q.w/resolution;
 rainCoord=uv;
 float sun=sunlight(point);
 float flash=max(0.,sin(seed.w*108.+time*6.));
 warm=sun*(.48+.52*seed.w);alpha=(.51+.49*solar.x)*strength*(.442+.329*sun+.24*flash);
 if(offshore>.5)alpha*=.68;
 gl_Position=q;
}`;
const rainFrag=`
varying vec2 rainCoord;
varying float alpha,warm;
void main(){
 float d=abs(rainCoord.x-.5);
 float a=smoothstep(.0,.091,rainCoord.y)*(1.-smoothstep(.32,1.,rainCoord.y));
 // A honey-coloured edge around a near-white filament keeps fine rain visible
 // both on the light concrete and on shaded hulls.
 float core=1.-smoothstep(.092,.297,d);
 vec3 rim=mix(vec3(.565,.842,.954),vec3(1.,.699,.216),warm);
 vec3 light=mix(vec3(.937,.987,1.),vec3(1.,.975,.747),warm);
 a*=(.57+.43*core)*(1.-smoothstep(.286,.501,d));
 gl_FragColor=vec4(mix(rim,light,core),alpha*a);
}`;
function rain(p){
 let position=[],seed=[],uv=[],idx=[];
 for(let j=0;j<4760;j++){
  const x=rnd(-18.7,18.7),z=rnd(-17.5,17.5),f=rnd(),k=rnd();
  for(let i=0;i<4;i++){
    position.push(0,0,0);seed.push(x,z,f,k);uv.push(i%2,Math.floor(i/2));
  }
  let a=j*4;idx.push(a,a+1,a+2,a+2,a+1,a+3);
 }
 let geo=geoData(position,idx,uv);
 geo.setAttribute('seed',new T.Float32BufferAttribute(seed,4));
 const mat=new T.ShaderMaterial({uniforms:weatherU,vertexShader:rainVert,fragmentShader:rainFrag,transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false});
 const m=new T.Mesh(geo,mat);m.frustumCulled=false;m.renderOrder=7;m.layers.set(2);p.add(m);
 motion(()=>{
   m.visible=U.shower.value>.001;
   for(let j=0;j<3;j++){
    const b=boats[j+1];
    shelterCenters[j].set(b.position.x,b.position.z,cos(b.rotation.y),sin(b.rotation.y));
   }
 });
}
const starVert=glsl+swell+shadowLib+`
uniform vec2 resolution;
attribute vec3 seed;
attribute vec2 waterTile;
varying float alpha,stretch,hue;
void main(){
 vec3 p=position;
 float fade=1.;
 // Wrap two fixed, world-space pools around the viewer. Both fade out
 // before their seam, so a moving ship never drags the glints with it.
 if(offshore>.5&&p.y<.1){
   bool farPool=p.y<-.5;
   float span=farPool?194.:56.;
   p.xz=cameraPosition.xz+mod(waterTile-cameraPosition.xz+span*.5,span)-span*.5;
   float d=distance(p.xz,cameraPosition.xz);
   fade=(1.-smoothstep(.32,.5,d/span))*(farPool?smoothstep(12.,26.,d):1.);
   fade*=1.-smoothstep(.39,.94,marine.x);
   float roll=.019*sin(.219*p.x-.131*p.z+time*1.15)+.01*sin(.27*p.z+.12*p.x-time*.95);
   p.y=mix(swell(p.xz),roll*(.78+1.34*marine.y),smoothstep(24.,66.,length(p.xz)))+.045;
 }else if(p.y<-.5){
   gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
 }else if(p.y<.1)p.y=swell(p.xz)+.045;
 float a=.5+.5*cos(time*(1.49+seed.z*1.37)+seed.x);
 float flash=pow(a,33.);
 float occurrence=smoothstep(.31,.82,.5+.5*cos(time*.57+seed.x*4.165+seed.z*12.23));
 float shadow=shadeAt(p+vec3(0.,.015,0.));
 alpha=flash*occurrence*(.11+.89*sunlight(p)*shadow);
 alpha*=fade*(.12+.88*solar.x);
 vec4 q=viewMatrix*vec4(p,1.);
 float scale=resolution.y/820.;
 gl_PointSize=clamp((.44+.66*seed.y)*scale*(14.+14.*flash)*sqrt(40./max(10.,-q.z)),2.,74.);
 stretch=seed.y;hue=seed.z;
 gl_Position=projectionMatrix*q;
}
`;
const starFrag=`
varying float alpha,stretch,hue;
void main(){
 vec2 r=(gl_PointCoord-.5)*2.;
 float len=length(r);
 float glow=exp(-4.*len);
 float xy=abs(r.x*r.y);
 float l=length(r*vec2(1.,1.61-.6*stretch));
 float shine=pow(max(0.,1.-l),2.2)*(1.-smoothstep(.002,.016,xy));
 float h=exp(-abs(r.y)*107.)*exp(-r.x*r.x*3.7);
 float a=alpha*(.38*glow+shine*1.67+.7*h);
 gl_FragColor=vec4(mix(vec3(.92,1.,.87),vec3(1.,.818,.38),hue),a);
}
`;
function sparkle(p){
 let position=[],seeds=[];
 for(let i=0;i<1630;i++){
   let x=rnd(-5.85,15.937),z=rnd(-15.65,15.888);
   if((x<6&&z>9.937)||(x<6.39&&Math.abs(z+9.71)<1.57))continue;
   position.push(x,0,z);seeds.push(rnd(0,TAU),rnd(.36,1.22),rnd(.25,1));
 }
 for(let [x,z] of [[2.987,11.64],[.338,12.519],[-3.649,12.11],[-8.429,9.14],[-8.092,1.207],[-7.91,13.52],[3.972,14.866]]){
   for(let j=0;j<18;j++){
     position.push(x+rnd(-.58,.58),D+.026,z+rnd(-.27,.27));seeds.push(rnd(0,TAU),rnd(.136,.77),rnd(.6,1));
   }
 }
 const dist=randomStream(11765),tile=[];
 for(let j=0;j<2600;j++){
   position.push(0,-1,0);seeds.push(dist(0,TAU),dist(.32,1.03),dist(.24,.94));
 }
 for(let j=0;j<position.length;j+=3){
   const span=position[j+1]<0?194:56;
   tile.push(dist(0,span),dist(0,span));
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('waterTile',new T.Float32BufferAttribute(tile,2));
 geo.setAttribute('position',new T.Float32BufferAttribute(position,3));
 geo.setAttribute('seed',new T.Float32BufferAttribute(seeds,3));
 let mat=new T.ShaderMaterial({uniforms:U,vertexShader:starVert,fragmentShader:starFrag,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 let points=new T.Points(geo,mat);p.add(points);points.layers.set(2);points.renderOrder=6;points.frustumCulled=false;
}
function veil(p){
 const vert=glsl+`
 varying vec3 W;
 varying vec2 st;
 void main(){
   vec3 p=position;
   #ifdef MIST
   p.y+=.097*sin(p.x*.66+time*.48+p.z*.6);
   #endif
   W=p;st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }
 `;
 const frag=glsl+`
 varying vec3 W;varying vec2 st;
 void main(){
  #ifdef MIST
    float f=fbm(vec2(W.x*.39-time*.091,W.y*1.3+W.z*.24));
    float a=(1.-smoothstep(.28,.98,st.y))*smoothstep(0.,.07,st.y);
    a*=smoothstep(0.,.12,st.x)*(1.-smoothstep(.85,1.,st.x));
    vec3 tint=vec3(.91,.986,.975);
    if(offshore>.5){
      tint=mix(horizonTint(),tint,.46*solar.x);
      a*=marine.z*.39;
    }
    gl_FragColor=vec4(tint,a*(.056+.23*smoothstep(.34,.63,f)));
  #else
    float u=st.y;
    vec3 c=mix(vec3(.54,.679,1.),vec3(.269,.85,.98),smoothstep(.0,.28,u));
    c=mix(c,vec3(.57,.99,.6),smoothstep(.22,.51,u));
    c=mix(c,vec3(1.,.943,.54),smoothstep(.51,.695,u));
    c=mix(c,vec3(1.,.467,.415),smoothstep(.648,.911,u));
    float a=arco*smoothstep(.03,.22,u)*(1.-smoothstep(.79,.98,u));
    a*=smoothstep(.0,.22,st.x)*(1.-smoothstep(.72,1.,st.x));
    gl_FragColor=vec4(c,a*.164);
  #endif
 }`;
 function sheet(geo,mist){
  let mat=new T.ShaderMaterial({uniforms:U,defines:mist?{MIST:1}:{},vertexShader:vert,fragmentShader:frag,side:T.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:false});
  const m=new T.Mesh(geo,mat);m.renderOrder=4;m.layers.set(2);p.add(m);return m;
 }
 for(let i=0;i<4;i++){
   let g=new T.PlaneGeometry(21.3,2.236+i*.17,36,6);
   g.translate(4.711,1.058+i*.066,-15.35+.885*i);
   sheet(g,true);
 }
 let pts=[],uv=[],ind=[];
 for(let j=0;j<2;j++)for(let i=0;i<=96;i++){
   let u=i/96,angle=PI*(1-u),radius=6.231+j*.813;
   pts.push(8.33+.946*cos(angle)*radius,.539+sin(angle)*radius,-5.366-.32*cos(angle)*radius);
   uv.push(u,j);
   if(j===0&&i<96)ind.push(i,i+1,i+97,i+1,i+98,i+97);
 }
 let arc=sheet(geoData(pts,ind,uv),false);
 motion(()=>arc.visible=U.offshore.value===0&&U.arco.value>.004);
}
export function weather(p){
 rain(p);sparkle(p);veil(p);
 for(let [x,z,r,a] of [[-7.653,1.342,.61,.048],[-6.891,1.29,.163,.052],[-8.846,9.85,.434,.05],[-.439,11.348,.835,.047],[.541,11.155,.172,.054],[5.312,-2.504,.62,.042],[6.685,-2.524,.149,.049],[-10.718,-4.28,1.032,.04]]){
  beamLight(p,[x+7.146,12.45,z+4.37],[x,.212,z],r,a);
 }
}

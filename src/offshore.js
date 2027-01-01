import {observation,coop,watchRooms,shipDeck} from './searooms.js';
import {ports} from './landings.js';
import {supplyTruck} from './delivery.js';
import {sandPoint,beachScene} from './strand.js';
import {nightLens,sweepLamp,recovery,bowLamp,lampPanel} from './tides.js';
import {seaLife} from './fauna.js';
import {target} from './interact.js';
import {T,V,H,PI,TAU,sin,cos,ease,smooth,lerp,randomStream,group,pivot,motion,box,round,ball,rock,cyl,disc,rod,beam,line,ring,tri,quad,sag,path,wood,lit,metal,rope,stone,hull,paint,color,bake,surface,noShadow,rect,textArt} from './model.js';
import {glsl,shadowLib,U} from './light.js';
import {attachBin,dockBox} from './activities.js';
import {boats} from './sailing.js';
import {fishingRig,strikes,buoyGlow} from './tackle.js';
import {trip,log,line as tackle,reach} from './angling.js';
import {gullModel} from './gulls.js';

import {grounds,footprint,chaseDistance,buoyPosition,limit,chartZ,portZ,depthAt,stationPoint,seaClear,aimRod,shoreline,shrineSite} from './chart.js';
import {slope} from './hillside.js';
import {swell,rainMarks} from './water.js';
import {currentAt} from './sailing.js';

const rand=randomStream(526701);
let boat,motor,wheel,rack,wakeTime=0;
const trail=Array.from({length:22},()=>new T.Vector4(0,0,0,0));
const bow=new T.Vector4();
export function clearWake(){wakeTime=0;for(const point of trail)point.set(0,0,0,0)}
export function atSea(camera,dt,pan,tilt,outside,range,helm=null,size=1){
 const {yaw,x,z,speed,bank}=trip,dx=sin(yaw),dz=cos(yaw);
 const travel=Math.abs(speed)/13.6,clock=U.time.value;
 boat.position.set(x,(.034+.046*travel)*sin(clock*1.84)+.04*travel,z);
 boat.rotation.set(-.045*travel+.018*travel*sin(clock*3.5),yaw,bank,'YXZ');
 motor.rotation.y=-.43*trip.rudder;
 wheel.rotation.z=trip.rudder*1.68;
 attachBin(helm?boats[helm.id]:boat);
 if(!trip.driving){
   // Camera and line use the same point on the deck. Only the line
   // direction stays fixed after casting, so the player can look around.
   const offset=-trip.deckZ*size,across=-trip.deckX*size;
   const eye=helm?.id===4?1.74:helm?(.67+.079*smooth(.85,.41,trip.deckZ))*size+1.49:1.81;
   const a=yaw+pan,level=eye+boat.position.y*.74;
   const cx=x+dx*offset+dz*across,cz=z+dz*offset-dx*across;
   if(trip.rod){
     aimRod(cx,level,cz,a,helm?.id??-1,outside);
     trip.pose.external=outside;
     if(helm&&helm.id>=1&&helm.id<=3&&!tackle.stage&&cos(pan)>.38)trip.clear=false;
   }
   if(!outside){
     camera.position.set(cz-portZ,level,-cx);
     camera.rotation.set(T.MathUtils.clamp(tilt-.22,-1.48,1.32),a-H,0,'YXZ');
   }
 }
 wakeTime+=dt;
 if(wakeTime>=.1){
   wakeTime%=.1;
   trail.unshift(trail.pop().set(x-3*dx,z-3*dz,Math.min(1,travel*1.55),clock));
 }
 bow.set(x,z,yaw,travel);
 if(helm||!trip.driving&&!outside)return;
 if(outside){
   const pitch=T.MathUtils.clamp(.437-tilt,.155,1.39),a=yaw+pan;
   const d=chaseDistance(a,pitch,range);
   const height=.82+d*sin(pitch)+Math.min(3.5,Math.max(0,5.4-d));
   camera.position.set(z-portZ-d*cos(pitch)*cos(a),height+boat.position.y*.42,-x+d*cos(pitch)*sin(a));
   camera.lookAt(z-portZ,.86,-x);
 }else{
   camera.position.set(z-portZ-.86*dz,2.07+boat.position.y*.75,-x+.86*dx);
   camera.rotation.set(tilt-.151,yaw+pan-H,bank*.32,'YXZ');
 }
}

function ocean(root){
 // A single surface spans the whole chart. Concentrate wave samples in
 // the inlet, and carry the depth of the actual bottom to the fragment.
 const geo=new T.PlaneGeometry(2,2,288,288);geo.rotateX(-H);
 const positions=geo.attributes.position,depths=new Float32Array(positions.count),flows=new Float32Array(positions.count);
 const warp=t=>t*(43+730*t*t);
 for(let i=0;i<positions.count;i++){
   const x=warp(positions.getZ(i)),z=-warp(positions.getX(i));
   positions.setXYZ(i,-z,0,x+portZ);depths[i]=depthAt(x,z);
   flows[i]=currentAt(-z,x+portZ);
 }
 geo.setAttribute('sounding',new T.BufferAttribute(depths,1));
 geo.setAttribute('crossFlow',new T.BufferAttribute(flows,1));
 const shoalCenter={value:new T.Vector2()};
 motion(t=>{
   boat.visible=trip.active||!!trip.parked;
   if(trip.parked||trip.ashore&&trip.active){
     const {x,z,yaw}=trip.parked||trip;
     boat.position.set(x,.034*sin(t*1.84),z);
     boat.rotation.set(0,yaw,.014*sin(t*1.46),'YXZ');
     wheel.rotation.z=motor.rotation.y=0;
   }
   const grip=trip.pose;
   if(!trip.sailing)bow.w=0;
   if(!rack.visible||!trip.spot||!trip.clear||trip.travelling){shoalCenter.value.set(900,900);return}
   const distance=.49+(tackle.stage==='wait'?tackle.range:reach(tackle.school));
   shoalCenter.value.set(grip.x+.08*cos(grip.yaw)+distance*sin(grip.yaw),grip.z+distance*cos(grip.yaw)-.08*sin(grip.yaw));
 });
 const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{...U,shoalCenter,strikes:{value:strikes},buoyGlow:{value:buoyGlow},trail:{value:trail},bow:{value:bow}},
 transparent:true,depthWrite:true,side:T.DoubleSide,forceSinglePass:true,
 vertexShader:glsl+swell+`varying vec3 W;
 varying vec2 chart;
 attribute float sounding,crossFlow;
 varying float depthM,current;
 void main(){
   W=(modelMatrix*vec4(position,1.)).xyz;
   chart=position.xz;depthM=sounding;current=crossFlow;
   float openSea=smoothstep(24.,66.,length(W.xz));
   float roll=.019*sin(.219*W.x-.131*W.z+time*1.15)+.01*sin(.27*W.z+.12*W.x-time*.95);
   W.y=mix(swell(W.xz),roll*(.78+1.34*marine.y),openSea);
   gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
 }`,
 fragmentShader:glsl+shadowLib+rainMarks+`
 varying vec3 W;
 varying vec2 chart;
 varying float depthM,current;
 uniform mat4 waterMatrix;
 uniform sampler2D waterImage;
 uniform vec2 shoalCenter;
 uniform vec4 strikes[8];
 uniform vec3 buoyGlow;
 uniform vec4 trail[22],bow;
 float wake(vec2 p,float wave){
   vec2 delta=p-bow.xy;
   if(dot(delta,delta)>1600.)return 0.;
   float froth=0.;
   for(int i=0;i<22;i++){
     vec4 t=trail[i];
     if(t.z<.02)continue;
     float age=time-t.w;
     vec2 q=p-t.xy;
     float r=length(q)+wave*.39;
     float crest=abs(r-(.88+age*1.85));
     float fade=1.-smoothstep(.24,2.18,age);
     froth=max(froth,t.z*fade*max(.82*(1.-smoothstep(.04,.42+age*.26,crest)),.67*(1.-smoothstep(.2,1.1+age,r))));
   }
   vec2 side=vec2(cos(bow.z),-sin(bow.z));
   float across=abs(dot(side,delta)),aft=dot(vec2(side.y,-side.x),delta);
   float spray=abs(across-(.81+.147*aft+.28*(wave-.5)));
   return max(froth,bow.w*smoothstep(-2.2,-.58,aft)*(1.-smoothstep(.15,5.,aft))*(1.-smoothstep(.09,.47,spray)));
 }
 // Below the ripples, a loose school turns toward the bait.
 float shoalFish(vec2 q,float i){
   float t=time*(.63+i*.059)+i*2.39;
   vec2 nose=vec2(-sin(t),cos(t));
   vec2 side=vec2(nose.y,-nose.x);
   q-=side*(.49+.13*i);
   vec2 uv=vec2(dot(q,nose),dot(q,side));
   uv.y+=.031*sin(39.*uv.x+time*11.+i)*smoothstep(.02,.2,-uv.x);
   float body=length(uv*vec2(6.3,24.));
   float tail=max(abs(uv.x+.173)*17.,abs(uv.y)*17.+(uv.x+.227)*6.);
   return 1.-smoothstep(.77,1.14,min(body,tail));
 }
 void main(){
   vec2 p=chart;
   float d=length(cameraPosition-W);
   vec3 v=normalize(cameraPosition-W);
   vec2 swell=p*vec2(2.1,4.6);
   float wave=fbm(swell+vec2(time*.48,-time*.67));
   float riff=noise(swell*2.35+wave*3.+vec2(-time*.7,time));
   vec2 slope=vec2(wave-.5,riff-.5)*(.82+.18*sin(time*.9+p.x));
   slope*=.84+marine.y*.61;
   // Each impact is fixed to a patch of ocean, even when the fish runs away.
   float froth=0.,ringLight=0.;
   if(d<24.&&strikes[0].w>0.){
     for(int i=0;i<8;i++){
       vec4 hit=strikes[i];if(hit.w<=0.)continue;
       vec2 u=p-hit.xy;
       float r=length(u);
       if(r>3.6)continue;
       float age=hit.z,power=hit.w;
       float radius=.025+sqrt(age+.013)*(.65+.78*power);
       float delta=(r-radius+.063*(wave-.47)+.027*(riff-.5));
       float width=.033+.019*age+.025*power;
       float envelope=(1.-smoothstep(.18,1.62,age))*min(1.,power*1.31);
       float band=exp(-abs(delta)/width)*envelope;
       float back=exp(-abs(delta+.11+age*.153)/width)*envelope;
       slope+=u/(.06+r)*(.91*band-.52*back);
       ringLight+=.67*band+.29*back-.29*envelope*exp(-abs(delta+.078)/width);
       float lace=noise(u*19.+vec2(34.8*float(i),age*2.77));
       froth=max(froth,(1.-smoothstep(.32,1.02,age))*power*smoothstep(.39,.77,lace)*
         (1.-smoothstep(.17,.72*max(.42,power)+.23*age,r))*(.54+.41*riff));
     }
   }
   vec3 norm=normalize(vec3(slope.x*.38,1.,slope.y*.29));
   float depth=fbm(p*.24+wave*.32);
   float shoal=smoothstep(.29,.79,depth);
   float metres=depthM*(.88+.24*depth);
   float shelf=smoothstep(3.2,10.8,metres);
   float deep=smoothstep(9.,34.,metres);
   vec3 sea=mix(vec3(.045,.675,.69),vec3(.18,.874,.781),shoal);
   sea=mix(sea,mix(vec3(.021,.434,.598),vec3(.036,.612,.658),shoal),shelf);
   sea=mix(sea,mix(vec3(.028,.175,.358),vec3(.038,.319,.495),shoal),deep);
   float shade=shadeAt(W);
   float light=.65+.35*sunlight(W)*sunPower;
   sea*=mix(vec3(.56,.71,.82),vec3(1.),shade)*light;
   vec2 pool=p-shoalCenter+slope*.14;
   if(dot(pool,pool)<3.61){
     float fish=0.;
     for(int i=0;i<7;i++)fish=max(fish,shoalFish(pool,float(i)));
     sea*=1.-vec3(.51,.38,.28)*fish;
   }
   vec4 uv=waterMatrix*vec4(W.x,0.,W.z,1.);
   vec2 tc=uv.xy/uv.w*.5+.5;
   vec4 sampleR=texture2D(waterImage,clamp(tc+slope*vec2(.042,.071)*min(1.,15./d),.002,.998));
   float fresnel=pow(1.-max(0.,dot(norm,v)),3.);
   sea+=vec3(.16,.239,.25)*fresnel+.1*(wave-.5);
   float alpha=sampleR.a*smoothstep(0.,.04,min(tc.x,1.-tc.x))*smoothstep(.0,.06,min(tc.y,1.-tc.y));
   sea=mix(sea,sampleR.rgb*vec3(.88,1.,1.)+vec3(.0,.05,.084),alpha*(.47+.32*fresnel));
   float ribbon=abs(riff+.32*wave-1.008);
   float crest=(1.-smoothstep(.005,.039+fwidth(riff)*.11,ribbon))*(1.-smoothstep(10.,34.,d));
   float caustics=(1.-smoothstep(.01,.08,abs(noise(swell*.61+wave*1.6)-.62)))*shoal;
   sea+=vec3(.12,.34,.29)*(.18*caustics*(1.-shelf)+crest*.67);
   float spec=pow(max(0.,dot(norm,normalize(v+skyDir))),119.);
   sea+=vec3(1.,.92,.61)*shade*(spec*1.2+smoothstep(.85,.94,riff)*smoothstep(.58,.77,wave)*.81);
   float disturbed=wake(p,wave);
   float foam=disturbed*(.47+.63*riff);
   // Follow the analytical waterline on both faces of the crescent.
   // A breaking crest retreats in streaks and leaves little foam pockets.
   vec2 relative=p-vec2(${grounds[5].x}.0,${grounds[5].z}.0);
   if(dot(relative,relative)<1450.){
     vec2 yaw=vec2(${cos(grounds[5].yaw)},${sin(grounds[5].yaw)});
     float u=dot(relative,vec2(yaw.x,-yaw.y))/20.;
     if(abs(u)<1.){
       float w=sqrt(1.-u*u);
       float width=6.57*w*sqrt(1.61*w/(2.68+1.38*(1.-w)));
       float coast=abs(dot(relative,yaw.yx)-26.+10.*u*u)-width;
       float phase=.5+.5*sin(1.86*time+u*4.16+.85*noise(2.*p));
       float edge=coast-.22*phase-.14*wave;
       float lace=abs(edge-.057+.25*(riff-.5));
       float fringe=1.-smoothstep(.014,.13+.087*wave,lace);
       float swirl=1.-smoothstep(.009,.13,abs(noise(p*5.+slope*1.42)-.52));
       float fleck=swirl*(1.-smoothstep(.03,.74,edge))*(.37+.6*riff);
       foam=max(foam,smoothstep(-.5,.027,coast)*max(fringe*(.66+.3*phase),fleck));
     }
   }
   if(abs(current)>.015){
     // Streaks advect in chart space, independent of camera and hull yaw.
     vec2 race=vec2(p.x-sign(current)*time*3.1,p.y+.16*sin(.9*p.x+time));
     float bands=fbm(race*vec2(.26,2.45)+wave*.22);
     float white=smoothstep(.61,.79,bands+.11*(riff-.5));
     float strength=smoothstep(.06,3.55,abs(current));
     sea=mix(sea,vec3(.072,.657,.728),strength*(.24+.49*bands));
     foam=max(foam,strength*white*(.59+.41*riff));
   }
   foam=max(foam,min(.95,froth));
   sea=mix(sea,vec3(.91,1.,.968),foam);
   sea+=vec3(.48,.83,.84)*clamp(ringLight,-.29,.78);
   if(shower>.001&&d<32.){
     vec2 hit=rainMarks(W.xz*1.52,1.24)+rainMarks(W.xz*1.07+7.85,.95)*.62;
     sea+=vec3(.46,.72,.76)*(hit.x*.31+hit.y*.73)*(1.-smoothstep(9.,32.,d))*smoothstep(.0,.28,shower);
   }
   sea=mix(sea,mix(sea*vec3(.59,.73,.88),vec3(.293,.462,.56),.4),marine.z*.88);
   sea*=mix(vec3(.142,.273,.495),vec3(1.),solar.x);
   sea=mix(sea,sea*vec3(.82,.51,.62)+vec3(.119,.052,.084),solar.y);
   vec3 reflected=reflect(-v,norm);
   float path=dot(reflected,sunPath);
   float beam=pow(abs(path),64.)*smoothstep(-.055,.092,sign(path)*sunPath.y);
   sea+=mix(vec3(.388,.678,.96),vec3(1.,.661,.249),step(0.,path))*beam*(.24+.94*wave)*(1.-marine.x)*(.53+solar.y);
   if(solar.z>0.){
     sea+=solar.z*vec3(1.,.591,.189)*harbourLights(W)*(.13+.37*wave);
     sea+=solar.z*alpha*.53*max(vec3(0.),sampleR.rgb-.31);
     if(disturbed>.003&&shelf>.01){
       float plankton=noise(31.*p+wave*4.+time*vec2(.41,-.43));
       float pin=smoothstep(.66,.89,plankton)*smoothstep(.19,.32,riff);
       float halo=pow(disturbed,.74)*solar.z*shelf;
       sea+=vec3(.023,.632,.687)*halo*(.49+.56*riff+1.84*pin);
     }
   }
   if(taskLight.w>.1||bowLight.w>.1)sea+=localBeam(W)*vec3(.57,.63,.41)*(.42+.44*riff+.16*wave);
   vec2 glow=p-buoyGlow.xy;
   sea+=vec3(.09,1.,.72)*buoyGlow.z*exp(-10.6*dot(glow,glow))*(.32+.51*riff);
   sea+=solar.z*vec3(.08,.71,.68)*(.47*froth+.26*max(0.,ringLight));
   sea=mix(sea,horizonTint(),seaHaze(d));
   float opacity=.345+.1*shoal+.49*shelf+.31*deep;
   float optical=metres/max(.06,v.y);
   opacity=mix(opacity,1.,smoothstep(7.,17.,optical));
   opacity=mix(opacity,1.,smoothstep(23.,72.,d)*(1.-smoothstep(.04,.47,abs(v.y))));
   opacity=mix(opacity,1.,max(fresnel,max(foam,alpha*.87)));
   if(cameraPosition.y<0.){
     float murk=1.-exp(-.058*d);
     sea=mix(vec3(.31,.85,.91)+.11*wave,vec3(.029,.246,.385),murk);
     opacity=.86+.14*murk;
   }
   gl_FragColor=vec4(sea,sat(opacity));
 }`}));
 m.material.blending=T.CustomBlending;
 m.material.blendSrc=T.SrcAlphaFactor;m.material.blendDst=T.OneMinusSrcAlphaFactor;
 m.material.blendSrcAlpha=T.ZeroFactor;m.material.blendDstAlpha=T.OneMinusSrcAlphaFactor;
 m.layers.set(2);m.renderOrder=1;root.add(m);
}
const cream=0xffefcb,vermilion=0xe43a20,black=0x233444,brass=metal(0xe8af46);
function pine(p,x,y,z,s,lean=1){
 const g=group(p,x,y,z,rand(-.46,.46));g.scale.set(s*lean,s,s);
 const bark=wood(0x694a3c);
 const joints=[[0,0,0],[.07,.59,0],[-.18,1.25,0],[.18,1.64,-.07],[.5,2.09,.03]];
 for(let i=1;i<joints.length;i++)rod(g,bark,joints[i-1],joints[i],.177-i*.028,.146-i*.028);
 for(const [a,b,c,k,w] of [[-.95,1.2,.24,1,.82],[.86,1.31,.37,2,.8],[-.59,1.75,-.19,2,.62],[.45,2.1,.04,3,.86],[.84,1.8,-.38,3,.53]]){
   line(g,bark,[joints[k],[a*.83,b-.32,c],[a,b,c]],.068);
   for(let i=0;i<9;i++){
     const h=i%3,theta=i*2.4;
     rock(g,paint([0x195852,0x367451,0x729e41][h],7),a+cos(theta)*w*.54,b+.093*h,c+sin(theta)*w*.47,
       w*rand(.47,.78),w*rand(.22,.34),w*.53,0,0,theta,.05);
   }
 }
}
function reef(p,x,z,r,h,tint=0x687374){
 const g=group(p,x,0,z);
 footprint(p,x,z,r*1.18,'rock',h+2.8);
 // Extend each outcrop down to the sloping sea floor, even in deep water.
 const q=V(x,0,z).applyMatrix4(p.matrixWorld);
 const bottom=depthAt(q.z-portZ,-q.x)+4;
 // Vary the strata around the island. The first few metres spread into
 // a talus slope even when the channel beyond it is very deep.
 const radius=(a,depth)=>{
   const apron=(1-Math.exp(-depth/(r*.78)))*Math.min(r*1.43,7.6);
   return r*(1.03+.077*sin(7*a)+.084*sin(4*a))+apron*(.86+.2*cos(3*a)+.13*sin(a*8+depth))
     +.088*depth+.21*sin(depth*1.8+a*4);
 };
 surface(g,noShadow(0x687d75),32,14,(u,v)=>{
   const a=TAU*u,y=.2+v*v*bottom,b=radius(a,y);
   return [cos(a)*b,-y,sin(a)*b];
 },true);
 const stoneSeed=randomStream((r*17413+Math.abs(q.x*735+q.z*421))|0);
 for(let i=0;i<76;i++){
   const a=i*2.4,depth=stoneSeed(.79,Math.min(11,bottom)),s=stoneSeed(.39,1.63)*Math.min(1,r*.54);
   const b=radius(a,depth)-s*.14;
   rock(g,noShadow([0x66817b,0x829487,0x778576,0x8e927a][i%4]),b*cos(a),-depth,b*sin(a),
     s,Math.min(depth-.27,.76*s),s*1.32,0,.09,a,.1);
 }
 for(let i=0;i<22;i++){
   const a=TAU*i/22,d=r*rand(.65,1.21);
   footprint(g,cos(a)*d,sin(a)*d,r*.38,'gravel',h*.5);
   rock(g,stone(color(tint,rand(.71,1.25))),cos(a)*d,.014,sin(a)*d,r*rand(.18,.43),h*rand(.08,.44),r*.33,0,.23,rand(),.14);
 }
 rock(g,stone(tint),0,.08,0,r*1.18,h,r,0,.08,.24,-.086);
 rock(g,stone(color(tint,1.21)),0,h*.56,0,r,h*.51,r*.84,0,-.11,.49,.021);
 for(let i=0;i<29;i++){
   const a=i*2.4,d=r*rand(.12,.84);
   rock(g,paint([0x7ba43c,0x4c7b45,0x98b43e,0x466f4c][i%4],7),cos(a)*d,h*(.967-.29*d/r),sin(a)*d*.87,r*.31,.246,r*.3);
 }
 for(let j=0;j<4;j++)ring(g,paint(0xe3fffb,0,{layer:1,alpha:.6}),0,.032+j*.004,0,r*(1.26+j*.114),.02+j*.005,H,rand(-3,3),0,36,4,rand(.54,2.4));
}
function gate(p){
 const g=group(p,0,0,17);
 g.scale.set(4.09,3.28,2.7);
 const red=wood(vermilion),top=wood(black);
 for(const s of [-1,1]){
   const x=s*1.91;
   footprint(g,s*2.02,0,1.18,'pillar',17);
   disc(g,stone(0x4d5553),s*2.02,-13.5,0,.28,27);
   rod(g,red,[s*2.03,-.3,0],[s*1.82,5.14,0],.196,.157,20);
   disc(g,metal(black),s*2.01,.38,0,.228,.9);
   for(const y of [.74,.9,4.68])disc(g,brass,s*(2.02-.04*y),y,0,.214,.06);
   for(let i=0;i<16;i++){
     const a=i*PI/8;
     for(const y of [.13,.64])ball(g,brass,s*2.01+.227*sin(a),y,.227*cos(a),.016,.017,.016,6);
   }
   for(const z of [-.76,.76]){
     footprint(g,x,z,.85,'pillar',5.8);
     disc(g,stone(0x57594f),x,-13.5,z,.186,27);
     disc(g,red,x,.69,z,.107,1.85);
     disc(g,top,x,.31,z,.127,.76);
     disc(g,brass,x,1.62,z,.14,.084);
     cyl(g,top,x,1.722,z,.032,.17,.127,8);
     ball(g,brass,x,1.827,z,.032,.061,.032);
   }
   box(g,red,x,1.25,0,.16,.156,2.27);
   for(const z of [-1,1]){
     box(g,top,x,1.25,z*1.117,.19,.17,.084);
     box(g,brass,x,1.25,z*1.167,.074,.074,.023,0,0,PI/4);
   }
   for(let i=0;i<10;i++){
     const u=x+.23*cos(i*2.4),v=.88*sin(i*2.4);
     rock(g,stone(0x60636a),u,-.034,v,.159,.17,.21);
     footprint(g,u,v,.55,'gravel',.42);
   }
   for(const z of [-.26,.26]){
     const l=group(g,s*2.48,3.99,z);
     box(l,top,0,.01,0,.147,.279,.419);
     box(l,brass,0,.01,0,.101,.294,.425);
     rod(l,black,[0,-.117,0],[0,-.4,0],.012);
     ball(l,lit(0xffc258),0,-.6,0,.135,.216,.163);
     for(let j=-3;j<=3;j++){
       const r=.145*Math.sqrt(1-(j/4)**2);
       ring(l,wood(0x9e4422),0,-.6+j*.052,0,r,.009,H);
     }
     for(const y of [-.4,-.8])disc(l,top,0,y,0,.089,.058);
     cyl(l,vermilion,0,-.929,0,.018,.05,.189,8);
   }
 }
 box(g,red,0,4,0,5.46,.239,.19);
 for(const [y,w,h,c] of [[4.87,3.15,.23,red],[5.07,3.24,.18,top],[5.197,3.25,.078,0x394555]]){
   for(let i=-8;i<8;i++){
     const at=n=>[n*w/8,y+.27*(n/8)**4,0];
     beam(g,c,at(i),at(i+1),h,c===red?.464:.63);
   }
 }
 for(const s of [-1,1]){
   const plaque=group(g,0,4.46,s*.16,s>0?0:PI);
   box(plaque,brass,0,0,0,.564,.865,.14);
   box(plaque,top,0,0,.078,.486,.794,.03);
   ring(plaque,brass,0,.028,.105,.176,.014);
   for(let j=0;j<7;j++){
     const a=j*TAU/7;
     ball(plaque,brass,.082*sin(a),.028+.082*cos(a),.112,.036,.072,.016,8,0,0,-a);
   }
   for(const y of [-.264,.313])box(plaque,brass,0,y,.103,.066,.066,.021,0,0,PI/4);
   box(g,metal(black),s*3.196,5.302,0,.094,.284,.651,0,0,s*.31);
   box(g,brass,s*3.131,5.281,0,.038,.284,.656,0,0,s*.31);
 }
 for(let strand=0;strand<3;strand++){
   const pts=Array.from({length:99},(_,i)=>{
     const t=i/49-1,a=t*PI*18+TAU*strand/3;
     return [t*1.88,3.11+.52*t*t+.033*cos(a),-.19+.033*sin(a)];
   });
   line(g,rope([0xcf9955,0xf4c371,0xdfaa5c][strand]),pts,.041);
 }
 for(let j=-4;j<=4;j++){
   const f=group(g,j*.383,3.1+.52*(j*.383/1.88)**2,-.21);f.rotation.z=.083*j;
   if(j%2===0){
     cyl(f,rope(0xe2af61),0,-.195,0,.033,.081,.34,9);
     disc(f,vermilion,0,-.097,0,.053,.044);
   }else for(let k=0;k<4;k++)box(f,cream,.038*(k%2),-.092-k*.094,-.01*k,.107,.183,.012,0,0,k%2?.72:-.45);
 }
 const left=group(p,-8.7,0,0);
 reef(left,-7,16,4,3.36);pine(left,-6.59,3.19,16.1,1.56,-1);pine(left,-9.05,2.41,15.42,1.18);
 const lantern=group(left,-4.5,2.53,14.32,.34);
 const granite=stone(0x908c7d);
 box(lantern,granite,0,.18,0,.56,.51,.56);
 cyl(lantern,granite,0,.674,0,.137,.186,.52,8);
 box(lantern,granite,0,.909,0,.617,.106,.617);
 box(lantern,lit(0xffca63),0,1.14,0,.29,.361,.29);
 for(const x of [-.175,.175])for(const z of [-.175,.175])box(lantern,granite,x,1.14,z,.073,.37,.073);
 cyl(lantern,granite,0,1.45,0,.155,.565,.27,4,0,.785);
 ball(lantern,granite,0,1.667,0,.096,.138,.096);
 reef(p,14.1,19,2.73,2.31);pine(p,13.92,2.2,18.8,1.34);
 reef(p,-12.64,8.9,1.38,1.02);
}
function arch(p){
 const g=group(p,-1.65,0,22.4,.22);
 for(let j=0;j<17;j++){
   const a=PI*j/16,x=6.76*cos(a),y=5.18*sin(a);
   for(let k=-1;k<=1;k++){
     const h=rand(1.24,2.09);
     rock(g,stone(color(0xe6dbba,rand(.79,1.06))),x+rand(-.38,.38),y+rand(-.33,.38),k*1.05,
       h,h*1.17,1.92,0,.16,rand(),a-.13);
   }
   if(j>4&&j<12)rock(g,0x85a949,x,y+1.58,-.28,1.34,.51,1.8,0,.12,a,a-H);
 }
 for(const s of [-1,1])reef(g,s*6.74,0,2.98,1.65,0xa4937e);
 pine(g,-1.75,6.38,0,1.19,1);pine(g,.5,6.71,-.4,.67,-1);
 reef(p,7.57,12.96,1.67,1.58);
 const beacon=group(p,7.57,1.14,12.96);
 cyl(beacon,cream,0,.66,0,.47,.66,1.47);
 for(let j=0;j<3;j++)disc(beacon,j%2?cream:vermilion,0,1.47+j*.59,0,.313,.62);
 disc(beacon,black,0,3.01,0,.53,.12);disc(beacon,lit(0xffdd75),0,3.31,0,.19,.51);
 nightLens(beacon,0,3.31,0,0xffca55,3.48,.7);
 cyl(beacon,vermilion,0,3.62,0,.08,.31,.19);
 for(let i=0;i<6;i++)disc(beacon,black,.478*cos(i*PI/3),3.23,.478*sin(i*PI/3),.019,.52);
 ring(beacon,black,0,3.48,0,.478,.021,H);
}
function rafts(p){
 reef(p,-13.9,23.6,5.7,4.38);pine(p,-13.83,4,23.2,1.61);pine(p,-10.6,3.21,23.6,1.17);
 const g=group(p,-3.83,0,17.39,-.19);
 footprint(g,0,0,3.84,'dock',6.1);
 const timber=wood(0xa16b45);
 coop(g);
 for(const z of [-1.53,1.53]){
   box(g,timber,0,.382,z,5.57,.215,.337);
   for(const x of [-2.3,-1.41,-.51,.51,1.41,2.3])disc(g,0x236696,x,.137,z,.247,.739,12,H);
 }
 for(const x of [-1,1])for(const z of [-1,1]){
   disc(g,timber,x*2.51,.628,z*1.57,.092,1.89);
   for(let i=0;i<3;i++)ring(g,rope(0xeac595),x*2.51,1.245+i*.041,z*1.57,.096,.022,H);
 }
 const net=group(p,5.81,0,16.24,.24);
 for(const x of [-2,0,2])footprint(net,x,2.16,2.72,'dock',1.35);
 for(let j=0;j<4;j++){
   box(net,timber,0,.223,j*1.45,6.65,.18,.25);
   for(let i=-5;i<=5;i++)ball(net,(i+j)%3?0xffae31:cream,i*.641,.125,j*1.45,.173,.186,.173);
 }
 for(let i=-2;i<=2;i++){
   const x=i*1.61;
   box(net,timber,x,.19,2.16,.145,.26,4.54);
   disc(net,timber,x,.546,0,.063,1.62);
   if(i<2)sag(net,rope(0xd9c993),[x,1.21,0],[x+1.61,1.21,0],.256,.026);
 }
 disc(g,timber,2.42,3.16,-1.49,.052,5.76);
 ball(g,brass,2.42,6.12,-1.49,.119);
 for(let j=0;j<3;j++){
   const f=pivot(g,2.42,5.7-j*.676,-1.49);
   const c=[0x314b67,0xdf462f,0x22abc0][j];
   rod(f,c,[0,0,0],[1.77,0,0],.238,.105,18);
   for(let i=0;i<8;i++)disc(f,i%2?cream:0xffb941,.034+.24*i,0,0,.246-.018*i,.056,16,0,0,H);
   ball(f,cream,.325,.052,-.196,.106,.106,.04);
   ball(f,black,.32,.053,-.224,.065,.065,.028);
   for(const s of [-1,1])tri(f,c,[1.51,.12*s,0],[1.68,0,0],[2.16,s*.238,0]);
   motion(t=>{f.rotation.set(.1*sin(t*2+j),.14+.19*sin(t*1.15+j),-.13+.13*sin(3*t+j))});
 }
}

function skiff(root){
 const g=pivot(root);
 const rail=metal(0xd4eee9),blue=hull(0x217683);
 const ribs=[[-2.94,.97],[-1.8,1.08],[.28,1.01],[1.15,.82],[1.93,.46],[2.39,0]];
 for(const s of [-1,1]){
   for(let i=1;i<ribs.length;i++){
     const [z,x]=ribs[i-1],[b,a]=ribs[i];
     for(const [lo,hi,c] of [[-.21,.24,blue],[.24,.61,cream],[.61,.68,blue],[.68,.74,wood(0xc98648)]]){
       quad(g,c,[s*x,lo,z],[s*a,lo,b],[s*a,hi,b],[s*x,hi,z]);
     }
     beam(g,wood(0xe3ae69),[s*x,.718,z],[s*a,.718,b],.065,.118);
     quad(g,wood(0xc68647),[0,.2,z],[s*x,.2,z],[s*a,.2,b],[0,.2,b]);
     disc(g,rail,s*x,.831,z,.018,.329);
     rod(g,rail,[s*x,.977,z],[s*a,.977,b],.021);
   }
 }
 disc(g,rail,0,.834,2.39,.018,.324);bowLamp(g,5,.978,2.39);
 box(g,cream,0,.444,-2.94,1.96,.574,.085);
 box(g,black,0,.62,-2.989,.59,.32,.19);
 motor=pivot(g,0,.62,-3.09);
 round(motor,0x263e51,0,.121,-.196,.493,.666,.639,.113);
 round(motor,0xda5137,0,.169,-.197,.503,.078,.645,.027);
 round(motor,black,0,-.363,-.184,.293,.452,.322,.04);
 for(let i=0;i<4;i++)box(motor,metal(0x5f7a88),0,.266+.031*i,-.511,.292,.013,.03);
 for(const x of [-.67,.67])ring(g,0x243441,x,.438,-3.023,.208,.073);
 box(g,blue,0,.473,.21,1.991,.298,.38);
 for(let i=-1;i<=1;i++)box(g,wood(0xe6b16e),0,.64,.21+i*.134,2.05,.046,.127);
 for(let i=0;i<6;i++)ring(g,rope(0xe8bc79),.49,.695+.029*i,.194,.171,.019,H,0,0,31,7,6.16);
 path(g,rope(0xe1b06f),[[.48,.83,.18],[.31,.8,.19],[.23,.689,.01],[.211,.567,-.043],[.042,.257,-.214]],.018);
 round(g,blue,0,.385,-2.26,1.19,.49,.687,.053);
 round(g,cream,0,.647,-2.26,1.21,.097,.698,.036);
 for(const x of [-.44,.44]){
   box(g,rail,x,.578,-2.607,.102,.144,.036);
   box(g,black,x,.594,-2.632,.061,.063,.019);
 }
 round(g,cream,.023,.645,-.092,.657,.862,.314,.04);
 round(g,blue,.023,1.065,-.092,.694,.133,.345,.026);
 lampPanel(g,5,-.17,1.131,-.114,PI);
 box(g,black,.023,.965,-.269,.532,.148,.026);
 for(const x of [-.141,0,.141]){
   disc(g,cream,x,.969,-.293,.054,.02,17,H);
   rod(g,vermilion,[x,.969,-.311],[x+.021,.994,-.311],.006);
 }
 disc(g,rail,.02,.85,-.317,.061,.151,16,H);
 wheel=pivot(g,.02,.85,-.412);
 ring(wheel,black,0,0,0,.196,.021);
 for(let i=0;i<3;i++)rod(wheel,rail,[0,0,0],[.186*cos(i*TAU/3),.186*sin(i*TAU/3),0],.014);
 disc(wheel,brass,0,0,0,.043,.059,14,H);
 round(g,0xb17a43,0,.54,-1.42,1.32,.102,.29,.037);
 for(const x of [-.47,.47])box(g,cream,x,.377,-1.42,.081,.374,.235);
 for(const x of [-.829,.829]){
   disc(g,blue,x,.385,-2.263,.153,.32);
   ring(g,cream,x,.543,-2.263,.156,.022,H);
   disc(g,0x355862,x,.551,-2.263,.133,.012);
 }
 const life=group(g,0,.343,1.17);life.rotation.x=H;
 ring(life,vermilion,0,0,0,.37,.101,0,0,0,40,12);
 for(let i=0;i<4;i++)ring(life,cream,0,0,0,.37,.105,0,0,i*H+.37,7,12,.42);
 ring(life,rope(0xce9357),0,0,0,.48,.014);
 for(let s of [-1,1]){
   box(g,black,.86*s,.779,-.62,.194,.079,.394);
   for(let i of [-1,1])disc(g,rail,.86*s,.84,-.62+.092*i,.034,.146);
   rod(g,rail,[.86*s,.91,-.814],[.86*s,.91,-.43],.036);
 }
 rack=pivot(root);
 motion(()=>{
   const p=trip.pose;
   rack.visible=trip.rod&&!!p;
   if(rack.visible){rack.position.set(p.x,p.y,p.z);rack.rotation.y=p.yaw}
 });
 fishingRig(pivot(rack,-.24,-.425,.49),true);
 return g;
}
function sandbar(p){
 const local=randomStream(8511);
 const point=sandPoint;
 beachScene(p);
 surface(p,paint(0xebc995,38),86,32,(u,v)=>point(2*u-1,1-v*2),true);
 for(const s of [-1,1]){
   surface(p,noShadow(0xdfcd90,16),56,12,(u,v)=>{
     const [x,y,z]=point(u*2-1,s),f=1.32*sin(27*u)+.59*sin(42*u+v*4);
     return [x+8*v*(2*u-1),y-8.1*v*v-1.5*v+.49*v*f,z+(10+f)*v*s];
   });
 
 }
 for(let j=0;j<210;j++){
   const t=local(-.87,.87),[x,,z]=point(t,-1),d=local(1,9);
   const r=local(.14,.88),a=x+d*.77*t,b=z-d;
   const y=-depthAt(165+.65*b-.76*a,-155-.65*a-.76*b);
   rock(p,noShadow([0x8f8973,0x9caa8c,0xc6bd9f][j%3]),a,y+.06,b,r,r*.81,r*1.19,0,.22,t);
   for(let i=0;i<4;i++)surface(p,noShadow(0x447851,19),1,4,(u,v)=>[a+.24*i+.08*u+.16*sin(v*3+i),y-.12+v*r*1.18,b+v*v*.36]);
 }
 for(let j=-10;j<=10;j++){
   const t=j*.1,[x,,z]=point(t,0);
   footprint(p,x,z,1.24+3.96*Math.sqrt(1-t*t),'sand',3.2);
 }
 for(let i=0;i<143;i++){
   const t=local(-.93,.93),k=local(-.61,.62),[x,y,z]=point(t,k);
   if(y<.09)continue;
   const r=local(.045,.225);
   rock(p,stone([0xf3ecce,0xdb9963,0xbf9970,0x9c9584][i%4]),x,y,z,r,.63*r,r*.83,0,.13,local(-2,2));
 }
 for(const t of [-.61,-.47,-.196,.419,.59]){
   const [x,y,z]=point(t,.31);
   for(let i=0;i<17;i++){
     const q=i*2.47,r=local(.64,1.4);
     rock(p,paint([0x74a435,0x9fb839,0x568540][i%3],7),x+cos(q)*1.47,y-.18,z+sin(q)*1.09,r,.54*r,.86*r);
   }
   pine(p,x,y-.29,z,t<-.3?1.78:1.24,t>0?-1:1);
 }
 for(const [x,z,r] of [[-15.2,19,1.68],[11,20,1.27],[-9.7,23,.93],[16.8,19.5,1.4]])rock(p,stone(0x807962),x,.8,z,r,r*.98,r*1.21,1,.26,x);
 for(const t of [-.1,.135]){
   const [x,y,z]=point(t,-.32),g=group(p,x,y-.13,z);
   disc(g,cream,0,1.14,0,.045,2.42);
   for(let j=0;j<12;j++){
     const at=i=>[1.43*cos(i*PI/6),1.93,1.43*sin(i*PI/6)];
     tri(g,j%2?cream:t>0?0xff6637:0x239db7,[0,2.49,0],at(j),at(j+1));
     rod(g,wood(0xb47e4a),[0,2.44,0],at(j),.019);
   }
   const boxAt=group(g,-.84,.119,-.11,t);
   box(boxAt,0x328ca3,0,.14,0,.72,.32,.38);box(boxAt,cream,0,.348,0,.764,.109,.41);
 }
 const drift=group(p,6,.744,23.43,-.22);
 rod(drift,wood(0xa97046),[-1.68,0,0],[1.72,0,.14],.126,.22);
 rod(drift,wood(0xa97046),[-.7,0,0],[-1.41,.36,.43],.086,.038);
}
function stacks(p){
 const local=randomStream(6458);
 for(const s of [-1,1]){
   const g=group(p,10.8*s,0,24.6),h=s<0?15:11.4;
   reef(g,0,0,4.82,2.9,0x465161);
   for(let j=0;j<32;j++){
     const a=j*2.4,r=Math.sqrt(j/32)*4.52,y=(1-r*r*.029)*h*local(.78,1);
     const x=r*cos(a),z=r*sin(a),w=local(.76,1.29);
     cyl(g,stone([0x444e59,0x59606a,0x636571,0x505768][j%4]),x,y*.5-.15,z,w*.78,w,y+.37,6,0,a);
     cyl(g,stone(0x938c78),x,y+.076,z,w*.78,w*.8,.16,6,0,a);
     rock(g,paint(j%2?0x739539:0x90ab45,7),x,y+.13,z,w*.92,.345,w*.89);
   }
   pine(g,0,h-.95,0,1.25,-s);
   disc(g,wood(0x82482c),-s*1.7,9.12,0,.14,7.15);
   disc(g,vermilion,-s*1.7,12.64,0,.185,.27);
 }
 for(const [y,drop] of [[12.36,2.03],[12.09,2.18]]){
   sag(p,rope(0xbf9358),[-9.1,y,24.6],[9.1,y,24.6],drop,.066);
 }
 for(let j=-9;j<=9;j++){
   const t=j/10,x=9.1*t,y=9.91+2.18*t*t;
   const color=[0xe34b2a,cream,0x219ea6,0xffba3b][(j+9)%4];
   tri(p,color,[x-.3,y+.12,24.6],[x+.3,y+.12,24.6],[x+.18,y-1,24.5]);
 }
 reef(p,17,18,2.6,2.8,0x616569);
 reef(p,-18,21.5,2.3,2.9,0x5c636e);
}
function lightship(p){
 const mooring=pivot(p,0,0,25,.198),g=pivot(mooring);
 const red=hull(0xd13d24),white=hull(cream),iron=metal(black),wire=metal(0x394951);
 const sections=[[-10,1.36,2.18],[-8.6,2.42,2.03],[-5.8,2.86,1.92],[4.4,2.83,1.93],[7.5,2.36,2.12],[9.7,1.25,2.56],[11.18,0,3.01]];
 const at=(i,s,k=1)=>{
   const [x,w,h]=sections[i];
   return [x*(.87+.13*k),k*(h+1.52)-1.52,w*s*(.52+.48*Math.sqrt(k))];
 };
 for(let i=1;i<sections.length;i++){
   quad(g,wood(0xa27048),at(i-1,-1),at(i,-1),at(i,1),at(i-1,1));
   for(const s of [-1,1]){
     for(const [a,b,c] of [[0,.5,iron],[.5,.83,red],[.83,.905,white],[.905,1,red]]){
       quad(g,c,at(i-1,s,a),at(i,s,a),at(i,s,b),at(i-1,s,b));
     }
     const a=at(i-1,s),b=at(i,s);
     const pt=(t,h)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)+h,lerp(a[2],b[2],t)];
     for(let j=0,n=Math.ceil(b[0]-a[0]);j<n;j++)if(s===1||Math.abs(pt(j/n,0)[0]+.368)>.63)rod(g,cream,pt(j/n,0),pt(j/n,.84),.031);
     for(const y of [.42,.84]){
       if(s<0&&i===3){
         rod(g,cream,pt(0,y),pt(.472,y),.034);rod(g,cream,pt(.591,y),pt(1,y),.034);
       }else rod(g,cream,pt(0,y),pt(1,y),.034);
     }
     rod(g,iron,a,b,.081);
   }
 }
 quad(g,red,at(0,1,0),at(0,-1,0),at(0,-1),at(0,1));
 for(let j=-9;j<=10;j++)footprint(mooring,j,0,Math.max(1.14,2.8-.24*Math.max(0,Math.abs(j)-6)**1.76),'dock',Math.abs(j)<5?12:3);
 watchRooms(g);shipDeck(g,sections);
 for(const s of [-1,1]){
   for(const x of [-7,-4,1.65,4,7]){
     const z=s*(Math.abs(x)<6?2.876:2.556);
     rod(g,wire,[x,2.74,z],[x,1.34,z+.18*s],.037);
     ring(g,iron,x,1.03,z+.18*s,.414,.119,0,.2);
   }
   const life=group(g,s<0?3.54:.16,2.76,s*2.866);
   ring(life,vermilion,0,0,0,.346,.09);
   for(let j=0;j<4;j++)ring(life,cream,0,0,0,.346,.096,0,0,j*H,6,6,.39);
   rod(g,wire,[s>0?9.36:-4.291,s>0?2.59:6.905,s*.93],[2.6,10.23,s*.58],.023);
   for(const x of [1.58,3.62]){
     rod(g,red,[x,1.91,s*1.13],[2.6+(x-2.6)*.81,9.62,s*.85],.126);
     for(let j=0;j<4;j++){
       const a=1.022-.043*j,y=2.02+j*1.85;
       rod(g,cream,[2.6+(x-2.6)*a,y,s*a],[2.6-(x-2.6)*(a-.043),y+1.85,s*(a-.043)],.056);
       rod(g,cream,[2.6+(x-2.6)*a,y,s*a],[2.6+(x-2.6)*(a-.043),y+1.85,-s*(a-.043)],.056);
     }
   }
 }
 const tower=group(g,2.6,9.48,0);
 cyl(tower,red,0,-.074,0,1.924,1.09,.512,24);
 disc(tower,iron,0,.218,0,1.94,.16,24);
 for(let i=0;i<16;i++)disc(tower,cream,1.825*sin(i*PI/8),.833,1.825*cos(i*PI/8),.03,1.08);
 for(const y of [.85,1.36])ring(tower,cream,0,y,0,1.825,.039,H,0,0,32);
 disc(tower,red,0,.565,0,1.18,.586,24);
 disc(tower,lit(0xffdb77),0,1.752,0,.972,1.776,24);
 for(let j=0;j<12;j++)disc(tower,iron,sin(j*PI/6)*1.093,1.752,cos(j*PI/6)*1.093,.056,1.81);
 for(let j=0;j<8;j++)ring(tower,cream,0,1+j*.201,0,.993,.047,H);
 cyl(tower,red,0,3.08,0,.28,1.499,.891,24);
 disc(tower,iron,0,3.96,0,.051,1.02);
 ball(tower,brass,0,4.52,0,.134);
 nightLens(g,2.6,11.205,0,0xffcd73,8.91);
 sweepLamp(g,2.6,11.205,0,46,.52,true);
 motion(t=>{
   g.position.y=.081*sin(1.53*t);g.rotation.set(.019*sin(1.75*t),0,.012*cos(t));
 });
}
function horizon(root){
 for(let j=0;j<3;j++){
   const g=pivot(root,0,0,chartZ,grounds[j+1].yaw);
   const h=pivot(g,-16,0,limit+17,.26);
   const sheer=[[-2.68,.48,.63],[-1.8,.739,.602],[0,.844,.593],[1.51,.597,.67],[2.45,.194,.796],[2.9,0,.94]];
   for(const s of [-1,1])for(let n=1;n<sheer.length;n++){
     const at=(i,t)=>{
       const [x,z,y]=sheer[i];
       return [x*(.782+.218*t),-.15+(y+.15)*t,s*z*(.74+.26*t)];
     };
     for(const [a,b,c] of [[0,.48,0x183f5b],[.48,.59,0xe5803d],[.59,1,cream]]){
       quad(h,hull(c),at(n-1,a),at(n,a),at(n,b),at(n-1,b));
     }
     const a=at(n-1,1),b=at(n,1);
     quad(h,wood(0x99623c),a,b,[b[0],b[1],0],[a[0],a[1],0]);
     rod(h,wood(0xa86a39),a,b,.036);
   }
   box(h,cream,-2.545,.327,0,.144,.51,.877);
   round(h,cream,-.32,.731,0,1.65,.34,1.18,.129);
   for(let i=-1;i<=1;i++)disc(h,black,i*.394-.33,.749,-.584,.082,.025,12,H);
   for(const x of [-2.61,2.86])rod(h,0x5a6066,[0,6.81,0],[x,x<0?.65:.91,0],.014);
   disc(h,wood(0x7c4a30),0,3.7,0,.054,6.39);
   tri(h,vermilion,[0,6.89,0],[0,7.19,0],[-.89,7.11,.08]);
   rod(h,wood(0xb78d62),[0,1,0],[-2.29,1,.23],.034);
   tri(h,cream,[.123,6.77,0],[.123,1,.03],[2.47,1.25,.36]);
   tri(h,0xe9803c,[-.13,5.66,0],[-2.132,1,.2],[-.13,1,.05]);
   for(let i=1;i<6;i++){
     const u=i/6;
     rod(h,0xceba96,[.124,lerp(6.77,1,u),.03*u],[lerp(.123,2.47,u),lerp(6.77,1.25,u),.36*u],.012);
     rod(h,0xffd184,[-.13,lerp(5.66,1,u),.05*u],[lerp(-.13,-2.132,u),lerp(5.66,1,u),.2*u],i===2?.069:.014);
   }
   motion(t=>{h.position.x=[-3.6,17.4,2.46][j]+31*sin(.036*t+j);h.rotation.z=.028*cos(t*1.37+j)});
 }
 for(let j=0;j<18;j++){
   const {g:bird,feet,folded,wings}=gullModel(root,.78);
   feet.visible=folded.visible=false;
   motion(t=>{
     const a=.23*t+j*2.47,r=9.4+1.1*sin(j*7),site=grounds[j<13?j%4:5+j%3];
     bird.position.set(site.x+sin(a)*r,4.68+1.01*sin(a*1.9+j),site.z+cos(a)*r);bird.rotation.set(-.072,H+a,.125,'YXZ');
     for(const {s,shoulder,wrist} of wings){
       const beat=9.41*t+j,spread=.29+.28*cos(t*1.24+j);
       shoulder.rotation.z=s*(.19+spread*sin(beat));
       wrist.rotation.z=s*(-.19+.63*spread*sin(beat-1));
     }
   });
 }
}
function crabPot(root){
 const rig=pivot(root),marker=pivot(root);
 const net=metal(0x234650),cord=rope(0xb07b46);
 ball(marker,vermilion,0,.07,0,.227,.24,.227);
 disc(marker,cream,0,.112,0,.229,.087,20);
 disc(marker,net,0,.48,0,.025,1.13);ball(marker,brass,0,1.06,0,.051);
 const flag=pivot(marker);
 tri(flag,lit(0xffbf27),[0,.96,0],[-.46,.831,0],[0,.7,0]);
 const cage=pivot(rig);
 for(const y of [0,.37])ring(cage,net,0,y,0,.484,.023,H);
 for(let j=0;j<26;j++){
   const a=TAU*j/26,x=.48*cos(a),z=.48*sin(a);
   rod(cage,net,[x,0,z],[x,.37,z],j%5?.004:.011);
   rod(cage,cord,[x,.37,z],[.15*cos(a),.249,.15*sin(a)],.005);
 }
 for(let i=1;i<5;i++)ring(cage,net,0,i*.074,0,.482,.004,H,0,0,28,4);
 for(let j=-6;j<=6;j++)for(let i=0;i<2;i++){
   const d=.07*j,w=Math.sqrt(.48**2-d*d);
   rod(cage,net,i?[d,0,-w]:[-w,0,d],i?[d,0,w]:[w,0,d],.006);
 }
 for(const s of [-1,1])rod(cage,cord,[s*.475,.37,0],[0,.93,0],.012);
 const hauling=pivot(rig),tow=pivot(hauling);
 disc(tow,cord,0,0,0,.012,1,7);
 const guide=V(-1.65,2.52,6.36),joint=V(),loop=V(),up=V(0,1,0);
 rod(hauling,net,[-.974,.72,4.22],[-1.03,2.47,4.39],.041);
 rod(hauling,net,[-1.03,2.47,4.39],guide,.038);
 rod(hauling,net,[-1.03,1.78,4.32],[-1.31,2.506,5.27],.024);
 disc(hauling,brass,...guide.toArray(),.089,.062,16,0,0,H);
 const haul=[];
 for(let j=0;j<5;j++){
   const g=pivot(cage,.264*sin(j*2.51),.064+.045*Math.floor(j/2),.248*cos(j*2.51),PI+.33*j);
   ball(g,0xe96731,0,0,0,.125,.047,.092);
   for(const s of [-1,1]){
     for(let i=0;i<4;i++)line(g,0xb83a24,[[0,0,0],[s*.154,.014,.071-i*.043],[s*.193,-.04,.101-i*.066]],.011);
     rod(g,0xea7531,[s*.076,0,.045],[s*.142,.064,.126],.021);
     ball(g,vermilion,s*.14,.061,.133,.045,.03,.039);
     ball(g,black,s*.046,.042,.069,.014);
   }
   haul.push(g);
 }
 motion(t=>{
   const {pot}=log;
   marker.visible=!!pot.spot;flag.visible=!pot.wait;
   if(marker.visible){
     const p=buoyPosition();
     marker.position.set(p.x,.046*sin(2.4*t),p.z);
     marker.rotation.set(0,trip.yaw??0,.109*sin(2*t),'YXZ');
   }
   rig.visible=trip.lift>0;
   if(!rig.visible)return;
   rig.rotation.y=trip.yaw;
   rig.position.set(trip.x-4*sin(trip.yaw),boat.position.y,trip.z-4*cos(trip.yaw));
   hauling.visible=cage.visible=trip.lift>0;
   const u=ease((3.1-trip.lift)/1.22);
   cage.position.set(-2.93+1.28*u,1.53*u-.48+.04*sin(t*4),8.18-1.82*u);
   cage.rotation.set(.064, .45*sin(t*.92),.072*sin(t*3));
   joint.set(0,.93,0).applyQuaternion(cage.quaternion).add(cage.position);
   tow.position.lerpVectors(joint,guide,.5);loop.subVectors(guide,joint);
   tow.scale.y=loop.length();tow.quaternion.setFromUnitVectors(up,loop.normalize());
   haul.forEach((item,j)=>{item.visible=j<trip.count});
 });
}
function daymark(p,x,z,col,num=0){
 const base=pivot(p,x,0,z);
 footprint(p,x,z,.51,'buoy',2.43);
 const g=pivot(base);
 cyl(g,col,0,.145,0,.42,.536,.45,18);
 ring(g,black,0,.151,0,.493,.055,H);
 cyl(g,cream,0,.451,0,.194,.389,.222);
 disc(g,col,0,.934,0,.121,.871);
 disc(g,cream,0,1.046,0,.123,.183);
 disc(g,metal(black),0,1.596,0,.035,1.58);
 ball(g,lit(0xffe59a),0,2.432,0,.083,.127,.083);
 nightLens(g,0,2.435,0,col===0x168468?0x4cffe2:col===0xef4b2b?0xff5034:0xffd778,1.87,1.5+sin(x+z));
 if(num){
   for(let j=0;j<num;j++){
     const y=2.34-j*.292;
     tri(g,lit(col),[0,y,0],[.733,y-.135,.055],[0,y-.256,0]);
   }
 }else{
   cyl(g,col,0,1.729,0,.04,.27,.45,12);
   ring(g,black,0,1.396,0,.25,.022,H);
 }
 for(const r of [.7,1.38])ring(g,paint(0xcaffef,0,{alpha:.63,layer:1}),0,.041,0,r,.02,H,0,0,35,4,4.9);
 const phase=rand(0,TAU);
 motion(t=>{
   g.position.y=.028*sin(t*2.04+phase);
   g.rotation.set(.031*sin(t*1.44+phase),.28*sin(t*.94+phase),.046*cos(2*t+phase));
 });
}
function seaLanes(root){
 // The buoyed channel leads past the sector light towards the open grounds.
 daymark(root,6,-48,0xef4b2b);daymark(root,-6,-48,0x168468);
 daymark(root,6.6,-20,0xef4b2b);daymark(root,-6.6,-20,0x168468);
 const station=group(root,12.5,0,-40,-.44);
 reef(station,0,0,3.69,2.51,0x788586);
 const tower=group(station,0,1.78,0);
 cyl(tower,stone(0xb7afa0),0,.46,0,1.17,1.55,.92,16);
 for(let j=0;j<5;j++){
   cyl(tower,j%2?vermilion:cream,0,1.42+j*1.05,0,1.054-.067*(j+1),1.054-.067*j,1.05,22);
   box(tower,black,0,1.425+j*1.05,-1.031+j*.067,.214,.396,.081);
 }
 disc(tower,black,0,6.23,0,1.134,.196);
 for(let j=0;j<12;j++)disc(tower,black,1.06*sin(j*TAU/12),6.694,1.06*cos(j*TAU/12),.027,.8);
 for(const y of [6.67,7.08])ring(tower,black,0,y,0,1.06,.031,H);
 disc(tower,lit(0xffe37d),0,7.01,0,.613,1.39);
 nightLens(tower,0,7.01,0,0xffba5f,6.1);
 sweepLamp(tower,0,7.01,0,31,-.336);
 for(let j=0;j<8;j++)disc(tower,black,.63*sin(j*PI/4),7.01,.63*cos(j*PI/4),.04,1.46);
 cyl(tower,vermilion,0,7.954,0,.154,.88,.567);
 disc(tower,black,0,8.59,0,.025,.871);ball(tower,brass,0,9.06,0,.099);
 footprint(station,0,0,1.55,'rock',11);
 for(const [x,z,r,h] of [
   [-13,-40,3.34,2.26],[-19,-39,2.24,1.74],[17,-40,1.9,1.6],
   [25,9,4.85,3.31],[31,10,2,1.18],[-33,11,4.29,2.6],[-28,10,1.4,1.04],
   [50,-61,6.35,5.3],[-62,-50,6.28,5.17],[-71,-55,3.21,2.18],
   [-49,59,7.3,6.41],[-57,63,4.2,3.51],[58,68,8.31,5.74],[68,63,3.8,3.05],
   [31,154,4.68,3.58],[-78,82,6.2,4.65],[-87,79,3.6,2.95],
   [116,124,6.72,4.86],[39,108,4.28,3.72],[-63,168,6.59,4.6],
   [104,5,5.1,3.2],[-138,13,6.8,5.1],[75,211,9.2,8.4],[-41,215,4.2,3.7],
   [-32,119,5.8,4.3],[-23,123,2.2,1.5],[58,209,3.7,2.9]
 ]){
   reef(root,x,z,r,h);
   if(r>2.1)pine(root,x,h*.94,z,Math.min(2.15,r*.41),x>0?-1:1);
   if(r>5)pine(root,x-r*.49,h*.78,z+.78,1.27);
 }
 for(let j=0;j<56;j++){
   const a=TAU*j/56,x=limit*sin(a),z=chartZ+limit*cos(a);
   if(z-portZ>shoreline(-x)+4)daymark(root,x,z,0xebbb2d);
 }
}
// The street is level with the fish market. The road turns inland just
// beyond the loading bay, where the footpath ends at a guard rail.
function backstreet(p){
 const grey=stone(0xb0b4af),asphalt=stone(0x657579),iron=metal(0x586671);
 const g=group(p,0,1.35,0);
 box(g,grey,-19.72,-2.72,5.91,7.48,5.41,20.18);
 box(g,grey,-17.05,-.095,5.91,2.11,.19,20.18);
 box(g,asphalt,-20.22,-.098,5.91,4.24,.196,20.18);
 box(g,grey,-22.91,-.095,3.08,1.14,.19,14.52);
 box(g,grey,-22.91,-.095,15.4,1.14,.19,1.2);
 box(g,asphalt,-23.637,-.151,12.58,2.594,.299,4.44);
 const portal=group(g,-25.4,0,12.58,H);
 // At the springline the straight approach turns into a nine metre
 // radius bend. The floor, kerbs, vault and lights all follow this arc.
 const turn=3+9*H,end=turn+2.8;
 function road(d,x,y){
   const a=Math.min(H,Math.max(0,d-3)/9);
   return [9+(x-9)*cos(a)+Math.max(0,d-turn),y,-Math.min(3,d)-(9-x)*sin(a)];
 }
 const lining=paint(0xb4bcb8,34),paving=paint(0x68757b,34),stripe=paint(cream,34);
 function ribbon(c,x,y,w,h){
   surface(portal,c,1,64,(u,v)=>road(-.5+v*(end+.5),x+w*u,y+h*u));
 }
 ribbon(paving,-2.1,0,4.2,0);
 surface(portal,lining,24,64,(u,v)=>road(-.5+(end+.5)*v,2.1*cos(PI*u),2.36+2.1*sin(PI*u)),true);
 for(const s of [-1,1]){
   ribbon(lining,s*2.1,0,0,2.36);
   ribbon(paint(0x677779,34),s*2.084,.008,0,.46);
   ribbon(paint(0xedac49,34),s*2.077,.46,0,.077);
   ribbon(lining,s*1.91,0,0,.134);
   ribbon(lining,s*1.91,.134,s*.19,0);
   ribbon(stripe,s*1.76,.009,s*.073,0);
   box(portal,cream,s*1.795,.007,1.78,.078,.01,2.55);
   box(portal,grey,s*2.465,1.162,-.31,.728,2.396,1.62);
   box(portal,stone(0x8a928c),s*3.53,1.515,-.45,1.4,3.15,1.73);
   box(portal,grey,s*3.53,3.12,-.45,1.49,.163,1.82);
   for(let j=0;j<8;j++)box(portal,j%2?black:0xf8ba48,s*2.34,.126+j*.229,.53,.42,.23,.071);
   for(let d=.4;d<end;d+=2.2){
     const a=Math.min(H,Math.max(0,d-3)/9);
     const mark=group(portal,...road(d,s*2.055,.68),-a);
     box(mark,paint(black,34),0,0,0,.061,.187,.207);
     box(mark,paint(0xffb342,35),-s*.032,0,0,.027,.083,.16);
   }
 }
 for(let j=0;j<24;j++){
   const point=(i,r,z)=>[cos(i*PI/24)*r,2.36+sin(i*PI/24)*r,z];
   quad(portal,stone(j%2?0xafb5ad:0xbfc3b7),point(j,2.1,.501),point(j+1,2.1,.501),point(j+1,2.84,.501),point(j,2.84,.501));
   quad(portal,grey,point(j,2.84,.501),point(j+1,2.84,.501),point(j+1,2.84,-1.16),point(j,2.84,-1.16));
 }
 for(let d=.84;d<end;d+=3.45){
   const fixture=group(portal,...road(d,0,4.373),-Math.min(H,Math.max(0,d-3)/9));
   box(fixture,paint(iron.c,34),0,0,0,.996,.069,.295);
   box(fixture,paint(0xffe5a6,35),0,-.056,0,.834,.057,.202);
   for(let j=0;j<24;j++){
     const edge=n=>road(d+.69,2.083*cos(n*PI/24),2.36+2.083*sin(n*PI/24));
     rod(portal,paint(0x819394,34),edge(j),edge(j+1),.036,.036,6);
   }
 }
 // A recessed maintenance shutter closes the road beyond the bend.
 // Seat the frame inside the last section so no grass shows at the joints.
 const service=group(portal,11.65,0,-12,-H);
 const shutter=paint(0x7897a5,36),rim=paint(0x384858,36);
 box(service,paint(0x71828a,36),0,2.2,-.17,4.58,4.86,.37);
 box(service,rim,0,1.74,.041,3.58,3.48,.074);
 for(let j=0;j<24;j++){
   const y=.093+j*.134;
   box(service,shutter,0,y,.091,3.18,.128,.052);
   box(service,paint(0x98acb1,36),0,y-.051,.12,3.18,.014,.02);
 }
 box(service,rim,0,.059,.13,3.29,.118,.09);
 box(service,rim,0,3.363,.145,3.55,.26,.206);
 for(const s of [-1,1]){
   box(service,rim,s*1.65,1.64,.139,.101,3.19,.104);
   for(let j=0;j<11;j++)box(service,paint(j%2?black:0xf5ae36,36),s*1.77,.235+j*.22,.105,.129,.222,.069);
   box(service,rim,s*1.752,2.949,.114,.213,.284,.16);
   disc(service,paint(0xff6035,35),s*1.752,2.955,.216,.064,.055,12,H);
   for(let j=0;j<3;j++){
     box(service,paint(0xc8d2c1,36),s*(.28+j*.47),1.93,.133,.415,.222,.048);
     box(service,rim,s*(.28+j*.47),1.93,.166,.366,.168,.027);
   }
 }
 box(service,rim,0,3.73,.17,1.41,.145,.32);
 box(service,paint(0xffe6b0,35),0,3.68,.35,1.17,.082,.079);
 box(service,paint(0xfcc866,35),0,1.462,.153,.85,.078,.042);
 // A continuous cap starts behind the concrete lip. Keep its lateral
 // slopes outside the swept bore, including the whole outside of the bend.
 function cap(d,u){
   const f=smooth(.6,5.25,d),x=lerp(-3.99-3*f,3.99+13*f,u);
   const lower=2.36+Math.sqrt(Math.max(0,2.78**2-x*x));
   const crest=7.22+1.04*cos(x*.56+d*.22)+.83*sin(d*.65-x*.24);
   const top=lerp(lower,crest,smooth(.12,3.65,d));
   const side=(1-smooth(-6.64,-3.72,x))+smooth(12.53,16.8,x);
   const fall=Math.max(side,smooth(15.2,22.1,d));
   return [x,lerp(top,-1.16,fall),-d-.65*(1-smooth(.25,2.,d))*smooth(2.54,2.85,Math.abs(x))];
 }
 surface(portal,paint(0x749646,7),72,44,(u,v)=>cap(.18+v*22,u),true);
 // Drop both exposed edges of the widening cut below grade. Match the
 // exact vertices of the roof here, including the setback at the wings.
 for(const s of [-1,1]){
   surface(portal,paint(0x668648,7),5,44,(u,v)=>{
     const [x,y,z]=cap(.18+v*22,s<0?0:1);
     return [x+s*u*(1.46+sin(47*v)*.29),lerp(y,-1.31,u),z+.44*u];
   },true);
   for(let j=0;j<13;j++){
     const [x,y,z]=cap(1.18+j*.285,s<0?0:1);
     const r=.55+.21*cos(j*2.28);
     rock(portal,stone([0x829078,0x7a836e,0x879379][j%3]),x+s*.76,Math.min(.15,y-1.08),z+.46,r+.42,r*1.48,r,0,.13,j);
     rock(portal,paint(j%2?0x5c8b42:0x7b9d3d,7),x+s*.78,Math.min(.54,y-.62),z+.41,r+.49,.44,r+.13,1,.21,j);
   }
 }
 const cut=randomStream(1577);
 for(let j=0;j<52;j++){
   const d=cut(1.15,15.2),[x,y,z]=cap(d,cut(.14,.81));
   if(y<4)continue;
   const r=Math.min((d-.47)*.65,cut(.63,1.86));
   rock(portal,paint([0x487c49,0x649441,0x789635,0x376957][j%4],7),x,y-.27,z,r,.67*r,r*.92,1,.16,j);
 }
 box(portal,iron,0,4.827,.58,2.09,.515,.19);
 for(const x of [-.66,0,.66])disc(portal,lit(0xffc253),x,4.827,.7,.119,.074,12,H);
 box(portal,iron,1.95,.55,1.98,.302,1.15,.3);
 box(portal,vermilion,1.95,1.14,1.98,.322,.175,.327);
 for(let j=0;j<14;j++)box(portal,j%2?cream:vermilion,1.8-.273*j,.896,1.98,.275,.134,.083);
 for(let j=0;j<11;j++){
   const z=-4+j*1.98;
   box(g,iron,-17.06,.003,z,2.09,.008,.016);
   box(g,iron,-18.018,.003,z+.76,.147,.01,.49);
   for(let k=0;k<6;k++)box(g,grey,-18.018,.009,z+.547+k*.08,.153,.014,.024);
   box(g,cream,-18.33,.004,z+.56,.073,.01,1.4);
   if(j<7)box(g,cream,-22.13,.004,z+.56,.076,.01,1.4);
 }
 for(let j=0;j<7;j++){
   const z=-3.38+j*2.87;
   for(const x of [-22.42,-17.8]){
     if(x<-22&&j>=5||x>-18&&j===1)continue;
     disc(g,iron,x,.344,z,.061,.688,10);
     disc(g,0xffae32,x,.531,z,.062,.165,10);
     disc(g,cream,x,.555,z,.064,.048,10);
   }
 }
 for(const z of [-3.93,15.74]){
   for(let j=0;j<6;j++)disc(g,iron,-23.21+j*1.39,.385,z,.045,.77,9);
   for(const y of [.43,.77])rod(g,iron,[-23.23,y,z],[-16.22,y,z],.038);
   for(const x of [-21.33,-19.12])box(g,0xffb249,x,.651,z,.235,.274,.08);
 }
 for(const z of [-2.22,8.72]){
   const l=group(g,-22.91,0,z);
   cyl(l,iron,0,2.365,0,.052,.105,4.73);
   line(l,iron,[[0,4.63,0],[.24,4.96,0],[1.33,4.96,0]],.051);
   box(l,iron,1.45,4.96,0,.67,.14,.33);
   box(l,lit(0xffe7a9),1.45,4.866,0,.55,.062,.272);
 }
 supplyTruck(g);
}
function mainland(p){
 const local=randomStream(21256);
 function rise(d,z){
   const bay=1-smooth(10,26,Math.abs(z-6));
   const hill=2.9+.9*sin(z*.26+d*.335)+1.7*cos(z*.134-d*.1);
   const cut=smooth(7,17,d)*bay+(1-bay)*smooth(.1,5,d);
   const far=(10+3.4*sin(z*.173+d*.06)+5.1*cos(z*.071-d*.13))*smooth(16,41,d);
   const y=1.14+cut*hill+far+smooth(39,104,d)*(13+9*sin(.057*z+.047*d));
   const west=d-shoreline(z);
   const cutZ=lerp(7.6,-2.35,smooth(26,32,west));
   const mouth=smooth(cutZ-2,cutZ,z)*(1-smooth(17,19,z))*(1-smooth(41.9,45.4,west));
   return lerp(y,1.04,mouth);
 }
 surface(p,paint(0x719347,7),46,280,(u,v)=>{
   const z=v*560-280,d=158*u*u;
   return [shoreline(z)-d,rise(d,z),z];
 },true);
 surface(p,stone(0x7b8679),1,280,(u,v)=>{
   const z=v*560-280,x=shoreline(z);
   return [x,u?rise(0,z): -depthAt(x,z)-5,z];
 },true);
 for(let i=0;i<660;i++){
   const z=local(-215,215),d=local(10.7,78),x=shoreline(z)-d;
   if(z>-5&&z<22&&x>-46)continue;
   const y=rise(d,z),s=local(1.3,4.8);
   rock(p,paint([0x42785a,0x618c48,0x719944,0x3b7257][i%4],7),x,y-.24,z,s,1.03*s,1.21*s,0,.21,local(-2,2));
 }
 for(let j=0;j<322;j++){
   const z=local(-195,195);
   if(z>-23&&z<17.8)continue;
   const x=shoreline(z),r=local(.62,2.21);
   rock(p,stone(j%2?0x75847e:0x998f79),x,.12,z,r,1.1*r,1.4*r,0,.18,local(-1,1));
   footprint(p,x,z,r,'gravel',r);
   if(j%9===0){
     const d=local(2,8);
     pine(p,x-d,rise(d,z)-.58,z,local(1.24,2.53),j%2?1:-1);
   }
 }
 for(const z of [-5,-2,1.3,4.68,17.92,21]){
   const d=8.39;
   pine(p,shoreline(z)-d,rise(d,z)-.41,z,local(1.18,1.69));
 }
 backstreet(p);
}
// Local metres match the harbour. Extend the slope behind the houses so the
// original cut face is enclosed by a wooded headland in the navigable world.
function coast(root){
 const land=pivot(root,0,0,portZ,-H),local=randomStream(104039);
 mainland(land);
 const sand=noShadow(0xbdd3b6,16);
 const stretch=t=>t*64+Math.sign(t)*Math.pow(Math.abs(t),5)*445;
 surface(land,sand,260,260,(u,v)=>{
   const x=stretch(u*2-1),z=stretch(1-v*2);
   return [x,-depthAt(x,z),z];
 });
 function height(x,z){
   const u=Math.max(0,-16-x),v=Math.max(0,-16-z);
   const d=Math.hypot(u,v);
   const h=slope(Math.max(x,-16),Math.max(z,-16));
   const r=12.9+.94*sin(.76*x+.15*z)+1.25*cos(.55*z);
   const reach=smooth(-5,-13,x)*smooth(4,-12,z);
   const ridge=1.65+.46*sin(.85*x+.91*z)+.71*cos(.78*z-.11*x);
   const edge=smooth(-8.35,-6.85,x)+smooth(-6.1,-3.91,z);
   return lerp(h+ridge*reach*smooth(0,5.4,d),-depthAt(x,z)-.66,
     Math.min(1,edge+smooth(r*.34,r,d+3*(1.-reach))));
 }
 const cape=paint(0x77a14d,7);
 for(const [x0,x1,z0,z1] of [[-32,-15.988,-32,-3.91],[-15.988,-6.85,-32,-15.988]]){
   surface(land,cape,54,76,(u,v)=>{
     const x=lerp(x0,x1,u),z=lerp(z1,z0,v);
     return [x,height(x,z),z];
   },true);
 }
 for(let j=0;j<182;j++){
   const x=local(-31,-7),z=local(-30,-4);
   if(x>-16.25&&z>-16.25||z> -5.69&&x< -16.25)continue;
   const y=height(x,z);
   if(y<-.35||y>1.93)continue;
   const r=local(.56,1.67);
   rock(land,stone(j%2?0x77817a:0x80908a),x,y-.39,z,r,r*1.04,r*.95,0,.152,local(0,PI),.173);
   footprint(land,x,z,r,'gravel',2.6);
 }
 for(const [x,z,r] of [[-20,-12,6],[-19,-18,7.9],[-12,-19,4.82],[-20,-7,3.74]]){
   footprint(land,x,z,r,'rock',9);
 }
 for(const [x,z,s] of [[-19,-18,1.68],[-20,-14,1.44],[-17,-21,1.24],[-21,-10,1.03],[-13,-19,1.33],[-10,-18,.86],[-23,-15,.86]]){
   pine(land,x,height(x,z)-.39,z,s,x<-20?1:-1);
 }
 // The outer end of the concrete armour is tied into the quay by a
 // low spur, leaving the stern and lines of the berthed trawler clear.
 const tide=randomStream(42451);
 for(let i=0;i<=19;i++){
   const t=i/19,x=4.8+9.64*t,z=15.7+1.01*sin(t*PI)-.68*t*t;
   footprint(land,x,z,1.02,'gravel',.9);
   rock(land,stone(0x677870),x,-2.04,z,1.53,2.37,1.29,0,.04,.17);
   for(let j=-2;j<=2;j++){
     const h=tide(.31,.84);
     rock(land,stone([0x8b9587,0x77857c,0xb3b6a3,0x69756e,0x849186][j+2]),
       x+tide(-.28,.28),.05-.19*j*j+.09*sin(i),z+.48*j,h,.81*h,h*.92,0,tide(-.5,.5),tide(0,PI),.2);
   }
 }
 footprint(land,14.19,13.97,2.01,'rock',1.75);
 // Only the crest of the apron reaches the keel. Leave the deeper
 // channel to the north open for the service skiff.
 footprint(land,5.1,-9.67,2.57,'gravel',1.3);
 // Clusters follow the height field and break up the bare seaward face.
 for(let i=0;i<152;i++){
   const x=tide(-27,-8),z=tide(-27,-5);
   if(x>-17&&z>-17)continue;
   const y=height(x,z);
   if(y<.28||sin(.63*x+.31*z)+cos(1.21*z-.11*x)<.23)continue;
   const s=tide(.43,1.21);
   rock(land,stone(i%2?0x767f74:0x858e79),x,y-.32,z,s,.85*s,s*.89,0,.15,tide(0,PI),.22);
   for(let j=0;j<3;j++){
     rock(land,paint([0x407045,0x5e8c38,0x859f39][j],7),x+.42*s*cos(i+j*2),y+s*(.25+.14*j),z+.39*s*sin(i+j*2),s*.68,s*.32,s*.55,0,.08,i);
   }
 }
 // Shoals of beach stone and ribbons of eelgrass along the break in slope.
 for(let i=0;i<98;i++){
   const a=local(0,TAU),r=local(17.6,43);
   const x=r*cos(a),z=r*sin(a);
   if(Math.max(Math.abs(x),Math.abs(z))<16.6)continue;
   const p=group(land,x,-depthAt(x,z),z,local(0,PI));
   for(let j=0;j<12;j++){
     const dx=local(-1.5,1.5),dz=local(-.75,.75),s=local(.064,.53);
     const y=depthAt(x,z)-depthAt(x+dx*cos(p.rotation.y)+dz*sin(p.rotation.y),z+dz*cos(p.rotation.y)-dx*sin(p.rotation.y));
     rock(p,noShadow([0x78918a,0x48776f,0xd5c59c,0x8bac91][j%4]),dx,y-.06,dz,s,.74*s,s*.83,0,.29,local(0,PI),.18);
   }
   for(let j=0;j<14;j++){
     const a=local(-.47,.47),b=local(-.51,.51),size=local(.45,1.26);
     surface(p,noShadow(j%2?0x527c40:0x308375,19),1,5,(u,v)=>[a+u*.091+.22*sin(v*3.8+j)*v,size*v-.15,b+.34*v*v]);
   }
 }
}
// Two working shoremarks, in the same metre scale as the port. The piles
// reach below the terrain. Buoyant structures move independently of them.
function weatherStation(root){
 const base=pivot(root,-26,0,-20,ports[0].yaw);
 footprint(base,0,0,4.48,'dock',7.3);
 const iron=metal(0x435662),timber=wood(0x946348),white=wood(0xfff1d1);
 const blue=wood(0x27798a),roof=metal(0xcb492c),glass=paint(0x31748a,37);
 const deck=1.49;
 for(const x of [-2.94,.94,2.94])for(const z of [-2.14,2.14]){
   disc(base,timber,x,-10,z,.163,23.96,12);
   for(const y of [.05,1,1.81])disc(base,iron,x,y,z,.172,.103,12);
   disc(base,cream,x,1.973,z,.164,.06,12);
   ring(base,paint(0xb6f6e8,0,{layer:1,alpha:.5}),x,.035,z,.43,.018,H);
   if(x!==.94)beam(base,timber,[x,-1.4,z],[.94,1.25,z],.133);
   if(z<0)beam(base,timber,[x,-1.49,-2.14],[x,1.24,2.14],.14);
 }
 for(const z of [-1.99,0,1.99])box(base,timber,0,1.262,z,6.72,.192,.178);
 for(let i=-15;i<=15;i++)box(base,wood(i%3===0?0xbe8954:0xd3a06a),i*.212,1.412,0,.203,.154,4.82);
 for(const sign of [-1,1]){
   for(let j=-2;j<=2;j++)disc(base,iron,sign*3.16,1.94,j*1.08,.024,.92);
   for(const y of [1.95,2.39])rod(base,cream,[sign*3.16,y,-2.16],[sign*3.16,y,2.16],.031);
   for(const x of [-1.73,1.73]){
     ring(base,black,x,.79,sign*2.44,.308,.097,0,0,0,18,7);
     sag(base,rope(0xe3bc73),[x-.22,1.5,sign*2.31],[x+.22,1.5,sign*2.31],.482,.025);
   }
 }
 // Gauge staff, iron boarding ladder and enamel life ring.
 for(let j=0;j<17;j++)box(base,j%2?cream:vermilion,-2.69,-.58+.18*j,2.4,.17,.18,.085);
 observation(base);
 const pole=group(base,2.43,deck,-1.28);
 disc(pole,iron,0,3.326,0,.058,6.66);
 for(let j=0;j<7;j++)disc(pole,j%2?vermilion:cream,0,3.2+.46*j,0,.063,.46,9);
 for(const z of [-.68,2.84])rod(pole,iron,[0,4.8,0],[.47,0,z],.013);
 const cups=pivot(pole,0,6.55,0);
 for(let i=0;i<3;i++){
   const arm=group(cups,0,0,0,i*TAU/3);
   rod(arm,iron,[0,0,0],[.48,0,0],.022);
   ball(arm,iron,.48,0,0,.126,.126,.118);
   disc(arm,black,.48,0,.055,.131,.039,12,H);
 }
 const vane=pivot(pole,0,5.28,0);
 ring(vane,iron,.16,0,0,.238,.019,0,H);
 for(let j=0;j<7;j++){
   surface(vane,j%2?cream:vermilion,16,2,(u,v)=>{
     const n=j+v,r=.236-.018*n;
     return [.16+n*.26,-.012*n*n+r*cos(u*TAU),r*sin(u*TAU)];
   });
 }
 motion(t=>{cups.rotation.y=t*4.56+.6*sin(t*2);vane.rotation.y=1.41+.19*sin(1.9*t);vane.rotation.z=.07+.11*cos(2.36*t)});
}
function oysterFarm(root){
 // Paired longlines, submerged lantern baskets and a hauling platform.
 const base=group(root,29,0,-71,.31);
 const g=pivot(base),wooden=wood(0xb38350),iron=metal(0x3a5354),twine=rope(0xc29c61);
 const dark=0x1c5058,rubber=0x243948,seeds=randomStream(3261);
 for(const x of [-3.68,0,3.68]){
   for(const z of [-2.81,2.81])footprint(base,x,z,3.35,'dock',2.06);
 }
 for(const x of [-5.64,5.64]){
   for(let i=0;i<5;i++)disc(g,wooden,x-.29+i*.145,.288,0,.077,10.91,8,H);
   for(let j=-4;j<=4;j++)box(g,iron,x,.364,j*1.21,.747,.044,.08);
   for(const z of [-5.01,5.01]){
     rod(base,twine,[x,.22,z],[x*1.27,-7,z*1.4],.031);
     disc(g,wooden,x,.744,z,.055,2.96);
     ring(g,twine,x,.413,z,.099,.033,H);
     for(let i=0;i<3;i++){
       const u=i*.202;
       quad(g,i===1?cream:vermilion,[x+u,2.16-u*.23,z],[x+u+.202,2.114-u*.23,z],
         [x+u+.202,1.702-u*.23,z],[x+u,1.748-u*.23,z]);
     }
     disc(g,vermilion,x,1.716,z,.058,.101);
   }
 }
 for(const z of [-4.87,-2.42,0,2.42,4.87]){
   rod(g,wooden,[-5.86,.322,z],[5.86,.322,z],.073);
   for(const dz of [-.39,.39])sag(g,twine,[-5.64,.29,z+dz],[5.64,.29,z+dz],.24,.023);
   for(let i=-5;i<=5;i++){
     const x=i*1.027,side=i%2===0?1:-1;
     const f=group(g,x,.027+seeds(-.04,.04),z+.37*side,.033*sin(i));
     const col=i%3===0?0xf07832:side<0?0xf9e6aa:0x19768a;
     disc(f,col,0,.014,0,.23,.554,12,H);
     for(const d of [-.197,.197])ring(f,rubber,0,.014,d,.227,.021,0,0,0,12,5);
     rod(f,twine,[0,.198,0],[0,.309,-side*.37],.021);
     if(i%2)continue;
     const basket=group(f,0,-1.62,0);
     rod(basket,twine,[0,.624,0],[0,1.52,0],.016);
     for(const y of [-.72,-.36,0,.36,.72])ring(basket,dark,0,y,0,.302,.026,H,0,0,10,4);
     for(let k=0;k<7;k++){
       const a=k*TAU/7;
       rod(basket,dark,[.3*cos(a),-.72,.3*sin(a)],[.3*cos(a),.72,.3*sin(a)],.012);
       rock(basket,stone(k%2?0x979376:0x796f5b),.14*cos(a),-.61+.35*(k%4),.14*sin(a),.119,.135,.161);
     }
     for(const sign of [-1,1])rod(basket,twine,[sign*.305,.72,0],[0,1.05,0],.012);
   }
 }
 const deck=group(g,4.28,.406,-3.51);
 for(let j=-6;j<=6;j++)box(deck,wood(j%2?0xc4915c:0xd7af7a),j*.196,0,0,.189,.105,2.32);
 for(const z of [-.84,.84])box(deck,iron,0,-.105,z,2.68,.119,.146);
 for(const z of [-.692,.03,.752]){
   const c=group(deck,.756,.193,z);
   box(c,0x27888d,0,0,0,.64,.276,.51);
   box(c,cream,0,.17,0,.654,.066,.538);
   box(c,dark,0,.067,.262,.236,.072,.02);
 }
 disc(deck,iron,-.65,1.14,.11,.059,2.28);
 rod(deck,iron,[-.65,2.23,.11],[-2.51,2.53,.11],.049);
 rod(deck,iron,[-.65,1.32,.11],[-1.87,2.43,.11],.038);
 disc(deck,brass,-2.49,2.521,.11,.086,.062,12,H);
 rod(deck,twine,[-2.49,2.52,.11],[-2.49,.26,.11],.018);
 for(let j=0;j<6;j++)ring(deck,twine,-.64,.076+j*.039,-.536,.304,.022,H);
 motion(t=>{g.position.y=.017*sin(t*1.59);g.rotation.z=.006*cos(t*1.36);g.rotation.x=.004*sin(t*1.71)});
}
// A school startled by an approaching bow breaks the surface ahead of
// the vessel. Freeze the launch frame so a helm change never drags fish.
function flyingFish(root){
 const pod=pivot(root),random=randomStream(12351),school=[];
 const fin=metal(0x4e9bac),silver=metal(0xe2f4df),foam=lit(0xcdfff6);
 let start=-50,side=1;
 for(let i=0;i<8;i++){
   const fish=pivot(pod),tail=pivot(fish,-.197,0,0),fins=[];
   for(const s of [-1,1]){
     surface(fish,s>0?metal(0x226281):silver,12,7,(u,v)=>{
       const a=v*PI,r=.052*Math.pow(Math.max(0,sin(u*PI)),.61)*(.68+.5*u);
       return [u*.467-.226,s*r*sin(a),.81*r*cos(a)];
     });
     ball(fish,black,.174,.01,s*.023,.013,.014,.009,7);
     tri(tail,fin,[.02,.004,0],[-.122,s>0?.063:-.098,0],[-.079,0,0]);
     const wing=pivot(fish,.116,.015,.024*s);fins.push(wing);
     tri(wing,fin,[0,0,0],[-.244,0,s*.243],[-.188,0,s*.056]);
     rod(wing,silver,[0,.004,0],[-.244,.004,s*.243],.008,.002,5);
     tri(fish,fin,[-.076,0,0],[-.16,0,.087*s],[-.162,0,0]);
   }
   const vx=random(5.8,7.8),vy=random(3.67,5.18),vz=random(2.5,4.5);
   const x=random(-5.64,-2.45),z=random(-1.6,2.5),delay=i*.083,flight=2*vy/9.81;
   const sprays=[0,flight].map(t=>{
     const g=pivot(pod,x+t*vx,0,z+t*vz),wash=pivot(g),drops=pivot(g);
     ring(wash,foam,0,0,0,1,.029,H,0,0,21,4,5.67);
     for(let j=0;j<6;j++)ball(drops,foam,.38*cos(j*2.4),0,.38*sin(j*2.4),.021,.057,.021,6,0,0,.37);
     return {g,wash,drops,t};
   });
   school.push({fish,fins,tail,x,z,vx,vy,vz,delay,flight,sprays});
 }
 motion((t,w)=>{
   if(!trip.sailing||!w?.live||t<start){pod.visible=false;start=-50;return}
   if(t-start>13&&trip.speed>6.6&&!trip.spot&&depthAt(trip.z-portZ,-trip.x)>9){
     const ahead=8.5+trip.speed*1.24;
     const x=trip.x+ahead*sin(trip.yaw),z=trip.z+ahead*cos(trip.yaw);
     if(seaClear(z-portZ,-x,8)){
       start=t;side*=-1;
       pod.position.set(x,0,z);pod.rotation.y=trip.yaw;pod.scale.x=side;
     }
   }
   const elapsed=t-start;
   pod.visible=elapsed<2.43;
   if(!pod.visible)return;
   for(const {fish,fins,tail,x,z,vx,vy,vz,delay,flight,sprays} of school){
     const u=elapsed-delay,y=vy*u-4.905*u*u;
     fish.visible=y>-.63;
     if(fish.visible){
       fish.position.set(x+vx*u,y,z+vz*u);
       fish.rotation.set(.14*sin(u*17),-Math.atan2(vz,vx),Math.atan2(vy-9.81*u,Math.hypot(vx,vz)),'YXZ');
       const open=smooth(.012,.16,y);
       for(const [i,f] of fins.entries())f.rotation.x=(i?1:-1)*(.98*(1-open)-.23+.064*sin(u*29));
       tail.rotation.y=sin(u*41)*(.62-.5*open);
     }
     for(const {g,wash,drops,t:when} of sprays){
       const a=(u-when)/.62;
       g.visible=a>=0&&a<1;
       if(!g.visible)continue;
       wash.position.y=.048-.051*a*a*a;wash.scale.setScalar(.09+.58*a);
       drops.position.y=1.13*a*(1-a);drops.scale.set(.16+a,1-a,.16+a);
     }
   }
 });
}
function courseLights(root){
 const signals=[lit(0xffbe37),lit(0x47ffd2)].map((ink,i)=>{
   const g=pivot(root),hoop=pivot(g),arrow=pivot(g);
   for(let j=0;j<24;j++)ring(hoop,ink,0,0,0,1,.014,H,j*TAU/24,0,6,5,.198);
   for(let j=0;j<2;j++){
     for(const side of [-1,1])beam(arrow,ink,[side*.68,j*.64,0],[0,j*.64-.54,0],.135);
   }
   if(i)ring(hoop,ink,0,0,0,.951,.004,H,0,0,56,4);
   return {g,hoop,arrow};
 });
 motion(t=>{
   const p=stationPoint();
   for(let i=0;i<2;i++){
     const {g,hoop,arrow}=signals[i];
     g.visible=!!p&&Number(!!p.stop)===i;
     if(!g.visible)continue;
     g.position.set(p.x,.133,p.z);hoop.scale.setScalar(p.r);hoop.rotation.y=t*.135;
     const dx=trip.x-p.x,dz=trip.z-p.z;
     arrow.visible=Math.hypot(dx,dz)>p.r;
     arrow.rotation.y=Math.atan2(dx,dz);
     arrow.position.y=1.84+.2*sin(4*t);
   }
 });
}
export function buildOffshore(scene,materials){
 const root=group(scene);
 // The offshore shrine has no chart destination. The old ground stays
 // on the main channel so its catches and saved pots keep their location.
 const shrine=pivot(root,shrineSite.x,0,shrineSite.z,shrineSite.yaw);
 gate(group(shrine,0,0,-17));
 motion((t,w,camera)=>{
   const {x,y,z}=camera.position;
   shrine.visible=Math.hypot(x+portZ-shrineSite.z,z+shrineSite.x,y)-Math.max(0,y-12)*.6<309;
 });
 function gullRock(site){
   reef(site,-17,13,3.19,2.38);
   pine(site,-17.4,2.19,13,1.13);
   reef(site,-21,9,1.88,1.21);
   reef(site,21,15,2.38,1.58);
 }
 [gullRock,arch,rafts].forEach((build,i)=>{
   const {x,z,yaw}=grounds[i+1];
   const site=pivot(root,x,0,z,yaw);
   build(group(site,0,0,4));
   daymark(site,-9,4,0xff872e,i+1);
 });
 seaLanes(root);
 for(const [id,build,col] of [[5,sandbar,0x1aaf99],[6,stacks,0xff9032],[7,lightship,0xe1412a]]){
   const {x,z,yaw}=grounds[id],site=pivot(root,x,0,z,yaw);
   build(site);
   daymark(site,-13,2,col,id-4);
 }
 horizon(root);boat=skiff(root);dockBox(boat,5);crabPot(root);
 coast(root);weatherStation(root);oysterFarm(root);courseLights(root);flyingFish(root);
 seaLife(root);recovery(root);
 bake(root,materials);ocean(root);
 root.rotation.y=H;root.position.x=-portZ;
 return root;
}

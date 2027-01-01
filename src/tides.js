import {glsl,U} from './light.js';
import {T,V,PI,H,TAU,sin,cos,smooth,pulse,mod,lerp,randomStream,rock,paint,lit,metal,wood,stone,rod,disc,ring,box,ball,round,surface,tri,quad,path,group,pivot,motion,rect,textArt} from './model.js';
import {trip,log,save,castActive} from './angling.js';
import {portZ} from './sailing.js';
import {life} from './life.js';

// Hand-placed outside the navigational gates, in chart metres. The tug
// pulls each floating bundle onto the nearest side of the working deck.
export const nets=[
 [-5.8,-59,'港外航道'],[39,-21,'白帆浅滩'],[-53,1,'养殖区南侧'],
 [116,54,'沙洲南滩'],[-121,66,'双子岬西口'],[5,153,'黑潮南线'],
 [83,165,'西侧深水区'],[-87,175,'东侧深水区']
].map(([x,z,name],i)=>({x,z,name,i,reward:85+20*i}));
export const recovered=n=>!!(log.flotsam&(1<<n.i));
export const countNets=()=>nets.filter(recovered).length;
const distance=n=>Math.hypot(trip.x-n.x,trip.z-n.z);
export const winch={next:null,close:null,progress:0};
const allowed=()=>trip.sailing&&!trip.ashore&&!castActive()&&!trip.rod&&!trip.carrying&&!trip.survey&&!trip.lift;
export function resetHaul(){
 winch.next=winch.close=null;winch.progress=0;
}
function nearest(){
 let result=null,d=Infinity;
 for(const n of nets)if(!recovered(n)&&distance(n)<d){d=distance(n);result=n}
 return result;
}
const reach=7.6;
export function findNets(){
 if(!allowed())return '结束巡检、收竿并放下鱼箱后再回收漂网';
 const target=nearest();
 if(!target)return '8 处失落网具都已回收　谢谢你清理这片海';
 if(distance(target)<=reach){
   winch.next=target;
   return trip.travelling?'按空格停稳，再按住 L 回收':'按住 L 收绳，松手会放回水中';
 }
 winch.next=winch.next?null:target;
 return winch.next?'已标记「'+target.name+'」橙色网浮　驶入 7.6 m 内停稳，按住 L 回收':'已取消漂网导航';
}
export function haulStep(dt,held,say){
 if(!trip.sailing){resetHaul();return}
 if(!allowed()){winch.close=null;winch.progress=0;return}
 const n=nearest();
 const close=n&&distance(n)<=reach?n:null;
 if(winch.close!==close)winch.progress=0;
 winch.close=close;
 if(!winch.close||!held||trip.travelling){winch.progress=Math.max(0,winch.progress-2.9*dt);return}
 winch.progress=Math.min(1,winch.progress+dt/1.8);
 if(winch.progress<1)return;
 log.flotsam|=1<<n.i;
 const count=countNets(),pay=n.reward+(count===nets.length?600:0);
 log.coin+=pay;save();resetHaul();
 say(n.name+'　已回收 '+count+' / '+nets.length+'　港务补贴 +¥'+pay+
   (count===nets.length?'　清理完成':'　L 搜索下一处'),3250);
}
export function netHint(){
 const n=winch.close;
 if(!n||!allowed())return '';
 if(trip.travelling)return '发现橙色网浮　空格刹停';
 return winch.progress?'收绳中　'+Math.floor(winch.progress*100)+'%　保持按住 L':'按住 L 回收漂网　+¥'+n.reward;
}
const ink=0x173d49,cream=0xffedb6;
function floatNet(p,n){
 const net=pivot(p,n.x,0,n.z),float=pivot(net),colour=0xed541d;
 net.name='失落网具 · '+n.name;
 const line=0x26545a,cord=0xc99c62;
 const body=(a,b)=>[a-.46,.029+.18*sin(PI*a)*sin(PI*b)+.029*sin(14*b+a*12),.61*(b-.51)+.033*cos(7*a)];
 for(let j=0;j<=10;j++){
   const s=j/10;
   path(float,line,Array.from({length:8},(_,i)=>body(i/7,s)),.011,5,12);
   path(float,line,Array.from({length:8},(_,i)=>body(s,i/7)),.011,5,12);
   if(j%2===0)ball(float,j%4?cream:colour,s-.45,.112,j%4?-.255:.255,.069,.062,.069);
 }
 for(const s of [-1,1]){
   ball(float,0x246566,0,.061,.19*s,.48,.143,.156,10);
   for(let j=-4;j<=4;j++)ring(float,line,.086*j,.08,.166*s,.167-.004*j*j,.012,0,H,0,11,5);
   path(float,cord,[[-.47,.049,.233*s],[-.192,.24,.15*s],[.16,.252,.117*s],[.451,.119,.213*s]],.017);
 }
 for(const i of [-1,0,1])ring(float,cord,.235,.225+.027*i,0,.209+.007*i,.017,H,.135,0,18,6);
 disc(float,ink,-.184,.416,0,.033,.77);
 ball(float,colour,-.184,.34,0,.197,.248,.197,15);
 disc(float,cream,-.184,.338,0,.198,.079);
 disc(float,ink,-.184,.595,0,.055,.058);
 tri(float,colour,[-.184,.82,0],[-.184,.626,0],[.215,.734,0]);
 tri(float,cream,[-.123,.785,.005],[-.123,.669,.005],[.032,.73,.005]);
 ball(float,lit(0xffcd52),-.184,.849,0,.043,.057,.043);
 const ripples=pivot(net);
 for(let j=0;j<4;j++)ring(ripples,paint(0xbdfff3,0,{layer:1,alpha:.55}),0,.043,0,.706+j*.082,.012,H,j*H,0,18,4,1.137);
 const lineToBoat=pivot(p),floatRope=0xe1be71;
 rod(lineToBoat,floatRope,[0,0,0],[0,0,1],.013,.013,6);
 const at=V(),tip=V(),base=V(n.x,0,n.z),delta=V(),floating=V();
 let pushedTo=0;
 motion((t,w,camera)=>{
   const x=camera.position.x+portZ-n.z,z=camera.position.z+n.x;
   const d=Math.hypot(x,z);
   net.visible=!recovered(n)&&d<112;
   lineToBoat.visible=false;
   if(!net.visible)return;
   const age=t+n.i*7.3,a=winch.close===n?winch.progress:0;
   float.rotation.set(.098*sin(1.91*age),n.i+.38*sin(.588*age)+1.6*a,.127*cos(1.79*age)+.34*a);
   const y=.021+.041*sin(1.91*age);
   float.scale.setScalar(1);
   float.position.set(.137*sin(age*.9),y,.128*cos(age*.7));
   // A loose float slips to the side of an approaching hull. Keep that
   // side through a crossing, including when the helmsman brakes over it.
   const {yaw}=trip,c=cos(yaw),s=sin(yaw);
   const dx=n.x-trip.x,dz=n.z-trip.z,lateral=dx*c-dz*s,along=Math.abs(dx*s+dz*c);
   const size=trip.boat===4?2.82:3.94;
   if(!trip.sailing||along>size+.78||Math.abs(lateral)>2.54)pushedTo=0;
   else if(!pushedTo)pushedTo=lateral<0?-1:1;
   const side=pushedTo||Math.sign(lateral)||1,width=trip.boat===4?1.59:1.87;
   if(pushedTo){
     const shift=pushedTo*Math.max(0,width-lateral*pushedTo)*(1-smooth(size-1.32,size+.71,along))*(1-smooth(1.97,2.52,Math.abs(lateral)));
     float.position.x+=shift*c;float.position.z-=shift*s;
   }
   ripples.visible=a<.64;
   ripples.position.set(float.position.x,0,float.position.z);
   ripples.scale.setScalar(.95+.16*sin(age*2.14));
   if(a<=0)return;
   tip.set(trip.x+side*.79*c-.56*s,trip.boat>=4?.66:1.19,trip.z-side*.79*s-.56*c);
   const pull=smooth(.061,.97,a);
   floating.addVectors(base,float.position);
   at.copy(floating).lerp(tip,pull);
   at.y=y+tip.y*smooth(.21,.74,a)+.47*pulse(a,.35,.72,.86,1);
   float.position.subVectors(at,base);float.scale.setScalar(1-.92*smooth(.88,1,a));
   lineToBoat.position.copy(tip);delta.subVectors(at,tip);
   lineToBoat.visible=a<.92;
   lineToBoat.scale.z=delta.length();
   lineToBoat.quaternion.setFromUnitVectors(V(0,0,1),delta.normalize());
 });
}
export function recovery(root){for(const n of nets)floatNet(root,n)}

let starMap,beamMaterial;
function lensMap(){
 if(starMap)return starMap;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const g=canvas.getContext('2d'),a=g.createRadialGradient(64,64,0,64,64,64);
 for(const [r,alpha] of [[0,1],[.068,.96],[.18,.554],[.34,.226],[.64,.043],[1,0]])a.addColorStop(r,'rgba(255,255,245,'+alpha+')');
 g.fillStyle=a;g.fillRect(0,0,128,128);return starMap=new T.CanvasTexture(canvas);
}
export function nightLens(p,x,y,z,color,size,timing=0){
 const point=pivot(p,x,y,z);
 const halo=new T.Sprite(new T.SpriteMaterial({map:lensMap(),color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 halo.layers.set(2);halo.renderOrder=6;point.add(halo);
 const eye=V(),position=V();
 motion((t,w,camera)=>{
   const dark=U.solar.value.z;
   point.visible=dark>.018&&w?.clock!==undefined;
   if(!point.visible)return;
   point.getWorldPosition(position);eye.subVectors(camera.position,position);
   const dist=eye.length();
   if(dist>128){point.visible=false;return}
   const intensity=timing?.17+.83*pulse(mod(t+timing,3.35),0,.14,.85,1.4):.73;
   halo.material.opacity=dark*intensity*(1-smooth(69,127,dist));
   const r=size*(1+.008*dist);
   halo.scale.setScalar(r);
   eye.normalize().multiplyScalar(Math.min(size*.144,dist*.24));
   halo.position.copy(eye.add(position));point.worldToLocal(halo.position);
 });
}
export function sweepLamp(p,x,y,z,length,rate,dayBeacon=false){
 if(!beamMaterial)beamMaterial=new T.ShaderMaterial({
   uniforms:U,transparent:true,side:T.FrontSide,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec3 W,N;
     varying float nearEnd,day;
     void main(){
       vec4 a=modelMatrix*vec4(position,1.);
       W=a.xyz;N=mat3(modelMatrix)*normal;nearEnd=uv.y;day=uv.x;
       gl_Position=projectionMatrix*viewMatrix*a;
     }`,
   fragmentShader:glsl+`
     varying vec3 W,N;
     varying float nearEnd,day;
     void main(){
       vec3 dir=cameraPosition-W;
       float facing=max(0.,dot(normalize(N),normalize(dir)));
       float radial=1.-min(1.,facing*facing);
       float density=exp(-4.*radial)*smoothstep(.0,.57,facing);
       float mist=.79+.47*marine.z+.22*noise(W.xz*.34+time*.21);
       float fade=(1.-smoothstep(56.,154.,length(dir)))*smoothstep(.0,1.3,length(dir));
       float axial=nearEnd*nearEnd*smoothstep(.0,.4,nearEnd);
       float brightness=mix(day*(.063+.086*marine.z)*pow(nearEnd,5.),.31,solar.z);
       gl_FragColor=vec4(1.,.882,.641,density*axial*brightness*fade*mist);
     }`
 });
 const g=pivot(p,x,y,z);
 for(const s of [-1,1]){
   // The second coordinate holds axial falloff, the first marks the
   // one lightship lens that stays visible by daylight.
   const shell=new T.CylinderGeometry(.46,length*.169,length,48,1,true);
   for(let i=0;i<shell.attributes.uv.count;i++)shell.attributes.uv.setX(i,+dayBeacon);
   const cone=new T.Mesh(shell,beamMaterial);
   cone.rotation.x=-s*H;cone.position.z=s*(length/2+.58);cone.layers.set(2);cone.renderOrder=5;g.add(cone);
 }
 motion((t,w)=>{
   g.visible=(dayBeacon||U.solar.value.z>.001)&&w?.clock!==undefined;
   if(g.visible)g.rotation.y=rate*t;
 });
}

// The beam originates at the glass, even on scaled or pitching boats.
// The launch faces local +Z, the five working hulls face local -Z.
export const lampTips=[];
export function bowLamp(boat,id,y,z){
 const g=pivot(boat,0,y,z,id===5?0:PI);
 g.name='船首探照灯';
 const brass=metal(0xcfa356),frame=metal(0x334958),chrome=metal(0xceebed);
 disc(g,frame,0,.009,0,.058,.032,16);
 disc(g,brass,0,.034,0,.038,.037,12);
 for(const s of [-1,1]){
   rod(g,chrome,[0,.046,0],[s*.102,.057,0],.011);
   rod(g,chrome,[s*.102,.057,0],[s*.102,.159,0],.011);
   rod(g,brass,[s*.076,.152,0],[s*.122,.152,0],.019,.015,10);
 }
 const lamp=group(g,0,.152,0);
 lamp.rotation.x=id>=4?.144:.177;
 rod(lamp,frame,[0,0,-.099],[0,0,.064],.066,.09,20);
 ring(lamp,brass,0,0,.067,.087,.012,0,0,0,22,6);
 rod(lamp,chrome,[0,0,.061],[0,0,.071],.083,.078,18);
 ball(lamp,metal(0x527883),0,0,-.095,.065,.065,.03,12);
 path(g,ink,[[0,.152,-.124],[.026,.081,-.134],[.045,.016,-.054],[0,.008,0]],.006,5,9);
 const glass=lampTips[id]=pivot(lamp,0,0,.081);
 ball(glass,lit(0xfff6d0),0,0,-.004,.079,.079,.014,16);
 nightLens(glass,0,0,.013,0xffefb4,.87);
 motion((t,w)=>{
   g.visible=w?.clock!==undefined;
   glass.visible=trip.sailing&&trip.boat===id&&life.lamps[id];
 });
}

// A separate latched rocker belongs to each console. Picking uses its
// moving frame, so the switch stays usable while the bow pitches.
export const lampPanels=[];
export function lampPanel(parent,id,x,y,z,turn=0){
 const mount=group(parent,x,y,z,turn);
 const p=lampPanels[id]=pivot(mount);
 p.name='仪表盘 · 船首灯';
 const rim=metal(0x415c66),body=metal(0x213846),trim=metal(0xc8d7d1);
 round(p,rim,0,.043,0,.228,.084,.162,.014);
 const plate=group(p,0,.094,0);
 plate.rotation.x=-1.12;
 round(plate,body,0,0,0,.225,.175,.051,.012);
 for(const s of [-1,1])for(const m of [-1,1])disc(plate,trim,s*.098,m*.071,.027,.006,.005,10,H);
 rect(plate,textArt('bowLamp','船首灯','#c1d4c8','#183c49',130,39,.79),0,.056,.0265,.15,.039);
 round(plate,trim,-.032,-.019,.029,.085,.098,.022,.008);
 round(plate,0x162433,-.032,-.019,.042,.075,.088,.012,.007);
 const sw=pivot(plate,-.032,-.019,.048);
 round(sw,metal(0xd57331),0,0,.006,.062,.077,.027,.008);
 box(sw,0xfff4cc,0,.017,.021,.005,.022,.003);
 ring(sw,0xfff4cc,0,-.018,.021,.009,.0021,0,0,0,12,5);
 disc(plate,trim,.055,-.013,.033,.025,.018,16,H);
 const bulb=pivot(plate,.055,-.013,.045);
 const off=pivot(bulb),on=pivot(bulb);
 ball(on,lit(0x88ffac),0,0,0,.018,.018,.012);
 ball(off,metal(0x285451),0,0,0,.018,.018,.012);
 nightLens(on,0,0,.013,0x58ff90,.168);
 motion((t,w)=>{
   const litUp=!!w?.live&&life.lamps[id];
   sw.rotation.x=litUp?-.276:.276;
   off.visible=!litUp;on.visible=litUp;
 });
}

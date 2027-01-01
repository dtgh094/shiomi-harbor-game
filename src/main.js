import {T,V,group,bake,updates,mod,smooth,pulse,lerp,sin,PI} from './model.js';
import {stage,U} from './light.js';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {harborWater} from './water.js';
import {buildHarbor,livePosition,tour} from './island.js';
import {catPose} from './cat.js';
import {skiffBerth} from './sailing.js';
import {details,detailDuration,catTour,catDuration,followCat,homeView,approach,homeTour,homeDuration,closeView} from './tour.js';
import {houses,homePoint} from './homes.js';
import {advance,value} from './interact.js';
import {navigator} from './navigate.js';
import {trip,log,advancePot} from './angling.js';
import {buildOffshore} from './offshore.js';
import {life,advanceClock} from './life.js';
import {seaWeather} from './weather.js';

export const kit=stage();
const {camera,scene,renderer,draw,resize,materials}=kit;
const model=group(scene);
const bay=group(scene);
harborWater(bay);
buildHarbor(model);
bake(model,materials);
let offshore,wide=false;
const plinth=model.getObjectByName('Harbour plinth');
const roofs=houses.map((_,i)=>model.getObjectByName('Roof '+i));
const centers=houses.map((_,i)=>homePoint(i,0,1,0));
const houseLinks=['tea','kitchen','study'];
let selected=-1,lid=-1;
function cutaway(i=-1){
 if(lid===i)return;
 if(lid!==-1)roofs[lid].visible=true;
 if(i!==-1)roofs[i].visible=false;
 lid=i;
}
const canvas=renderer.domElement;
const controls=new OrbitControls(camera,canvas);
const player=navigator(camera,canvas,explore);
controls.enableDamping=true;controls.dampingFactor=.105;controls.minDistance=.42;
controls.maxDistance=132;controls.maxPolarAngle=PI*.632;
controls.rotateSpeed=.70;controls.panSpeed=.91;controls.zoomSpeed=1.12;
controls.zoomToCursor=true;controls.screenSpacePanning=true;
canvas.addEventListener('contextmenu',e=>e.preventDefault());

let run=false,rate=60,t=0,last=performance.now(),checkpoint=null,manipulated=false;
let lastDistance=0,alert=-20,subject=V(),focus=null,preview=null,previewStart=0;
// Retain each approach independently. Changing subjects should never pull a
// startled bird back to its perch or end a school of fish's escape early.
const visits=[];
function visit(time,point){
 if(time-alert<3.88&&point.distanceTo(subject)<3.4)return;
 subject.copy(point);alert=time;
 visits.push({time,point:point.clone()});
}
function encounter(point,radius,since){
 const match=v=>v.time>=since&&v.point.distanceToSquared(point)<radius*radius;
 if(since!==undefined)return visits.find(match)?.time;
 for(let i=visits.length-1;i>=0;i--){
   if(visits[i].point.distanceToSquared(point)<radius*radius)return visits[i].time;
 }
}
const pointer=new T.Vector2(),caster=new T.Raycaster();
caster.layers.enable(3);
function pointerPosition(ev){
 const r=canvas.getBoundingClientRect();
 pointer.set((ev.clientX-r.left)*2/r.width-1,1-(ev.clientY-r.top)*2/r.height);
}
function pick(){
 camera.updateMatrixWorld();
 caster.setFromCamera(pointer,camera);
 const hits=caster.intersectObject(model,true);
 // Three's raycaster also tests invisible meshes. A removed roof must
 // let the pointer reach the furniture directly below it.
 if(lid!==-1)return hits.find(h=>!belongsTo(h.object,roofs[lid].name));
 return hits[0];
}
function belongsTo(object,name){
 for(let part=object;part;part=part.parent)if(part.name===name)return true;
 return false;
}
function clearInertia(){
 controls.enableDamping=false;controls.update();controls.enableDamping=true;
}
let savedView,returnPoint;
function home(){
 wide=false;controls.maxDistance=132;
 returnPoint=null;
 clearInertia();focus=null;selected=-1;cutaway();
 resize();const [eye,aim,fov]=livePosition(camera.aspect);
 camera.position.copy(eye);camera.fov=fov;camera.updateProjectionMatrix();controls.target.copy(aim);
 camera.lookAt(aim);controls.update();lastDistance=controls.getDistance();
}
home();
function coastView(){
 if(preview)stopPreview();
 home();wide=true;manipulated=true;controls.maxDistance=470;
 camera.position.set(25,41,65);
 controls.target.set(12,0,0);camera.fov=44;
 camera.updateProjectionMatrix();controls.update();lastDistance=controls.getDistance();
}
function explore(mode,gesture=false){
 if(run)return;
 if(log.cargo&&mode)mode='walk';
 if(preview)stopPreview();
 if(mode===player.mode)return;
 if(mode){
   let resume=false;
   if(!player.mode){
     clearInertia();focus=null;
     savedView={eye:camera.position.clone(),target:controls.target.clone(),fov:camera.fov,lid,manipulated};
     cutaway();controls.enabled=false;manipulated=true;
     // An untouched orbit is a temporary overview. A new orbit, a house
     // selection or a reset gives the next flight a new starting point.
     if(returnPoint&&gesture){
       camera.position.copy(returnPoint.eye);
       camera.quaternion.copy(returnPoint.q);
       resume=true;
     }
     returnPoint=null;
   }
   if(!offshore)offshore=buildOffshore(scene,materials);
   player.enter(mode,gesture,resume,wide);
 }else{
   player.leave();
   returnPoint={eye:camera.position.clone(),q:camera.quaternion.clone()};
   const v=savedView;
   cutaway(v.lid);manipulated=v.manipulated;controls.enabled=true;
   camera.position.copy(v.eye);camera.fov=v.fov;camera.updateProjectionMatrix();
   controls.target.copy(v.target);controls.update();lastDistance=controls.getDistance();
 }
 last=performance.now();
}
function houseAt(object){
 for(let part=object;part;part=part.parent){
   if(part.userData.house!==undefined)return part.userData.house;
 }
 return -1;
}
function visitHouse(id,top,instant=false){
 if(run)return;
 returnPoint=null;
 if(preview)stopPreview();
 clearInertia();manipulated=true;
 const [end,at,fov]=homeView(id,top,camera.aspect);
 const same=id===selected,wasOpen=lid===id;
 const eye=camera.position.clone(),from=controls.target.clone();
 const far=eye.distanceTo(centers[id])>7;
 const startAtWindow=!top&&!wasOpen&&(!same||far);
 const slide=same&&!far&&(wasOpen!==top);
 if(top||!wasOpen||instant)cutaway(top?id:-1);
 selected=id;
 if(instant){
   focus=null;camera.position.copy(end);camera.fov=fov;camera.updateProjectionMatrix();
   controls.target.copy(at);controls.update();lastDistance=controls.getDistance();
   return;
 }
 if(startAtWindow){
   // A matched view from the lane avoids flying the lens through a wall
   // when moving directly between rooms on different terraces.
   const [lane,look]=approach(id);
   eye.copy(lane);from.copy(look);
 }
 const arc=slide?homePoint(id,0,1,-.7).sub(centers[id]):null;
 focus={start:t,eye,from,end,at,seen:true,arc,close:wasOpen&&!top,
   fov0:startAtWindow?Math.max(43,fov-16):camera.fov,fov};
}
controls.addEventListener('start',()=>{manipulated=true;focus=null;returnPoint=null});
canvas.addEventListener('wheel',pointerPosition,{passive:true});
canvas.addEventListener('dblclick',ev=>{
 if(run||preview||player.mode||ev.button!==0)return;
 pointerPosition(ev);
 const hit=pick();
 if(!hit){home();manipulated=false;return}
 const at=hit.point;
 const house=houseAt(hit.object);
 if(house!==-1){
   const roof=belongsTo(hit.object,roofs[house].name);
   const contents=belongsTo(hit.object,'Room '+house);
   if(roof||!contents||camera.position.distanceTo(centers[house])>5.9){
     visitHouse(house,roof);return;
   }
 }
 clearInertia();
 const eye=camera.position.clone(),dir=eye.clone().sub(controls.target).normalize();
 const inside=house!==-1;
 const radius=inside?Math.max(.456,Math.min(1.236,eye.distanceTo(at)*.389)):
   Math.max(1.48,Math.min(5.38,eye.distanceTo(at)*.473));
 const end=at.clone().addScaledVector(dir,radius);
 const cat=catPose(t);
 const trackCat=belongsTo(hit.object,'港猫')||at.distanceTo(cat.spot)<(cat.stand<.6?.869:.365);
 if(trackCat){
   // Leave a sight line under the turned-over skiff, even from a top view.
   const [view,aim]=followCat(t,camera.aspect);
   at.copy(aim);end.copy(view);
 }else if(belongsTo(hit.object,'朝凪丸')){
   // Look along the gunwale from the clear strip between the two piers.
   at.copy(skiffBerth).add(V(.28,.272,0));
   const wide=Math.max(1,1.48/camera.aspect);
   end.copy(at).add(V(4.51*wide,2.019*wide,2.294));
 }else if(at.distanceToSquared(V(15.502,-3.05,2.597))<.49){
   at.set(15.51,-3.034,2.6);
   end.copy(at).add(V(1.417,.479,.313));
 }else if(at.y<-.33){
   // For the two cut faces, keep the lens outside the transparent casing.
   at.y=Math.max(-2.24,at.y);
   if(at.x>11.6&&at.x>=at.z)end.copy(at).add(V(Math.max(4.05,17.65-at.x),.383,1.32));
   else if(at.z>11.6)end.copy(at).add(V(1.21,.384,Math.max(4.05,17.65-at.z)));
   end.y=Math.min(end.y,-.24);
 }
 const detail=inside&&closeView(house,at,camera.aspect);
 if(detail){end.copy(detail[0]);at.copy(detail[1])}
 const fov=detail?detail[2]:inside?Math.min(42,camera.fov):selected===-1?camera.fov:32;
 selected=house;
 if(!inside||lid!==house)cutaway();
 focus={start:t,eye,from:controls.target.clone(),at,end,seen:inside,trackCat,
   close:!!detail&&lid===house,fov0:camera.fov,fov};
});
function resetView(){
 if(run)return;
 if(preview)stopPreview();
 else {home();manipulated=false}
}
let middleClick=-1000;
canvas.addEventListener('auxclick',ev=>{
 if(ev.button===1&&!run&&!preview&&!player.mode){
   if(ev.timeStamp-middleClick<436)resetView();
   middleClick=ev.timeStamp;
 }
});
window.addEventListener('keydown',ev=>{
 if(run||ev.altKey||ev.ctrlKey||ev.metaKey)return;
 if(player.mode&&ev.key==='Escape'){
   ev.preventDefault();if(!ev.repeat)player.escape();return;
 }
 if(player.inMenu){
   if(ev.code==='Tab'&&player.inAtlas){ev.preventDefault();if(!ev.repeat)player.escape();return}
   if(!ev.repeat&&(ev.code==='KeyI'&&player.inBag||ev.code==='KeyO'&&player.inAlbum))player.escape();
   if(ev.code==='F5')ev.preventDefault();
   return;
 }
 const mode=ev.code==='KeyF'?'fly':ev.code==='KeyG'?'walk':'';
 if(mode){if(!ev.repeat)explore(player.mode===mode?'':mode,true);return}
 if(player.mode){
   if(ev.key==='Home'){
     if(!ev.repeat){explore('');resetView()}
   }else player.key(ev);
   return;
 }
 if(ev.repeat)return;
 if(ev.code==='KeyN'){explore('walk',true);player.go(12);return}
 if(ev.code==='KeyL'){if(wide)resetView();else coastView();return}
 if(ev.key==='Escape'||ev.key==='Home')resetView();
 if(/^(Digit|Numpad)[123]$/.test(ev.code)){
   const id=Number(ev.code.slice(-1))-1;
   visitHouse(id,selected===id&&lid===-1&&!preview);
 }
 const reel=ev.code==='KeyT'?reels.tour:ev.code==='KeyD'?reels.details:ev.code==='KeyC'?reels.cat:ev.code==='KeyH'?reels.homes:null;
 if(reel)preview===reel?stopPreview():previewTour(reel);
});
window.addEventListener('resize',()=>{resize();if(!run&&player.inMenu)draw();else if(!run&&!preview&&!manipulated)home()});
function animate(sec,watch){
 const sea=!!watch?.live&&!!(player.mode||wide);
 const far=sea?640:190;
 if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix()}
 plinth.visible=bay.visible=!sea;
 if(offshore)offshore.visible=sea;
 const a=mod(sec,73),b=mod(sec,92);
 U.time.value=sec;
 U.gust.value=52-mod(sec+1.6,33)*4.9;
 U.cloud.value=66-mod(sec+1.2,46)*2.05;
 U.sunPower.value=1-.60*pulse(mod(sec+1.2,46),24,30,35,42);
 U.shower.value=lerp(.51+.165*sin(sec*.30+.84)+.095*sin(sec*.6+3.8),.19+.039*sin(a*.85),pulse(a,13,16,23,27));
 U.arco.value=pulse(a,15,18,20,23);
 U.offshore.value=sea?1:0;U.taskLight.value.w=U.bowLight.value.w=0;
 if(sea){
   seaWeather(sec);
   watch={...watch,clock:life.minutes*60};
   const phase=PI*(life.minutes/720-.5),e=sin(phase);
   U.sunPath.value.set(Math.cos(phase),e,.44*sin(phase+.44)).normalize();
   U.solar.value.set(smooth(-.22,.31,e),1-smooth(.01,.395,Math.abs(e)),1-smooth(-.14,.17,e));
   // At twilight move the diffuse key over the sky arc. The sun and
   // moon keep separate, continuous reflection paths on the water.
   const change=smooth(-.215,-.016,e),azimuth=Math.atan2(U.sunPath.value.z,U.sunPath.value.x)+PI*(1-change);
   const altitude=Math.max(.095,Math.abs(U.sunPath.value.y))+.34*sin(change*PI);
   const flat=Math.hypot(U.sunPath.value.x,U.sunPath.value.z);
   U.skyDir.value.set(flat*Math.cos(azimuth),altitude,flat*sin(azimuth)).normalize();
   U.sunPower.value*=U.solar.value.x;U.arco.value*=U.solar.value.x;
 }else{
   U.marine.value.set(0,0,0);U.solar.value.set(1,0,0);
   U.skyDir.value.set(.61,.93,.44).normalize();
 }
 U.lamp.value=Math.max(U.solar.value.z*(.69+.31*sin(sec*1.83)),value('beacon',watch),pulse(b,31.6,31.95,32.58,33.1));
 U.deskLight.value=value('desk',watch);
 for(const fn of updates)fn(sec,watch,camera);
 if(sea&&player.mode)player.pointLight();
 draw();
 if(sea&&player.mode)player.afterRender(scene);
}
export function frameView(sec,x,y,z,tx,ty,tz,fov=32,watch=0){
 resize();camera.position.set(x,y,z);camera.up.set(0,1,0);camera.lookAt(tx,ty,tz);
 camera.fov=fov;camera.updateProjectionMatrix();
 animate(sec,watch);
}
export function drawLive(time,dt=0){
 if((player.mode||wide)&&!offshore)offshore=buildOffshore(scene,materials);
 advance(dt);
 advancePot(dt);
 while(visits.length&&visits[0].time<time-32)visits.shift();
 if(player.mode){
   player.update(dt);
   if(!trip.active&&camera.position.distanceToSquared(subject)>.36)visit(time,camera.position);
   animate(time,{age:time-alert,point:subject,encounter,live:true});
   return;
 }
 if(focus){
  const u=smooth(0,1.124,time-focus.start);
  if(focus.trackCat)[focus.end,focus.at]=followCat(time,camera.aspect);
  camera.position.copy(focus.eye).lerp(focus.end,u);
  controls.target.copy(focus.from).lerp(focus.at,u);
  if(focus.arc)camera.position.addScaledVector(focus.arc,sin(PI*u));
  if(focus.close&&u>.877)cutaway();
  camera.fov=lerp(focus.fov0,focus.fov,u);camera.updateProjectionMatrix();
  if(u>=1&&!focus.trackCat)focus=null;
 }
 controls.update();
 if(!focus&&selected!==-1&&camera.position.distanceTo(centers[selected])>10){
   selected=-1;cutaway();
 }
 let r=controls.getDistance();
 if(focus){
   if(!focus.seen&&time-focus.start>.62&&r<11.15){
     visit(time,focus.at);focus.seen=true;
   }
 }else if(r<lastDistance*.998&&r<10.5&&time>alert+.65){
   visit(time,pick()?.point||controls.target);
 }
 lastDistance=r;
 if(camera.position.y< -3.05)camera.position.y=-3.05;
 animate(time,{age:time-alert,point:subject,encounter,live:true});
}
document.addEventListener('visibilitychange',()=>{last=performance.now()});
function tick(now){
 if(preview){
  const time=(now-previewStart)*.001;
  if(time>=preview.duration)stopPreview();
  else showTime(time,preview.shot);
 }else if(!run&&!player.inMenu){
   const elapsed=Math.max(0,now-last)*.001,dt=Math.min(.12,elapsed);
   if((player.mode||wide)&&!player.sleeping)advanceClock(elapsed);
   t+=dt;drawLive(t,dt);
 }
 last=now;requestAnimationFrame(tick);
}
const duration=60;
const reels={
 tour:{shot:tour,duration},
 details:{shot:details,duration:detailDuration},
 cat:{shot:catTour,duration:catDuration},
 homes:{shot:homeTour,duration:homeDuration}
};
function showTime(sec,shot=tour){
 resize();
 const [eye,aim,fov,watch=0,sceneTime=sec]=shot(sec,camera.aspect);
 cutaway(watch?.roof);
 frameView(sceneTime,...eye.toArray(),...aim.toArray(),fov,watch);
}
export function showDetails(sec){showTime(sec,details)}
export function showCat(sec){showTime(sec,catTour)}
export function showHomes(sec){showTime(sec,homeTour)}
function previewTour(reel){
 if(run)return;
 preview=reel;controls.enabled=false;focus=null;
 showTime(0,reel.shot);previewStart=performance.now();
}
function stopPreview(){
 if(!preview)return;
 preview=null;controls.enabled=true;manipulated=false;
 t=0;visits.length=0;alert=-20;last=performance.now();home();drawLive(t);
}
canvas.addEventListener('pointerdown',stopPreview,{capture:true});
function routePreview(){
 if(run)return;
 const key=location.hash.slice(1);
 if(player.inMenu)player.dismiss();
 if(key==='fly'||key==='walk'||key==='tower'||key==='boarding'||key==='fish'||key==='sea'||key==='truck'||key==='stove'||key==='drinks'||key==='post'||key==='kitty'||key==='bait'||key==='bed'){
   explore(key==='fly'||key==='tower'?'fly':'walk');
   if(key==='sea')player.go(12);
   else if(trip.active)player.go(10);
   if(key==='truck')player.go(13);
   if(key==='bait')player.go(16);
   if(key==='bed')player.go(3);
   if(key==='post')player.go(14);
   if(key==='kitty')player.go(15);
   if(key==='stove')player.go(2);
   if(key==='drinks')player.go(6);
   if(key==='fish')player.go(10);
   if(key==='tower')player.go(4);
   if(key==='boarding')player.go(9);
   drawLive(t);return;
 }
 if(player.mode)explore('');
 if(key==='map'){coastView();drawLive(t);return}
 if(wide)resetView();
 if(Object.hasOwn(reels,key))previewTour(reels[key]);
 else if(houseLinks.includes(key)){visitHouse(houseLinks.indexOf(key),false,true);if(!run)drawLive(t)}
 else if(preview)stopPreview();
 else if(!run)drawLive(t);
}
window.addEventListener('hashchange',routePreview);
function renderAt(i){
 showTime(i/rate);
 // A caller may capture immediately, including in a background tab.
 renderer.getContext().finish();
}
window.videoExport={
 runs:['tour'],
 async begin(id,{fps=60}={}){
   if(id!=='tour'||!Number.isFinite(fps)||fps<=0)throw new RangeError('Invalid tour settings');
   if(preview)stopPreview();
   focus=null;
   if(!run){
     checkpoint={eye:camera.position.clone(),q:camera.quaternion.clone(),target:controls.target.clone(),fov:camera.fov,t,selected,lid};
     player.pause(true);
   }
   run=true;rate=fps;controls.enabled=false;kit.lockFrame(true);resize();renderAt(0);
   return {frames:Math.round(rate*duration)};
 },
 async frame(i){
   if(!run||!Number.isInteger(i)||i<0||i>=Math.round(rate*duration))throw new RangeError('Invalid tour frame');
   resize();renderAt(i);
 },
 end(){
   if(!run)return;
   kit.lockFrame(false);
   selected=checkpoint.selected;cutaway(checkpoint.lid);
   t=checkpoint.t;camera.position.copy(checkpoint.eye);camera.fov=checkpoint.fov;camera.updateProjectionMatrix();
   camera.quaternion.copy(checkpoint.q);player.pause(false);
   controls.target.copy(checkpoint.target);controls.enabled=!player.mode;run=false;last=performance.now();
   drawLive(t);checkpoint=null;
 }
};
routePreview();
last=performance.now();requestAnimationFrame(tick);


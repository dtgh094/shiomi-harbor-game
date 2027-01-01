import {T,V,pivot,ease} from './model.js';

// Use local pick volumes attached to the moving parts. Aiming at a handle
// doesn't involve raycasting the million triangles of the harbour.
const items=[],devices=new Map(),ray=new T.Ray(),inverse=new T.Matrix4(),hit=V(),ahead=V(),eye=V();
export function target(parent,center,size,label,activate,range=2.49,available=null){
 const anchor=parent.userData.pivot?parent:pivot(parent);
 const bounds=new T.Box3().setFromCenterAndSize(V(...center),V(...size));
 items.push({anchor,bounds,label,activate,range,available});
}
export function aim(camera){
 camera.getWorldDirection(ahead);
 let near=Infinity,found=null;
 for(const item of items){
   const {anchor,bounds,range,available}=item;
   inverse.copy(anchor.matrixWorld).invert();
   eye.copy(camera.position).applyMatrix4(inverse);
   if(bounds.distanceToPoint(eye)>range||available&&!available(eye,camera.position))continue;
   ray.origin.copy(eye);ray.direction.copy(ahead).transformDirection(inverse);
   if(!ray.intersectBox(bounds,hit))continue;
   const d=hit.distanceTo(eye);
   if(d>.018&&d<near&&d<range){near=d;found=item}
 }
 return found;
}

// State is advanced by live time only. Preview reels and random-access
// video frames always sample the authored pose and never mutate the scene.
export function device(id,initial=false,duration=.42){
 const s={on:initial,fraction:+initial,phase:0,initial:+initial,duration};
 devices.set(id,s);
 return s;
}
export function opening(id){
 return ease(devices.get(id).fraction);
}
export function value(id,watch){
 const s=devices.get(id);
 return watch?.live?ease(s.fraction):s.initial;
}
export function phase(id,time,watch){
 return watch?.live?devices.get(id).phase:time;
}
export function advance(dt){
 for(const s of devices.values()){
   s.fraction=T.MathUtils.clamp(s.fraction+(s.on?dt:-dt)/s.duration,0,1);
   s.phase+=dt*ease(s.fraction);
 }
}
export function toggle(parent,id,pos,size,labels,initial=true,range=2.35,allowed,duration=.38){
 const s=device(id,initial,duration);
 target(parent,pos,size,()=>labels[+s.on],()=>{s.on=!s.on;return labels[+!s.on]+'  ✓'},range,allowed);
}
export function hinged(door,id,offset,width,height,angle,name,initial=false){
 const s=device(id,initial);
 const origin=door.position.clone(),yaw=door.rotation.y;
 const sign=Math.sign(offset),out=-Math.sign(offset*angle);
 // Capture the closed pose in world coordinates before the batch compiler
 // removes the non-moving groups.
 door.updateWorldMatrix(true,false);
 const local=door.matrixWorld.clone().invert(),test=V();
 target(door,[offset,height/2,0],[width,height,.148],
   ()=>s.on?'关上'+name:'打开'+name,({camera,mode})=>{
     test.copy(camera.position).applyMatrix4(local);
     if(mode==='walk'&&s.on&&test.x*sign>-.185&&test.x*sign<width+.18&&test.z*out>-.224&&test.z*out<width+.18)
       return '稍退半步再关门';
     s.on=!s.on;
   },2.18);
 return watch=>{
   door.position.copy(origin);door.rotation.y=yaw+angle*value(id,watch);
 };
}


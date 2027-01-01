import {V,PI,cos,sin,lerp,ease,sat,smooth,pulse,motion,line,hull} from './model.js';
import {shipState} from './sailing.js';
import {catPose} from './cat.js';
import {gullSubject} from './gulls.js';
import {crabStride} from './seabed.js';
import {houses,homePoint} from './homes.js';

// The first and last shot echo the live perspective of the model.
// All the motion below uses seconds, including the reactions to a close lens.
export function livePosition(aspect){
 const fov=32,s=V(.88,.82,1).normalize();
 const r=Math.max(70.7,90/aspect);
 const o=V(0,-1.7,0);
 return [s.multiplyScalar(r).add(o),o,fov];
}
function mixV(a,b,t){return V(...a).lerp(V(...b),t)}
function lens(fov,aspect,format=1.55){
 return Math.min(79,2*Math.atan(Math.tan(fov*PI/360)*Math.max(1,format/aspect))*180/PI);
}
function opening(t,a){
 let k=ease(t/5);
 let eye=V(.88+.262*k,.82-.15*k,1).normalize();
 let at=V(0,lerp(-1.7,.834,k),0);
 const dist=lerp(Math.max(70.7,90/a),Math.max(44.1,61/a),k);
 return [eye.multiplyScalar(dist).add(at),at,32];
}
function linear(t,s,e){
 const q=sat((t-s)/(e-s));
 return lerp(q,ease(q),.54);
}
// Eye, target and vertical field of view. Eye height is measured from
// the stone plinth, 132 mm below the finished floor in each cottage.
const windowViews=[
 [[-.379,1.37,1.37],[-.216,.88,-.446],67],
 [[-.461,1.393,.958],[-.224,.996,-.626],74],
 [[-.373,1.422,1.108],[-.041,.994,-.617],65]
];
const topViews=[
 [[-.141,5.786,1.504],[0,1.202,-.114],52],
 [[-.091,5.246,1.136],[0,1.119,-.029],49],
 [[.109,5.445,1.462],[0,1.11,-.077],50]
];
export function homeView(i,overhead,aspect){
 const [eye,aim,fov]=(overhead?topViews:windowViews)[i];
 const v=homePoint(i,...eye),at=homePoint(i,...aim);
 if(overhead&&aspect<1.48)v.lerp(at,1-1.48/aspect);
 // The sight line points at the furniture. Its orbit centre is much
 // nearer so that a horizontal turn stays within all four walls.
 if(!overhead)at.lerp(v,.464);
 return [v,at,overhead?fov:lens(fov,aspect,1.56)];
}
export function approach(i){
 const [eye,aim]=windowViews[i];
 return [homePoint(i,eye[0],1.543,houses[i].d*.5+1.408),
         homePoint(i,aim[0],aim[1]+.242,aim[2])];
}
export function tour(t,a){
 function move(s,e,x,y,p,q,f1,f2=f1){
   const k=linear(t,s,e);
   return [mixV(x,y,k),mixV(p,q,k),lens(lerp(f1,f2,k),a)];
 }
 if(t<5)return opening(t,a);
 if(t<8.55){
   // 02 | Keep the gull's head in the top third as it leaves the mooring.
   let k=linear(t,5,7.16),fly=smooth(6.833,8.398,t);
   let eye=mixV([1.476,2.836,14.048],[1.04,2.57,13.713],k);
   eye.lerp(V(1.71,2.84,15.269),fly);
   let at=gullSubject(t);at.y+=.26+.116*fly;
   return [eye,at,lens(lerp(28.34,23.68,k)+14*fly,a)];
 }
 if(t<10.834)return move(8.55,10.834,[-9.317,4.01,18.179],[-10.732,3.277,17.502],[-12.06,2.73,14.416],[-12.951,2.876,14.226],43,40);
 if(t<12.85)return move(10.834,12.85,[-.266,6.775,-4.172],[-1.482,6.582,-3.903],[-5.557,5.926,-9.233],[-5.612,5.967,-9.202],37,35);
 if(t<16.29){
   let k=linear(t,12.85,15.082),out=smooth(14.86,16.44,t),pose=catPose(t);
   let eye=mixV([-5.861,2.006,10.932],[-6.543,1.771,10.088],k);
   eye.lerp(V(-6.189,2.113,10.989),out);
   let at=pose.spot.clone().add(V(.018,.191+pose.stand*.084,.168));
   return [eye,at,lens(lerp(32,27.1,k)+out*8,a),{cat:pulse(t,13.114,13.831,15.071,15.79)}];
 }
 if(t<20.01)return move(16.29,20.01,[22.944,6.877,25.303],[18.577,5.476,23.735],[4.129,4.311,-6.83],[5.036,4.131,-6.463],28.52,27.36);
 if(t<24.157)return move(20.01,24.157,[4.013,3.569,15.492],[2.423,2.694,14.974],[1.714,1.783,11.672],[1.699,1.594,11.76],36.71,39.41);
 if(t<28.739)return move(24.157,28.739,[-7.638,3.154,9.867],[-10.075,2.934,7.558],[-13.412,2.863,8.617],[-14.812,2.941,7.338],36.11,34.27);
 if(t<33.569)return move(28.739,33.569,[12.375,2.831,2.246],[11.361,5.433,-.496],[5.156,3.778,-9.305],[4.718,5.852,-9.619],48.12,48.05);
 if(t<37.938){
   let k=linear(t,33.569,37.938);
   let eye=mixV([.271,2.232,2.58],[.024,2.04,.475],k);
   let at=mixV([-.137,1.609,-.811],[.052,1.609,-1.067],k);
   const base=V(7.679,.041*sin(t*1.83+7.679)+.014*cos(t*.68+11.718),11.718);
   return [eye.multiplyScalar(.92).add(base),at.multiplyScalar(.92).add(base),lens(lerp(41.847,57.84,k),a)];
 }
 if(t<42.596)return move(37.938,42.596,[-6.91,3.212,2.602],[-9.808,2.568,-.707],[-12.01,3.077,-.44],[-13.186,2.88,.303],49.314,47.281);
 if(t<46.83){
   let k=linear(t,42.596,46.83),down=smooth(42.631,45.18,t);
   let eye=V(lerp(22.688,18.477,k),lerp(2.072,-1.423,down),lerp(8.737,6.214,k));
   let aim=V(14.241,lerp(-.611,-1.697,down),lerp(2.641,4.667,k));
   return [eye,aim,lens(lerp(33.13,38.127,k),a),{fish:pulse(t,44.16,44.854,45.23,46.804)}];
 }
 const ship=shipState(t),center=V(ship.x,0,ship.z);
 if(t<50.06){
   // The bow line slips off its post. Follow the name on the hull as it clears the quay.
   let k=linear(t,46.83,50.06);
   let eye=mixV([4.135,2.889,9.48],[4.839,2.57,8.659],k);
   let aim=V(lerp(6.644,7.03,k),lerp(1.399,1.332,k),10.318+(ship.z-11.718)*.82);
   return [eye,aim,lens(lerp(41.5,46.15,k),a)];
 }
 // One ascending tracking shot. Drift astern to reveal the widening wake,
 // then settle back on the whole island before the last frame.
 let pull=linear(t,50.06,57.81),rise=smooth(53.49,59.43,t);
 let eye=center.clone().add(mixV([7.463,4.823,6.052],[13.201,14.904,17.786],pull));
 let aim=center.clone().add(mixV([-.01,1.784,.24],[-1.684,.62,3.39],pull));
 let wide=livePosition(a);
 eye.lerp(wide[0],rise);aim.lerp(wide[1],rise);
 return [eye,aim,lerp(lens(lerp(44.58,40.95,pull),a),wide[2],rise)];
}

// A separate miniature reel. Each cut can pick a local time for the wind,
// the tide and the animals without changing the one-minute export timeline.
export const detailDuration=30;
export function details(t,a){
 function shot(s,e,time,x,y,p,q,f1,f2=f1){
   const k=linear(t,s,e);
   return [mixV(x,y,k),mixV(p,q,k),lens(lerp(f1,f2,k),a),0,time+t-s];
 }
 if(t<4)return shot(0,4,7.6,[-8.59,3.56,9.43],[-8.93,3.45,9.56],[-9.947,3.475,9.313],[-9.947,3.475,9.313],43,46);
 if(t<8)return shot(4,8,11.6,[-13.308,2.913,9.469],[-13.78,2.809,8.937],[-14.279,1.997,9.061],[-14.302,1.998,9.071],36,42);
 // The little enamel charm echoes the lighthouse on the quay cover.
 if(t<11)return shot(8,11,12,[2.35,2.012,13.842],[1.99,1.85,13.67],[1.922,1.418,13.083],[1.970,1.392,13.107],39,34);
 if(t<14)return shot(11,14,12.4,[-7.731,2.444,13.279],[-7.417,2.314,13.461],[-8.191,1.35,12.893],[-8.178,1.35,12.782],37,47);
 if(t<19){
   const time=15.4+t-14,k=linear(t,14,19);
   const at=catPose(time).spot.lerp(catPose(time-.85).spot,.32);
   const eye=at.clone().add(mixV([1.794,1.411,1.917],[1.677,1.726,1.794],k));
   const height=.227+.128*smooth(16.25,17.37,time);
   return [eye,at.add(V(0,height,0)),lens(37.6,a),0,time];
 }
 if(t<23)return shot(19,23,3.3,[-11.403,2.938,-.151],[-11.827,3.025,-.411],[-12.472,1.936,-.567],[-12.396,1.957,-.567],40,39);
 const time=t-22.6,k=linear(t,23,27),out=smooth(26.42,29.87,t);
 const z=2.597-.466*(crabStride(time)-.5);
 const eye=mixV([16.782,-2.573,3.051],[16.482,-2.823,2.688],k).lerp(V(17.372,-1.292,4.728),out);
 const aim=V(15.52,-3.033,z).lerp(V(14.925,-1.491,3.44),out);
 return [eye,aim,lens(31+3*k+6*out,a),{crab:pulse(time,1.91,2.24,3.14,4.47)},time];
}

// The interactive camera starts below the skiff's gunwale. Rise as the
// cat emerges, then stay on the open side of the planters and fish crates.
export function followCat(time,aspect){
 const {spot,s,cycle}=catPose(time);
 const rise=pulse(s,15.05,16.96,24.56,26.29);
 const offset=[[1.583,1.604,1.967],[.56,1.642,2.395],
               [-.426,1.947,2.229],[.511,2.012,2.153]][cycle];
 const eye=mixV([.443,.577,1.987],offset,rise);
 if(cycle===1){
   // Swing past the cable pole while the cat is still on the near side.
   const arc=1.789*pulse(s,15.13,19.29,23.43,26.514),z=eye.z-.141*(1-rise);
   eye.set(eye.x*cos(arc)+z*sin(arc),eye.y+.561*pulse(s,18.6,20,22.77,24.63),eye.z+z*(cos(arc)-1)-eye.x*sin(arc));
 }
 const aim=V(0,.235+.134*rise,.141*(1-rise));
 if(aspect<1.57)eye.lerp(aim,1-1.57/aspect);
 return [eye.add(spot),aim.add(spot)];
}

// Stay with the same cat on one continuous excursion. The lens falls
// behind on the walk out, leaving the prints and the white tip in frame.
export const catDuration=20;
export function catTour(t,a){
 const time=t+12.5;
 if(t<3.4){
   const pose=catPose(time),k=linear(t,0,2.54),out=smooth(2.2,3.73,t);
   const eye=mixV([-5.982,1.943,10.811],[-6.518,1.802,9.984],k);
   eye.lerp(V(-6.195,2.151,11.021),out);
   const aim=pose.spot.add(V(.022,.181+.098*pose.stand,.186));
   return [eye,aim,lens(lerp(32,28.35,k)+6*out,a),{cat:pulse(t,.32,.98,2.11,3.22)},time];
 }
 if(t<10.2){
   const k=smooth(6.46,8.61,t),aim=catPose(time).spot.lerp(catPose(time-.64).spot,.24);
   const eye=aim.clone().add(mixV([1.638,1.305,1.683],[1.286,.638,1.514],k));
   eye.y+=.423*pulse(t,5.04,6.54,6.88,8.17);
   const height=.263+.136*smooth(3.67,4.78,t)-.071*pulse(t,4.9,5.84,6.23,7.45);
   return [eye,aim.add(V(0,height,0)),lens(33.61+3.12*k,a),0,time];
 }
 if(t<14.7){
   const k=smooth(11.42,14.63,t);
   const at=catPose(time).spot.lerp(catPose(time-.41).spot,.33);
   const eye=at.clone().add(mixV([1.55,1.753,2.041],[.372,.521,1.993],k));
   return [eye,at.add(V(.04,.266,.102)),lens(38-9*k,a),0,time];
 }
 // The quay's cleats and the flotation ring give the skiff its scale.
 const k=linear(t,14.7,20);
 const eye=mixV([1.493,1.725,-11.285],[-.904,2.561,-11.102],k);
 const aim=mixV([-1.429,.307,-13.446],[-1.819,.281,-13.533],k);
 return [eye,aim,lens(46+12*k,a),0,t-5];
}

// From Morikawa's laundry to the lighthouse framed in Aoki's window.
// Camera keys for interior shots are local to each foundation, in metres.
export const homeDuration=40;
export function homeTour(t,aspect){
 const time=t+5;
 function move(id,s,e,a,b,p,q,f0,f1=f0){
   const u=linear(t,s,e);
   const here=(a,b)=>{
     const v=mixV(a,b,u);
     return id<0?v:homePoint(id,...v.toArray());
   };
   return [here(a,b),here(p,q),lens(lerp(f0,f1,u),aspect,1.585),0,time];
 }
 if(t<3.5)return move(-1,0,3.5,
   [-2.26,11.635,-3.551],[-5.448,10.859,-3.726],
   [-11.477,6.071,-11.034],[-11.758,6.52,-11.689],40.6,38.5);
 if(t<8)return move(0,3.5,8,
   [-.355,1.495,2.851],[-.384,1.319,1.394],
   [-.218,1.075,-.438],[-.198,.805,-.386],45,63);
 if(t<12)return move(0,8,12,
   [-.668,1.018,.973],[-.509,.786,.557],
   [-.326,.561,.188],[.431,.527,-.641],41.2,37);
 if(t<15)return move(0,12,15,
   [-.903,1.283,-.256],[.131,1.417,-.07],
   [-.691,1.289,-1.371],[.496,1.542,-1.37],46,43);
 if(t<19)return move(1,15,19,
   [-.59,1.493,1.694],[-.425,1.436,.905],
   [-.256,.99,-.606],[-.17,1.041,-.521],60,74);
 if(t<22.5)return move(1,19,22.5,
   [-.216,1.575,-.008],[-.542,1.414,.029],
   [-.671,1.245,-.828],[-.997,1.284,-.76],42,37);
 if(t<26)return move(1,22.5,26,
   [-.186,1.639,.774],[-.556,1.45,.91],
   [-.773,.932,.441],[-.818,.941,.456],38,35);
 if(t<30)return move(2,26,30,
   [-.424,1.447,1.624],[-.111,1.542,1.076],
   [-.101,.969,-.611],[-.032,1.037,-.737],57,61);
 if(t<33)return move(2,30,33,
   [.617,1.397,-.326],[1.242,1.264,-.336],
   [.928,1.151,-.905],[.982,1.171,-.932],38,34);
 if(t<36.5)return move(2,33,36.5,
   [.125,1.336,-.116],[-.167,1.289,-.265],
   [-.175,1.078,-.906],[-.091,.89,-.78],48,36);
 return move(2,36.5,40,
   [-.788,1.281,-.503],[-.646,1.422,.212],
   [-.349,1.202,1.561],[-.433,1.355,1.604],59,47);
}

// For objects below eye level, point the camera down like a seated
// visitor. Bounds, viewpoint and target are all in the house's local frame.
const closeViews=[
 [
  [[-.41,.535,.114],[.39,.142,.392],[-.636,1.014,.951],[-.282,.56,.14],41],
  [[.566,.482,-.713],[.206,.31,.216],[-.299,.843,.293],[.482,.473,-.714],36],
  [[-1.05,1.129,-1.26],[.214,.143,.164],[-.437,1.31,-.61],[-1.042,1.09,-1.294],33],
  [[.23,1.517,-1.395],[.66,.363,.068],[.115,1.549,-.286],[.228,1.51,-1.403],44],
  [[1.33,1.87,-1.41],[.18,.18,.089],[.85,1.774,-.481],[1.318,1.852,-1.391],32]
 ],[
  [[-.732,.948,.463],[.504,.19,.281],[-.397,1.522,.859],[-.805,.935,.447],36],
  [[-1.18,1.229,-.741],[.24,.19,.192],[-.634,1.431,-.053],[-1.136,1.255,-.756],34],
  [[1.139,1.093,-.424],[.15,.159,.046],[.67,1.404,.32],[1.15,1.117,-.416],26],
  [[.267,1.12,-.75],[.45,.241,.282],[-.079,1.619,.284],[.282,1.063,-.702],43]
 ],[
  [[-.107,.89,-.738],[.213,.061,.16],[-.167,1.289,-.265],[-.091,.89,-.78],36],
  [[-.414,1,-1.006],[.099,.134,.09],[-.126,1.192,-.454],[-.382,.989,-.985],35],
  [[.96,1.18,-.91],[.187,.174,.191],[.863,1.294,-.249],[.974,1.159,-.934],34],
  [[.006,1.643,-1.149],[.552,.358,.071],[-.368,1.509,-.418],[-.185,1.631,-1.138],44],
  [[-1.07,1.14,-1.077],[.427,.14,.112],[-.717,1.428,-.265],[-1.056,1.157,-1.029],37],
  [[-.952,.633,.23],[.128,.05,.14],[-1.137,1.226,.763],[-.951,.637,.229],33]
 ]
];
export function closeView(id,point,aspect){
 const b=houses[id],c=cos(b.yaw),s=sin(b.yaw);
 const dx=point.x-b.x,dz=point.z-b.z;
 const local=[dx*c-dz*s,point.y-b.base,dx*s+dz*c];
 for(const [center,size,eye,target,fov] of closeViews[id]){
   if(local.every((x,i)=>Math.abs(x-center[i])<=size[i]))
     return [homePoint(id,...eye),homePoint(id,...target),lens(fov,aspect,1.59)];
 }
}


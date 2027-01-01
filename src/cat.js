import {T,V,C,D,PI,cos,sin,lerp,sat,mod,smooth,pulse,pivot,motion,ball,ring,rod,path,surface,tri,lit,metal,geoData} from './model.js';
import {glsl,U} from './light.js';
import {watchAnimal} from './journal.js';
import {target} from './interact.js';

// The quay cat faces local +Z. Its head, eyelids, ears, legs and banded
// tail move about separate joints, all sampled from the scene clock.
const fur=0xed9846,cream=0xffefcf,tabby=0xae5825,dark=0x633621,black=0x28323a;
const shelter=V(-6.763,D+.014,8.597);
const traces=[
 [[-6.773,9.326],[-7.548,10.328],[-7.65,11.26],[-6.56,12.386],[-4.836,12.457]],
 [[-6.777,9.411],[-7.777,10.486],[-8.726,11.64],[-9.281,11.902],[-10.587,12.467]],
 [[-6.811,9.38],[-7.26,10.47],[-6.344,11.2],[-4.892,11.512],[-3.061,11.931]],
 [[-6.749,9.447],[-8.14,10.386],[-8.956,10.38],[-9.251,9.433],[-8.674,8.48]]
].map(list=>new T.CatmullRomCurve3([shelter,...list.map(([x,z])=>V(x,shelter.y,z))]));
function pinna(head,side){
 const ear=pivot(head,side*.092,.091,-.014);
 // Two skins meet at the rolled edges. The hollow front and fuller back
 // narrow towards the tip, so the ear also reads in profile.
 function shape(u,v,back=false,inset=0){
   const r=(1-v)**.878;
   const x=.004+.05*v+.077*r*u;
   const y=lerp(-.018-.037*u,.137,v);
   const fold=back?-.071*Math.sqrt(Math.max(0,1-u*u)):-.02*(1-u*u);
   const z=(.031-.017*u+fold)*r-.006*v+inset;
   return [side*x,y,z];
 }
 surface(ear,tabby,18,13,(u,v)=>shape(side*(2*u-1),v));
 surface(ear,tabby,18,13,(u,v)=>shape(side*(1-2*u),v,true));
 surface(ear,tabby,18,1,(u,v)=>shape(side*(2*u-1),0,v===0));
 surface(ear,0xf5a07d,12,12,(u,v)=>{
   const a=side*(2*u-1);
   return shape(a*.698*(1-v**3),.077+.745*v+.019*a*a*(1-v),false,.0017);
 });
 motion(t=>{
   const flick=Math.max(0,sin(t*3.112+side))**19;
   const s=mod(t,73);
   ear.rotation.x=-.108+.159*flick-.31*pulse(s,14.19,14.833,15.33,15.87)-.302*pulse(s,25.04,25.46,25.74,26.28);
   ear.rotation.y=side*(.103+.155*flick+.077*sin(2.45*t+side));
 });
}
function mask(p){
 let g=pivot(p);
 ball(g,fur,0,0,.004,.154,.134,.133,28);
 ball(g,cream,0,-.052,.035,.148,.089,.109,22);
 for(let side of [-1,1]){
  pinna(g,side);
  // A pale chin and a small white blaze leave room for the tabby markings.
  ball(g,cream,.044*side,-.054,.107,.064,.044,.051,12);
  let eye=pivot(g,side*.066,.014,.116);eye.rotation.y=.374*side;
  ball(eye,black,0,0,.0,.037,.042,.017,14);
  ball(eye,0xa7ba54,0,-.001,.004,.032,.037,.017,14);
  ball(eye,0x263438,-.002*side,.003,.011,.021,.032,.016,14);
  ball(eye,lit(C.white),-.011,.017,.027,.009,.01,.006,8);
  ball(eye,C.pale,.014,-.013,.025,.004,.004,.004,6);
  path(eye,0x553622,[[-.035,.015,.012],[-.017,.036,.012],[.009,.04,.012],[.031,.023,.011]],.0033,5,8);
  // Narrow each eye vertically at the shutting phase instead of scaling the face.
  eye.userData.blink=side;
  for(let i=0;i<3;i++){
    let h=-.056-i*.018,l=.208+.027*i;
    path(g,cream,[[side*.071,h,.146],[side*.147,h-.008+i*.016,.163],[side*l,h+.023-i*.019,.156]],.0016,4,7);
  }
  for(let j=0;j<2;j++)surface(g,tabby,12,2,(u,v)=>{
    let a=.703+u*.851,y=-.021-.025*j+.021*u+.019*(v-.5)*Math.sqrt(u);
    let r=Math.sqrt(1-(y/.134)**2);
    return [side*.157*sin(a)*r,y,.004+.136*cos(a)*r];
  });
  path(g,dark,[[0,-.063,.156],[side*.013,-.079,.155],[side*.039,-.078,.151]],.0028,5,7);
 }
 for(let j=-1;j<=1;j++){
  surface(g,tabby,14,3,(u,v)=>{
   let a=.54+.14*Math.abs(j)+1.24*u;
   let x=(.026+.018*u)*j+.024*(v-.5)*Math.sqrt(Math.min(u*6,1));
   let r=Math.sqrt(1-(x/.154)**2);
   return [x,.136*sin(a)*r,.004+.135*cos(a)*r];
  });
 }
 tri(g,0x9d524a,[-.019,-.044,.164],[.019,-.044,.164],[0,-.064,.169]);
 ball(g,0xf69787,0,-.048,.164,.015,.009,.005,8);
 return g;
}
// A continuous tube with arc-length markings. Integrate local directions
// along the spine, so a turn can never stretch the tabby bands apart.
function tailModel(g){
 const root=pivot(g),count=60,sides=14,cap=5,ds=.626/count;
 root.name='Tabby tail';
 surface(root,fur,sides,count+cap,(u,v)=>[.043*cos(2*PI*u),.043*sin(2*PI*u),-.65*v]);
 const spine=Array.from({length:count+1},()=>V());
 const dirs=Array.from({length:count},()=>V());
 const X=V(),Y=V(),axis=V(),radial=V();
 const cs=[],sn=[];
 for(let j=0;j<=sides;j++){cs.push(cos(2*PI*j/sides));sn.push(sin(2*PI*j/sides))}
 let attrs;
 function ready(){
   const mesh=root.children[0];
   mesh.geometry.boundingSphere=new T.Sphere(V(0,.22,-.36),.87);
   attrs=mesh.geometry.attributes;
   attrs.position.setUsage(T.DynamicDrawUsage);attrs.normal.setUsage(T.DynamicDrawUsage);
   for(let i=0;i<=count+cap;i++){
     const color=i>=54?cream:(i>=10&&i<=13||i>=21&&i<=24||i>=32&&i<=35||i>=43&&i<=46)?tabby:fur;
     for(let j=0;j<=sides;j++){
       const k=4*(i*(sides+1)+j),a=attrs.tint.array;
       a[k]=color>>16;a[k+1]=(color>>8)&255;a[k+2]=color&255;
     }
   }
   attrs.tint.needsUpdate=true;
 }
 function skin(){
   // Parallel transport keeps the rings stable as the tail rises vertically.
   X.set(1,0,0);
   for(let i=0;i<=count+cap;i++){
     const p=spine[Math.min(i,count)];
     if(i===0)axis.copy(dirs[0]);
     else if(i>=count)axis.copy(dirs[count-1]);
     else axis.addVectors(dirs[i-1],dirs[i]).normalize();
     Y.crossVectors(axis,X).normalize();X.crossVectors(Y,axis);
     const u=Math.min(i/count,1),r=.0465-.013*u-.004*u*u;
     const a=PI*.5*Math.max(i-count,0)/cap,offset=r*sin(a),width=r*cos(a);
     const slope=a+(.013+.008*u)/.626*(1-sin(a));
     const nr=cos(slope),nz=sin(slope);
     for(let j=0;j<=sides;j++){
       const k=i*(sides+1)+j;
       radial.copy(X).multiplyScalar(cs[j]).addScaledVector(Y,sn[j]);
       attrs.position.setXYZ(k,p.x+width*radial.x+offset*axis.x,p.y+width*radial.y+offset*axis.y,p.z+width*radial.z+offset*axis.z);
       attrs.normal.setXYZ(k,nr*radial.x+nz*axis.x,nr*radial.y+nz*axis.y,nr*radial.z+nz*axis.z);
     }
   }
   attrs.position.needsUpdate=attrs.normal.needsUpdate=true;
 }
 return (t,pose,body,look)=>{
   if(!attrs)ready();
   const {yaw,s,walk,steps}=pose;
   body.updateMatrix();
   const base=spine[0].set(0,.049,-.272).applyMatrix4(body.matrix);
   // Sample the turn in the recent past, not the previous render frame.
   // This also works when a recording seeks straight into a change of gait.
   const last=catPose(t-.26).yaw;
   const turn=shortest(last,yaw,1)-last;
   const comingBack=smooth(22.13,23.75,s);
   const trot=pulse(s,22.47,23.68,24.62,25.55);
   const curious=pulse(s,19.37,20.48,21.69,22.78);
   const flick=pulse(mod(t+.18,5.91),.13,.39,.91,1.71);
   const aroused=pulse(mod(t,8.613),2.7,3.14,3.52,4.1);
   const restY=u=>lerp(base.y,.027,smooth(-.1,.68,u))+
     smooth(.69,1,u)*(.012+.049*look+.038*aroused+.023*flick);
   for(let i=0;i<count;i++){
     const u=(i+.5)/count,lag=.295*u;
     const loose=pulse(s-lag,14.37,15.84,25.19,26.32);
     const clear=pulse(s-lag*.43,16.4,17.38,24.36,25.24);
     const tip=smooth(.53,1,u);
     const idle=.39+2.67*smooth(-.115,.653,u)+tip*(.185*sin(t*2.8-u*3.3)+
       .58*flick*sin(8.7*t-u*5.4)+.145*look);
     const bend=Math.asin((restY((i+1)/count)-restY(i/count))/ds);
     const sway=(.09+.29*u)*sin(2.47*t-2.55*u+.64)+.097*sin(4.11*t-4.18*u);
     const balance=.078*walk*sin(steps-2.95*u)+turn*(.21+.64*u);
     const side=sway*(.44+.56*clear)+balance+tip*(.18*sin(t*3.52-4.74*u)+.19*curious);
     const arch=.57+.32*sin(1.57*t-1.76*u)+.11*sin(3.08*t-u*2.83);
     const lift=.29+.66*arch+.43*curious-.239*comingBack;
     const dip=sin(PI*u)*(.526-.116*arch);
     const curl=tip*(.29+.45*sin(2.34*t-3.22*u)+.94*curious);
     const pitch=.114+.067*sin(t*2.376-2.8*u)+.032*walk*sin(steps-3.23*u)
       +clear*(lift+dip+curl-.22*trot)-.17*trot*sin(PI*u);
     const d=dirs[i].set(sin(side),cos(side)*sin(pitch),-cos(side)*cos(pitch));
     if(loose<1){
       // Unroll on the same side of the hind legs even when the resting
       // tip and the walking direction point in exactly opposite directions.
       const a=lerp(idle,Math.atan2(d.x,-d.z),loose),b=lerp(bend,Math.asin(d.y),loose);
       d.set(sin(a)*cos(b),sin(b),-cos(a)*cos(b));
     }
     spine[i+1].copy(spine[i]).addScaledVector(d,ds);
   }
   skin();
 };
}
function shortest(a,b,f){return a+Math.atan2(sin(b-a),cos(b-a))*f}
// Use a chord spanning the shoulders and haunches. A tangent at a single
// point can whip the rump round at a tight bend on the run back.
function headingAt(path,f){
 const reach=.304/path.getLength();
 const dir=path.getPointAt(sat(f+reach)).sub(path.getPointAt(sat(f-reach)));
 // Extend the chord beyond the end stops instead of clipping it short.
 if(f<reach)dir.addScaledVector(path.getTangentAt(0),.304-f*path.getLength());
 if(1-f<reach)dir.addScaledVector(path.getTangentAt(1),.304-(1-f)*path.getLength());
 return dir.normalize();
}
// Each track is a sequence of alternating left and right ground contacts.
// A hind foot reuses the preceding front foot's exact position, even on bends.
const walks=traces.map(path=>[1,-1].map(direction=>{
 const length=path.getLength(),n=Math.round(length/.297)+(direction<0?1:0);
 const marks=new Map();
 for(let i=-2;i<=n+3;i++){
   const at=direction>0?i/n:1-i/n;
   const p=path.getPointAt(sat(at)),dir=headingAt(path,sat(at));
   p.addScaledVector(dir,length*(at-sat(at)));
   dir.multiplyScalar(direction);
   const side=i%2?-1:1;
   marks.set(i,{x:p.x+.089*side*dir.z,z:p.z-.089*side*dir.x,yaw:Math.atan2(dir.x,dir.z),side});
 }
 return {n,marks};
}));
export function catPose(t){
 let s=mod(t,73),cycle=mod(Math.floor(t/73),traces.length),path=traces[cycle];
 let exit=smooth(15.08,20.65,s),back=smooth(22.83,26.068,s);
 let f=sat(exit-back),heading=headingAt(path,f);
 let a=Math.atan2(heading.x,heading.z),walk=pulse(s,14.88,15.45,20.06,20.86)+pulse(s,22.457,23.05,25.586,26.263);
 let turn=smooth(21.67,22.96,s);
 // At the planter the free side is reversed.
 let yaw=lerp(-.101,a,smooth(14.44,15.48,s))+PI*(cycle===1?2-turn:turn);
 // Always tuck the tail on the open side of the cradle when turning in.
 if(s>25.61)yaw=lerp(yaw,2*PI-.101,smooth(25.61,26.74,s));
 let spot=path.getPointAt(f),stand=pulse(s,14.054,15.287,25.158,26.139);
 const returning=s>=22.457,route=walks[cycle][returning?1:0];
 const stride=(returning?back:exit)*route.n;
 return {spot,yaw,s,walk,stand,steps:PI*stride,stride,route,cycle,turn};
}
// Precompute landings from the same stride phase as the legs. Directly
// seeking a frame will leave exactly the same wet marks as playing to it.
function pawPrints(parent){
 const points=[],uv=[],indices=[],birth=[];
 for(let cycle=0;cycle<traces.length;cycle++)for(const home of [0,1]){
   const base=73*cycle,route=walks[cycle][home];
   for(let i=1;i<route.n;i++){
     let lo=base+(home?22.83:15.08),hi=base+(home?26.068:20.65);
     for(let j=0;j<18;j++){
       const mid=(lo+hi)/2;
       if(catPose(mid).stride<i)lo=mid;else hi=mid;
     }
     if(catPose(hi).walk<.85)continue;
     const {x,z,yaw}=route.marks.get(i+1),k=birth.length;
     for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       const s=.064*u,f=.009+.071*v;
       points.push(x+s*cos(yaw)+f*sin(yaw),D+.0026,z+f*cos(yaw)-s*sin(yaw));
       uv.push(u,v);birth.push(hi);
     }
     indices.push(k,k+1,k+2,k+2,k+3,k);
   }
 }
 const geom=geoData(points,indices,uv);
 geom.setAttribute('landing',new T.Float32BufferAttribute(birth,1));
 const mat=new T.ShaderMaterial({
   uniforms:U,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
   vertexShader:`
    attribute float landing;
    varying vec2 st;
    varying float age;
    uniform float time;
    void main(){
      age=mod(time-landing,${73*traces.length}.);
      st=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:glsl+`
    varying vec2 st;
    varying float age;
    void main(){
      float wet=smoothstep(.0,.075,age)*(1.-smoothstep(1.12,7.82,age));
      if(wet<.004)discard;
      vec2 p=vec2(abs(st.x),st.y);
      float d=length((p-vec2(.25,-.33))*vec2(.92,1.))-.284;
      d=min(d,length((p-vec2(0.,-.185))*vec2(.77,1.))-.35);
      d=min(d,length((p-vec2(.191,.492))*vec2(1.,.76))-.158);
      d=min(d,length((p-vec2(.547,.239))*vec2(1.,.806))-.151);
      float grain=noise(31.*st);
      d+=.037*(grain-.5);
      float feather=.029+.62*fwidth(d);
      float pad=1.-smoothstep(-feather,feather,d);
      vec3 tint=mix(vec3(.155,.255,.252),vec3(.4,.607,.62),.15+.26*grain);
      gl_FragColor=vec4(tint,wet*pad*(.363+.21*grain));
    }`
 });
 const prints=new T.Mesh(geom,mat);
 prints.name='Wet paw prints';
 prints.layers.set(2);prints.renderOrder=1;parent.add(prints);
}
export function portCat(p){
 pawPrints(p);
 const g=pivot(p,...shelter.toArray()),body=pivot(g),head=mask(g);
 watchAnimal(0,head,0,.28);g.name='港猫';
 let now=0,stroke=-5,resting=false;
 target(g,[0,.232,.12],[.418,.422,.612],()=>'摸摸港猫',()=>{
   stroke=now;
   return '港猫眯起眼，蹭了蹭你的手';
 },2.34,eye=>resting&&now-stroke>2.32&&eye.z>.034);
 ball(body,fur,0,0,-.047,.141,.137,.281,24);
 ball(body,cream,0,-.063,.059,.133,.103,.202,18);
 ball(body,cream,0,.042,.127,.118,.119,.104,18);
 for(let j=0;j<4;j++){
   surface(body,j%2?tabby:0xbf652c,16,3,(u,v)=>{
     let a=(u-.5)*2.91,z=-.224+j*.089+.031*a*a+.038*(v-.5)*Math.pow(sin(u*PI),.4);
     let r=Math.sqrt(1-((z+.047)/.281)**2);
     return [.144*sin(a)*r,.141*cos(a)*r,z];
   });
 }
 ring(body,0x188788,0,.047,.142,.124,.015,.48,0,0,23,6);
 ball(body,metal(C.gold),0,-.044,.237,.03,.034,.03,10);
 const tail=tailModel(g),paws=[];
 for(let side of [-1,1])for(let front of [-1,1]){
  let leg=pivot(g,side*.091,.149,.159*front);
  ball(leg,fur,0,.023,-.024*front,.059,.078,.076,15);
  ball(leg,front===1?fur:cream,0,-.041,.003,.052,.098,.057,16);
  ball(leg,cream,0,-.104,.01,.049,.053,.061,13);
  const foot=pivot(g);
  foot.name='Paw';
  ball(foot,cream,0,0,0,.052,.047,.079,10);
  for(let j=-1;j<=1;j++)ball(foot,cream,.022*j,-.013,.056,.019,.031,.029,7);
  paws.push({side,front,leg,foot});
 }
 const down=V(0,-1,0),axis=V();
 // Find eye pivots after the static batches have been assembled.
 motion((t,watch,camera)=>{
   now=t;
   const pet=watch?.clock===undefined?0:pulse(t-stroke,0,.33,1.72,2.32);
   const pose=catPose(t),{spot,yaw,s,walk,stand,steps,stride,route,cycle,turn}=pose;
   resting=s<12.16||s>26.81;
   g.position.copy(spot);g.rotation.y=yaw;
   let look=.14+.114*sin(t*.868);
   const seen=watch?.encounter?.(spot,3.43);
   if(seen!==undefined)look=Math.max(look,pulse(t-seen,0,.39,2.04,3.56));
   if(watch?.cat!==undefined)look=watch.cat;
   look=Math.max(look,pet);
   let direction=camera.position.clone().sub(spot);
   const angle=Math.atan2(direction.x,direction.z)-yaw;
   const bearing=Math.atan2(sin(angle),cos(angle));
   // Lose interest smoothly when the camera passes behind the shoulders.
   look*=1-smooth(1.63,2.86,Math.abs(bearing));
   const hurry=pulse(s,22.65,23.47,24.89,25.55);
   const rise=(.009-(.006+.004*hurry)*cos(2*steps-.368))*walk;
   const sniff=pulse(s,20.03,20.86,21.27,21.75)*(1-look*look)*(cycle===0?1:.71);
   const glance=(cycle===1?-1:1)*pulse(s,21.31,21.875,22.147,22.95);
   const dip=sniff*(.933+.067*sin(13.6*t));
   // Tuck the chin and clear the wooden chock before settling on the paws.
   const tuck=pulse(s,25.61,26.012,26.339,26.719);
   const duck=pulse(s,14.22,14.78,15.36,15.84)+pulse(s,25.03,25.391,25.741,26.04);
   const overhead=pulse(s,14.26,14.78,15.44,15.89)+pulse(s,25.03,25.344,26.42,26.884);
   const headLift=.054*look*(1-overhead);
   body.position.set(.011*walk*sin(steps+.37),.143+.077*stand+rise+.005*sin(t*2.339)-.019*dip,-.046+.016*dip);
   body.scale.set(1,.79+.21*stand+.017*cos(t*2.17),1);
   body.rotation.set(.139*dip+.024*walk*sin(2*steps),.06*walk*sin(steps-.14),.042*sin(steps)*walk);
   head.position.set(.016*walk*sin(steps-.36),.191+.134*stand+headLift+rise-.139*dip+.085*tuck-.043*duck,
     .204+.028*(1-stand)+.063*dip-.048*tuck);
   const gaze=.192*sin(.932*t)+.084*cos(.411*t)+.573*glance;
   const limit=.921-.369*overhead;
   const toCamera=Math.max(-limit,Math.min(limit,bearing));
   head.rotation.set(.087-.194*look+.032*sin(t*1.733)+.526*dip+.02*walk*sin(steps*2-.67)-.067*tuck,
     lerp(gaze,toCamera,look),.059*sin(t*.719)+look*.076-.084*glance,'YXZ');
   const nuzzle=sin(5.25*(t-stroke))*pet;
   head.position.x+=.024*nuzzle;
   head.position.z+=.026*pet;
   head.rotation.x-=(.206+.218*smooth(.21,1.28,direction.y))*pet+.069*nuzzle;
   head.rotation.y+=.18*nuzzle;
   head.rotation.z+=.212*nuzzle-.085*pet;
   body.rotation.z+=.032*nuzzle;
   let blink=1-.944*Math.max(pet,pulse(mod(t+1.186,5.62),.05,.113,.174,.312));
   for(let a of head.children)if(a.userData.blink)a.scale.y=blink*(.53+.442*Math.max(stand,look));
   tail(t,pose,body,look);
   const turnIn=smooth(25.61,26.74,s);
   const rot=turnIn||turn,sign=turnIn||cycle!==1?1:-1;
   const pivoting=pulse(rot,0,.108,.892,1)*(1-walk);
   for(let {side,front,leg,foot} of paws){
     // The hind paw reaches the same print shortly after the forepaw
     // vacates it. Keep both ends of the swing at rest in world space.
     const phase=stride+(front>0?1:-.295),parity=side<0?1:0;
     const k=2*Math.floor((phase-parity)*.5)+parity;
     const from=route.marks.get(k),to=route.marks.get(k+2);
     const swing=sat((phase-k-.74)/1.26),blend=smooth(0,1,swing);
     const dx=lerp(from.x,to.x,blend)-spot.x,dz=lerp(from.z,to.z,blend)-spot.z;
     const tread=mod(rot*4+(front===side?0:.5),1),pivotStep=smooth(.196,.804,tread);
     const swiveling=sign*PI*.25*(pivotStep-tread)*pivoting;
     const lift=(front===1?.069:.063)*sin(PI*swing)**2*walk+.046*sin(PI*pivotStep)*pivoting;
     const rest=front>0?.129+.066*(1-stand):-.206;
     const x=.091*side*cos(swiveling)+(rest+.032)*sin(swiveling);
     const z=(rest+.032)*cos(swiveling)-.091*side*sin(swiveling);
     foot.position.set(lerp(x,dx*cos(yaw)-dz*sin(yaw),walk),.033+lift,lerp(z,dx*sin(yaw)+dz*cos(yaw),walk));
     foot.rotation.y=swiveling+shortest(0,shortest(from.yaw,to.yaw,blend)-yaw,walk);
     // Solve the furry lower leg from the shoulder to the planted heel.
     const heel=foot.position.z-.032;
     leg.position.set(lerp(.091*side,foot.position.x,.29),.165+.43*lift,lerp(rest,heel,.39));
     axis.set(foot.position.x,foot.position.y+.003,heel).sub(leg.position);
     leg.scale.y=axis.length()/.129;
     leg.quaternion.setFromUnitVectors(down,axis.normalize());
   }
 });
}


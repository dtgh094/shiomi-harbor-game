import {T,V,C,PI,cos,sin,lerp,sat,mod,smooth,pulse,pivot,motion,ball,rod,path,surface,tri,paint} from './model.js';
import {boats,shipState} from './sailing.js';
const white=paint(0xfffbed,6),silver=paint(0xabbfc8,6),tip=0x2d4354,bill=0xf9ad2f;
export function gullModel(p,size){
 const g=pivot(p),spine=pivot(g),head=pivot(spine,0,.181,.169),feet=pivot(g);
 const folded=pivot(spine),wings=[];
 g.scale.setScalar(size);
 // Deep breast, fine neck, forked blue-grey pinions and a white splayed tail.
 ball(spine,white,0,.006,-.038,.112,.129,.253,14,-.112);
 ball(spine,white,0,.086,.115,.094,.143,.096,12,.37);
 ball(head,white,0,0,.026,.094,.096,.106,16);
 ball(head,white,0,-.039,.071,.081,.061,.094,12);
 rod(head,bill,[0,-.022,.102],[0,-.031,.234],.036,.017,9);
 rod(head,0xf7b744,[0,-.031,.229],[0,-.047,.249],.018,.006,9);
 rod(head,0xc57637,[0,-.044,.101],[0,-.047,.234],.021,.008,8);
 ball(head,0xd24a20,0,-.048,.211,.013,.012,.012,8);
 for(let s of [-1,1]){
   ball(head,0xea9936,.078*s,.009,.074,.014,.021,.022,10);
   ball(head,0x192d3c,.084*s,.009,.074,.015,.017,.017,10);
   ball(head,C.white,.094*s,.017,.078,.006,.006,.006,7);
   // Folded flight feathers lie along the flanks.
   ball(folded,silver,.076*s,.032,-.082,.053,.092,.209,13,.052,.08*s);
   for(let i=0;i<4;i++){
     let l=.346-i*.016;
     rod(folded,i===0?tip:0x546e80,[.113*s,.069-.024*i,-.166],[.069*s,.079-.01*i,-l],.034,.009,7);
     ball(folded,white,.079*s,.079-.01*i,-l,.009,.009,.015,6);
   }
   rod(feet,bill,[s*.046,.028,.037],[s*.043,.158,-.013],.0095);
   ball(feet,bill,s*.046,.048,.027,.012,.016,.013,7);
   const b=s*.046;
   tri(feet,bill,[b,.019,.013],[b-.034,.013,.102],[b+.029,.015,.097]);
   for(let j=-1;j<=1;j++)rod(feet,bill,[b,.018,.023],[b+j*.033,.013,.112-Math.abs(j)*.011],.0055,.003,5);
   let shoulder=pivot(spine,.061*s,.065,.05),wrist=pivot(shoulder,s*.363,.031,.014);
   wings.push({shoulder,wrist,s});
   // Two curved, separately articulated wing sections.
   surface(shoulder,silver,7,4,(u,v)=>[s*(.391*u-.016),.049*sin(u*PI)+.039*u+.029*sin(v*PI),.109-.022*u-v*(.289-.062*u)]);
   surface(shoulder,white,7,3,(u,v)=>[s*(.391*u-.012),.046*sin(u*PI)+.031*u-.019*sin(v*PI),.107-.018*u-v*(.294-.06*u)]);
   for(let j=0;j<8;j++){
     let u=.028+j*.045;
     rod(shoulder,white,[s*u,.047*sin((u/.4)*PI)+.03*u,-.028],[s*(u+.012),.021,-.189+u*.127],.029,.021,7);
   }
   surface(wrist,silver,8,4,(u,v)=>[s*u*.437,.025*sin(PI*v)-.116*u*u,.092-.271*u*u-.257*(1-u*.99)*v]);
   for(let j=0;j<6;j++){
     const a=j/5;
     let xx=.414-.167*a;
     let c=j===5?0x586d7d:tip;
     let start=[s*.169,.004-.021*a,.047-.138*a];
     let end=[s*xx,-.076-.022*a,-.153-.098*a];
     tri(wrist,c,start,[s*.192,-.027-.017*a,-.087-.071*a],end);
     rod(wrist,c,[s*.226,-.03,-.043-.12*a],end,.026,.009,6);
     ball(wrist,white,...end,.011,.011,.017,6);
   }
 }
 for(let i=-3;i<=3;i++)ball(spine,white,.029*i,.028,-.282,.031,.017,.137,8,.054,-.057*i);
 return {g,head,spine,feet,folded,wings};
}
const loops=[
 [[-.16,2.116,10.64],[-.364,3.46,11.89],[-3.619,4.669,11.993],[-5.315,6.351,8.727],[-3.885,6.641,1.68],[1.72,7.893,-5.963],[8.946,6.352,-5.936],[12.721,3.046,-.369],[11.409,4.365,7.208],[6.048,6.08,8.071],[.68,4.718,8.396],[.04,2.898,9.745]],
 [[1.62,4.023,5.407],[2.7,5.729,3.718],[8.561,6.211,1.838],[11.49,4.672,-4.41],[10.44,6.247,-10.68],[5.951,9.453,-13.66],[-1.173,10.774,-11.151],[-3.13,8.531,-3.591],[-1.144,6.519,3.014],[.442,5.229,5.78]],
 [[12.643,.11,1.882],[12.739,1.296,4.991],[12.44,3.787,6.94],[7.71,5.331,6.312],[4.883,5.573,2.751],[5.976,4.66,-3.702],[10.738,3.272,-5.147],[12.641,1.028,-2.061]],
 [[2.4,2.468,-8.961],[-.664,3.71,-7.966],[-4.218,7.215,-6.95],[-3.434,9.624,-.684],[.865,7.532,5.052],[9.389,5.889,4.428],[11.254,6.869,-3.718],[7.198,8.125,-6.171],[1.966,5.352,-6.127]],
 [[-.633,6.413,4.987],[5.381,7.697,7.214],[11.704,6.836,3.267],[13.226,5.779,-2.158],[8.696,5.923,-5.781],[.521,7.62,-6.467],[-4.21,7.563,-1.411]],
 [[9.537,9.1,-8.125],[11.098,9.621,-3.691],[8.847,7.032,1.782],[2.054,6.553,3.845],[-4.439,7.821,-.79],[-1.736,8.136,-5.574],[3.186,7.411,-5.521]],
 [[-6.44,8.781,3.185],[-3.319,9.164,9.05],[1.625,7.626,9.168],[6.412,8.512,4.38],[3.42,9.632,-2.879],[-3.34,9.63,-2.096]]
].map((pts,i)=>new T.CatmullRomCurve3(pts.map(q=>V(...q)),i>=4));
const schedules=[
 // wait, flight duration, phase, heading, size
 [7.02,17.31,0,-.588,1.215],[10.62,17.28,1.03,1.47,1.081],[7.61,13.91,1.779,2.69,.933],
 [13.96,15.71,5.38,.813,1.022],[0,21.592,11.924,0,.901],[0,18.11,3.18,0,.923],[0,17.298,5.109,0,.761]
];
function rest(i,t){
 if(i===0)return V(.054,1.845,10.565);
 if(i===1){
   let b=boats[3];b.updateMatrix();return V(1.009,3.037,-.223).applyMatrix4(b.matrix);
 }
 if(i===2)return V(12.643+.089*sin(t*.56),-.104+.036*sin(t*2.11),1.882+.154*sin(t*.989));
 return V(2.64,1.769,-8.961);
}
function tangentAngle(a,b,m){return a+Math.atan2(sin(b-a),cos(b-a))*m}
export function gullSubject(t){
 let f=t-schedules[0][0];
 let q=loops[0].getPointAt(sat(f/schedules[0][1]));
 return rest(0,t).lerp(q,smooth(0,.855,f));
}
export function seabirds(p){
 for(let i=0;i<7;i++){
   let [wait,fly,phase,angle,size]=schedules[i];
   let {g,head,spine,feet,folded,wings}=gullModel(p,size);
   let path=loops[i];
   motion((t,watch,camera)=>{
     const cycle=wait+fly;
     let f=mod(t+phase,cycle)-wait;
     let stationary=rest(i,t);
     if(i<4&&watch?.encounter){
       const landed=t-wait-f,seen=watch.encounter(stationary,3.35,landed);
       if(seen!==undefined){
         // Take off early and stretch the same flight over the remaining time.
         // The position and wing pose are continuous all the way to landing.
         const advance=Math.max(0,landed+wait-seen-.174);
         f+=advance*(1-smooth(.39,landed+cycle-seen,t-seen));
       }
     }
     let s=sat(f/fly),open=wait===0?1:pulse(f,-.174,.539,fly-.488,fly+.035);
     let p0=path.getPointAt(s),dir=path.getTangentAt(s);
     let yaw=Math.atan2(dir.x,dir.z),pitch=-Math.asin(dir.y),bank=.149*sin(t*.732+phase);
     let approach=wait===0?1:pulse(f,0,.855,fly-.852,fly);
     p0.lerp(stationary,1-approach);
     const vessel=shipState(t);
     if(i===2){
       let d=Math.hypot(vessel.x-p0.x,vessel.z-p0.z);
       let evade=1-smooth(2.1,4.74,d);
       p0.y+=evade*4.71;open=Math.max(open,evade);
     }
     g.position.copy(p0);
     g.rotation.set(lerp(0,pitch*.57,open),tangentAngle(angle,yaw,open),bank*open,'YXZ');
     if(i===2)g.rotation.z+=.072*sin(2.381*t)*(1-open);
     let beat=t*(7.15+.193*i)+phase*3.37;
     const flap=Math.max(.08+.92*pulse(mod(t+phase,6.61),.32,.899,2.308,2.932),1-smooth(.366,1.98,f),smooth(fly-1.34,fly-.483,f));
     spine.position.y=.182+.009*sin(beat*2.)*open;
     head.rotation.y=(.689*sin(t*1.18+phase)+.214*sin(t*3.15+1.12))*(1-.925*open);
     head.rotation.x=.116*cos(t*2.104+phase)*(1-open)+.06*open;
     head.position.z=.166+.076*open;head.position.y=.182-.129*open;
     feet.visible=open<.93&&i!==2;feet.rotation.x=-open*1.02;
     folded.visible=open<.76;folded.scale.set(1-open*.29,1-open*.51,1-open*.49);
     for(let {shoulder,wrist,s} of wings){
       shoulder.visible=open>.012;
       let reach=smooth(.01,.84,open);
       const airborne=smooth(.04,.79,approach);
       shoulder.rotation.set(.122*cos(beat)*flap,s*(1-reach)*1.277,s*lerp(.531,.163+flap*.681*sin(beat),airborne),'YZX');
       shoulder.scale.set(.485+.515*reach,.67+.33*reach,.659+.341*reach);
       wrist.rotation.z=s*lerp(.032,-.198+flap*.39*sin(beat-.968),airborne);
       wrist.rotation.y=s*(1-reach)*.242;
     }
   });
 }
}


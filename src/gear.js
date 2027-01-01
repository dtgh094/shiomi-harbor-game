import {C,D,H,PI,TAU,cos,sin,lerp,group,pivot,motion,box,round,cyl,disc,ball,ring,rod,beam,path,line,sag,prism,surface,paint,stone,rust,metal,wood,rope} from './model.js';
import {U} from './light.js';
import {coil,pile,pail,tire} from './fittings.js';

function davit(p,x,z,angle=0){
 const g=group(p,x,D,z,angle);
 const iron=rust(0x476b78),orange=rust(0xd98a35);
 round(g,stone(C.stone),0,.11,0,.903,.229,.762,.042);
 disc(g,iron,0,.278,0,.341,.148,17);
 for(let j=0;j<8;j++)disc(g,C.silver,.288*cos(j*PI/4),.371,.288*sin(j*PI/4),.029,.066,6);
 disc(g,iron,0,1.461,0,.136,2.329,16);
 disc(g,orange,0,1.552,0,.165,.942,16);
 for(let h of [.381,.97,1.748,2.062,2.418,2.644])disc(g,iron,0,h,0,.201,.091,14);
 beam(g,orange,[.019,2.189,0],[2.246,3.279,0],.15,.193);
 rod(g,iron,[.05,1.338,0],[1.514,2.911,0],.059);
 for(let i=0;i<3;i++){
   let x=.458+i*.407,y=2.18+x*.486;
   box(g,i%2?C.gold:C.ink,x,y,0,.183,.171,.209,0,0,.457);
 }
 disc(g,iron,2.21,3.31,0,.171,.209,18,H);
 disc(g,0xc5914d,2.21,3.31,.114,.089,.051,14,H);
 rod(g,iron,[0,2.57,0],[0,3.617,0],.067);
 ball(g,orange,0,3.617,0,.088);
 sag(g,C.ink,[0,3.584,0],[2.251,3.467,0],.047,.018);
 // Ratchet gear, drum, cable and wooden handgrip.
 let q=group(g,-.373,1.269,0);
 for(let s of [-1,1]){
   prism(q,iron,[[-.232,-.266],[.414,-.266],[.393,.194],[-.216,.189]],.048,0,0,.273*s);
   disc(q,orange,0,0,.238*s,.249,.037,20,H);
   disc(q,C.iron,0,0,.327*s,.178,.063,17,H);
   disc(q,C.steel,0,0,.368*s,.099,.046,16,H);
 }
 for(let j=0;j<12;j++)ring(q,rope(0x624938),0,0,-.216+j*.039,.161,.026,0,0,0,16,6);
 for(let j=0;j<17;j++){
  let a=TAU*j/17;
  box(q,iron,.179*cos(a),.179*sin(a),.344,.059,.031,.046,0,0,a);
 }
 beam(q,C.rust,[0,0,.414],[-.285,.124,.414],.056);
 rod(q,wood(0x9f6031),[-.285,.124,.397],[-.285,.124,.673],.044);
 path(g,0x4a5354,[[-.521,1.275,.0],[-.451,2.123,.01],[-.09,2.662,.048],[2.122,3.439,0],[2.361,3.337,0],[2.368,1.072,0]],.022,7,39);
 disc(g,C.ink,2.369,1.167,0,.099,.193,10);
 cyl(g,orange,2.369,1.014,0,.121,.066,.168,12);
 ring(g,rust(C.iron),2.35,.811,0,.119,.033,0,0,.92,23,7,PI*1.537);
 return g;
}
function winch(p,x,z,a){
 const g=group(p,x,D,z,a);
 let blue=rust(0x3d6c7b);
 box(g,stone(C.stone),0,.095,0,1.007,.19,.773);
 for(let s of [-1,1]){
   prism(g,blue,[[-.335,.127],[-.236,.716],[.236,.716],[.335,.127]],.089,s*.433,0,0,0,H);
   disc(g,rust(C.iron),s*.489,.598,0,.221,.091,13,0,0,H);
   disc(g,rust(C.orange),s*.351,.598,0,.314,.051,20,0,0,H);
 }
 for(let j=-6;j<=6;j++)ring(g,rope(0xb67239),j*.048,.598,0,.223,.028,0,H,0,20,6);
 rod(g,metal(C.steel),[.553,.598,0],[.575,.322,.22],.029);
 rod(g,wood(C.walnut),[.575,.322,.22],[.841,.322,.22],.046);
 path(g,rope(C.rope),[[0,.576,.225],[0,.224,.374],[.29,.046,.584],[.63,.047,.476]],.025);
}
function netRack(p,x,z,angle=0){
 const g=group(p,x,D,z,angle),w=4.492;
 let frame=rust(0x67858c);
 for(let s of [-1,1]){
   const u=w*.5*s;
   disc(g,frame,u,1.296,0,.043,2.581,11);
   box(g,C.iron,u,.071,0,.142,.143,1.156);
   for(let k of [-1,1])rod(g,frame,[u,.093,.477*k],[u,.853,0],.019);
   disc(g,C.silver,u,2.517,0,.059,.096,10);
 }
 rod(g,frame,[-2.415,2.43,0],[2.415,2.43,0],.047);
 function point(u,v){
   let x=lerp(-2.106,2.081,u),y=2.411-.224*sin(PI*u)-.054*sin(PI*4*u)-v*(1.83-.178*cos(5*PI*u)+.102*sin(8*PI*u));
   return [x-.113*v*sin(PI*u*1.7),y,.077+.139*v+.091*sin(PI*v*2+u*16.)+.068*sin(u*18)];
 }
 // Two families of diagonal yarns, cut off at the selvage.
 for(let f of [-1,1]){
   let ratio=.414;
   for(let k=-14;k<=34;k++){
     let s=k/33,t0=Math.max(0,-s/ratio),t1=Math.min(1,(1-s)/ratio);
     if(t1-t0<.001)continue;
     let pts=Array.from({length:13},(_,j)=>{
       let t=lerp(t0,t1,j/12);return point(f===1?s+t*ratio:1-s-t*ratio,t);
     });
     path(g,paint(f>0?0x366970:0x356264,21),pts,.0088,4,18);
   }
 }
 for(let v of [0,1])path(g,paint(0x4d7472,21),Array.from({length:37},(_,i)=>point(i/36,v)),.023,6,55);
 for(let i=0;i<11;i++){
   let q=point(i/10,0);
   line(g,C.rope,[q,[q[0],2.489,.037],[q[0],2.405,-.077]],.015);
 }
 for(let i=0;i<26;i++){
   let q=point(i/25,.035);
   ball(g,paint(i%4===0?C.white:0xf18a27,21),q[0],q[1],q[2]+.033,.074,.073,.064,9);
 }
 // Loose string of larger net floats hanging between the uprights.
 let pts=Array.from({length:33},(_,j)=>[lerp(-2.237,2.237,j/32),2.041-.648*sin(j/32*PI),.334+.151*sin(j/32*PI)]);
 path(g,paint(0x855636,21),pts,.022,6,44);
 for(let i=1;i<32;i+=2){
   let [u,v,w]=pts[i];
   ball(g,paint(i%6===3?C.white:i%4===1?0xfb8132:0xe44521,21),u,v,w,.115,.098,.098,10);
 }
 coil(g,-1.779,.019,.721,.367,.033,5,C.rope);
 tire(g,1.733,.374,.472,.383).rotation.x=-.481;
 pail(g,.153,0,.591,0x4d91a7,.229);
 return g;
}
function landingNet(g,x,z,a){
 const q=group(g,x,D,z,a);q.rotation.x=-.285;
 rod(q,wood(C.honey),[0,.008,0],[0,1.946,0],.027);
 rod(q,C.iron,[0,1.837,0],[0,2.084,0],.034);
 ring(q,metal(C.iron),0,2.425,0,.373,.021);
 const lineC=0x628389;
 for(let i=0;i<17;i++){
  let t=TAU*i/17,r=.359;
  path(q,lineC,[[cos(t)*r,2.426+sin(t)*r,0],[cos(t)*r*.966,2.356+sin(t)*r*.972,.167],[cos(t)*.232,2.144+sin(t)*.247,.281],[cos(t)*.074,1.957+sin(t)*.064,.296]],.006,4,11);
 }
 for(let i=1;i<=6;i++){
   let u=i/7;
   ring(q,lineC,0,2.405-u*u*.497,.321*u,.366-.254*u*u,.006,0,0,0,15,4);
 }
}
function windsock(p,x,z){
 let g=group(p,x,D,z);
 const h=5.23;
 disc(g,rust(0x567a7d),0,h/2,0,.041,h,10);
 disc(g,C.iron,0,.327,0,.087,.649);
 disc(g,C.steel,0,.049,0,.148,.082);
 ball(g,C.gold,0,h,0,.091);
 const q=pivot(g,0,h-.213,0);
 // The open mouth turns first. Successive segments inherit the previous rotation.
 ring(q,C.silver,-.358,0,0,.263,.019,0,H);
 for(let j=0;j<4;j++)rod(q,C.iron,[0,0,0],[-.364,.26*cos(j*H),.26*sin(j*H)],.008);
 let now=q;
 let parts=[];
 for(let j=0;j<10;j++){
   let a=pivot(now,j===0?-.367:-.178,0,0);
   cyl(a,paint(Math.floor(j/2)%2===0?0xf24d29:C.white,6),-.089,0,0,.264-.0121*(j+1),.264-.0121*j,.183,16,0,0,H,true);
   parts.push(a);now=a;
 }
 motion(t=>{
  let k=Math.exp(-.017*(x*.87+z*.5-U.gust.value)**2);
  q.rotation.y=-.413+.16*sin(t*1.726)+k*.35*sin(t*3.62);
  for(let j=0;j<parts.length;j++){
    let phase=t*3.61-j*.49;
    let gust=Math.exp(-.017*(x*.87+z*.5-U.gust.value-j*.36)**2);
    parts[j].rotation.z=(j===0?.273:.042)*(1-gust*.96)+.036*sin(phase)+.055*gust*sin(phase*1.91);
    parts[j].rotation.y=.023*cos(phase*1.24)+gust*.064*sin(phase);
  }
 });
}
function pennant(p,x,z,h,c){
 const g=group(p,x,D,z);
 disc(g,C.iron,0,.081,0,.172,.162);
 disc(g,metal(C.silver),0,h*.5,0,.029,h);
 ball(g,C.gold,0,h,0,.061);
 surface(g,paint(c,20),12,5,(u,v)=>[-.035-u*.899,h-.09-.496*v-.104*u+.055*sin(u*4),.095*sin(7*u)+u*.074]);
 surface(g,paint(0xf7e5c4,20),8,2,(u,v)=>[-.315-.202*u,h-.183-.132*v-.154,-.024-.078*u]);
}
export function gear(p){
 davit(p,5.221,14.954,-.207);
 winch(p,-8.11,6.803,.32);
 netRack(p,-12.553,14.356,PI-.053);
 landingNet(p,-9.399,2.58,H-.164);
 landingNet(p,-9.343,3.198,H+.039);
 pail(p,-9.331,D,2.629,C.blue);
 pail(p,-9.587,D,1.998,0xd2d4c4,.177);
 coil(p,-9.026,D,3.634,.336,.034,4,0xd08744);
 for(let [x,z,n,b,a] of [[-9.57,-2.919,3,true,-.143],[-9.534,-2.135,2,false,.021],[-8.984,-3.481,2,false,.217],[-8.358,-2.681,1,true,.078],[-14.84,12.623,3,false,-.19],[-13.817,12.639,2,true,.174],[-14.816,13.468,2,true,-.064],[-10.666,13.38,1,false,.123],[-9.706,13.442,3,true,.067],[-8.651,13.89,2,false,-.131],[-8.811,14.692,3,false,-.043],[-5.141,14.383,2,false,.094],[-4.251,14.721,3,true,-.048],[-5.222,13.698,2,true,.058],[3.121,14.803,2,true,.116],[2.128,14.64,1,false,-.127],[3.175,14.119,1,false,.026],[-7.758,-3.692,2,false,-.15]]){
   pile(p,x,D,z,n,b,a,n<3);
 }
 for(let [x,z,c] of [[-6.32,14.913,C.orange],[4.242,13.682,C.rope],[-8.752,-1.69,C.orange],[-5.047,10.877,0xb78148],[-6.924,-7.213,C.rope]]){
  coil(p,x,D+.019,z,.433,.041,5,c);
 }
 windsock(p,-4.586,-9.387);
 pennant(p,-9.693,11.461,3.625,0x18889b);
 pennant(p,4.06,14.531,3.149,0xda4b25);
 pennant(p,-8.617,-3.913,3.64,0xed6f29);
}


import {C,D,H,PI,TAU,cos,sin,pick,smooth,group,box,disc,path,prism,surface,quad,stone,wall,metal,wood,rope,textArt} from './model.js';
import {coil} from './fittings.js';
export function slipway(p){
 // Section of the inclined concrete runway. The inverted skiff rests on chocks.
 const g=group(p,-6,D,8.061);
 prism(g,wall(0xb8c1b4),[[0,0],[4.06,-1.574],[4.062,-3.239],[0,-3.241]],2.883);
 let t=group(g);t.rotation.z=-Math.atan2(1.574,4.06);
 box(t,stone(0xc2c5bc),2.168,.005,0,4.343,.045,2.891);
 for(let k=0;k<22;k++){
  let x=k*.194+.079;
  box(t,stone(0x94a399),x,.037,0,.054,.027,2.726);
 }
 for(let s of [-1,1]){
  box(t,metal(0x786d5e),2.162,.063,.89*s,4.357,.056,.066);
  box(t,stone(0xa5b5ad),2.163,.081,s*1.376,4.339,.131,.151);
  for(let j=0;j<10;j++)disc(t,metal(C.iron),.18+j*.451,.091,.89*s,.022,.016,6);
 }
 const a=group(p,-7.39,2.038,8.012);
 a.rotation.z=-.207;
 const width=u=>.487+.33*sin(PI*u)-.479*u**3.58;
 function plank(s,u,v){
  let h=.118*cos(u*TAU)+.039;
  let x=u*3.905;
  return [x,smooth(.79,1,u)*.093+.013*sin(PI*u)+v*(.5+.077*sin(PI*u))+h*.19,s*width(u)*(1-.293*v-.67*v**4)];
 }
 for(let s of [-1,1]){
  for(let j=0;j<7;j++){
    let c=j===0?0x317780:j===1?0xece1b6:pick([0xbd783e,0xce9053,0xbc7138,0xc7894f,0xa85f33]);
    surface(a,wood(c),17,3,(u,v)=>plank(s,u,(j+v)/7));
    path(a,wood(j===0?0x35434a:0x764627),Array.from({length:18},(_,i)=>plank(s,i/17,j/7)),j===0?.033:.009,6,24);
  }
  for(let j=0;j<5;j++){
   let x=.077+j*.208;
   for(let k=0;k<6;k++){
    let q=plank(s,x,(k+.49)/7);
    disc(a,metal(C.iron),q[0],q[1],q[2],.014,.022,7,H);
   }
  }
  if(s===1){
   let sign=textArt('sampan','汐　見　07',null,'#f3dfa6',276,66);
   surface(a,sign,12,4,(u,v)=>{
    let b=plank(1,.27-.174*u,.51-.217*v);b[2]+=.005;return b;
   });
  }
 }
 path(a,wood(C.walnut),Array.from({length:16},(_,i)=>[3.905*i/15,plank(1,i/15,1)[1]+.027,0]),.061,8,26);
 for(let j=0;j<6;j++){
   let a0=plank(-1,0,j/6),a1=plank(1,0,j/6),b0=plank(-1,0,(j+1)/6),b1=plank(1,0,(j+1)/6);
   quad(a,wood(j===0?C.ocean:0xa46336),a0,a1,b1,b0);
 }
 for(let x of [-7.293,-4.09]){
   let h=x< -6?D:1.35-(x+6)*.387;
   for(let s of [-1,1]){
     let y=2.022-(x+7.39)*.211;
     let u=(x+7.39)/3.8;
     box(p,wood(C.walnut),x,(y+h)/2,8.012+width(u)*s,.207,y-h,.157);
     box(p,wood(0x9f623f),x,h+.074,8.012+width(u)*s,.391,.142,.248);
   }
 }
 coil(p,-7.361,D+.028,9.201,.337,.033,4,C.rope);
}


// Small painted details for the cottages.
import {TAU,PI,sin,cos,randomStream,art,font} from './model.js';

const navy='#204760',cream='#fff5cf',red='#d5442c';
function line(c,col,w,...pts){
 c.beginPath();c.strokeStyle=col;c.lineWidth=w;
 for(const p of pts)c.lineTo(...p);c.stroke();
}
function shape(c,col,...pts){
 c.beginPath();c.fillStyle=col;
 for(const p of pts)c.lineTo(...p);c.closePath();c.fill();
}
function dot(c,col,x,y,r,d=r){
 c.beginPath();c.fillStyle=col;c.ellipse(x,y,r,d,0,0,TAU);c.fill();
}
function text(c,str,col,s,x,y,width,weight=760){
 c.fillStyle=col;c.font=font(s,weight);c.fillText(str,x,y,width);
}
function fill(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
export function namePlate(name){
 return art('plaque-'+name,87,214,(c,w,h)=>{
   fill(c,'#fff5d5',0,0,w,h);c.strokeStyle='#754329';c.lineWidth=4;c.strokeRect(5,5,w-10,h-10);
   for(let j=0;j<2;j++)text(c,name[j*2],'#302822',63,43,63+83*j,72,900);
   dot(c,'#a17444',43,17,4);
 });
}
// A woodblock print of the same striped lamp and the white mail boat.
export function harborPrint(){
 return art('home-bay',642,396,(c,w,h)=>{
   const rng=randomStream(7456);
   fill(c,'#89d1db',0,0,w,h);
   dot(c,'#ffcf66',465,115,66);
   for(let j=0;j<11;j++){
     const x=rng(0,610),y=rng(20,155);
     line(c,'#fff6d3',rng(3,13),[x,y],[x+rng(17,114),y]);
   }
   shape(c,'#58939b',[0,166],[63,132],[82,136],[171,86],[238,126],[297,111],[405,172],[526,143],[607,116],[670,156],[688,233],[0,233]);
   shape(c,'#386e78',[0,138],[37,162],[80,149],[191,197],[266,196],[331,216],[0,227]);
   fill(c,'#38a3ac',0,214,w,190);fill(c,'#166479',0,321,w,75);
   for(let i=0;i<143;i++){
     let x=rng(0,w),y=rng(218,h);
     const col=Math.abs(x-465)<(y-178)*.36?'#ffd978':i%3?'#b4e1d1':'#166e85';
     line(c,col,rng(1.4,5),[x,y],[x+rng(4,47),y]);
   }
   c.save();c.translate(397,248);c.rotate(-.054);
   shape(c,navy,[-56,0],[66,-5],[54,11],[-48,12]);shape(c,cream,[-56,-6],[66,-13],[61,1],[-50,6]);
   fill(c,cream,-13,-31,40,21);fill(c,navy,-9,-27,31,9);line(c,navy,3,[3,-31],[3,-51]);c.restore();
   shape(c,'#33525b',[-5,328],[124,238],[214,267],[242,313],[341,338],[394,413],[-2,414]);
   for(let i=0;i<57;i++)dot(c,i%3?'#33847a':'#74a144',rng(-8,193),rng(240,330),rng(8,26));
   shape(c,cream,[125,267],[143,65],[199,65],[216,267]);
   shape(c,red,[132,186],[136,124],[204,124],[210,186]);
   fill(c,navy,161,212,20,55);fill(c,navy,164,100,15,19);
   for(let i=0;i<6;i++)line(c,navy,3,[120+i*20,63],[120+i*20,86]);
   for(let y of [62,84])line(c,navy,5,[118,y],[224,y]);
   fill(c,red,144,31,53,34);fill(c,'#f4c152',151,35,40,24);
   shape(c,red,[130,31],[171,6],[212,31]);
   for(const [x,y] of [[367,53],[318,93],[541,91]]){
     line(c,navy,4,[x-14,y-3],[x-5,y],[x,y+5],[x+6,y],[x+16,y-3]);
   }
   fill(c,red,589,295,32,68);text(c,'汐',cream,26,605,316,28);text(c,'見',cream,26,605,344,28);
   for(let i=0;i<1300;i++)fill(c,i%2?'#ffedb53d':'#12213318',rng(0,642),rng(0,396),rng(1,6),rng(.7,2));
 });
}
export function calendar(){
 return art('home-july',263,359,(c,w,h)=>{
   fill(c,'#fff8de',0,0,w,h);fill(c,red,0,0,w,62);
   text(c,'汐 見 漁 協',cream,33,131,33,229);
   text(c,'7 月',navy,39,131,99,158);
   text(c,'21',red,158,131,197,211,900);
   line(c,'#579298',3,[16,277],[247,277]);
   text(c,'白 波 島　夏 祭',navy,24,131,310,225);
   for(let i=0;i<8;i++)fill(c,'#70b6b7',24+28*i,339,14,3);
 });
}
export function dial(){
 return art('house-clock',240,240,(c,w,h)=>{
   dot(c,'#fff3ce',120,120,119);
   for(let i=0;i<60;i++){
    const a=(i/60)*TAU,d=i%5?109:104;
    line(c,'#423a31',i%5?1.8:3,[120+114*sin(a),120-114*cos(a)],[120+d*sin(a),120-d*cos(a)]);
    if(i%5===0)text(c,String(i===0?12:i/5),'#483933',24,120+86*sin(a),120-86*cos(a),34);
   }
   text(c,'SHIOMI',navy,11,120,155,74);
 });
}
// The observation journal, down to the orange ring and the two oars.
export function sketch(){
 return art('maru-sketch',488,371,(c,w,h)=>{
   fill(c,'#fff7df',0,0,w,h);
   for(let i=0;i<13;i++)line(c,'#c1d8cf',1,[17,35+i*26],[475,35+i*26]);
   for(let i=0;i<9;i++)dot(c,'#b3936a',14,31+i*37,5);
   text(c,'港の観察ノート',navy,28,168,36,258);text(c,'7 / 21','#d15b36',25,405,36,109);
   c.save();c.translate(244,188);c.rotate(-.18);
   const pen=(...p)=>line(c,'#275872',4,...p);
   shape(c,'#e2ba7f',[-181,-35],[95,-43],[192,0],[79,48],[-181,41]);
   pen([-181,-35],[95,-43],[192,0],[79,48],[-181,41],[-181,-35]);
   for(let i=-1;i<=1;i++){
     const x=i*87;
     fill(c,'#b37950',x-11,-37,22,74);
     pen([x-11,-37],[x-11,37]);pen([x+11,-37],[x+11,37]);
   }
   for(let z of [13,22])pen([-146,z],[127,z-4]);
   dot(c,'#ef7740',-38,42,31);dot(c,'#fff7df',-38,42,17);
   fill(c,navy,-219,-21,41,42);pen([171,-11],[171,10]);
   c.restore();
   text(c,'朝凪丸   4.25 m',navy,30,312,321,316);
   line(c,'#cb6640',4,[198,344],[433,344]);
 });
}
export function note(){
 return art('fridge-note',192,243,(c,w,h)=>{
   fill(c,'#fff2c4',0,0,w,h);
   text(c,'買うもの',navy,29,96,43,141);
   for(const [i,t] of ['牛乳','梅干し','氷'].entries()){
     const y=92+i*51;
     c.strokeStyle=navy;c.lineWidth=2;c.strokeRect(24,y-10,20,20);
     text(c,t,navy,27,108,y,120);
     if(i!==1)line(c,red,4,[26,y-4],[34,y+5],[51,y-15]);
   }
 });
}
export function blueCloth(){
 return art('indigo-waves',384,384,(c,w,h)=>{
   fill(c,'#236182',0,0,w,h);
   for(let row=-2;row<15;row++)for(let j=-1;j<8;j++){
     const x=j*64+32*(row&1),y=row*32;
     dot(c,'#236182',x,y,43);
     for(let k=1;k<5;k++){
       c.beginPath();c.strokeStyle=k%2?'#83b8b4':'#c1ded4';c.lineWidth=2.4;
       c.arc(x,y,k*10,PI,TAU);c.stroke();
     }
   }
 });
}

export function quilt(){
 return art('blue-sailcloth',618,824,(c,w,h)=>{
   fill(c,'#357b9d',0,0,w,h);
   for(let i=0;i<6;i++){
     const v=144*i-18;
     fill(c,i%2?'#366788':'#4594aa',0,v,w,107);
     for(let j=0;j<4;j++){
       const x=69+j*158;
       if(i%2===0){
         shape(c,cream,[x-31,v+69],[x+34,v+69],[x+21,v+82],[x-21,v+82]);
         line(c,'#fcd075',3,[x,v+69],[x,v+20]);
         shape(c,'#ffbc60',[x-4,v+24],[x-4,v+63],[x-29,v+63]);
         shape(c,cream,[x+5,v+34],[x+26,v+62],[x+5,v+62]);
         line(c,'#86cecd',3,[x+24,v+33],[x+30,v+36],[x+37,v+29]);
       }else{
         const y=v+48;
         c.strokeStyle='#bfe6d8';c.lineWidth=4;
         c.beginPath();c.arc(x,y-13,6,0,TAU);c.stroke();
         line(c,'#bfe6d8',4,[x,y-5],[x,y+27]);line(c,'#bfe6d8',4,[x-12,y],[x+12,y]);
         line(c,'#bfe6d8',4,[x-21,y+10],[x-18,y+18],[x,y+27],[x+18,y+18],[x+21,y+10]);
       }
     }
     fill(c,'#fdf0ca',0,v+106,w,4);fill(c,'#a4d7d2',0,v+117,w,12);
     fill(c,'#fdf0ca',0,v+135,w,4);
   }
   for(let i=0;i<5;i++){
     fill(c,'#244e6855',i*156-4,0,3,h);
     fill(c,'#f3ffe732',i*156,0,4,h);
   }
 });
}
export function stars(){
 return art('summer-stars',322,415,(c,w,h)=>{
   const rng=randomStream(3002);
   fill(c,'#172c58',0,0,w,h);
   for(let i=0;i<135;i++)dot(c,'#f8e8b7',rng(0,w),rng(0,h),rng(.45,1.51));
   const pts=[[66,226],[134,165],[227,187],[255,244],[148,286]];
   for(let j=0;j<5;j++)line(c,'#65bcd1',2,pts[j],pts[(j+1)%5]);
   for(let [x,y] of pts){
     dot(c,'#ffdb74',x,y,7);
     line(c,cream,2,[x-14,y],[x+14,y]);line(c,cream,2,[x,y-14],[x,y+14]);
   }
   dot(c,'#fff7ae',260,103,31);dot(c,'#172c58',249,92,32);
   text(c,'夏の星空',cream,51,154,55,274);
   shape(c,'#367e9e',[0,349],[h,335],[h,h],[0,h]);
   for(let i=0;i<14;i++){
     const x=rng(18,w-51),y=rng(352,h);
     line(c,'#53a8bc',4,[x,y],[x+31,y]);
   }
   shape(c,'#ef9445',[56,361],[133,361],[117,378],[73,378]);
   shape(c,cream,[93,283],[62,353],[93,353]);
   shape(c,'#91cfcf',[101,302],[101,353],[130,353]);
 });
}


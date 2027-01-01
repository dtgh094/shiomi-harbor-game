import {C,D,H,PI,TAU,cos,sin,rnd,pick,group,box,cyl,disc,ring,rod,path,rect,paint,rust,lit,metal,wood,noShadow,art,font,textArt} from './model.js';
import {hooks,rustyStain} from './fittings.js';
import {planter,scuff} from './carpentry.js';
function tideScale(p,x,y,z,a,height=2.526){
 const g=group(p,x,y,z,a);
 box(g,C.iron,0,0,.027,.239,height+.057,.072);
 for(let j=0;j<20;j++){
   let yy=height*(.475-j/20);
   box(g,j%2===0?0xd0492c:C.pale,0,yy,.067,.181,height/20,.011);
   if(j%4===0){
     let s=String(20-j);
     rect(g,textArt('tide'+s,s,null,'#fff0cc',85,54),0,yy,.076,.144,.089);
   }
 }
}
function outlet(g,x,y,z,r){
 disc(g,rust(C.iron),x,y,z,r*1.28,.121,20,H);
 disc(g,0x22353a,x,y,z+.067,r,.029,19,H);
 ring(g,rust(C.steel),x,y,z+.077,r,.018,0,0,0,19,5);
 for(let i=0;i<8;i++){
   let a=i*PI/4;
   disc(g,C.steel,x+r*1.13*cos(a),y+r*1.13*sin(a),z+.068,.017,.019,6,H);
 }
 for(let j=-2;j<=2;j++)rod(g,rust(C.iron),[x+j*.33*r,y-.869*r,z+.084],[x+j*.33*r,y+.869*r,z+.084],.012);
 rustyStain(g,x,y-r*1.09,z+.023,r*1.251,.477);
}
function foundation(p){
 // Tidal staff, cast iron drain gratings and remnant shells on the outer section.
 for(let [x,r] of [[-13.868,.149],[-8.304,.191],[-7.766,.191],[-.735,.129],[4.668,.162]])outlet(p,x,.652,16.003,r);
 tideScale(p,-10.627,-.351,16.013,0);
 tideScale(p,1.419,-.229,16.007,0);
 tideScale(p,-5.967,-.179,4.416,H);
 tideScale(p,6.026,-.329,11.412,H);
 for(let x of [-11.317,-4.491,-1.547,2.153])hooks(p,x,.682,16.009,0);
 // Barnacles accrete only on scattered areas of the splash zone.
 for(let i=0;i<44;i++){
   let xx=rnd(-15.67,5.736),yy=rnd(-.542,.117);
   for(let j=0;j<9;j++){
     let x=xx+rnd(-.252,.261),y=yy+rnd(-.083,.075),r=rnd(.019,.069);
     let top=noShadow(pick([0x809993,0xced4bd,0xaabbb3,0xc2c3a0]));
     cyl(p,top,x,y,16.022,r*.49,r,.041,6,H,rnd(-.216,.344));
     disc(p,noShadow(0x3a625e),x,y,16.043,r*.343,.005,6,H);
   }
 }
 let a=group(p,-15.997,.074,1.416,-H);
 for(let q of [-7.68,-1.742,4.671,11.127]){
  outlet(a,q,.476,.004,.162);
  hooks(a,q+1.203,.642,.027,0);
 }
}
function shedBack(p){
 let g=group(p,-15.651,D,-.302,-H);
 const blue=0x477977;
 // Locked maintenance door and flaking paint on the service side.
 box(g,C.iron,1.885,1.147,.014,1.71,2.295,.064);
 for(let s of [-1,1]){
  let x=1.886+s*.397;
  box(g,metal(blue),x,1.112,.05,.763,2.219,.068);
  box(g,0x233e49,x,1.582,.096,.582,.629,.021);
  box(g,0x81a8ae,x,1.582,.113,.506,.538,.017);
  box(g,0x36596a,x,1.591,.13,.571,.048,.02);
  rod(g,C.silver,[1.887+s*.077,.85,.146],[1.887+s*.077,1.089,.146],.022);
  for(let y of [.34,.447,.553])box(g,C.iron,x,y,.104,.537,.033,.018);
 }
 box(g,rust(blue),1.871,2.417,.106,2.031,.078,.436,.112);
 box(g,lit(0xffeeaa),1.871,2.344,.174,.775,.067,.087);
 for(let x of [-2.724,-1.684,-.673]){
  box(g,0x42585b,x,2.878,.011,.869,.83,.123);
  for(let j=0;j<9;j++)box(g,metal(0xa3b3af),x,2.534+j*.084,.143,.784,.071,.086,.465);
 }
 path(g,C.steel,[[-3.464,.111,.111],[-3.464,3.612,.121],[-3.303,3.792,.123],[3.224,3.792,.111],[3.422,3.669,.111],[3.433,.173,.111]],.036,7,45);
 for(let i=0;i<6;i++)box(g,C.iron,-2.93+i*1.149,3.792,.112,.076,.151,.146);
 for(let i=0;i<2;i++)path(g,C.silver,[[-2.351+i*1.331,.477,.172],[-2.813+i*1.331,.834,.154],[-2.833+i*1.33,1.501,.159],[-2.667+i*1.336,1.781,.052]],.035);
 box(g,0x265266,-.127,1.704,.067,1.595,.539,.068);
 rect(g,textArt('noentry','関係者以外\u3000立入禁止','#9b432e','#fff0d3',416,92),-.127,1.704,.113,1.52,.45);
 for(let j=-4;j<=4;j++)box(g,0xa5b9b4,0,4.57+j*.083,-.031,1.046,.045,.107,.587);
}
function stationBack(p){
 let g=group(p,-15.249,D,8.017,-H);
 let brown=wood(0x75402c);
 for(let j=0;j<10;j++)box(g,wood(j%2?0x966248:0x8c573e),0,.132+j*.107,.028,5.774,.101,.051);
 box(g,brown,0,1.206,.037,5.831,.074,.109);
 box(g,brown,0,3.089,.031,5.812,.108,.103);
 for(let x of [-2.216,.273,2.216]){
   box(g,brown,x,1.647,.049,.092,3.192,.061);
 }
 const h=group(g,-.616,2.197,.071);
 box(h,wood(C.walnut),0,0,0,1.376,.961,.084);
 box(h,C.pale,0,0,.057,1.252,.85,.047);
 rect(h,art('map',410,263,(q,w,h)=>{
   q.fillStyle='#97c8cb';q.fillRect(0,0,w,h);
   q.fillStyle='#dfd39f';
   for(let [x,y,r] of [[56,175,99],[231,84,38],[375,147,64]]){
     q.beginPath();for(let j=0;j<36;j++){let a=TAU*j/36,s=r*(1+sin(j*2.47)*.157);q.lineTo(x+cos(a)*s,y+sin(a)*s*.811)}q.fill();
   }
   q.fillStyle='#29516a';q.fillRect(0,0,w,51);
   q.fillStyle='#ffefcf';q.font=font(31);q.fillText('汐 見 湾　航 路 図',w/2,28);
   q.strokeStyle='#ae4733';q.lineWidth=6;q.setLineDash([9,6]);q.beginPath();q.moveTo(84,174);q.lineTo(214,125);q.lineTo(354,165);q.stroke();
   q.fillStyle='#264756';q.font=font(24);q.fillText('汐見',66,206);q.fillText('白波島',347,201);scuff(q,w,h,1.25);
 }),0,0,.086,1.173,.753);
 box(h,metal(0x397c79),0,.537,.122,1.59,.083,.477,.16);
 let vent=group(g,1.694,2.357,.11);
 box(vent,C.iron,0,0,0,.809,.622,.044);
 for(let i=0;i<7;i++)box(vent,0x587878,0,-.248+i*.084,.064,.725,.068,.086,.517);
 planter(g,-1.246,.012,.291,.543,0x598842,true);
 planter(g,-2.061,.019,.281,.549,0x719134);
}
export function reverseDetails(p){
 foundation(p);shedBack(p);stationBack(p);
}


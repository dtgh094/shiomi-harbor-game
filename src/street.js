import {nightLens} from './tides.js';
import {effects} from './life.js';
import {target} from './interact.js';
import {T,C,D,H,PI,TAU,motion,pivot,cos,sin,rnd,group,box,round,cyl,disc,ball,ring,rod,path,line,sag,rect,stone,rust,lit,glass,metal,wood,hull,rope,art,font,textArt} from './model.js';
import {bead,dripping} from './raindrops.js';
import {scuff,planter} from './carpentry.js';
function pole(p,x,z,h,a=0){
 let g=group(p,x,D,z,a);
 cyl(g,stone(0x9ba8a2),0,h/2,0,.084,.139,h,13);
 for(let j=0;j<9;j++)rod(g,metal(C.iron),[0,h-2.33+j*.234,0],[j%2?.192:-.192,h-2.33+j*.234,0],.015);
 for(let y of [1.068,2.511,h-1.136,h-.468])disc(g,C.iron,0,y,0,.136,.046,14);
 for(let y of [h-.269,h-.96]){
  box(g,metal(0x53656a),0,y,0,1.401,.076,.11);
  for(let i=-1;i<=1;i++){
    disc(g,C.iron,i*.576,y+.091,0,.025,.181,9);
    for(let j=0;j<3;j++)disc(g,C.pale,i*.576,y+.132+j*.043,0,.061,.037,8);
  }
 }
 box(g,C.iron,.227,h-1.437,0,.46,.072,.348);
 disc(g,metal(C.steel),.338,h-1.125,0,.204,.571,13);
 disc(g,C.iron,.338,h-.816,0,.228,.054,14);
 for(let i=0;i<5;i++)disc(g,metal(C.silver),.338,h-1.36+i*.112,0,.212,.021,12);
 path(g,C.rubber,[[.328,h-.79,0],[.436,h-.588,.087],[.578,h-.68,.02],[.574,h,.006]],.014);
 box(g,0xc0cdc7,0,1.89,.136,.233,.353,.116);
 rect(g,textArt('service','汐  02','#296279','#f2edcc',142,62),0,1.896,.195,.199,.103);
 for(let i=0;i<3;i++)disc(g,i%2?C.rubber:C.gold,0,.244+i*.173,0,.144,.163,14);
 return g;
}
export function lamppost(p,x,z,h=4.52,a=0){
 const g=group(p,x,D,z,a);
 const accent=0x2b5763;
 round(g,stone(C.stone),0,.094,0,.491,.188,.49,.045);
 disc(g,accent,0,.214,0,.211,.157,16);
 cyl(g,metal(accent),0,.481,0,.123,.174,.427,16);
 cyl(g,metal(0x507982),0,.5*h+.286,0,.059,.098,h-.717,14);
 for(let j of [.624,.784,h-.636,h-.331])disc(g,accent,0,j,0,.113,.079,14);
 disc(g,C.pale,0,.842,0,.109,.047);
 disc(g,C.rope,0,h-.378,0,.089,.029);
 box(g,0x213642,0,1.41,.085,.162,.236,.095);
 box(g,C.steel,0,1.41,.134,.114,.188,.02);
 const k=group(g,0,h,0);
 // A glazed opal disk floating inside an open cast-iron ring.
 cyl(k,metal(accent),0,-.273,0,.162,.079,.188,18);
 for(let j=0;j<4;j++){
  let u=TAU*j/4;
  rod(k,metal(accent),[0,-.301,0],[.396*cos(u),.073,.396*sin(u)],.021);
 }
 ring(k,metal(0x274650),0,.067,0,.424,.033,H,0,0,32,7);
 disc(k,lit(0xffecae),0,.087,0,.327,.095,24);
 nightLens(k,0,.076,0,0xffc676,3.3);
 cyl(k,metal(accent),0,.166,0,.245,.446,.089,28);
 cyl(k,metal(0x488089),0,.219,0,.117,.264,.032,24);
 ball(k,C.gold,0,.254,0,.046,.06,.046);
 ring(k,lit(0xffeab5),0,.048,0,.368,.025,H,0,0,30,6);
 for(let i=0;i<14;i++)bead(k,.416*cos(TAU*i/14),.039,.416*sin(TAU*i/14),rnd(.011,.023));
 for(let i=0;i<3;i++)dripping(k,.426*cos(i*2),.031,.426*sin(i*2),h,3.22+i*.67,1.949*i+x*.26);
 return g;
}
function wiring(p){
 const points=[[-9.224,12.415,6.56],[-10.062,-4.671,7.26],[-10.537,-10.032,8.013]];
 for(let [x,z,h] of points)pole(p,x,z,h);
 for(let i=0;i<2;i++){
   let [x,z,h]=points[i],[x2,z2,h2]=points[i+1];
   for(let k=0;k<3;k++){
    let dx=(k-1)*.576;
    sag(p,C.ink,[x+dx,D+h-.039,z],[x2+dx,D+h2-.041,z2],(i?.351:.664)+k*.042,.013,5);
   }
   // Take the lower feeder down the seaward insulators. The market
   // ridge projects beyond the gable and needs room below the top phase.
   sag(p,0x293d47,[x+.576,D+h-.739,z],[x2+.576,D+h2-.739,z2],i?.416:1.044,.023,6);
 }
 sag(p,C.rubber,[-9.227,D+5.702,12.416],[4.259,D+5.68,15.012],.887,.017,6);
 sag(p,C.ink,[-9.071,D+5.666,12.414],[4.26,D+5.559,15.015],1.053,.011,5);
 // A narrow terminal post serves the hoist at the end of the apron.
 disc(p,metal(0x4f6970),4.259,D+2.871,15.012,.057,5.743);
 disc(p,C.pale,4.259,D+5.68,15.012,.083,.112,9);
 sag(p,C.iron,[4.258,D+5.676,15.011],[4.671,D+4.551,12.596],.262,.011,5);
 sag(p,C.ink,[-10.023,D+6.651,-4.661],[-1.67,D+4.057,-9.513],.449,.013,6);
 sag(p,C.ink,[-9.219,D+5.82,12.41],[-6.719,D+4.604,5.577],.55,.012,5);
 lamppost(p,-6.719,5.577,4.73,H);
 lamppost(p,-6.872,-4.875,4.586,H);
 lamppost(p,-1.671,-9.511,4.182);
 lamppost(p,4.671,12.596,4.687);
}
function vendLogo(){
 return art('soda',276,106,(q,w,h)=>{
   q.fillStyle='#ce3931';q.fillRect(0,0,w,h);
   q.fillStyle='#fffbd4';q.font=font(47,900);q.fillText('しおソーダ',w/2,39,253);
   q.font=font(21,600);q.fillText('S H I O　S O D A',w/2,82);scuff(q,w,h);
 },9);
}
function vending(p){
 let g=pivot(p,-10.437,D,4.221,H);

 const drink=pivot(g,-.077,.422,.615);
 drink.name='港の飲み物';
 const cans=[0x479bcc,0xad6c32,0xe87328,0x368b67,0x34bcc4].map((c,i)=>{
   const tin=pivot(drink);
   disc(tin,metal(c),0,0,0,.048,.204,18,0,0,H);
   disc(tin,0xffeab0,0,0,0,.049,.135,18,0,0,H);
   ball(tin,c,0,0,.046,.032,.032,.006);
   return tin;
 });
 for(let s of [-1,1])disc(drink,C.silver,s*.096,0,0,.05,.012,18,0,0,H);
 const flap=pivot(g,-.056,.514,.579);
 target(g,[0,1.244,.565],[1.21,1.954,.315],()=>'购买饮料',({openSupplies})=>openSupplies('drink'),2.55,p=>p.z>.347);
 motion((t,w)=>{
   const k=w?.live?Math.min(1,effects.drink*3,(1.65-effects.drink)*3):0;
   cans.forEach((can,i)=>can.visible=i===effects.colour);
   drink.visible=k>.18;drink.position.y=.391+.081*(1-k)**2+.012*Math.abs(sin(k*PI*3))*(1-k);
   drink.position.z=.489+.138*k;drink.rotation.x=PI*2*(1-k);
   flap.rotation.x=-1.196*Math.min(1,k*2.4);
 });
 for(let s of [-1,1])box(g,C.iron,s*.461,.083,0,.146,.166,.806);
 round(g,hull(0xcc372e),0,1.128,0,1.229,2.042,.839,.047);
 round(g,C.red,0,1.161,.424,1.207,1.96,.106,.047);
 round(g,0x4e2e2e,0,1.563,.478,1.128,1.057,.061,.031);
 box(g,lit(0xfff1c3),0,1.568,.512,1.056,.988,.012);
 for(let j=0;j<3;j++){
   let y=1.133+j*.324;
   box(g,C.silver,0,y,.575,1.086,.082,.152);
   for(let i=0;i<8;i++){
     let x=(i-3.5)*.133;
     let c=[0x5089b0,0xe9622f,0x77b442,0x3b829b,0xffcf4b,0xdbe4cf,0xd6452c,0xd28941][(i+j*5)%8];
     let h=i%3?.172:.138;
     disc(g,c,x,y+.04+h/2,.571,.046,h,12);
     disc(g,lit(0xfeefd0),x,y+.119,.572,.047,.073,12);
     disc(g,C.steel,x,y+h+.05,.571,.045,.017,12);
     if(i%3!==0)disc(g,0xe6ecdf,x,y+h+.076,.571,.031,.042,10);
     box(g,c,x,y+.126,.623,.047,.033,.012);
     round(g,0x1f444a,x,y,.658,.081,.042,.019,.009);
     box(g,lit(i%4===0?0xea5b23:0x62dcfd),x,y,.673,.044,.014,.009);
   }
 }
 rect(g,glass(.134),0,1.555,.682,1.076,1.019);
 box(g,0x243948,.343,.79,.506,.382,.361,.073);
 rect(g,lit(0x75b76a),.314,.865,.551,.232,.073);
 disc(g,C.silver,.399,.761,.553,.067,.042,16,H);
 box(g,C.gold,.261,.729,.562,.064,.039,.013);
 rect(g,vendLogo(),-.198,.808,.494,.62,.237);
 round(g,C.ink,-.052,.416,.508,.912,.216,.081,.058);
 box(flap,0x5b6764,0,-.058,0,.769,.116,.022);
 box(g,metal(0x82332a),-.052,.329,.609,.786,.026,.147);
 box(g,metal(0xc34e36),0,.232,.485,1.163,.124,.031);
 for(let j=-7;j<=7;j++)box(g,0x80362b,j*.068,.236,.508,.031,.061,.014);
 for(let s of [-1,1]){
   box(g,rust(C.iron),s*.693,1.198,-.427,.066,2.398,.068);
   rod(g,rust(C.iron),[s*.691,2.078,-.432],[s*.692,2.284,.457],.026);
 }
 let visor=group(g,0,2.382,.212);visor.rotation.x=.114;
 box(visor,rust(0x748e8c),0,0,0,1.635,.081,1.488);
 for(let j=-6;j<=6;j++)box(visor,rust(0x94aaa4),j*.123,.061,0,.051,.046,1.5);
 box(visor,rust(0x84928d),0,-.036,.742,1.711,.135,.061);
 for(let i=0;i<3;i++)dripping(visor,-.74+i*.658,-.105,.743,2.171,4.57+i*.6,1.7*i);
}
function warning(){
 return art('port',524,298,(q,w,h)=>{
  q.fillStyle='#ede2c4';q.fillRect(0,0,w,h);q.strokeStyle='#365959';q.lineWidth=8;q.strokeRect(4,4,w-8,h-8);
  q.fillStyle='#265762';q.font=font(89);q.fillText('汐 見 港',w*.5,67);
  q.fillStyle='#326172';q.font=font(22);q.fillText('S H I O M I    F I S H I N G    P O R T',w/2,131,464);
  q.fillStyle='#b8452b';q.fillRect(12,157,w-24,129);
  q.fillStyle='#ffebbc';q.beginPath();q.moveTo(79,173);q.lineTo(29,260);q.lineTo(130,260);q.fill();
  q.fillStyle='#ad4931';q.font=font(63);q.fillText('!',79,232);
  q.fillStyle='#ffe9c3';q.font=font(72);q.fillText('注意落水',313,216,319);
  q.font=font(19,700);q.fillText('転 落 注 意　・　足 元 に ご 注 意',313,265);
  scuff(q,w,h,5.5);
 });
}
function board(p,x,z,a){
 let g=group(p,x,D,z,a);
 for(let s of [-1,1]){
   box(g,wood(0x835b3c),s*.641,.973,0,.091,1.946,.121);
   box(g,metal(C.iron),s*.641,.135,0,.159,.27,.153);
 }
 box(g,wood(0x69452e),0,1.429,.06,1.771,1.056,.104);
 rect(g,warning(),0,1.429,.116,1.724,.979);
 for(let s of [-1,1])for(let k of [-1,1])disc(g,rust(C.iron),s*.778,1.43+k*.414,.129,.019,.03,7,H);
 box(g,rust(C.iron),0,1.994,0,1.912,.062,.285,.18);
}
function bicycle(p,x,z){
 const g=group(p,x,D,z,-.111);g.rotation.x=-.103;
 for(let s of [-1,1]){
   ring(g,C.rubber,s*.622,.331,0,.313,.026,0,0,0,30,7);
   ring(g,metal(C.silver),s*.622,.331,0,.284,.019,0,0,0,30,5);
   for(let j=0;j<16;j++)rod(g,metal(C.steel),[s*.622,.331,0],[s*.622+.281*cos(j*TAU/16),.331+.281*sin(j*TAU/16),.008],.0041,.0041,4);
   disc(g,C.iron,s*.622,.331,0,.041,.115,9,H);
   ring(g,metal(0x9abab7),s*.622,.331,0,.358,.019,0,0,.371,25,5,2.43);
 }
 const c=metal(0x427e82);
 line(g,c,[[-.622,.331,0],[-.184,.788,0],[-.048,.363,0],[-.622,.331,0]],.022);
 path(g,c,[[-.113,.581,0],[.16,.518,0],[.394,.613,0],[.493,.789,0]],.029);
 line(g,c,[[-.048,.363,0],[.261,.405,0],[.501,.691,0],[.436,1.06,0]],.023);
 rod(g,c,[.621,.331,0],[.469,.812,0],.023);
 rod(g,C.steel,[-.168,.747,0],[-.242,.948,0],.022);
 ball(g,C.walnut,-.227,.941,0,.159,.043,.095,9);
 ring(g,C.iron,-.048,.363,.055,.102,.017);
 for(let s of [-1,1])rod(g,C.iron,[-.046,.36,.041*s],[.05*s,.369+s*.139,.085*s],.013);
 path(g,C.silver,[[.323,1.089,.277],[.427,1.046,.186],[.436,1.069,-.191],[.317,1.097,-.264]],.019);
 for(let j=0;j<6;j++){
   let grip=ring(g,0x765344,.702,.817+.041*j,0,.152+j*.009,.011,H,0,0,12,5);
   grip.scale.y*=.884;
 }
 for(let j=0;j<12;j++)rod(g,C.wood,[.701+cos(j*PI/6)*.15,.811,sin(j*PI/6)*.131],[.701+cos(j*PI/6)*.199,1.03,sin(j*PI/6)*.172],.008);
 rod(g,C.iron,[-.622,.331,0],[-.712,.008,.123],.017);
 box(g,metal(C.steel),-.596,.741,0,.438,.028,.254);
}
export function street(p){
 wiring(p);vending(p);
 board(p,-7.018,-1.692,H+.078);
 board(p,-2.766,15.291,.17);
 bicycle(p,-12.875,11.661);
 planter(p,-15.165,D,11.643,.624,0x568b43,true);
 planter(p,-14.378,D,11.67,.808,0x619243,true);
 planter(p,-10.298,D,11.709,.691,0x518538,true);
}


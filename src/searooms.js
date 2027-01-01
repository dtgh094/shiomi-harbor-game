import {C,V,PI,H,TAU,sin,cos,group,pivot,motion,wood,metal,lit,glass,paint,box,round,ball,rod,disc,cyl,ring,beam,tri,rect,rope,path,textArt,art,font,lerp,smooth} from './model.js';
import {windowFrame,planter} from './carpentry.js';
import {mug,kettle,buoyRing,coil,pail,crate} from './fittings.js';
import {books,drawer,pendant,clock,july,table,brass,iron,oak,maple,cedar,dark,printFrame} from './housewares.js';
import {target,device,value} from './interact.js';
import {ports,register,postLocal} from './landings.js';
import {trip,log,save} from './angling.js';
import {readSignal,takeMirror,sent,signalLabel,install,testSwitch,switches,code,signalInk,liveLamp} from './relay.js';
import {nightLens} from './tides.js';
import {life} from './life.js';
import {U} from './light.js';

const white=0xfff4d4,blue=0x197886,red=0xd14328,sea=0x104958,yellow=0xffbc24;
const warm=paint(0xffeaab,37);
export function gangway(q){
 const {base:p,gate,deck,edge,side}=q;
 const g=group(p,gate,deck,edge*side,side===1?0:PI);
 for(const s of [-1,1]){
   const x=.535*s;
   rod(g,yellow,[x,-deck-.33,.105],[x,.62,.105],.043);
   path(g,yellow,[[x,.56,.105],[x,.75,.074],[x,.758,-.195],[x,.507,-.27],[x,0,-.27]],.041);
   disc(g,iron,x,.021,-.27,.096,.043);
   box(g,sea,x,.45,.145,.074,.146,.032);
   ball(g,warm,x,.763,-.066,.052,.047,.063);
   for(let j=0;j<3;j++)box(g,j===1?sea:yellow,s*(.706+j*.114),-.072,.013,.115,.18,.135);
 }
 for(let j=0;j<(deck+.3)/.286;j++)rod(g,j%2?iron:yellow,[-.535,-j*.286,.103],[.535,-j*.286,.103],.036);
 const name=['潮 汐','潮 風','黒 潮'][q.id-1];
 const sign=textArt('boarding '+q.id,name+'　'+['A','B','C'][q.id-1],'#193c48','#ffdf8f',229,67,.68);
 box(g,sea,1.436,.251,0,.89,.35,.075);
 rect(g,sign,1.436,.259,.039,.847,.261);
 for(const x of [1.12,1.76])rod(g,iron,[x,-.134,0],[x,.46,0],.027);
 // Yellow anti-slip paint marks the return point, visible from either end.
 for(let j=0;j<3;j++)box(g,yellow,0,.011,-.134-j*.111,.85,.012,.047);
}
function sliding(q,parent,stop,level,id,sill,accent){
 const d=pivot(parent,-.74,0,sill+.084),door=pivot(d);
 const state=device(id,false,.51);
 for(const x of [-.49,.49])box(door,accent,x,1.059,0,.085,2.118,.067);
 box(door,accent,0,.507,0,.91,1.015,.062);
 for(let j=-3;j<=3;j++)box(door,metal(sea),j*.12,.52,.033,.009,.949,.013);
 box(door,accent,0,2.028,0,.91,.18,.065);
 windowFrame(group(door,0,1.463,-.049),.901,.925,2,2,white,glass(.18),false);
 for(const z of [-.065,.065]){
   rod(door,brass,[-.408,.884,z],[-.408,1.19,z],.022);
   for(const y of [.902,1.16])box(door,brass,-.408,y,z*.5,.04,.04,.082);
 }
 box(d,iron,.461,2.135,0,2.12,.044,.066);
 box(d,iron,.436,.014,0,2.101,.026,.058);
 const label=textArt('slide plate','開  →','#ffefc4','#104858',99,48,.7);
 rect(door,label,-.221,.854,.052,.239,.115);
 const name=level?'驾驶室门':q.id===3?'值班室门':q.id===1?'观测站门':'渔排门';
 stop(-.74,sill,.98,.147,()=>value(id,{live:true})<.86);
 const near=e=>Math.abs(e.z)<1.95&&Math.abs(e.y-1.27)<1.5;
 const use=({camera})=>{
   const v=d.worldToLocal(camera.position.clone());
   if(state.on&&Math.abs(v.z)<.36&&v.x>-.723&&v.x<.752)return '退出门轨，再关门';
   state.on=!state.on;
 };
 target(door,[0,1.046,0],[1.047,2.115,.149],()=>state.on?'关上'+name:'拉开'+name,use,2.28,near);
 motion((t,w)=>{door.position.x=.99*value(id,w)});
}
function shell(q,id,x,y,z,yaw,width,depth,accent,title,upper=false){
 const center=q.world(x,y,z);
 if(!upper)U.seaRooms.value[q.id-1].set(center.x,center.z,-sin(q.yaw),-cos(q.yaw));
 const p=pivot(q.base,x,y,z,yaw),w=width/2,b=depth/2,h=q.id===3?2.337:2.478;
 const u=cos(yaw),v=sin(yaw),l=+upper;
 function stop(a,c,r,d,on){
   q.block(x+a*u+c*v,z+c*u-a*v,Math.abs(u*r)+Math.abs(v*d),Math.abs(v*r)+Math.abs(u*d),l,on);
 }
 const walls=q.id===2?wood(0xf6cc8a):white;
 const post=q.id===3?0x224c57:cedar;
 const skirt=wood(accent);
 // Build only the masonry around each real opening.
 function panel(g,a,bottom,c,top){
   if(c<=a||top<=bottom)return;
   box(g,walls,(a+c)/2,(bottom+top)/2,0,c-a,top-bottom,.096);
   if(bottom===0){
     for(let j=0;j<7;j++)box(g,skirt,(a+c)/2,.058+.113*j,.054,c-a,.107,.038);
     box(g,post,(a+c)/2,.81,.045,c-a,.053,.082);
     box(g,oak,(a+c)/2,.089,-.057,c-a,.162,.041);
   }
 }
 function window(g,a,b,n=3){
   panel(g,a,0,b,1.049);panel(g,a,2.054,b,h);
   windowFrame(group(g,(a+b)/2,1.551,-.046),b-a,1.005,n,2,post,glass(.136),true);
   box(g,accent,(a+b)/2,1.003,.085,b-a+.161,.077,.232);
 }
 const front=group(p,0,0,b);
 panel(front,-w,0,-1.235,h);panel(front,-1.235,2.122,-.245,h);
 panel(front,-.245,0,.13,h);window(front,.13,w-.242,2);panel(front,w-.242,0,w,h);
 stop(-.5*(w+1.235),b,w-1.235,.118);stop((w-.245)/2,b,w+.245,.118);
 for(const a of [-1.253,-.229])box(front,post,a,1.055,.021,.047,2.11,.137);
 sliding(q,p,stop,l,id,b,accent);
 const sign=textArt(id+' enamel',title,'#154458','#fff3c4',372,72,.692);
 box(front,brass,-.729,2.239,.075,1.417,.229,.056);
 rect(front,sign,-.729,2.239,.106,1.384,.21);
 box(front,post,.819,2.176,.143,1.614,.079,.381,.127);
 for(const s of [-1,1]){
   const side=group(p,w*s,0,0,s*H),span=.319*depth;
   panel(side,-b,0,-span,h);window(side,-span,span,b>2?4:3);panel(side,span,0,b,h);
   stop(s*w,0,.134,depth);
   for(const k of [-1,1])box(p,post,w*s,h/2,k*b,.111,h,.113);
   box(p,post,s*(w-.045),h-.094,0,.131,.129,depth);
 }
 const back=group(p,0,0,-b,PI);
 if(upper){
   panel(back,-w,0,-w+.26,h);window(back,-w+.26,w-.26,5);panel(back,w-.26,0,w,h);
 }else panel(back,-w,0,w,h);
 stop(0,-b,width,.118);
 for(let i=-8;i<=8;i++){
   const timber=wood(i%2?0xbd8451:0xc8945d);
   if(q.id===2&&i>=3&&i<=7){
     box(p,timber,i*width/17,.008,.626,width/17-.005,.026,.978);
     box(p,timber,i*width/17,.008,-.992,width/17-.005,.026,.246);
   }else box(p,timber,i*width/17,.008,0,width/17-.005,.026,depth);
 }
 box(p,white,0,h-.013,0,width,.031,depth);
 for(let j=-1;j<=1;j++)box(p,post,0,h-.052,j*b*.8,width,.083,.105);
 pendant(p,.154,-.072,h-.032,h-.273,.171,accent);
 if(q.id!==3){
   const pitch=Math.atan(.477),roof=metal(q.id===1?red:0x175468);
   for(const s of [-1,1]){
     tri(p,walls,[-w,h,s*b],[w,h,s*b],[0,h+.477*w,s*b]);
     const g=group(p,.5*s*(w+.282),h+.477*(w-.282)*.5+.045,0);
     g.rotation.z=-s*pitch;
     const len=(w+.286)/cos(pitch);
     box(g,roof,0,0,0,len,.108,depth+.646);
     for(let j=-6;j<=6;j++)box(g,metal(q.id===1?0x99372a:0x397d85),0,.066,j*(depth+.55)/12,len,.036,.033);
     box(g,white,s*(len*.5-.023),-.047,0,.065,.15,depth+.652);
   }
   disc(p,roof,0,h+.477*w+.087,0,.095,depth+.71,12,H);
   buoyRing(p,1.097,.513,b+.158,.309);
   planter(p,-1.5,.028,b+.23,.34,0x699439,true);stop(-1.5,b+.23,.377,.326);
 }
 return {p,w,b,stop};
}
function chartPrint(g,x,y,z,theme){
 const map=art('station chart '+theme,440,258,(p,w,h)=>{
   p.fillStyle='#b4e2db';p.fillRect(0,0,w,h);
   p.strokeStyle='#719fa6';p.lineWidth=1.1;
   for(let i=0;i<13;i++){p.beginPath();p.moveTo(0,i*26);p.lineTo(w,i*26);p.moveTo(i*37,0);p.lineTo(i*37,h);p.stroke()}
   p.fillStyle='#dfa45d';p.beginPath();p.moveTo(0,0);
   for(let i=0;i<29;i++)p.lineTo(57+28*sin(i*.6)+6*sin(i*1.37),i*10);
   p.lineTo(0,h);p.fill();
   for(let i=0;i<5;i++){
     const a=114+61*i,b=128+43*sin(i*1.7);
     p.beginPath();p.ellipse(a,b,22+3*i,10,.62,0,TAU);p.fill();
     p.beginPath();p.ellipse(a,b,39+3*i,23,.62,0,TAU);p.stroke();
   }
   p.strokeStyle='#bf4525';p.lineWidth=3;p.setLineDash([8,6]);p.beginPath();
   p.moveTo(79,223);p.lineTo(228,177);p.lineTo(319,44);p.lineTo(408,99);p.stroke();
   p.fillStyle='#114661';p.font=font(24);p.fillText(theme,206,29);
   p.font=font(21);p.fillText('N',410,41);p.fillRect(408,54,3,24);
 });
 box(g,oak,x,y,z,.922,.562,.046);rect(g,map,x,y,z+.027,.862,.506);
}
function setDesk(r,q,ship=false){
 const {p,b,stop}=r;
 const top=.844,z=-b+.424;
 table(p,.076,z,3.064,.703,top);stop(.076,z,3.07,.706);
 for(const x of [-1.107,1.262]){
   box(p,cedar,x,.421,z,.536,.77,.636);
   for(let j=0;j<3;j++)drawer(p,x,.183+j*.236,z+.318,.493,.219);
 }
 const notes=group(p,.115,top+.01,z+.199,-.13);
 box(notes,sea,0,0,0,.463,.022,.235);
 for(let s of [-1,1]){
   box(notes,white,s*.107,.018,0,.207,.017,.216,0,0,.034*s);
   for(let j=0;j<8;j++)box(notes,C.steel,s*.109,.033,.02*j-.078,.157,.002,.003);
 }
 rod(notes,red,[.122,.042,.069],[.3,.042,-.028],.007);
 clock(p,-1.2,1.88,-b+.063,.221);
 july(p,1.338,1.662,-b+.054,.346);
 chartPrint(p,.093,1.937,-b+.081,ship?'黒潮　灯船航路':'汐見　潮位観測');
 books(p,-1.347,top,z+.037,5,435);
 mug(p,-1.193,top,z+.21,white);
 const chair=group(p,1.012,0,z+.789,-.31);
 for(const s of [-1,1])for(const d of [-1,1])box(chair,cedar,s*.176,.254,d*.173,.04,.49,.04);
 round(chair,0x247075,0,.489,0,.456,.086,.435,.038);
 for(const x of [-.179,.179])rod(chair,oak,[x,.486,.176],[x,1.012,.217],.021);
 round(chair,oak,0,.92,.21,.455,.177,.05,.016,-.094);
 stop(1.012,z+.789,.44,.46);
 return group(p,0,top,z);
}
function meter(p,x,y,z,label){
 const dial=art('dial '+label,164,164,(p,w,h)=>{
   p.translate(w/2,h/2);p.fillStyle='#ffe8bd';p.beginPath();p.arc(0,0,82,0,TAU);p.fill();
   for(let i=-14;i<=14;i++){
     p.save();p.rotate(.16*i);p.fillStyle=i>8?'#c54b1d':'#153747';p.fillRect(-2,-74,4,i%3?9:18);p.restore();
   }
   p.fillStyle='#204e56';p.font=font(24);p.fillText(label,0,34);
 });
 disc(p,iron,x,y,z,.113,.069,24,H);rect(p,dial,x,y,z+.036,.201,.201);
 ring(p,brass,x,y,z+.039,.106,.009);
 const n=pivot(p,x,y,z+.049);
 box(n,red,0,.035,0,.007,.099,.005);disc(n,iron,0,0,0,.014,.011,12,H);
 return n;
}
function receiver(r,q){
 const t=setDesk(r,q);
 round(t,sea,-.341,.286,-.048,1.256,.565,.402,.047);
 const panel=group(t,-.341,.291,.166);
 box(panel,metal(0x93bcb0),0,0,0,1.193,.501,.033);
 const n=meter(panel,-.397,.067,.014,'hPa'),m=meter(panel,-.148,.067,.014,'kt');
 for(let j=0;j<11;j++)box(panel,dark,.094+.038*j,.073,.018,.014,.242,.024);
 const label=textArt('radio freq','CH 07    •    KUROSHIO','#12343b','#ffdc79',289,48,.72,9);
 rect(panel,label,-.246,-.14,.022,.52,.09);
 const dial=pivot(panel,.424,-.113,.064);disc(dial,iron,0,0,0,.101,.08,18,H);
 disc(dial,brass,0,0,.042,.077,.018,18,H);box(dial,red,0,.042,.056,.008,.061,.011);
 for(let j=0;j<4;j++)disc(panel,j===2?red:iron,.062+.064*j,-.123,.046,.023,.058,10,H);
 rod(t,iron,[-.925,.513,-.187],[-.797,.937,-.239],.009);
 const tape=group(t,.702,0,-.024);
 round(tape,0x4e7c74,0,.166,0,.589,.328,.465,.038);
 for(const s of [-1,1])box(tape,iron,s*.234,.415,-.127,.041,.293,.057);
 disc(tape,white,0,.533,-.106,.106,.433,18,0,0,H);
 box(tape,dark,0,.356,.06,.472,.067,.1);
 const paper=pivot(tape,0,.372,.076);
 paper.rotation.x=.196;
 box(paper,white,0,.182,0,.392,.372,.012);
 rect(paper,textArt('tape heading','黒潮  •  07','#fff8de','#155566',216,53,.7),0,.303,.008,.361,.091);
 const seq=Array.from({length:6},(_,i)=>{
   const g=pivot(paper);
   rect(g,textArt('seq'+i,['1 2 3','1 3 2','2 1 3','2 3 1','3 1 2','3 2 1'][i],'#fff8de','#b34323',177,77,.87),0,.177,.009,.351,.149);
   return g;
 });
 let when=-10;
 target(panel,[0,0,0],[1.26,.577,.27],()=>'旋转收报旋钮 · 气象与灯号',()=>{
   when=U.time.value;return readSignal();
 },2.3,e=>e.z>0);
 target(tape,[0,.344,.01],[.628,.77,.492],()=>sent(2)?'查看灯号 '+signalLabel():'抄收灯号',()=>{when=U.time.value;return readSignal()},2.27,e=>e.z>0);
 motion(t=>{
   const age=t-when;
   n.rotation.z=.47-1.08*U.marine.value.x+.023*sin(t*2.1);
   m.rotation.z=1.27-2.7*U.marine.value.y+.079*sin(3.6*t);
   dial.rotation.z=-4.38*smooth(0,.93,age);
   paper.visible=sent(2);paper.scale.y=.01+.99*smooth(.24,1.18,age);
   seq.forEach((g,i)=>g.visible=log.call===i);
 });
}
export function observation(base){
 const q=ports[0];register(q,base);
 for(const x of [-2.94,.94,2.94])for(const z of [-2.14,2.14])q.block(x,z,.329,.329);
 q.block(2.43,-1.28,.31,.31);
 gangway(q);
 const room=shell(q,'weatherDoor',-.41,q.deck,-.23,0,3.63,2.59,blue,'潮汐観測所　A');
 receiver(room,q);
 q.room=(x,z)=>Math.abs(x+.41)<1.82&&Math.abs(z+.23)<1.3?'潮汐观测站 · 电台':'';
}


export function coop(base){
 const q=ports[1];register(q,base);
 const g=pivot(base);
 // Leave a square working well in the deck under the hauling drum.
 for(let j=-12;j<=12;j++){
   const x=.244*j,c=wood([0xbc855a,0xce9f6f,0xa9744d][(j+12)%3]);
   if(j>=-6&&j<=-3){
     box(g,c,x,.565,-1.053,.237,.134,2.406);
     box(g,c,x,.565,1.728,.237,.134,1.058);
   }else box(g,c,x,.565,0,.237,.134,4.52);
 }
 for(const z of [-1.97,1.783])box(g,cedar,0,.381,z,6.03,.176,.281);
 for(const x of [-2.51,2.51])for(const z of [-1.57,1.57])q.block(x,z,.2,.2);
 gangway(q);
 const {p,stop}=shell(q,'raftDoor',0,.632,.32,PI,3.844,2.23,0x986233,'潮風　網小屋　B');
 q.room=(x,z)=>Math.abs(x)<1.93&&Math.abs(z-.32)<1.14?'潮风筏 · 网具间':'';
 table(p,-.808,-.709,1.838,.655,.799);stop(-.808,-.709,1.838,.659);
 printFrame(p,-.718,1.716,-1.062,.877);
 box(p,oak,-.794,1.323,-.928,1.914,.062,.306);
 books(p,-1.62,1.354,-.812,7);kettle(p,-1.436,.803,-.656,red);
 mug(p,-1.219,.802,-.486);
 coil(p,-.414,.798,-.631,.221,.022);
 for(let i=0;i<5;i++){
   const col=[red,white,yellow,blue,white][i];
   disc(p,iron,-.816+.148*i,1.472,-.925,.019,.229);
   disc(p,col,-.816+.148*i,1.45,-.925,.062,.138);
   for(let j=-2;j<=2;j++)ring(p,white,-.816+.148*i,1.456+.016*j,-.925,.063,.004,H,0,0,12);
 }
 pail(p,-1.468,.021,.168,blue);
 stop(-1.468,.17,.435,.44);
 // Open fishing well, counterweighted winch and a recoverable brass reflector.
 const well=pivot(p,1.095,0,-.36);
 stop(1.095,-.36,1.41,1.31);
 for(const s of [-1,1]){
   box(well,sea,0,.133,.545*s,1.12,.264,.108);
   box(well,sea,.516*s,.133,0,.105,.268,1.011);
   box(well,yellow,0,.275,.548*s,1.153,.045,.121);
   box(well,iron,.526*s,.922,0,.083,1.83,.114);
   beam(well,iron,[s*.53,.217,.46],[s*.53,1.06,0],.044);
 }
 box(well,iron,0,1.815,0,1.135,.147,.137);
 disc(well,brass,0,1.621,0,.122,.053,15,H);
 for(const h of [.29,1.709])rod(well,iron,[-.511,h,0],[.511,h,0],.019);
 const wheel=pivot(well,-.5,1.02,.216);
 box(well,metal(blue),-.52,1.02,.068,.403,.346,.235);
 ring(wheel,red,0,0,0,.208,.029);
 for(let j=0;j<4;j++)rod(wheel,iron,[0,0,0],[.207*sin(j*H),.207*cos(j*H),0],.016);
 disc(wheel,brass,0,0,0,.042,.158,12,H);disc(wheel,oak,.193,0,.096,.024,.171,10,H);
 const line=pivot(well);disc(line,rope(C.rope),0,-.5,0,.016,1,8);
 const net=pivot(well);
 disc(net,metal(0x227588),0,0,0,.328,.047,16);
 for(const y of [.075,.259,.403])ring(net,iron,0,y,0,.331,.016,H);
 for(let j=0;j<12;j++){
   const x=sin(j*PI/6)*.325,z=cos(j*PI/6)*.325;
   rod(net,brass,[x,0,z],[x,.408,z],.009);
   if(!(j%4))rod(net,C.rope,[x,.408,z],[0,.704,0],.009);
 }
 const mirror=pivot(net,0,.28,.036);
 mirror.rotation.x=-.224;
 disc(mirror,metal(0xb5e5ee),0,0,0,.255,.052,25,H);
 for(const r of [.118,.249])ring(mirror,brass,0,0,.024,r,.024);
 disc(mirror,lit(0xffe5a0),0,0,.031,.065,.047,18,H);
 let collected=null;
 const hoist=device('hoist',false,2.033);
 const toggle=()=>{hoist.on=!hoist.on;return hoist.on?'正在起笼　待笼子升起后对准反射镜按 E':'正在放笼'};
 target(wheel,[0,0,0],[.514,.566,.233],()=>hoist.on?hoist.fraction>.98&&sent(1)&&!sent(4)?'取回反射镜':'放下网笼':'开动绞盘 · 起笼',()=>hoist.on&&hoist.fraction>.98&&sent(1)&&!sent(4)?takeMirror():toggle(),2.421,e=>e.z>-.185);
 target(well,[0,.948,0],[.726,.756,.685],()=>!hoist.on?'拉起网笼':hoist.fraction<.98?'起笼中…':sent(4)?'放下空笼':'取回反射镜',()=>!hoist.on||sent(4)?toggle():hoist.fraction<.98?'再等一下':takeMirror(),2.38,e=>e.z>-.29);
 motion((t,w)=>{
   const a=value('hoist',w);
   net.position.y=lerp(-1.637,.688,a);net.rotation.y=.069*sin(t*4)*(1-a);
   wheel.rotation.z=a*6*PI;
   line.position.y=1.61;line.scale.y=1.61-net.position.y-.693;
   if(!sent(4))collected=null;
   else if(collected===null)collected=t;
   const grab=collected===null?0:smooth(0,.38,t-collected);
   mirror.visible=grab<1;
   mirror.position.set(-.08*grab,.28+.389*grab,.036+.332*grab*grab);
   mirror.scale.setScalar(1-grab*grab);
 });
}
function signalDesk(r){
 const g=setDesk(r,ports[2],true);
 const lamp=pivot(g,-.659,.027,-.032);
 disc(lamp,iron,0,.029,0,.235,.099,24);disc(lamp,brass,0,.116,0,.153,.132);
 for(let j=0;j<5;j++)ring(lamp,dark,0,.082+j*.022,0,.133,.007,H);
 const lens=pivot(lamp);
 ball(lens,lit(0xffd459),0,.387,0,.124,.194,.124);
 disc(lens,metal(0xdbe5d6),0,.395,-.158,.264,.06,24,H);
 ring(lens,brass,0,.395,-.113,.247,.022);
 for(let j=0;j<5;j++)ring(lens,brass,0,.19+j*.091,0,.197,.014,H);
 for(const x of [-.181,.181])disc(lens,iron,x,.397,0,.014,.57);
 cyl(lens,blue,0,.682,0,.081,.23,.112);
 target(lamp,[0,.372,0],[.612,.784,.622],()=>sent(8)?'检查备用灯':switches.installed?'核对灯号 '+signalLabel():'装好备用灯泡和反射镜',()=>sent(8)?'备灯正常　夜光漂已启用':install(),2.13,e=>e.z>0);
 const panel=pivot(g,.558,.377,-.119);
 round(panel,sea,0,0,0,1.37,.696,.267,.045);
 const bulbs=[];
 for(let i=0;i<3;i++){
   const x=(i-1)*.436,b=pivot(panel,x,0,.149);
   disc(b,brass,0,.072,0,.148,.047,26,H);
   disc(b,iron,0,.072,.019,.136,.036,26,H);
   const k=pivot(b,0,.072,.048);
   ball(k,signalInk[i],0,0,0,.112,.112,.058,14);
   const light=pivot(k);
   ball(light,lit(signalInk[i]),0,0,0,.116,.116,.06,14);
   const nr=textArt('call '+i,''+(i+1),'#fff4c9','#124350',80,63,.898);
   rect(b,nr,0,-.202,.007,.171,.135);
   nightLens(light,0,0,.033,signalInk[i],.398);
   bulbs.push({k,light});
   target(b,[0,0,.032],[.423,.664,.192],()=>'试灯 '+(i+1)+(sent(2)&&!sent(8)?'　灯号 '+signalLabel():''),()=>testSwitch(i,U.time.value),2.283,e=>e.z>0);
 }
 let seated=null;
 motion((t,w)=>{
   lens.visible=!!w?.live&&(sent(8)||switches.installed);
   if(!lens.visible)seated=null;
   else if(seated===null)seated=sent(8)?t-1:t;
   const lift=lens.visible?1-smooth(0,.458,t-seated):0;
   lens.position.set(.084*lift,.286*lift,.235*lift);lens.rotation.y=-.42*lift;
   lens.scale.setScalar(1-.46*lift);
   bulbs.forEach(({k,light},i)=>{
     const pressed=switches.last===i&&t<switches.blink;
     k.position.z=pressed?.014:.048;
     light.visible=!!(pressed||sent(8)&&liveLamp(t)===i||!sent(8)&&code().slice(0,switches.count).includes(String(i+1)));
   });
 });
}
function radar(p){
 const face=art('marine radar',356,356,(p,w,h)=>{
   p.fillStyle='#062f38';p.fillRect(0,0,w,h);
   p.translate(178,178);p.lineWidth=1.7;p.strokeStyle='#56a898';
   for(let j=1;j<6;j++){p.beginPath();p.arc(0,0,34*j,0,TAU);p.stroke()}
   for(let j=0;j<36;j++){p.rotate(PI/18);p.beginPath();p.moveTo(0,j%3?156:9);p.lineTo(0,172);p.stroke()}
   p.fillStyle='#ffe483';
   for(let j=0;j<8;j++)p.fillRect(98*sin(j*18.3),128*cos(13*j),7,6);
   p.font=font(22);p.fillText('N',0,-147);
 },9);
 const g=pivot(p,0,1.14,-1.018);g.rotation.x=-.301;
 round(g,sea,0,0,0,.847,.685,.341,.059);
 rect(g,face,0,0,.172,.61,.61);
 ring(g,iron,0,0,.184,.32,.027,0,0,0,32);
 const hand=pivot(g,0,0,.193);
 for(let i=0;i<11;i++){
   const a=group(hand);a.rotation.z=.038*i;
   box(a,i?paint(0x58ffc4,9,{layer:1,alpha:.23-i*.019}):lit(0x64ffaa),0,.148,0,i?.012:.006,.294,.003);
 }
 const s=device('watchRadar',true);
 target(g,[0,0,.176],[.872,.711,.15],()=>s.on?'切换雷达量程 · 近海':'切换雷达量程 · 远海',()=>{s.on=!s.on;return s.on?'远海扫测　船外可见座头鲸，按 K 拍照':'近海扫测　外甲板两侧均可垂钓'},2.4,e=>e.z>0);
 let a=0,last=0;
 motion(t=>{a+=Math.max(0,Math.min(.1,t-last))*(s.on?1.6:3.28);last=t;hand.rotation.z=-a});
}
export function watchRooms(g){
 const q=ports[2];register(q,g);gangway(q);
 const low=shell(q,'watchDoor',-3.8,1.953,0,H,3.552,4.42,white,'黒潮　当直室　07');
 signalDesk(low);
 const galley=group(low.p,-1.39,0,.391,H);
 table(galley,0,0,1.519,.586,.824);
 low.stop(-1.39,.391,.594,1.525);
 kettle(galley,-.432,.834,.028,red,.128);mug(galley,-.121,.834,.061,blue);
 books(galley,.251,.834,.034,8);
 let next=0;
 target(galley,[-.287,.99,.05],[.647,.494,.538],()=>'值班室 · 喝一杯热茶',()=>{
   if(!trip.outpost)return '请从登船梯上船';
   if(next>U.time.value)return '茶还没泡好';
   next=U.time.value+75;life.water=Math.min(100,life.water+23);save();return '热茶暖身　水分 +23';
 },1.73,e=>e.z>0);
 const bunk=group(low.p,1.237,0,.298,H);
 box(bunk,cedar,0,.328,0,1.996,.529,.725);
 round(bunk,white,0,.63,0,1.981,.134,.757,.054);
 round(bunk,blue,-.293,.729,0,1.381,.129,.738,.047);
 for(let j=0;j<4;j++)box(bunk,white,.063+j*.061,.796,0,.033,.009,.68);
 round(bunk,0xf0debe,.747,.751,0,.39,.144,.581,.061);
 low.stop(1.237,.298,.758,1.998);
 for(const s of [-1,1]){
   const v=group(low.p,1.512*s,0,-1.53);
   coil(v,0,.021,0,.176,.02);
 }
 box(g,red,-3.811,4.291,0,4.794,.143,4.02);
 box(g,white,-3.698,4.377,0,4.789,.047,4.013);
 const high=shell(q,'bridgeDoor',-3.534,4.404,0,-H,3.335,3.343,blue,'黒潮　操舵室',true);
 const p=high.p;
 table(p,0,-1.183,2.905,.732,.873,cedar);
 high.stop(0,-1.182,2.934,.749);
 radar(p);
 for(const s of [-1,1]){
   const a=group(p,s*.903,.91,-1.196);
   box(a,blue,0,.104,0,.862,.32,.441);
   for(let j=-1;j<=1;j++){
     const m=meter(a,.258*j,.147,.226,j===0?'RPM':'V');
     motion(t=>{m.rotation.z=.69*sin(2.11*t+j)+.31*s});
     for(let k=0;k<3;k++)disc(a,k?red:warm,.258*j+.076*k-.076,-.006,.237,.019,.036,9,H);
   }
   if(s===1){
     const wheel=group(a,0,.078,.425);
     rod(a,iron,[0,.104,.148],[0,.104,.446],.06);
     ring(wheel,oak,0,0,0,.284,.029);
     for(let i=0;i<8;i++)rod(wheel,brass,[0,0,0],[.337*sin(i*PI/4),.337*cos(i*PI/4),0],.017);
     disc(wheel,brass,0,0,0,.083,.091,16,H);
   }
 }
 table(p,-1.208,.438,.58,1.374,.81);high.stop(-1.208,.438,.596,1.39);
 books(p,-1.425,.817,.971,10);mug(p,-1.169,.823,.318);
 // A pilot stool, throttle quadrant, log shelf and binoculars.
 const stool=group(p,.897,.013,-.021);
 disc(stool,iron,0,.061,0,.247,.069);disc(stool,brass,0,.299,0,.069,.491);
 ring(stool,iron,0,.218,0,.197,.023,H);
 round(stool,0x1b5957,0,.596,0,.523,.143,.5,.063);
 round(stool,0x217478,0,.91,.217,.503,.496,.105,.045,-.128);
 high.stop(.897,0,.515,.53);
 for(const x of [-1.148,-.982]){
   box(p,dark,x,.915,-.894,.076,.05,.241);
   rod(p,brass,[x,.945,-.9],[x,1.181,-.767],.017);
   ball(p,x< -1?red:iron,x,1.181,-.767,.053);
 }
 for(const x of [-1.284,-1.152]){
    cyl(p,iron,x,.936,.536,.044,.067,.215);
    disc(p,dark,x,1.055,.536,.048,.051);
    disc(p,0x597f8a,x,1.081,.536,.034,.005);
 }
 box(p,dark,-1.22,.969,.536,.154,.043,.058);
 for(let j=0;j<7;j++){
   const x=(j-3)*.373;
   box(p,j%2?red:blue,x,2.216,-1.582,.237,.154,.009);
   box(p,white,x,2.216,-1.568,j%2?.05:.235,j%2?.154:.06,.012);
 }
 box(g,iron,-3.513,6.757,0,3.807,.172,3.963);
 box(g,white,-3.513,6.861,0,3.715,.065,3.81);
 q.room=(x,z)=>x< -1.59&&x> -6&&Math.abs(z)<1.782?'黑潮灯船':'';
 q.advice=(x,z,h)=>h>4?'驾驶室 · E 调雷达':x< -6?'沿外舷梯上驾驶室':'船尾舷梯通驾驶室　Z 舷边钓鱼';
}


export function shipDeck(g,sections){
 const q=ports[2];
 function profile(x){
   const j=sections.findIndex(p=>p[0]>=x);
   if(j<1)return sections[0];
   const a=sections[j-1],b=sections[j],u=(x-a[0])/(b[0]-a[0]);
   return [x,lerp(a[1],b[1],u),lerp(a[2],b[2],u)];
 }
 q.insideHull=(x,z,m)=>x>=-10-m&&x<=11.18+m&&Math.abs(z)<=profile(x)[1]+m;
 q.nearSide=(x,z)=>profile(x)[1]-Math.abs(z)<1.03;
 const zc=-.743,from=-8.946,to=-6.141,y0=profile(from)[2]+.02,y1=4.421;
 q.level=(x,z,f)=>{
   const stair=x>from&&x<to+.1&&Math.abs(z-zc)<.474;
   if(stair)return lerp(y0,y1,Math.min(1,(x-from)/(to-from)));
   if(f>4.18)return x>to-.046&&x< -1.875&&Math.abs(z)<1.649?y1:-Infinity;
   if(x>to-.08&&x< -5.94&&Math.abs(z-zc)<.633)return -Infinity;
   if(!q.insideHull(x,z,-.231))return -Infinity;
   if(x>-6.021&&x< -1.53&&Math.abs(z)<1.787)return 1.974;
   return profile(x)[2]+.017;
 };
 q.block(-7.172,.774,1.26,1.24);
 q.block(2.6,0,2.21,2.445);
 q.block(6.37,0,1.489,1.62);
 for(const s of [-1,1]){
   const z=zc+s*.519;
   beam(g,iron,[from,y0-.078,z],[to,y1-.093,z],.143);
   rod(g,yellow,[from,y0+.837,z],[to,y1+.837,z],.034);
   for(let i=0;i<=4;i++){
     const x=lerp(from,to,i*.25),y=lerp(y0,y1,i*.25);
     rod(g,white,[x,y-.1,z],[x,y+.85,z],.029);
   }
   rod(g,white,[to,y1,z],[to,y1+.843,z],.03);
   rod(g,white,[to,y1+.833,z],[-5.231,y1+.833,z],.034);
 }
 for(let i=0;i<13;i++){
   const x=lerp(from,to,(i+.5)/13),y=lerp(y0,y1,(i+.5)/13);
   box(g,metal(blue),x,y-.039,zc,.257,.068,1.048);
   box(g,yellow,x-.108,y-.003,zc,.033,.013,1.04);
 }
 box(g,iron,-6.136,4.365,zc,.214,.112,1.15);
 const stack=group(g,-7.172,2.041,.774);
 disc(stack,iron,0,1.395,0,.569,2.894);
 disc(stack,red,0,2.363,0,.583,.829);
 disc(stack,white,0,2.419,0,.599,.16);
 for(let j=0;j<4;j++)ring(stack,dark,0,.224+j*.859,0,.568,.041,H);
 disc(stack,dark,0,2.861,0,.494,.053);
 const radar=pivot(g,-4.396,8.387,0);
 disc(g,iron,-4.396,7.639,0,.083,1.589);
 box(radar,white,0,0,0,1.712,.218,.203);
 for(const s of [-1,1]){
   box(radar,red,s*.747,0,0,.069,.222,.206);
   disc(g,iron,-2.372,7.831,s*1.271,.024,1.87);
   ball(g,lit(s===1?0x59ffaf:0xff4137),-2.373,7.192,s*1.585,.116);
   box(g,iron,-2.373,7.022,s*1.585,.41,.13,.392);
   for(const x of [-8.411,4.83,7.829]){
     const [,w,h]=profile(x),z=s*(w-.46);
     box(g,iron,x,h+.061,z,.501,.087,.246);
     for(const u of [-.146,.146]){
       disc(g,iron,x+u,h+.227,z,.072,.31);
       disc(g,brass,x+u,h+.386,z,.097,.036);
     }
   }
   const name=textArt('ship letters','黒　潮　　07',null,'#fff3cb',487,99,.769);
   rect(g,name,-1.58,1.327,s*2.759,3.436,.493,s>0?0:PI);
   for(let j=-4;j<=4;j++)disc(g,metal(0xa73a25),j+.14,1.828,s*2.853,.026,.064,7,H);
   for(const x of [-5.623,-1.934]){
     const life=group(g,x,2.679,1.893*s,s<0?PI:0);
     buoyRing(life,0,0,0,.313);
   }
 }
 for(let j=-8;j<=8;j++){
   const z=j*.283;
   for(let i=1;i<sections.length;i++){
     const [a,aw,ah]=sections[i-1],[b,bw,bh]=sections[i];
     if(Math.min(aw,bw)<Math.abs(z)+.06)continue;
     rod(g,wood(0x754735),[a,ah+.005,z],[b,bh+.005,z],.008);
   }
 }
 const windlass=group(g,6.369,2.14,0);
 box(windlass,iron,0,.055,0,1.38,.18,1.51);
 for(const s of [-1,1]){
   box(windlass,sea,0,.292,s*.432,.742,.624,.12);
   disc(windlass,brass,0,.627,s*.558,.285,.348,16,H);
   for(let i=0;i<4;i++)ring(windlass,dark,0,.627,s*(.56+i*.047),.283,.027);
   for(let i=0;i<16;i++)ring(windlass,iron,.24+.146*i,.1+.143*i*.17,s*.218,.078,.017,i%2?H:0,0,0,10,4);
 }
 disc(windlass,blue,0,.627,0,.4,.787,20,H);
 for(let j=-4;j<=4;j++)ring(windlass,rope(C.rope),0,.627,j*.076,.394,.041);
 coil(g,4.71,1.97,.634,.419,.037);
 for(let j=0;j<12;j++)rod(g,white,[1.593,2.27+j*.56,-.326],[1.593,2.27+j*.56,.326],.028);
 for(const z of [-.323,.323])rod(g,iron,[1.593,2,z],[1.593,9.2,z],.036);
 const signals=[];
 for(let j=0;j<3;j++){
   const a=pivot(g,2.6,6.677+.719*j,-1.048);
   disc(a,iron,0,0,0,.211,.485,15);
   const core=pivot(a);
   disc(core,lit(signalInk[j]),0,0,0,.23,.325,16);signals.push(core);
   nightLens(core,0,0,-.176,signalInk[j],2.05);
 }
 for(const s of [-1,1]){
   for(const x of [-5.485,-2.13]){
     const lum=group(g,x,4.164,s*1.876);
     box(lum,iron,0,0,0,.255,.072,.183);
     box(lum,warm,0,-.066,0,.191,.095,.126);
   }
 }
 motion(t=>{radar.rotation.y=1.58*t;signals.forEach((k,i)=>k.visible=sent(8)&&liveLamp(t)===i)});
}

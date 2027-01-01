// Parametric beach shared by shoreline geometry and walking on the sand.
export function sandPoint(t,k){
 const taper=Math.sqrt(Math.max(0,1-t*t));
 return [20*t,1.61*taper-(2.68+1.38*(1-taper))*k*k,26-10*t*t+6.57*k*taper];
}

import {V,PI,TAU,H,sin,cos,group,pivot,motion,lerp,mod,smooth,randomStream,box,round,disc,cyl,ring,rod,sag,rect,rock,ball,surface,tri,wood,metal,paint,lit,textArt,rope} from './model.js';
import {log,trip,save} from './angling.js';
import {U} from './light.js';
import {effects} from './life.js';
import {target} from './interact.js';
import {grounds,portZ,footprint} from './chart.js';
import {nightLens} from './tides.js';

const deck=.923,blue=0x236d7d,ivory=0xfff6d6,coral=0xe5613b;
const shards=[
 [-.716,.382,0x56dbfc,'浅蓝'],[-.536,-.514,0xf1af43,'琥珀'],
 [-.265,.103,0xaf98fe,'藤紫'],[.091,.408,0xf69c99,'樱粉'],
 [.259,-.517,0x45d9ad,'海绿'],[.722,-.225,0x4588ee,'群青']
].map(([t,k,tint,name],i)=>{
 const [x,y,z]=sandPoint(t,k);return {x,y,z,tint,name,i};
});
const collected=i=>!!(log.glass&(1<<i));
const found=()=>shards.filter(a=>collected(a.i)).length;
const complete=()=>found()===shards.length;

function local(x,z){
 const site=grounds[5],c=cos(site.yaw),s=sin(site.yaw);
 const dx=x-site.x,dz=z-site.z;
 return {x:c*dx-s*dz,z:s*dx+c*dz};
}
function world(x,y,z){
 const site=grounds[5],c=cos(site.yaw),s=sin(site.yaw);
 return V(site.z-portZ+c*z-s*x,y,-site.x-x*c-z*s);
}
function sandY(x,z){
 const u=x/20,w=Math.sqrt(Math.max(.0001,1-u*u));
 return sandPoint(u,(z-26+10*u*u)/(6.57*w))[1];
}
// Hull clearances use overlapping disks to protect the shoal. A float
// can settle in the actual wash all the way around the curved beach.
export function offSand(x,z){
 const q=local(x,z);
 if(Math.abs(q.x)<20&&sandY(q.x,q.z)>-.38)return false;
 // Leave space around the launch parked alongside the jetty.
 if(trip.active){
   const dx=x-trip.x,dz=z-trip.z,c=cos(trip.yaw),s=sin(trip.yaw);
   if(Math.hypot(dx*c-dz*s,Math.max(0,Math.abs(dx*s+dz*c)-1.86))<1.27)return false;
 }
 return true;
}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function atBeach(){
 if(!trip.sailing||trip.beach||trip.spot!==5)return false;
 const p=local(trip.x,trip.z);
 return Math.hypot(p.x,p.z-clamp(p.z,12.65,18.12))<6.34;
}
export function beachCourse(){
 const p=local(trip.x,trip.z),turn=grounds[5].yaw+Math.atan2(-p.x,12.65-p.z)-trip.yaw;
 const angle=Math.atan2(sin(turn),cos(turn))*180/PI;
 return '月牙栈桥　'+Math.ceil(Math.hypot(p.x,12.65-p.z))+' m　'+(Math.abs(angle)<6?'直行':(angle>0?'左转 ':'右转 ')+Math.round(Math.abs(angle))+'°');
}
const fixtures=[
 [-7.52,20.45,1.06],[1.16,25.21,.6],[-2,23.79,.27],[2.7,23.74,.27],
 [-2.85,23.69,.59],[1.85,23.62,.59],[-15.2,19,1.97],[11,20,1.51],[-9.7,23,1.21],[16.8,19.5,1.61],
 ...[-.61,-.47,-.196,.419,.59].map(t=>{const [x,,z]=sandPoint(t,.31);return [x,z,1.4]})
];
function floor(x,z){
 if(Math.abs(x)<.82&&z>=12.6&&z<22.8)return Math.max(deck,sandY(x,z));
 if(Math.abs(x)>17.42||Math.abs(z-24)>9||Math.abs(x)<1.19&&z<22.58)return -Infinity;
 if(fixtures.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r))return -Infinity;
 const h=sandY(x,z);
 return h>.045?h:-Infinity;
}
export function beachWalk(camera){
 let jump=0,rise=0,step=0;
 const p=()=>local(-camera.position.z,camera.position.x+portZ);
 const mooring=()=>{const {x,z}=p();return Math.abs(x)<1&&z<16.58};
 function arrive(face){
   trip.beach=true;trip.spot=5;jump=rise=step=0;
   face(world(0,deck+1.54,13.79),world(0,1.83,23.41));
 }
 function move(v,dt){
   const {x,z}=p(),end=local(-camera.position.z-v.z*dt,camera.position.x+portZ+v.x*dt);
   const n=Math.max(1,Math.ceil(v.length()*dt/.05));
   let a=x,b=z;
   for(let i=0;i<n;i++){
     const u=a+(end.x-x)/n,m=b+(end.z-z)/n;
     if(Number.isFinite(floor(u,b)))a=u;
     if(Number.isFinite(floor(a,m)))b=m;
   }
   if(jump||rise){
     jump=Math.max(0,jump+dt*(rise-4.905*dt));
     rise=jump?rise-9.81*dt:0;
   }
   const speed=Math.hypot(a-x,b-z);
   step+=speed*5.4;
   camera.position.copy(world(a,floor(a,b)+1.54+jump+.012*sin(step)*Math.min(1,speed/Math.max(dt,.001)),b));
 }
 function guide(){
   const pos=p(),n=found(),done=n===6;
   if(mooring())return '月牙沙洲　H 返回甲板　沿栈桥直走可上岛';
   const d=distance(pos,{x:0,z:14.7});
   const near=Math.min(...shards.filter(a=>!collected(a.i)).map(a=>distance(a,pos)));
   if(!trip.rod&&(sandY(pos.x,pos.z)<.84&&Math.abs(pos.x)>1.1||pos.z>27.4))
     return '月牙海滩　Z 岸钓　·　海玻璃 '+n+' / 6　·　栈桥 '+Math.ceil(d)+' m';
   return '海玻璃　'+n+' / 6　'+(done?'风铃已挂上候船室':near<3.26?'附近有闪光　低头按 E 拾取':'最近一枚 '+near.toFixed(1)+' m')+'　·　栈桥 '+Math.ceil(d)+' m';
 }
 return {arrive,mooring,guide,move,jump(){if(!rise&&!jump)rise=3.23}};
}

// The completed chime is an actual souvenir under the eaves, visible
// again on the next visit to the harbour.
export function seaChime(parent,x,y,z){
 const g=pivot(parent,x,y,z);
 const brass=metal(0xdeac54);
 rod(g,brass,[0,0,0],[0,-.138,0],.005);
 ball(g,brass,0,-.135,0,.028,.019,.028,12);
 ring(g,brass,0,-.163,0,.135,.011,H);
 for(let j=0;j<6;j++){
   const a=j*PI/3,h=.17+.071*(j%3);
   const u=.132*cos(a),v=.132*sin(a);
   rod(g,brass,[0,-.14,0],[u,-.163,v],.004);
   const cord=pivot(g,u,-.164,v);
   rod(cord,ivory,[0,0,0],[0,-h,0],.003);
   const c=shards[j].tint;
   ball(cord,c,0,-h,0,.03,.049,.02,8,0,a,.24);
   ball(cord,lit(ivory),-.014,-h+.017,.015,.005,.009,.005,5);
   motion(t=>{
     if(!g.visible)return;
     cord.rotation.x=.16*sin(3.38*t+j)+.292*sin(2.24*t);
     cord.rotation.z=.108*cos(4.1*t+j)+.227*sin(2.69*t);
   });
 }
 motion((t,w)=>{g.visible=complete()&&w?.clock!==undefined;g.rotation.y=.51*sin(.98*t)});
}
function seaGlass(p){
 for(const item of shards){
   const {x,z,y,tint,i,name}=item;
   const g=pivot(p,x,y+.032,z,i*2.32);
   g.name='海玻璃 · '+name;
   const done=()=>collected(i);
   rock(g,metal(tint),0,0,0,.12,.058,.078,1,0,.628);
   ball(g,lit(0xeaffff),-.032,.047,.019,.024,.006,.009,8);
   const star=pivot(g,0,.077,0);
   for(const a of [0,H])ball(star,lit(0xfffdcf),0,0,0,.012,.144,.012,6,0,0,a);
   let picked=-8,now=0;
   target(g,[0,.087,0],[.542,.452,.525],()=>'拾取'+name+'海玻璃',()=>{
     if(done())return;
     picked=now;log.glass|=1<<i;
     const pay=complete()?500:40;
     log.coin+=pay;save();
     return name+'海玻璃　'+found()+' / 6　+¥'+pay+(complete()?'　候船室挂起了海玻璃风铃':'');
   },2.49,()=>trip.beach&&!done());
   motion((t,w,camera)=>{
     now=t;
     const age=t-picked;
     g.visible=(!done()||age<.48)&&w?.clock!==undefined;
     if(!g.visible)return;
     g.position.y=y+.032+.432*smooth(0,.47,age)*Number(done());
     g.rotation.y=i*2.32+(done()?age*9:0);
     g.scale.setScalar(done()?1-smooth(.27,.475,age):1);
     const glow=Math.max(0,sin(3.41*t+i*1.36))**7;
     star.visible=glow>.015||done();
     if(star.visible){
       star.lookAt(camera.position);
       star.rotateZ(.45*sin(3*t));
       star.scale.setScalar(done()?1.36:glow);
     }
   });
 }
}
function jetty(p){
 const iron=metal(0x375365),board=wood(0xd7a56b);
 for(let j=0;j<45;j++){
   const z=12.55+j*.23;
   box(p,j%3?board:wood(0xc89159),0,deck-.068,z,2,.136,.22);
   for(const s of [-1,1])disc(p,iron,.78*s,deck,z,.014,.006,7);
 }
 for(let j=0;j<6;j++)footprint(p,0,12.94+j*1.779,1.11,'dock',2.15);
 for(const s of [-1,1]){
   const x=1.018*s;
   box(p,wood(0x764938),.761*s,.717,17.54,.147,.22,10.19);
   for(let j=0;j<6;j++){
     const z=12.7+1.933*j;
     disc(p,wood(0x975e3f),x,-.794,z,.108,4.37,10);
     disc(p,blue,x,1.341,z,.117,.195,12);
     disc(p,ivory,x,1.455,z,.12,.08,12);
     for(let i=-1;i<=1;i++)ring(p,rope(0xe4c887),x,1.22+.031*i,z,.116,.022,H,0,0,12,5);
     if(j>=2&&j<5)sag(p,rope(0xebcc94),[x,1.28,z],[x,1.28,z+1.933],.182,.021);
     if(j<3){
       ring(p,0x202e32,x+.116*s,.512,z,.272,.083,0,H,0,19,6);
       sag(p,rope(0xd4ad69),[x,1.237,z],[x+.153*s,.752,z],.052,.022);
     }
     if(j===0||j===4){
       disc(p,iron,x,1.516,z,.117,.078);
       disc(p,paint(0xfef1aa,37),x,1.661,z,.076,.24,12);
       for(let k=0;k<4;k++)disc(p,iron,x+.082*cos(k*H),1.667,z+.082*sin(k*H),.009,.253,6);
       cyl(p,iron,x,1.816,z,.035,.124,.092,12);
       nightLens(p,x,1.66,z,0xffc562,2.56);
     }
   }
 }
 const sign=group(p,.99,deck,20.32,PI-.34);
 for(const x of [-.513,.513])box(sign,wood(0x86482b),x,.608,0,.076,1.75,.076);
 box(sign,board,0,1.226,.033,1.324,.552,.103);
 rect(sign,textArt('luna','月 牙 沙 洲','#256569','#fff5cc',230,64),0,1.295,.087,1.23,.337);
 rect(sign,textArt('luna-walk','拾 海 玻 璃  ·  6 枚','#f6dfa3','#714127',218,28),0,1.055,.089,1.23,.134);
}
function beachGrill(p){
 const x=1.16,z=25.21,y=sandY(x,z),g=pivot(p,x,y,z,-.29);
 const iron=metal(0x36444b);
 for(const s of [-1,1]){
   for(const side of [-1,1])rod(g,iron,[.336*s,-.139,.255*side],[.254*s,.618,.154*side],.025);
   box(g,wood(0xb76b3e),s*.442,.667,0,.184,.051,.416);
   rod(g,iron,[s*.314,.289,-.202],[s*.314,.289,.202],.023);
 }
 round(g,metal(coral),0,.579,0,.73,.194,.522,.048);
 box(g,iron,0,.664,0,.676,.065,.478);
 for(let i=-3;i<=3;i++)for(let k=-1;k<=1;k++){
   rock(g,lit(i%2?0xe45325:0xff9b38),.083*i,.7,.119*k,.059,.031,.053,0,0,.39*k);
 }
 for(let j=-9;j<=9;j++)rod(g,iron,[.038*j,.751,-.257],[.038*j,.751,.257],.007);
 for(const s of [-1,1])rod(g,iron,[-.369,.745,.213*s],[.369,.745,.213*s],.012);
 const fish=pivot(g,0,.785,0);
 fish.rotation.y=.183;
 ball(fish,0xd78c47,-.027,.016,0,.228,.057,.087,20);
 ball(fish,0xfac06d,-.029,.017,-.039,.192,.05,.058,16);
 for(const s of [-1,1]){
   tri(fish,0xae5a2e,[.154,.021,.027*s],[.273,.034,.082*s],[.239,.023,-.029*s]);
   for(let j=0;j<4;j++)rod(fish,0x854828,[.167,.026,0],[.235+j*.011,.031,s*(.009+j*.023)],.0028);
 }
 ball(fish,0x342c25,-.175,.061,.02,.013,.006,.012,8);
 for(const j of [-1,0,1,2]){
   box(fish,0x963e21,j*.048-.006,.072,.008,.012,.006,.097,0,.42,0);
   box(fish,0xffdba0,j*.048,.072,.008,.004,.005,.073,0,.42,0);
 }
 rod(fish,wood(0xd9a26b),[-.319,.025,0],[.321,.025,0],.006);
 for(let j=0;j<2;j++){
   disc(fish,0xc4ae34,.074+.086*j,-.006,-.146,.052,.013,12);
   disc(fish,0xffe478,.074+.086*j,.002,-.146,.044,.006,12);
 }
 const smoke=Array.from({length:8},()=>{const q=pivot(g);ball(q,paint(0xffeacc,0,{layer:1,alpha:.19}),0,0,0,.055,.046,.064,7);return q});
 motion(t=>{
   const hot=effects.meal>0&&trip.beach;
   fish.visible=hot;
   for(let j=0;j<smoke.length;j++){
     const a=mod(t*.845+j*.36,1),q=smoke[j];
     q.visible=hot||j<2;
     q.position.set(.159*sin(2.44*j)+.228*a*a,.811+a*.684,.092*cos(j+a*4));
     q.scale.setScalar((.285+1.03*a)*sin(PI*a));
   }
 });
 target(g,[0,.578,0],[1.1,.679,.691],()=>'沙洲炭炉 · 盐烤鲜鱼',({openSupplies})=>openSupplies('grill'),2.49,()=>trip.beach);
}
export function beachScene(p){
 const {x,z,yaw}=grounds[5];
 U.strandFrame.value.set(z-portZ,-x,cos(yaw),sin(yaw));
 jetty(p);seaGlass(p);beachGrill(p);tracks(p);shoreCrabs(p);
}

// The beach's local plane is tilted on both axes. Footprints, shell
// fragments and the little crabs use the same analytic normal as the sand.
const up=V(0,1,0);
function settle(node,x,z,height){
 const dyX=sandY(x+.02,z)-sandY(x-.02,z);
 const dyZ=sandY(x,z+.02)-sandY(x,z-.02);
 node.quaternion.setFromUnitVectors(up,V(-dyX,.04,-dyZ).normalize());
 node.position.set(x,sandY(x,z)+height,z);
}
function tracks(p){
 const patch=pivot(p),tread=paint(0x966034,0,{alpha:.31,layer:1});
 const marks=Array.from({length:18},(_,i)=>{
   const g=pivot(patch),side=i%2?1:-1;
   for(const [x,z,w,h] of [[0,-.071,.043,.054],[.008*side,.038,.056,.087]]){
     surface(g,tread,12,1,(u,v)=>[x+w*v*cos(u*TAU),0,z+h*v*sin(u*TAU)]);
   }
   return {g,side,stamp:-1e5};
 });
 let last=null,index=0;
 motion((t,w,camera)=>{
   patch.visible=trip.beach&&w?.clock!==undefined;
   if(!patch.visible){
     if(last)for(const m of marks)m.stamp=-1e5;
     last=null;return;
   }
   const q=local(-camera.position.z,camera.position.x+portZ);
   if(!last||distance(q,last)>1.1)last=q;
   const d=distance(q,last);
   if(d>.512){
     if((Math.abs(q.x)>1.1||q.z>22.92)&&camera.position.y-sandY(q.x,q.z)<1.595){
       const m=marks[index++%marks.length],a=Math.atan2(q.x-last.x,q.z-last.z);
       const x=q.x+.104*m.side*cos(a),z=q.z-.104*m.side*sin(a);
       settle(m.g,x,z,.01);m.g.rotateY(a+.072*m.side);m.stamp=t;
     }
     last=q;
   }
   for(const m of marks){
     const age=t-m.stamp;
     m.g.visible=age>=0&&age<13;
     if(m.g.visible)m.g.scale.setScalar(1-smooth(8,13,age));
   }
 });
}
function shoreCrabs(p){
 // Small shore crabs side-step at the wash line. A close approach
 // sends them down the slope to shelter under the nearest ripple.
 for(const [home,side,n] of [[4.73,-1,0],[-4.32,-1,1],[8.32,1,2],[-11.81,1,3]]){
   const root=pivot(p),g=pivot(root),orange=metal(n%2?0xca4825:0xe7792d),brown=0x80301c;
   const moving=[pivot(g),pivot(g)],claws=[];
   ball(g,orange,0,.052,0,.083,.035,.064,14);
   ball(g,0xffba60,0,.037,.023,.071,.02,.045,11);
   for(const s of [-1,1]){
     rod(g,brown,[.032*s,.061,.036],[.032*s,.092,.046],.008);
     ball(g,0x182838,.032*s,.093,.046,.012,.012,.011,9);
     for(let j=0;j<4;j++){
       const z=.03-.024*j,leg=moving[(j+Number(s>0))%2],reach=.119-.003*(j-1)**2;
       rod(leg,orange,[s*.049,.043,z],[s*reach,.052,z*1.88],.009,.007,6);
       rod(leg,brown,[s*reach,.052,z*1.88],[s*(reach+.017),-.003,z*2.3],.007,.003,6);
     }
     const c=pivot(g,.053*s,.048,.026);
     rod(c,orange,[0,0,0],[s*.042,.014,.058],.013);
     ball(c,orange,s*.039,.024,.071,.025,.024,.031,9);
     for(let i=0;i<2;i++)rod(c,ivory,[s*.033,.017+.017*i,.086],[s*.017,.012+i*.03,.111],.011,.003,7);
     claws.push(c);
   }
   let alarm=0,then=0;
   motion((t,w,camera)=>{
     const site=grounds[5];
     root.visible=w?.clock!==undefined&&Math.hypot(camera.position.x+portZ-site.z,camera.position.z+site.x)<52;
     if(!root.visible){alarm=0;then=t;return}
     const q=local(-camera.position.z,camera.position.x+portZ);
     const time=t+n*4.3,u=home/20,base=sandPoint(u,.602*side);
     const close=Math.hypot(q.x-home,q.z-base[2])<2.3&&camera.position.y<4;
     alarm=lerp(alarm,+close,1-Math.exp(-clamp(t-then,0,.15)*(close?3.75:.96)));
     then=t;
     const pass=.5+.5*sin(1.13*time);
     const x=home+.92*(smooth(.064,.99,pass)-.5)+(n%2?-1:1)*.26*alarm;
     const z=sandPoint(x/20,side*(.597+.303*alarm+.021*sin(time*.73)))[2];
     settle(root,x,z,.007);
     g.rotation.y=(side===1?PI:0)+.12*sin(time*2.13);
     const hurry=Math.min(1,Math.abs(cos(1.13*time))+alarm);
     for(let i=0;i<2;i++){
       moving[i].position.y=hurry*Math.max(0,sin(t*23+PI*i))*.014;
       moving[i].rotation.y=hurry*.114*cos(t*23+i*PI);
       claws[i].rotation.x=-.25-.25*sin(3*time+2*i);
     }
   });
 }
 const rng=randomStream(8792);
 for(let i=0;i<68;i++){
   const t=rng(-.765,.765),h=rng(.466,.636),[x,y,z]=sandPoint(t,h*(i%2?1:-1));
   if(y<.056||Math.abs(x)<1.27)continue;
   const g=group(p);
   settle(g,x,z,.009);g.rotateY(rng(-PI,PI));g.scale.setScalar(rng(.65,1.39));
   const color=[0xf1dfc1,0xefaf77,0xfff6df,0xc47968,0xf3bca1][i%5];
   surface(g,color,12,4,(u,v)=>{
     const a=(u-.5)*2.01,r=.047*v;
     return [r*sin(a),.012*sin(PI*v)+.006*(1-v)+.002*cos(PI*12*u),r*cos(a)];
   },true);
 }
}

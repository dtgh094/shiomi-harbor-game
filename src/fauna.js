import {U} from './light.js';
import {T,V,PI,H,TAU,sin,cos,smooth,pulse,mod,lerp,randomStream,rock,paint,noShadow,metal,wood,stone,rod,disc,ring,box,ball,surface,tri,quad,path,group,pivot,motion} from './model.js';
import {watchAnimal} from './journal.js';
import {trip} from './angling.js';
import {grounds,footprint,portZ} from './chart.js';

const foam=paint(0xe2fff5,0,{layer:1,alpha:.67}),ink=0x192d38,white=0xfff9df;
const random=randomStream(31245);
function eyes(parent,x,y,z,r,iris=0x322e24){
 for(const s of [-1,1]){
   ball(parent,iris,x,y,s*z,r,r*1.12,r*.58,12);
   ball(parent,0x132431,x+.045*r,y,s*(z+r*.33),r*.74,r*.91,r*.41,12);
   ball(parent,0xfffdf4,x+.38*r,y+.44*r,s*(z+r*.63),r*.28);
 }
}
// The caps sit on a rough, flared rock skirt, not a floating plane.
function shelf(p,x,z,r,y){
 const g=group(p,x,0,z);
 footprint(g,0,0,r*1.08,'rock',y+.35);
 const edge=a=>r*(1+.051*cos(6*a)+.068*sin(3*a));
 surface(g,stone(0x7e8781),32,7,(u,v)=>{
   const a=TAU*u,m=edge(a)*(1+v*.51);
   return [m*cos(a),y-(y+1.5)*v+.097*sin(8*a)*v,m*sin(a)*.71];
 },true);
 surface(g,stone(0x8f9187),32,4,(u,v)=>{
   const a=TAU*u,m=edge(a)*v;return [m*cos(a),y+.008*(1-v),m*sin(a)*.71];
 });
 for(let i=0;i<64;i++){
   const a=i*2.4,d=edge(a),s=random(.034,.205);
   rock(g,stone([0x637275,0x787563,0xacb192][i%3]),d*cos(a),y-s*.31,d*.71*sin(a),s*1.77,s*.65,s*1.21,0,.21,a,.08);
 }
 for(let i=0;i<4;i++)ring(g,foam,0,.042+i*.006,0,r*(1.14+i*.079),.014,H,i*1.46,0,28,4,1.76).scale.y*=.76;
 return group(g,0,y,0);
}
function seal(p,x,z,yaw,size,pup){
 const g=pivot(p,x,0,z,yaw);g.scale.setScalar(size);
 const skin=pup?0xe3d8b7:0x91a5a8,belly=pup?0xfff3d5:0xc8d5cc,spots=pup?0xc8b793:0x526972;
 const body=pivot(g,0,-.028,0),head=pivot(g,.461,.378,0),hind=pivot(g,-.64,.122,0);
 ball(body,skin,.475,.195,0,.197,.243,.195,17);
 ball(body,belly,.517,.128,0,.114,.132,.135,14);
 const profile=(u,a,k=1)=>{
   const r=(.059+.241*sin(PI*u**1.54)**.59)*k;
   return [-.774+1.39*u,r*(1+cos(a))+.133*u**4,r*sin(a)];
 };
 surface(body,skin,33,24,(u,v)=>profile(u,(2*v-1)*PI*.661));
 surface(body,belly,33,12,(u,v)=>profile(u,PI*(.661+.678*v)));
 for(let j=0;j<(pup?28:112);j++){
   const u=random(.11,.88),a=random(-1.59,1.59),r=random(.009,.03);
   surface(body,j%4?spots:belly,6,2,(v,t)=>{
     const f=r*Math.sqrt(t);
     return profile(u+f*cos(TAU*v),a+3.68*f*sin(TAU*v),1.012);
   });
 }
 for(const s of [-1,1]){
   ball(hind,spots,-.193,-.011,.079*s,.235,.054,.078,13,.035,.256*s);
   const arm=pivot(g,.312,.171,.219*s);
   ball(arm,spots,-.134,-.043,s*.082,.217,.048,.084,16,.08,.453*s,.31);
   for(let i=-2;i<=2;i++)rod(arm,0x445964,[-.206,-.059,s*(.111+.021*i)],[-.303-i*.009,-.091,s*(.16+.026*i)],.008,.002);
   motion(t=>{arm.rotation.x=s*.04*sin(1.62*t+z);arm.rotation.z=.04+.09*sin(t*1.23+z)});
   ball(head,belly,.216,.016,s*.064,.082,.064,.075,14);
   ball(head,ink,.285,.047,s*.023,.014,.021,.012,10,0,0,-.38);
   for(let k=0;k<6;k++)path(head,0xf2efe1,[[.259,.026-.008*k,s*.105],[.29,.045-.017*k,s*.168],[.298-.013*k,.055-.022*k,s*(.22+.02*sin(k))]],.0025,4);
 }
 ball(head,skin,-.015,-.063,0,.192,.242,.203,17,0,0,-.134);
 ball(head,skin,.019,.051,0,.247,.226,.227,22);
 ball(head,belly,.157,-.025,0,.118,.083,.142,16);
 eyes(head,.144,.11,.168,.036);
 for(const s of [-1,1])path(head,ink,[[.28,.005,0],[.279,-.017,s*.035],[.251,-.028,s*.071]],.0037);
 motion(t=>{
   const a=t+z*3.71,look=pulse(mod(a,9.62),.4,2.05,5.71,7.18);
   body.scale.y=1+.021*cos(2.6*a);head.position.y=.309+.15*look+.008*cos(2.6*a);
   head.rotation.set(.075*sin(a),.282*sin(.92*a)+look*.239,-.132+.32*look+.047*sin(3.2*a),'YXZ');
   hind.rotation.z=.041-.156*pulse(mod(a,7.31),1.3,1.61,1.84,2.37);
 });
 watchAnimal(1,g,.361,.82*size);
}
function seals(p){
 const rock=shelf(p,-13.82,13.96,1.85,.474);
 seal(rock,-.392,-.193,-.281,1,false);
 seal(rock,.875,.187,2.56,.621,true);
}

function birdFeet(p,y,c){
 for(const s of [-1,1]){
   const x=s*.057,z=s*.055,knee=[x-.059,y*.55,z];
   rod(p,c,[x+.026,y,z],knee,.018,.012);ball(p,c,...knee,.019);
   rod(p,c,knee,[x,.014,z],.012,.008);
   for(const j of [-1,0,1])rod(p,c,[x,.014,z],[x+.106,.009,z+j*.053],.008,.004,5);
   rod(p,c,[x,.014,z],[x-.056,.01,z],.009,.004);
 }
}
function egret(p){
 const shore=shelf(p,4.76,14.99,.712,.115);
 const g=pivot(shore,.319,-.001,-.215,.81);
 watchAnimal(2,g,.53,.61);
 const plume=0xfffcef,silver=0xdae3e0;
 birdFeet(g,.419,0x384e47);
 ball(g,white,-.036,.477,0,.267,.146,.118,21,0,0,.137);
 for(const s of [-1,1]){
   ball(g,plume,-.052,.51,s*.074,.223,.113,.072,17,0,0,.136);
   for(let j=0;j<7;j++)ball(g,j%2?plume:silver,-.204+j*.022,.488-.014*j,s*(.048+.013*j),.171,.024,.019,10,0,-s*.094,.196);
   for(let j=0;j<3;j++)path(g,plume,[[-.08,.603,s*.044],[-.29,.533+.024*j,s*(.061-.013*j)],[-.417,.37+.039*j,s*.052]],.005,4);
 }
 const neck=pivot(g,.127,.532,0);
 path(neck,plume,[[0,0,0],[.077,.103,0],[.028,.236,0],[.062,.316,0],[.165,.392,0]],.047,10,26);
 ball(neck,plume,.028,.016,0,.089,.128,.089,16,0,0,-.35);
 const head=pivot(neck,.176,.39,0);
 ball(head,plume,0,0,0,.101,.071,.068,18);
 for(let j=0;j<3;j++)path(head,silver,[[.028,.046,0],[-.083,.053,.011*j],[-.207,.015-.013*j,.015*j]],.004,4);
 rod(head,0xf7af2e,[.061,.008,0],[.338,-.024,0],.029,.003,7);
 rod(head,0x714027,[.064,-.008,0],[.337,-.024,0],.014,.001,7);
 eyes(head,.044,.018,.057,.017,0xe99a1c);
 const wake=pivot(g,.523,-.085,0);
 for(let i=0;i<2;i++)ring(wake,foam,0,.011*i,0,.22+.1*i,.009,H);
 motion(t=>{
   const d=mod(t+.7,8.41),watch=pulse(d,.5,2.7,3.98,5.89),strike=pulse(d,3.58,3.84,4.15,4.87);
   neck.rotation.z=-.11+.077*sin(1.74*t)-.433*watch-1.1*strike;
   neck.rotation.y=.164*sin(1.21*t)*(1-watch);
   head.rotation.z=-.066-.021*sin(3*t)+.208*strike;
   const front=smooth(3.78,5.03,d);
   wake.visible=d>3.78&&d<5.03;wake.scale.setScalar(.41+2.83*front);
   wake.position.y=-.085-.074*front;
 });
}
function cormorant(p){
 // The end of a tied bamboo rack, just outside the fish pens.
 const pole=group(p,3.042,0,18.558,-.27);
 footprint(pole,0,0,.235,'dock',2.45);
 disc(pole,wood(0x876346),0,.016,0,.112,2.966,13);
 disc(pole,wood(0xc69764),0,1.507,0,.158,.081,14);
 for(let j=0;j<5;j++)ring(pole,0xd7a860,0,1.135+.047*j,0,.113,.023,H);
 const g=pivot(pole,0,1.55,0,1.56);
 watchAnimal(3,g,.41,.804);
 const down=0x263b45,dark=0x20303a,blue=0x355662;
 birdFeet(g,.189,dark);
 ball(g,down,0,.286,0,.266,.145,.13,18,0,0,.627);
 for(let i=-4;i<=4;i++)ball(g,i%2?dark:blue,-.277,.088,i*.02,.185,.012,.026,10,0,.081*i,.42);
 const neck=pivot(g,.111,.34,0);
 path(neck,down,[[0,0,0],[.088,.18,0],[.099,.264,0],[.155,.334,0]],.063,11,21);
 ball(neck,ink,.16,.329,0,.104,.083,.077,15,0,0,-.02);
 ball(neck,0xf2a036,.212,.302,0,.083,.046,.061,12);
 ball(neck,white,.184,.264,0,.053,.032,.063,10);
 rod(neck,0xc9b387,[.222,.329,0],[.384,.329,0],.03,.013);
 rod(neck,ink,[.379,.33,0],[.386,.304,0],.014,.003);
 eyes(neck,.201,.347,.065,.015,0x46b2ae);
 for(const s of [-1,1]){
   const shoulder=pivot(g,.062,.385,s*.082);
   const palm=pivot(shoulder,-.024,0,s*.351);
   ball(shoulder,down,-.044,0,s*.166,.161,.058,.241,15);
   for(let j=0;j<7;j++)ball(shoulder,j%2?blue:down,-.112-.009*j,.01,s*j*.054,.155,.018,.047,10,0,-.18*s);
   ball(palm,dark,.021,0,s*.123,.105,.035,.181);
   for(let j=0;j<11;j++){
     const u=j/10;
     ball(palm,j%2?down:blue,-.152+.165*u,.011,s*(.042+.298*u),.181-.026*u,.019,.036,12,0,s*(.368+.714*u));
     rod(palm,dark,[.037,.018,.194*s],[-.255+.281*u,.024,s*(.12+.32*u)],.005,.0025,4);
   }
   motion(t=>{
     const flap=pulse(mod(t+.4,11),1,1.8,2.67,3.6)*sin(t*8.3);
     shoulder.rotation.x=-s*(.344+.065*sin(t*2.36)+.36*flap);
     palm.rotation.x=s*(.616+.061*sin(t*2.48)-.26*flap);
   });
 }
 motion(t=>{neck.rotation.y=.593*sin(t*1.16)+.163*sin(t*2.37);neck.rotation.z=.161+.14*cos(.866*t)});
}

function turtle(p){
 // Sample the sandbar's own parabolic cross-section for the nest slope.
 const u=-.376,k=-.679,r=Math.sqrt(1-u*u),x=u*20;
 const z=26-10*u*u+6.57*k*r,y=1.61*r-(2.68+1.38*(1-r))*k*k;
 const slope=group(p,x,y+.062,z);
 slope.rotation.set(-Math.atan2(-2*k*(2.68+1.38*(1-r)),6.57*r),0,-.106);
 const g=pivot(slope,0,0,0,.382);
 watchAnimal(5,g,.239,.71);
 const olive=0x918749,edge=0xe4b764,skin=0x896d3b,brown=0x563f2c;
 const shell=pivot(g,0,.095,0);
 const dome=(a,v,bias=0)=>{
   const radius=sin(v*H),t=radius*cos(a);
   return [t*.628,.31*cos(v*H)+bias-.029*t*t,.47*radius*sin(a)*(1+.075*t)];
 };
 ball(shell,edge,.025,-.039,0,.631,.118,.46,23);
 surface(shell,brown,56,16,(u,v)=>dome(TAU*u,v));
 for(let row=0;row<3;row++){
   const n=[6,12,25][row],levels=[.055,.419,.783,1];
   for(let j=0;j<n;j++){
     const a=TAU*(j+row*.25)/n,b=TAU/n;
     surface(shell,[0x8f5a35,0xaf733d,0x845732,0xa06434][(j+row)%4],7,6,(s,t)=>{
       const u=.026+.948*s,v=lerp(levels[row]+.009,levels[row+1]-.009,t);
       const contour=.018*cos(u*TAU);
       return dome(a+b*(u+.081*sin(PI*t)),v+sin(PI*v)*contour,.014+.014*sin(s*PI)*sin(t*PI));
     });
   }
 }
 const neck=pivot(g,.488,.114,0);
 ball(neck,olive,.098,.014,0,.197,.109,.117,16);
 ball(neck,skin,.252,.047,0,.168,.131,.136,16);
 ball(neck,edge,.29,-.008,0,.134,.069,.103,14);
 eyes(neck,.31,.079,.117,.03);
 for(const s of [-1,1]){
   path(neck,brown,[[.414,.022,0],[.371,.019,s*.071],[.333,.026,s*.097]],.005,5);
   for(let j=0;j<7;j++)ball(neck,brown,.187+.066*cos(j*2.41),.06+.062*sin(j*2.41),s*.111,.024,.017,.008,7);
   const flipper=pivot(g,.327,.072,s*.27);
   ball(flipper,olive,-.077,-.017,s*.256,.137,.057,.386,14,0,-.36*s);
   for(let j=0;j<25;j++){
     const d=random(.041,.549),q=random(-.081,.081);
     ball(flipper,j%3?skin:edge,.038+q-d*.385,.029-.31*q*q-.311*(d-.272)**2,s*d,.022,.008,.031,7,0,-.39*s);
   }
   ball(g,olive,-.516,.069,s*.269,.193,.055,.101,14,0,.43*s);
   motion(t=>{flipper.rotation.y=-s*(.076+.23*sin(t*.85+s));flipper.rotation.x=-s*(.037+.089*sin(t*.85+s))});
 }
 motion(t=>{
   const breathe=.5+.5*sin(.81*t);
   shell.scale.y=.98+.04*breathe;neck.position.y=.105+.097*breathe;
   neck.rotation.set(.052*cos(t),.244*sin(.61*t),-.192+.31*breathe);
 });
}

export function seaLife(root){
 for(const [i,build] of [[1,seals],[2,egret],[3,cormorant],[5,turtle],[6,dolphins],[7,whale]]){
   const {x,z,yaw}=grounds[i],p=pivot(root,x,0,z,yaw);
   // Cull whole colonies outside photographic range. Keep time absolute
   // so the cetaceans resume on the right part of their dive.
   motion((t,w,camera)=>{
     const eye=camera.position;
     p.visible=Math.hypot(eye.x+portZ-z,eye.z+x,eye.y)<164;
   });
   build(p);
 }
}

// The spine runs along local +X. Sample Catmull-Rom sections along the
// back and belly so the flukes join the caudal peduncle without a seam.
function marineBody(parent,large){
 const spine=large?
 [[-1.22,.054,-.041,.056],[-1.09,.091,-.017,.085],[-.83,.171,.018,.114],[-.56,.202,.052,.17],[-.18,.229,.069,.228],[.21,.249,.062,.242],[.52,.221,.046,.236],[.83,.157,.031,.192],[1,.111,.017,.117],[1.097,.059,.038,.063],[1.109,.005,.041,.008]]:
 [[-1.134,.053,-.019,.053],[-.971,.066,-.005,.051],[-.71,.106,.034,.083],[-.46,.157,.065,.136],[-.21,.199,.077,.18],[.148,.232,.084,.21],[.458,.209,.098,.19],[.675,.166,.099,.158],[.814,.115,.089,.123],[.873,.063,.039,.092],[.94,.043,.012,.078],[1.083,.037,.005,.054],[1.129,.012,.005,.026]];
 function point(u,theta,lift=0){
   const n=spine.length-1,t=u*n,i=Math.min(Math.floor(t),n-1),a=t-i;
   const [x,r,y,z]=spine[i].map((b,j)=>{
     const prev=spine[Math.max(0,i-1)][j],c=spine[i+1][j],next=spine[Math.min(i+2,n)][j];
     return b+.5*a*((c-prev)+a*((2*prev-5*b+4*c-next)+a*(3*(b-c)+next-prev)));
   });
   return [x,y+(r+lift)*cos(theta),sin(theta)*(z+lift)];
 }
 const back=large?0x213343:0x34596b,side=large?0x304659:0x789eac;
 for(let s of [-1,1]){
   function band(u,i){
     if(i===0)return 0;
     if(i===1)return 1.04+.29*cos((u-.31)*6.28)+.2*large;
     if(i===2)return 1.95+.16*sin(10*u)+.26*large;
     return PI;
   }
   for(let i=0;i<3;i++)surface(parent,[back,side,large?0x9daeb3:0xd6ece3][i],64,9,
     (u,v)=>point(u,s*lerp(band(u,i),band(u,i+1),v)));
   path(parent,ink,large?[[1.09,.018,.062*s],[.989,-.001,s*.116],[.781,-.022,s*.2],[.612,-.018,s*.216]]:[[1.117,.003,s*.034],[1.018,0,.068*s],[.898,-.006,.087*s],[.816,.012,.091*s],[.771,.048,.13*s]],.006,4,14);
   const fin=group(parent,large?.495:.348,-.012,s*(large?.179:.153));
   fin.rotation.set(s*.57,s*.363,.197);
   surface(fin,large?0xd2e6e2:back,18,12,(u,v)=>{
     const r=(large?.094:.086)*(.28+sin(PI*(.12+.88*u))**.89)*(1-.36*u);
     return [-u*(large?.43:.30)-.098*u*u+r*cos(TAU*v),.24*r*sin(TAU*v)-.034*u,s*(large?.628:.259)*u];
   });
   if(large){
     for(let j=0;j<11;j++){
       const [x,y,z]=point(.69+j*.025,s*(j%2?.68:.95),.004);
       ball(parent,0x4c606b,x,y,z,.014,.018,.011,8);
     }
     for(let j=0;j<8;j++)path(parent,0x798e94,Array.from({length:12},(_,l)=>point(.47+.039*l,s*(2.31+.107*j),.003)),.003,4,17);
   }
 }
 const finX=large?-.52:-.12;
 surface(parent,back,14,12,(u,v)=>{
   const phi=TAU*v,a=(.179-.15*u)*(large?.67:1),k=large?.49:1;
   return [finX-.22*u+.056*sin(u*PI)+a*cos(phi),.222+u*.327*k,k*.041*(1-.94*u)*sin(phi)];
 });
 eyes(parent,large?.587:.72,large?.005:.081,large?.221:.144,large?.014:.024,0x23313a);
 ball(parent,side,large?1.09:1.119,large?.038:.005,0,large?.024:.019,large?.047:.015,large?.06:.033);
 const tail=pivot(parent,large?-1.18:-1.09,large?-.04:-.018,0);
 for(const s of [-1,1]){
   surface(tail,back,24,10,(u,v)=>{
     const w=.156*(.77+.39*sin(PI*u))*(1-u**2.7);
     return [-.031-.257*u*u+w*cos(TAU*v),.039*sin(TAU*v)*(1-u)+.057*u*u,s*(large?.545:.342)*u];
   });
 }
 // Bend both the tail attachment and the last body sections around
 // the same moving centreline. Keep head and flipper vertices rigid.
 let cache;
 const x0=tail.position.x,y0=tail.position.y;
 return (flex,tilt)=>{
   if(!cache)cache=parent.children.filter(m=>m.isMesh).map(m=>{
     const {position:v,normal:n}=m.geometry.attributes,ids=[];
     const p=v.array.slice(),q=n.array.slice();
     for(let i=0;i<v.count;i++)if(p[i*3]<-.18)ids.push(i*3);
     return {v,n,p,q,ids};
   });
   for(const {v,n,p,q,ids} of cache){
     for(const j of ids){
       const arm=p[j]+.18,dy=2*arm*flex;
       v.array[j+1]=p[j+1]+arm*arm*flex;
       n.array[j]=q[j]-dy*q[j+1];
     }
     v.needsUpdate=n.needsUpdate=true;
   }
   tail.position.y=y0+(x0+.18)**2*flex;
   tail.rotation.z=2*(x0+.18)*flex+tilt;
 };
}
function spray(p,n,size,spread,colour=foam){
 const parts=[];
 for(let i=0;i<n;i++){
   const g=pivot(p),r=size*random(.45,1.25);
   const a=i*2.4,gain=random(.57,1.19);
   ball(g,colour,0,0,0,r,.16*size+1.5*r,r,6);
   parts.push({g,a,gain,delay:random(0,.35)});
 }
 return age=>{
   for(const {g,a,gain,delay} of parts){
     const t=(age-delay)/(gain*.86);
     g.visible=t>0&&t<1;
     if(!g.visible)continue;
     g.position.set(cos(a)*spread*t,4*t*(1-t)*gain,sin(a)*spread*t*.51);
     g.scale.setScalar(.35+sin(PI*t)*.71);
   }
 };
}
function ripple(p,r,n){
 const rings=[];
 for(let i=0;i<n;i++){
   const g=pivot(p,0,.035,0);
   for(let j=0;j<7;j++)ring(g,foam,0,0,0,r,.021*r,H,j*TAU/7,0,12,4,random(.37,.78));
   rings.push(g);
 }
 return t=>{
   for(let j=0;j<rings.length;j++){
     const f=t-.153*j,g=rings[j];g.visible=f>=0&&f<1;
     if(g.visible){
       g.position.y=.038-.104*f*f*f;
       g.scale.set(1+1.88*f,1-f,.54+.77*f);
     }
   }
 };
}

// Keep the route a few metres below the hull if the player steers through
// it. The visible arc is ballistic and the long submerged return is smooth.
function clearance(g,r){
 if(!trip.sailing)return 0;
 const pose=V(trip.x,0,trip.z);
 const site=grounds[g.site];
 const ax=pose.x-site.x,az=pose.z-site.z;
 const dx=ax*cos(site.yaw)-az*sin(site.yaw)-g.position.x;
 const dz=ax*sin(site.yaw)+az*cos(site.yaw)-g.position.z;
 return 1-smooth(r,r+3,Math.hypot(dx,dz));
}
function dolphins(p){
 for(let i=0;i<3;i++){
   const pod=pivot(p),tail=marineBody(pod,false);
   const k=[1,.84,.78][i];pod.scale.setScalar(k);
   const sign=i===2?-1:1,shift=[.17,-.87,1.72][i];
   const z=[16,18.31,13.72][i],height=[1.42,.87,1.1][i];
   const animal=watchAnimal(6,pod,.039,1.018*k);
   pod.site=6;
   const cycle=8.61,angular=TAU/cycle,flight=Math.sqrt(height/4.905);
   const trails=[-1,1].map(s=>{
     const a=angular*s*flight;
     const x=sign*6.4*sin(a)+shift,b=z+.85*(1-cos(a));
     return {wake:ripple(group(p,x,0,b),.486,3),splash:spray(group(p,x,0,b),17,.047,1.16),s};
   });
   const drops=Array.from({length:13},(_,j)=>{
     const b=pivot(p);
     ball(b,foam,0,0,0,.016,.039,.021,6);
     return {b,age:j*.052,v:random(-.44,.44),s:random(.5,1.07)};
   });
   motion(t=>{
     const u=mod(t+cycle*.5-3.33-i*2.38,cycle)-cycle*.5,a=angular*u;
     const y=height-4.905*u*u;
     const dive=-2.14-.42*cos(a);
     const blend=smooth(dive-.81,dive+.81,y);
     pod.position.set(shift+sign*6.4*sin(a),lerp(dive,y,blend),z+.85*(1-cos(a)));
     const avoid=clearance(pod,2.39);
     pod.position.y-=4.2*avoid;
     pod.rotation.set(.163*cos(a*2),Math.atan2(-.85*sin(a),sign*6.4*cos(a)),
       Math.atan2(-9.81*u,4.67)*blend+.041*sin(4*t),'YXZ');
     tail(.083*sin(7.1*t+i)-.192*blend,.155*sin(6.8*t+i));
     animal.awake=pod.position.y>-.069;
     for(const {b,age,v,s} of drops){
       const t0=u-age,h=height-4.905*t0*t0;
       const y=h-.092-4.905*age*age+v*age;
       b.visible=avoid<.05&&t0> -flight&&y>0;
       if(!b.visible)continue;
       b.position.set(shift+sign*(6.4*sin(angular*t0)-1.01+.78*age),y,z+.81*(1-cos(a))+v);
       b.scale.setScalar(s);b.rotation.z=-.409*sign;
     }
     for(const {s,wake,splash} of trails){
       const since=u-s*flight;
       const age=avoid>.15?-2:since;
       wake((age+.31)/1.44);splash(age+.086);
     }
   });
 }
}
function whale(p){
 const g=pivot(p),tail=marineBody(g,true);
 g.scale.setScalar(4.59);
 const animal=watchAnimal(7,g,.188,4.43);g.site=7;
 for(let s of [-1,1])ball(g,ink,.448,.289,.025*s,.048,.009,.013,12,0,0,-.156);
 const mist=pivot(p),ageToken=exhale(mist);
 const roll=pivot(p),wake=ripple(roll,1.741,4),plume=pivot(p);
 const splashes=spray(plume,28,.093,2.64);
 motion(t=>{
   const u=mod(t,20.4),a=TAU*u/20.4;
   const up=pulse(u,.28,2.3,10.8,15.1),sound=pulse(u,8.69,12.87,13.45,15.64);
   const pitch=.14*sin(a+.47)-sound*.715;
   const yaw=.284*sin(a*2.1);
   g.position.set(-5.62*cos(a+.28),-5.33+up*5.241-.406*sound,14.08+1.27*sin(a));
   const shy=clearance(g,5.9);g.position.y-=6.3*shy;
   g.rotation.set(.026*sin(t*1.5),yaw,pitch,'YXZ');
   tail(.041*sin(t*1.86)+.082*sound,-sound*.07);
   animal.awake=g.position.y> -1.45||sound>.71&&shy<.1;
   const blow=V(.463,.29,0).applyQuaternion(g.quaternion).multiplyScalar(4.59);
   mist.position.copy(g.position).add(blow);
   const age=u-2.31;
   mist.visible=age>0&&age<3.11&&shy<.073;
   ageToken.value=age;
   const fluke=V(-1.224,-.046,0).applyQuaternion(g.quaternion).multiplyScalar(4.59);
   plume.position.copy(g.position).add(fluke);plume.position.y=0;
   splashes(shy<.16?u-13.64:-1);
   roll.position.set(g.position.x,0,g.position.z);roll.rotation.y=yaw;
   wake(shy>.15?-1:mod(u-1.51,4)/3.4);
 });
}

// Fine condensed breath, followed by lower, falling water droplets.
function exhale(parent){
 const geo=new T.BufferGeometry(),age={value:0},n=410;
 const seed=new Float32Array(n*4);
 for(let i=0;i<seed.length;i++)seed[i]=random();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));
 geo.setAttribute('seed',new T.BufferAttribute(seed,4));
 const material=new T.ShaderMaterial({
  uniforms:{age,resolution:U.resolution,solar:U.solar},transparent:true,depthWrite:false,
  vertexShader:`
    attribute vec4 seed;
    uniform vec2 resolution;
    uniform float age;
    varying float strength;
    void main(){
      float t=max(0.,age-seed.z*1.25);
      float a=6.283185*seed.x,r=.058+t*seed.y*.85;
      bool spray=seed.w<.44;
      float h=spray?t*(4.2+3.42*seed.w*2.-4.86*t):(1.-exp(-2.02*t))*(2.21+2.58*seed.w);
      vec3 p=vec3(r*cos(a)+.49*t*t,h,r*sin(a));
      float f=t/(spray?1.57:1.65);
      strength=smoothstep(.0,.09,t)*(1.-smoothstep(.27,1.,f))*(spray?.74:.11)*step(0.,h);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      float width=spray?.013+.023*seed.y:.26+.91*t;
      gl_PointSize=clamp(width*resolution.y*projectionMatrix[1][1]/max(.1,-mv.z),1.,104.);
    }`,
  fragmentShader:`
    varying float strength;
    uniform vec3 solar;
    void main(){
      vec2 c=gl_PointCoord*2.-1.;
      float k=1.-smoothstep(.04,1.,length(c));
      gl_FragColor=vec4(mix(vec3(.578,.826,1.),vec3(.94,1.,1.),solar.x),k*strength);
    }`
 });
 const cloud=new T.Points(geo,material);
 cloud.layers.set(2);cloud.frustumCulled=false;cloud.renderOrder=4;parent.add(cloud);
 return age;
}

// Furniture and small fittings shared by the three cottages.
import {V,C,H,PI,TAU,cos,sin,mod,randomStream,group,pivot,motion,box,round,disc,cyl,rod,path,rect,ball,ring,paint,lit,metal,wood,surface} from './model.js';
import {calendar,dial,harborPrint,blueCloth} from './homeart.js';

export const oak=wood(0xb3733e),cedar=wood(0x814b32),dark=wood(0x58362b),maple=wood(0xd19a5b);
export const brass=metal(0xcf9443),glaze=0xffffdf,steel=metal(0xcedddd),iron=metal(0x354455);
export function shadow(g,x,y,z,w,d,alpha=.21){
 // V is the distance from the point of contact. A single translucent
 // fan fades to the underlying surface without concentric outlines.
 surface(g,paint(0x431d17,32,{alpha:alpha*1.55,layer:1}),22,1,(u,v)=>
   [x+w*v*cos(TAU*u),y+.0013,z+d*v*sin(TAU*u)]);
}
export function floorBoards(p,b){
 const w=b.w-.207,d=b.d-.207,n=Math.round(d/.146),width=d/n;
 const rand=randomStream(9551);
 box(p,dark,0,-.009,0,w,.012,d);
 for(let i=0;i<n;i++){
   const join=w*rand(-.367,.36);
   for(let s of [-1,1]){
     const edge=w*s*.5;
     box(p,[oak,maple,wood(0xc58a54),wood(0xd89e66)][Math.floor(rand(0,4))],(join+edge)*.5,-.008,(i+.5)*width-d*.5,Math.abs(edge-join)-.0018,.016,width-.0014);
   }
 }
}
export function slippers(p,x,z,yaw,ink=0x318492){
 const g=group(p,x,0,z,yaw);
 for(let s of [-1,1]){
   const q=group(g,s*.063,0,s*.015,s*.075);
   shadow(q,0,0,0,.065,.144);
   round(q,0x805343,0,.012,0,.108,.024,.247,.011);
   round(q,0xf3db9a,0,.025,0,.1,.011,.234,.004);
   surface(q,ink,14,6,(u,v)=>{
     const a=PI*u;
     return [.055*cos(a),.022+(.048-.029*v)*sin(a),.003+.099*v+.015*sin(a)*v];
   });
   path(q,glaze,Array.from({length:11},(_,i)=>[.055*cos(i*PI/10),.022+.048*sin(i*PI/10),.002]),.0038,5,14);
 }
}
export function table(p,x,z,w,d,h,mat=maple){
 const g=group(p,x,0,z);
 round(g,mat,0,h-.021,0,w,.042,d,.008);
 for(let s of [-1,1]){
   box(g,oak,s*(w/2-.054),h-.067,0,.041,.072,d-.086);
   box(g,oak,0,h-.067,s*(d/2-.053),w-.109,.077,.038);
   for(let j of [-1,1]){
     const x=s*(w/2-.057),z=j*(d/2-.056);
     box(g,mat,x,(h-.035)*.5,z,.049,h-.035,.049);
     shadow(g,x,0,z,.047,.042);
   }
 }
 return g;
}
export function drawer(p,x,y,z,w,h,front=oak){
 box(p,dark,x,y,z-.022,w,h,.033);
 box(p,front,x,y,z,w-.007,h-.008,.023);
 disc(p,brass,x,y,z+.015,.019,.014,14,H);
 ball(p,metal(0x604736),x,y,z+.031,.014,.014,.014,10);
}
export function books(p,x,y,z,count,seed=401,height=.244){
 const rng=randomStream(seed),colors=[0x31767a,0x224661,0xb55532,0xffdc8f,0xb13d39,0x5b9783,0xf2dfad,0x428398];
 let left=x;
 for(let i=0;i<count;i++){
   const w=rng(.025,.054),h=rng(.74,1.112)*height,d=h*.715,c=colors[Math.floor(rng(0,8))],zz=z+rng(-.017,.006);
   const g=group(p,left+w/2,y,zz);
   box(g,c,0,h*.5,-d*.5,w,h,d);
   box(g,0xffedc5,0,h-.005,-d*.5-.003,w-.006,.008,d-.012);
   box(g,i%3?0xffe4aa:0x2c4c54,0,h*.68,.001,w*.637,h*.362,.004);
   for(let j=0;j<3;j++)box(g,i%3?0x305154:0xfce5bc,0,h*(.6+.076*j),.004,w*.337,.005,.003);
   for(const v of [.123,.162])box(g,brass,0,h*v,0,w,.005,.004);
   left+=w+.001;
 }
 return left;
}
export function pot(p,x,y,z,r=.107,h=.194,ink=0x248278){
 const g=group(p,x,y,z);
 shadow(g,0,0,0,r*1.12,r);
 cyl(g,ink,0,h*.5,0,r,r*.734,h,18);
 ring(g,ink,0,h,0,r*.97,.089*r,H);
 disc(g,0x503927,0,h,0,r*.91,.009,16);
 for(let j=0;j<12;j++){
   const a=j*2.399,L=r*(1.13+.57*cos(a*3)),Y=h+r*(1+.61*sin(a*2.9));
   const tip=[cos(a)*L,Y,sin(a)*L];
   rod(g,0x3e854d,[0,h,0],tip,r*.019,r*.018,6);
   const q=group(g,...tip,-a);
   q.rotation.z=.23+.52*sin(j*4.2);
   surface(q,[0x79ae55,0x488853,0x4eae83,0x2d7557][j%4],6,4,(u,v)=>[u*r*1.1,r*(.32*sin(u*3.3)-.726*u*u-.236*Math.abs(v-.5)),(v-.5)*r*.774*sin(PI*u)**.736]);
 }
 return g;
}
export function clock(p,x,y,z,r=.152){
 const g=group(p,x,y,z);
 disc(g,dark,0,0,.028,r,.058,36,H);
 ring(g,brass,0,0,.056,r*.932,.009,0,0,0,36,6);
 rect(g,dial(),0,0,.058,1.84*r,1.84*r);
 for(let i=0;i<3;i++){
   const a=pivot(g,0,0,.064+.004*i),h=[.49,.69,.84][i]*r;
   a.name=['Hour','Minute','Second'][i]+' hand';
   box(a,i===2?0xc34323:0x332e29,0,h*.405,0,[.012,.009,.004][i],h,.003);
   motion((t,w)=>{
     const sec=w?.clock??(16*3600+27*60+13+Math.floor(t));
     a.rotation.z=-TAU*mod(sec,[43200,3600,60][i])/[43200,3600,60][i];
   });
 }
 disc(g,brass,0,0,.078,.011,.012,12,H);
}
export function july(p,x,y,z,w=.242){
 const f=group(p,x,y,z),h=w*359/263;
 box(f,0xe6d9ba,0,0,.013,w,h,.018);
 rect(f,calendar(),0,0,.023,w,h);
 box(f,metal(0x636459),0,h/2,.02,w+.008,.021,.017);
 path(f,0x785d39,[[-.047,h/2,.017],[0,h/2+.043,.009],[.047,h/2,.017]],.0024,4);
 disc(f,C.iron,0,h/2+.043,.011,.007,.019,9,H);
}
export function printFrame(p,x,y,z,w=.72){
 const g=group(p,x,y,z),h=w*.6168;
 box(g,dark,0,0,.019,w+.113,h+.113,.039);
 box(g,glaze,0,0,.041,w+.073,h+.074,.009);
 rect(g,harborPrint(),0,0,.047,w,h);
}
export function pendant(p,x,z,top,low,r,tone,paper=false){
 const g=group(p,x,low,z);
 disc(g,iron,0,top-low-.024,0,.064,.066,16);
 rod(g,0x36342c,[0,.07,0],[0,top-low,0],.006);
 if(paper){
   ball(g,lit(0xffdfa0),0,0,0,r,.164,r,27);
   for(let j=-5;j<=5;j++){
     const y=j*.028,v=Math.sqrt(1-(y/.164)**2);
     ring(g,0xd99044,0,y,0,v*r,.003,H,0,0,30,5);
   }
   for(let s of [-1,1])disc(g,dark,0,s*.158,0,.064,.019,15);
 }else{
   cyl(g,metal(tone),0,.037,0,.043,r,.132,26,0,0,0,true);
   disc(g,lit(0xffefa5),0,-.024,0,r*.966,.007,26);
   ring(g,metal(tone),0,-.029,0,r,.008,H,0,0,32);
   ball(g,lit(0xffe9b4),0,-.033,0,.053,.064,.053,14);
   disc(g,brass,0,.113,0,.042,.043,14);
 }
}
export function plate(p,x,y,z,r,tone=glaze){
 const g=group(p,x,y,z);
 shadow(g,0,0,0,r*1.023,r);
 cyl(g,tone,0,.012,0,r,r*.673,.022,28);
 ring(g,tone,0,.023,0,r*.977,.0038,H,0,0,30,5);
 ring(g,0x337080,0,.0235,0,r*.84,.0024,H,0,0,30,5);
 return g;
}
export function citrus(p,x,y,z,a=0,r=.038){
 const g=group(p,x,y,z,a);
 ball(g,0xff9521,0,0,0,r,r*.881,r,14);
 disc(g,0x778c39,0,r*.89,0,.006,.005,7);
 ball(g,0x4f8a43,r*.47,r*.945,0,r*.58,.0039,.009,9,0,.212,.21);
}
export function bowl(p,x,y,z,r=.067,col=glaze){
 const g=group(p,x,y,z);
 disc(g,col,0,.009,0,r*.516,.015,16);
 cyl(g,col,0,r*.527+.01,0,r,r*.5,r,20,0,0,0,true);
 disc(g,col,0,.016,0,r*.521,.009,16);
 ring(g,col,0,r+.009,0,r,.005,H);
 for(let i=0;i<2;i++)ring(g,0x195484,0,r*(.829-.125*i)+.009,0,r*(.898-i*.059),.0027,H);
 return g;
}
export function cushion(p,x,z,yaw,tone=0x2d6573){
 const g=group(p,x,.005,z,yaw);
 shadow(g,0,-.003,0,.352,.324);
 round(g,tone,0,.046,0,.525,.096,.501,.047);
 // Woven indigo cover with a small indentation where the button is sewn.
 surface(g,blueCloth(),18,18,(u,v)=>{
   const x=u*2-1,z=v*2-1;
   return [x*.248,.098+.012*(1-x*x)*(1-z*z)-.022*Math.exp(-34*(x*x+z*z))-.022*(x**8+z**8),z*.235];
 });
 for(const i of [-1,1])for(const j of [-1,1])rod(g,0xe6c98b,[i*.236,.054,j*.22],[i*.276,.026,j*.254],.006,.011);
 disc(g,0xf6ddad,0,.097,0,.011,.013,8);
}


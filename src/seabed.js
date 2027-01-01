import {V,C,H,PI,TAU,cos,sin,rnd,pick,pulse,mod,smooth,lerp,group,pivot,motion,ball,rock,ring,rod,path,surface,tri,paint,rust,rope,noShadow,K} from './model.js';
import {chain,tire} from './fittings.js';
const low=-3.145;
function patch(p,x,z,r){
 const n=12;
 let heights=Array.from({length:n},()=>rnd(.37,1.17));
 for(let j=0;j<n;j++){
   let a=TAU*j/n,dx=cos(a),dz=sin(a),l=heights[j],off=rnd(0,.16)*r,w=rnd(.056,.122);
   surface(p,paint(pick([0x2d7a56,0x5d9949,0x22875d,0x82ae50,0x399374]),19,{layer:3}),2,8,(u,t)=>{
    let d=off+l*(.45*t*t+.093*sin(t*5+a)),ww=(u-.5)*w*(1-t**3)*r;
    return [x+(dx*d+dz*ww)*r,low+t*l*r,z+(dz*d-dx*ww+.05*sin(t*6))*r];
   });
 }
}
function seaStar(p,x,y,z,size){
 let center=group(p,x,y,z,rnd(0,TAU));
 for(let j=0;j<5;j++){
  let a=TAU*j/5;
  rod(center,noShadow(0xee8a48),[0,0,0],[cos(a)*size,.012,sin(a)*size],.32*size,.049*size,6);
  for(let i=1;i<4;i++)ball(center,noShadow(C.rope),cos(a)*size*i/5,size*.31-i*.009,sin(a)*size*i/5,.013,.013,.013,5);
 }
}
function subfloor(p){
 for(let j=0;j<2250;j++){
   let x=rnd(-5.8,15.87),z=rnd(-15.78,15.84);
   if(x<6.02&&z>10.01)continue;
   let s=rnd(.024,.139);
   if(j%6===0)s*=2.26;
   if(j%11===0){x=rnd(14.25,15.82);s*=1.53}
   s=Math.min(s,15.982-Math.max(x,Math.abs(z)));
   let y=rnd(-.044,.004);
   // Keep a narrow strip of exposed sand between the anchor and the grass.
   if(x+s>15.191&&z+s>1.985&&z-s<3.204)x=15.168-s;
   rock(p,noShadow(pick([0x738886,0x7caf9e,0xaec1a5,0xb6b999,0x48767b,0x7e9f98,0xe0dabc,0x4f6768])),x,low+y,z,s,s*rnd(.436,.962),s*rnd(.53,1.),0,rnd(-.45,.35),rnd(0,PI),rnd(0,H));
 }
 for(let a of [[14.38,7.62],[9.78,14.52],[10.32,-.688],[7.59,-6.742]]){
   const t=tire(p,a[0],-2.935,a[1],.622,rnd(-2,2),true);t.rotation.x=H-.231;
   for(let j=0;j<12;j++){
    let ang=rnd(0,TAU);
    rock(t,noShadow(0xb5bc9d),cos(ang)*.51,sin(ang)*.51,.125,rnd(.025,.063),.047,.038);
   }
 }
 for(let [x,z] of [[11.642,15.411],[15.3,6.63],[14.87,-3.142],[8.097,15.33]])seaStar(p,x,low+.048,z,.276);
 for(let j=0;j<40;j++){
   let x=rnd(-5.54,14.81),z=rnd(-14.9,14.72);
   if(z>9.9&&x<6.05)continue;
   patch(p,x,z,rnd(.48,1.36));
 }
 for(let [x,z,r] of [[12.21,14.441,1.21],[15.3,8.64,.934],[15.14,4.04,1.03],[14.92,-2.89,1.36],[11.23,14.77,.86],[6.79,15.05,1.21],[13.98,-8.46,1.17],[14.9,-6.38,.687]])patch(p,x,z,r);
 chain(p,[[6.11,.741,12.615],[6.28,-1.68,12.683],[7.428,-3.016,13.231],[9.63,-2.81,14.15],[11.296,-3.,14.84],[13.1,-3.065,14.472]],.092,63);
 chain(p,[[15.49,-3.018,1.34],[14.43,-3.04,1.762],[14.93,-3.041,4.76],[14.936,-3.039,7.654],[12.67,-3.04,9.29]],.101,56);
 // A small admiralty anchor amid the shingle.
 let a=group(p,14.96,-2.949,1.109,.49);a.rotation.x=-H+.07;
 ring(a,rust(0x524b3f),0,.701,0,.132,.036);
 rod(a,rust(C.iron),[0,.61,0],[0,-.654,0],.069,.088);
 rod(a,rust(C.iron),[-.475,.334,0],[.475,.334,0],.046);
 path(a,rust(0x6c5c47),[[-.626,-.185,0],[-.406,-.541,0],[0,-.653,0],[.41,-.543,0],[.615,-.2,0]],.081,8,19);
 for(let i of [-1,1])tri(a,0x695b4b,[.651*i,.08,0],[.432*i,-.243,0],[.784*i,-.287,0]);
}
// A shore crab beside the anchor. Alternating legs keep their tips planted
// while the shell travels sideways. All of the motion is sampled in seconds.
export function crabStride(t){
 const q=mod(t+3.14,21.96);
 return smooth(3.8,6.223,q)-smooth(13.3,15.415,q);
}
function shoreCrab(p){
 const floor=-3.156,crab=pivot(p,15.502,floor,2.597,H-.137);
 crab.name='イソガニ';
 const shell=0xf26932,ruby=0xb63624,peach=0xffb551,tip=0xffebaa;
 const body=pivot(crab,0,.101,0),legs=[],arms=[];
 ball(body,peach,0,-.023,0,.119,.045,.092,16);
 ball(body,shell,0,.005,-.001,.138,.063,.099,22);
 ball(body,0xed5526,0,.029,-.017,.122,.048,.079,18);
 for(const s of [-1,1]){
   for(let i=0;i<4;i++){
     const z=.052-i*.035,x=s*(.097+.013*sin(i));
     rod(body,ruby,[x,.003,z],[x+.036*s,.013,z-.012],.026,.003,7);
   }
   for(let [x,y,z,r] of [[.087,.058,.003,.011],[.061,.066,.016,.005],[.098,.052,-.027,.006],[.051,.062,-.057,.008]]){
     ball(body,peach,x*s,y,z,r,.004,r*.82,8);
   }
   rod(body,shell,[.057*s,.021,.062],[.068*s,.067,.085],.021,.016,9);
   ball(body,0x283536,.068*s,.067,.086,.018,.021,.018,12);
   ball(body,C.pale,.068*s-.005,.076,.099,.006,.006,.005,7);
   path(body,peach,[[.009*s,.012,.088],[.027*s,.019,.124],[.054*s,.029,.145]],.0032,5,10);
   const a=pivot(body,.082*s,-.016,.054);
   rod(a,ruby,[0,0,0],[s*.079,.003,.069],.02,.025);
   ball(a,shell,.077*s,.004,.065,.024,.022,.025,10);
   rod(a,shell,[.078*s,.003,.068],[.068*s,.043,.105],.023,.027);
   const hand=group(a,.059*s,.049,.106,-s*.414);
   if(s>0)hand.scale.setScalar(1.114);
   ball(hand,shell,0,0,0,.047,.034,.036,13);
   ball(hand,peach,.004*s,.018,.008,.032,.011,.027,10);
   rod(hand,shell,[0,-.012,.013],[-.025*s,-.013,.047],.021,.013);
   rod(hand,tip,[-.025*s,-.013,.047],[-.039*s,.001,.066],.014,.002);
   const digit=pivot(hand,-.006*s,.009,.021);
   rod(digit,0xe7502c,[0,0,0],[-.011*s,.008,.026],.015,.012);
   rod(digit,tip,[-.011*s,.008,.026],[-.031*s,.002,.047],.012,.002);
   arms.push({a,digit,s});
   for(let i=0;i<4;i++){
     const root=pivot(crab),shank=pivot(crab);
     rod(root,0xcd402a,[0,0,0],[0,-1,0],.016,.012,7);
     rod(root,shell,[0,-.23,0],[0,-.905,0],.017,.015,7);
     rod(shank,shell,[0,0,0],[0,-.703,0],.014,.01,7);
     rod(shank,peach,[0,-.688,0],[0,-.944,0],.011,.005,6);
     rod(shank,ruby,[0,-.937,0],[0,-1,0],.006,.002,6);
     legs.push({s,i,root,shank});
   }
 }
 const down=V(0,-1,0),axis=V(),knee=V(),toe=V(),hip=V();
 function limb(obj,a,b){
   obj.position.copy(a);axis.subVectors(b,a);
   obj.scale.y=axis.length();obj.quaternion.setFromUnitVectors(down,axis.normalize());
 }
 motion((t,watch)=>{
   const d=crabStride(t);
   const step=d*10,beat=Math.floor(step),u=step-beat;
   const seen=watch?.encounter?.(crab.position,2.029);
   const alert=watch?.crab??(seen===undefined?0:pulse(t-seen,.15,.48,1.38,2.71));
   const side=(d-.5)*.47,hop=.0026*sin(t*2.713)+.002*sin(PI*step)**2+.009*alert;
   body.position.set(side,.102+hop,0);
   for(const {s,a,digit} of arms){
     const reach=.5+.5*sin(t*1.732+s*1.714);
     a.rotation.x=-.443*alert-.116*reach;
     a.rotation.y=s*(.081-.132*reach+.309*alert);
     digit.rotation.x=-.513*reach-.282*alert;
   }
   for(const {s,i,root,shank} of legs){
     const z=.055-.036*i;
     const swing=(beat+i+(s>0?1:0))%2;
     const x=.047*(beat+(swing?-.5+2*smooth(0,1,u):.5)-5);
     const up=swing?.036*sin(PI*u)**2:0;
     hip.set(side+s*.083,.091+hop,z);
     toe.set(x+s*(.269-.008*(i-1.2)**2),up,z*2.82-.027);
     knee.set(lerp(hip.x,toe.x,.608),.112+up*.46+hop*.5,z*2.32-.015);
     limb(root,hip,knee);limb(shank,knee,toe);
   }
 });
}
function bubbles(p){
 // Separate beads of air break free from among the blades of eelgrass.
 for(let [time,r] of [[0,.019],[.43,.029],[.635,.012],[1.203,.023],[1.726,.014]]){
   const g=pivot(p);
   ball(g,paint(0x8ddae7,K.bubble,{alpha:.13,layer:1}),0,0,0,r,r*.952,r,18);
   ball(g,paint(0xeafffd,25,{layer:2,alpha:.86}),.59*r,.552*r,.357*r,r*.24,r*.152,r*.24,7);
   motion(t=>{
     const age=mod(t-4.77-time,12.64);
     const u=age*(.219+r*2.897);
     g.visible=u<1;if(!g.visible)return;
     const y=lerp(-2.603,-.012,u);
     g.position.set(15.141+.074*sin(3.414*t+y*4),y,4.051+.192*u+.063*sin(y*6+t*2.12));
     g.scale.setScalar(pulse(u,0,.044,.949,1)*(.809+.35*u));
   });
 }
}
function fishModel(p,c,sc){
 let g=pivot(p);
 let body=group(g);body.scale.setScalar(sc);
 let blue=noShadow(c),white=noShadow(0xd8e8da);
 ball(body,blue,0,0,0,.234,.088,.047,10);
 ball(body,white,.006,-.029,0,.215,.057,.045,10);
 for(let s of [-1,1]){
  ball(body,C.ink,.151,.017,s*.032,.024,.022,.009,7);
  ball(body,C.white,.158,.021,s*.041,.006,.007,.004,6);
  tri(body,noShadow(0x67b4b7),[0,0,s*.043],[.081,-.015,s*.035],[-.069,-.046,s*.101]);
  for(let i=-2;i<1;i++)rod(body,0x457d83,[i*.046,.047,s*.034],[i*.046-.008,-.003,s*.048],.006,.009,5);
 }
 tri(body,blue,[-.095,.067,0],[.032,.063,0],[-.064,.146,0]);
 let tail=pivot(body,-.18,0,0);
 tri(tail,blue,[.02,0,0],[-.144,.094,0],[-.111,-.016,0]);
 tri(tail,blue,[.02,0,0],[-.136,-.091,0],[-.108,.028,0]);
 return {g,tail};
}
function school(p,center,count,r,axis){
 const fish=[];
 for(let i=0;i<count;i++){
   let initial=rnd(0,TAU),scale=rnd(.66,1.32);
   const {g,tail}=fishModel(p,pick([0x26687f,0x2f8d97,0x4499a8,0x377fb2,0xd39039]),scale);
   fish.push({g,tail,initial,shift:rnd(-1.28,1.28),dy:rnd(-.468,.466),dz:rnd(-.342,.365),scale});
 }
 const base=V(...center),aim=V();
 function pose(t,f,scatter,target){
    let phase=t*.38+axis*1.2,osc=t*2.13+f.initial;
    const x=r*sin(phase+.23*f.shift)+f.shift+.17*sin(osc)+cos(f.initial)*scatter*1.343;
    const y=f.dy+.168*sin(t*.89+f.initial)+sin(f.initial)*scatter*.488;
    const z=.513*cos(phase)+f.dz+.19*cos(osc*.6)+scatter*f.dz*1.43;
    if(axis)target.set(z,y,x);else target.set(x,y,z);
    target.add(base);
    // The southern shoal turns just before the foot of the rubble mound.
    if(base.z>13&&target.x>11.42)target.x=11.42+.532*Math.tanh((target.x-11.42)/.532);
    target.x=Math.min(15.58,target.x);target.z=Math.min(15.56,target.z);
    target.y=Math.max(-2.641,Math.min(-.524,target.y));return target;
 }
 motion((t,watch,camera)=>{
   const seen=watch?.encounter?.(base,5.9);
   let factor=seen!==undefined?pulse(t-seen,.01,.68,1.57,4.48):0;
   if(watch?.fish)factor=watch.fish;
   for(let f of fish){
     let s=factor*(.7+.3*cos(f.initial));
     pose(t,f,s,f.g.position);pose(t+.063,f,s,aim).sub(f.g.position);
     f.g.rotation.set(0,-Math.atan2(aim.z,aim.x),Math.atan2(aim.y,Math.hypot(aim.x,aim.z))*.54,'YXZ');
     f.tail.rotation.y=.53*sin(t*(9.61+f.scale)+f.initial*2.27);
   }
 });
}
export function seabed(p){
 subfloor(p);
 school(p,[10.341,-1.58,14.321],12,1.649,0);
 school(p,[14.441,-1.613,4.091],16,2.994,1);
 school(p,[14.381,-1.82,-5.693],8,1.793,1);
 school(p,[2.873,-1.525,1.49],9,3.922,0);
 shoreCrab(p);bubbles(p);
}


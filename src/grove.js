import {TAU,cos,sin,rnd,pick,group,ball,rock,rod,quad,tri,paint,wood} from './model.js';
// Coastal planting is made from several sizes of foliage: shaded cores, sunlit
// outer sprays and individual small leaves. All three share the wind field.
export const palettes=[
  [0x265d53,0x3d8356,0x67a44c,0x90be4c,0xc2d954],
  [0x2a6551,0x45895c,0x73b75d,0x98c54d,0xc2dc6c],
  [0x1b5c53,0x29765b,0x459d66,0x87bc5d,0xa8ce60],
  [0x286551,0x558d43,0x8caf3d,0xafce48,0xe5e76a]
];
function tuft(g,x,y,z,r,scheme,small=false){
 let n=small?7:14;
 let start=rnd(0,TAU);
 const col=v=>paint(scheme[Math.min(4,Math.max(0,v))],7);
 const spot=group(g,x,y,z);
 rock(spot,col(0),0,-.076*r,0,.887*r,.741*r,.879*r,0,.21,start,.125);
 for(let j=0;j<n;j++){
   let a=start+2.39996*j;
   let elev=j/n,rr=Math.sqrt(1-elev*elev)*rnd(.493,.766)*r;
   let xx=cos(a)*rr,zz=sin(a)*rr,yy=(elev-.26)*.96*r;
   const light=cos(a-.42)*.67+elev*2.42+rnd(-.52,.55);
   let b=light<.15?0:light<1.353?1:light<2.12?2:3;
   let d=rnd(.334,.551)*r;
   rock(spot,col(b),xx,yy,zz,d,d*rnd(.74,.95),d*1.02,0,rnd(-1,1),a,0);
   for(let k=0;k<(small?6:15);k++){
     let az=rnd(0,TAU),h=rnd(-.56,1.),r0=Math.sqrt(1-h*h)*d;
     let px=xx+cos(az)*r0,py=yy+h*d*.93,pz=zz+sin(az)*r0;
     let s=r*rnd(.049,.114),sx=cos(az+.78)*s,sz=sin(az+.78)*s;
     const hue=col(b+(h>.15?1:0)+(k===0?1:0));
     quad(spot,hue,[px-sx,py,pz-sz],[px+sz*.5,py+s*.65,pz-sx*.5],[px+sx,py+s*.184,pz+sz],[px-sz*.51,py-s*.61,pz+sx*.51]);
   }
 }
}
export function tree(p,x,y,z,r,h,variant=1){
 let g=group(p,x,y,z,rnd(-.2,.2)),bend=rnd(-.278,.25);
 const bark=wood(0x65513a),scheme=palettes[variant];
 rod(g,bark,[0,-.143,0],[bend,h*.76,0],h*.048,h*.027,9);
 for(let i=0;i<4;i++){
  let phi=i*2.3994;
  let end=[bend+cos(phi)*r*.588,h*(.56+i*.079),sin(phi)*r*.543];
  rod(g,bark,[bend*.6,h*.338,0],end,h*.027,h*.011);
  tuft(g,...end,r*rnd(.48,.685),scheme,i<2);
 }
 tuft(g,bend,h*.866,0,r*.803,scheme);
}
export function bush(p,x,y,z,r,k=1){tuft(p,x,y+r*.35,z,r,palettes[k],true)}
export function cedar(p,x,y,z,r,h,kind=0){
 let g=group(p,x,y,z,rnd(0,TAU)),scheme=palettes[kind===0?2:0];
 rod(g,wood(0x574c38),[0,-.11,0],[0,h,0],r*.144,r*.012,9);
 for(let j=0;j<9;j++){
   let height=h*(.155+.091*j);
   const w=r*(1.025-.096*j),a0=rnd(-.3,.2);
   for(let l=0;l<11;l++){
     let a=TAU*l/11+a0,dx=cos(a),dz=sin(a);
     let u=height+rnd(-.18,.172)*w,vec=[dx*w*rnd(.83,1.13),u-.228*w,dz*w*rnd(.83,1.14)];
     let light=cos(a-.5)*.77+j*.168;
     let c=paint(scheme[light<.26?0:light<1.17?1:light<1.937?2:3],7);
     const top=[0,height+.199*h*(1-j*.042),0];
     let aa=a+.624;
     let end=[cos(aa)*.906*w,u-.102*w,sin(aa)*.906*w];
     tri(g,c,top,vec,end);
     tri(g,c,top,[cos(a-.379)*.548*w,u-.193*w,sin(a-.379)*.548*w],vec);
     tri(g,c,top,[0,u-.134*w,0],end);
     if(j<6)tri(g,paint(scheme[light>1.03?3:1],7),vec,[(vec[0]+end[0])*.442,u+.303*w,(vec[2]+end[2])*.445],[vec[0]*.89,u+.082*w,vec[2]*.91]);
   }
 }
}
export function grass(p,x,y,z,r,flowers=false){
 for(let i=0;i<8;i++){
   let a=rnd(0,TAU),s=sin(a),c=cos(a),w=r*rnd(.043,.121),xx=x+rnd(-.27,.27)*r,zz=z+rnd(-.294,.279)*r;
   let t=[xx+s*r*.573,y+r*rnd(.528,1.13),zz+c*r*.478];
   tri(p,paint(pick([0x4a7d3a,0x68a74c,0x89b245,0xb0c851]),7),[xx-c*w,y,zz+s*w],[xx+c*w,y,zz-s*w],t);
   if(flowers&&i%3===0)ball(p,paint(pick([0xf9d851,0xffe57c,0xfff7d9]),7),...t,.039,.035,.045,6);
 }
}


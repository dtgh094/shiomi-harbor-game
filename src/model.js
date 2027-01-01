// Model workshops share one palette, one paint atlas and one static mesh compiler.
// Distances are in metres. The harbour surface is y=0, the pier is y=1.35.
import * as T from 'three';
import {RoundedBoxGeometry} from '../vendor/RoundedBoxGeometry.js';
export {T};
export const PI=Math.PI, TAU=PI*2, H=PI/2, sin=Math.sin, cos=Math.cos;
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const v=p=>Array.isArray(p)?V(...p):p;
export const lerp=(a,b,t)=>a+(b-a)*t, sat=t=>Math.max(0,Math.min(1,t));
export const ease=t=>(t=sat(t),t*t*(3-2*t));
export const smooth=(a,b,x)=>ease((x-a)/(b-a));
export const pulse=(x,a,b,c,d)=>smooth(a,b,x)*smooth(d,c,x);
export const mod=(x,d)=>x-Math.floor(x/d)*d;
export function randomStream(seed){
  return (a=0,b=1)=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return a+(b-a)*seed/4294967296};
}
export const rnd=randomStream(504182);
export const pick=arr=>arr[Math.floor(rnd(0,arr.length))];
export const D=1.35;
export const C={
 white:0xfffdf1,chalk:0xf0f5ef,pearl:0xc6dadc,blue:0x247295,ocean:0x107e89,
 mint:0x69c2b5,ink:0x223e50,navy:0x20384a,rubber:0x202d39,iron:0x3a5864,
 steel:0x85a7af,silver:0xc3d4d3,gold:0xffcd47,lemon:0xffe466,red:0xe7432d,orange:0xff6723,
 brick:0xb64a32,rust:0x9b5436,honey:0xd9994d,rope:0xe5b97e,wood:0xae6a40,walnut:0x754332,
 pale:0xebe7d6,cement:0xd8d9cc,stone:0xa0aea9,dark:0x566975,sea:0x10636b
};
// The paint channels select independent shader treatments, without extra draw calls.
export const K={plain:0,stone:1,wood:2,metal:3,hull:4,wall:5,feather:6,leaf:7,weed:8,lit:9,caustic:10,rope:11,rust:12,tile:13,far:14,foam:15,sand:16,glass:17,wet:18,seaweed:19,sail:20,net:21,ice:22,watermark:23,beacon:24,glitter:25,section:26,burgee:27,bubble:28};
export const color=(c,f=1)=>((Math.min(255,Math.max(0,(c>>16)*f))|0)<<16)|((Math.min(255,Math.max(0,((c>>8)&255)*f))|0)<<8)|(Math.min(255,Math.max(0,(c&255)*f))|0);
export const paint=(c,k=0,o={})=>({c,k,...o});
export const stone=c=>paint(c,1),wood=c=>paint(c,2),metal=c=>paint(c,3),hull=c=>paint(c,4),wall=c=>paint(c,5),lit=c=>paint(c,9),rope=c=>paint(c,11),rust=c=>paint(c,12);
export const glass=(alpha=.16,c=0x8de6ed)=>paint(c,17,{alpha,layer:1});
export const lightGlass=glass(.125);
export const noShadow=(c,k=0)=>paint(c,k,{layer:3});
export const backdrop=(c,k=14)=>paint(c,k,{layer:3});
export const updates=[];
export const motion=fn=>updates.push(fn);
export function group(parent,x=0,y=0,z=0,ry=0){
  let g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);return g;
}
export function pivot(parent,...args){
  let g=group(parent,...args);g.userData.pivot=true;return g;
}
// Pack hand-painted signs, labels and diagrams into a canvas atlas.
const canvas=document.createElement('canvas'),A=4096;
canvas.width=canvas.height=A;
const pen=canvas.getContext('2d',{alpha:true});
export const atlas=new T.CanvasTexture(canvas);
atlas.anisotropy=8; atlas.colorSpace=T.NoColorSpace;
// Fill gaps below tall signs before allocating more height. Rectangles
// keep stable UVs as later regions (such as offshore labels) stream in.
const skyline=new Uint16Array(A).fill(10);
function placeArt(w,h){
  let x=10,y=A;
  for(let i=10;i+w+10<=A;){
    let top=0,next=i+1;
    for(let j=i;j<i+w;j++)if(skyline[j]>=top){top=skyline[j];next=j+1}
    if(top<y){x=i;y=top}
    if(y===10)break;
    i=next;
  }
  if(y+h+10<=A)for(let i=Math.max(0,x-16);i<Math.min(A,x+w+16);i++)skyline[i]=Math.max(skyline[i],y+h+16);
  return [x,y];
}
const panels=new Map();
export function art(key,w,h,draw,k=0){
  if(panels.has(key))return panels.get(key);
  const [ax,ay]=placeArt(w,h);
  if(ay+h+10>A)throw Error('Paint atlas full: '+key+' '+ay);
  pen.save();pen.translate(ax,ay);pen.beginPath();pen.rect(0,0,w,h);pen.clip();
  pen.textAlign='center';pen.textBaseline='middle';pen.lineCap='round';pen.lineJoin='round';
  draw(pen,w,h);pen.restore();
  let tex=[(ax+.9)/A,1-(ay+h-.9)/A,(w-1.8)/A,(h-1.8)/A];
  let obj=paint(0xffffff,k,{tex});panels.set(key,obj);
  atlas.needsUpdate=true;return obj;
}
export const font=(px,bold=800,family='Yu Gothic, Microsoft YaHei, sans-serif')=>bold+' '+px+'px '+family;
export function textArt(key,str,bg,fg,w=512,h=128,sz=.69,k=0){
  return art(key,w,h,(p,w,h)=>{
    if(bg){p.fillStyle=bg;p.fillRect(0,0,w,h)}
    p.fillStyle=fg;p.font=font(h*sz);p.fillText(str,w/2,h*.535,w*.94)
  },k)
}
const baseBox=new T.BoxGeometry(),basePlane=new T.PlaneGeometry();
const cache=new Map();
function cached(key,fn){let a=cache.get(key);if(!a){a=fn();cache.set(key,a)}return a}
export function mesh(p,geo,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  const m=new T.Object3D();m.userData.part={geo,ink:typeof c==='number'?{c,k:0}:c};
  if(!c&&c!==0)throw Error('Missing paint');
  m.position.set(x,y,z);m.rotation.set(rx,ry,rz,'YXZ');p.add(m);return m;
}
export function box(p,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  let m=mesh(p,baseBox,c,x,y,z,rx,ry,rz); m.scale.set(w,h,d);return m;
}
export function round(p,c,x,y,z,w,h,d,r=.04,rx=0,ry=0,rz=0){
  let geo=cached('b'+[w,h,d,r],()=>new RoundedBoxGeometry(w,h,d,1,r));
  return mesh(p,geo,c,x,y,z,rx,ry,rz);
}
export function rect(p,c,x,y,z,w,h,ry=0,rx=0,rz=0){
  let m=mesh(p,basePlane,c,x,y,z,rx,ry,rz); m.scale.set(w,h,1);return m;
}
export function cyl(p,c,x,y,z,rt,rb,h,n=16,rx=0,ry=0,rz=0,open=false){
  let ratio=rb===0?0:rt/rb;
  const geo=cached('c'+[ratio,n,open],()=>new T.CylinderGeometry(ratio,1,1,n,1,open));
  let m=mesh(p,geo,c,x,y,z,rx,ry,rz);m.scale.set(rb,h,rb);return m;
}
export const disc=(p,c,x,y,z,r,h,n=16,rx=0,ry=0,rz=0)=>cyl(p,c,x,y,z,r,r,h,n,rx,ry,rz);
export function ball(p,c,x,y,z,w,h=w,d=w,n=12,rx=0,ry=0,rz=0){
  let geo=cached('s'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.floor(n*.65))));
  let m=mesh(p,geo,c,x,y,z,rx,ry,rz);m.scale.set(w,h,d);return m;
}
export function rock(p,c,x,y,z,w,h=w,d=w,lod=0,rx=0,ry=0,rz=0){
  let geo=cached('r'+lod,()=>new T.DodecahedronGeometry(1,lod));
  let m=mesh(p,geo,c,x,y,z,rx,ry,rz);m.scale.set(w,h,d);return m;
}
export function ring(p,c,x,y,z,r,b,rx=0,ry=0,rz=0,n=24,s=7,arc=TAU){
  let geo=cached('t'+[b/r,n,s,arc],()=>new T.TorusGeometry(1,b/r,s,n,arc));
  let m=mesh(p,geo,c,x,y,z,rx,ry,rz);m.scale.setScalar(r);return m;
}
const up=V(0,1,0);
function aim(m,a,b){
  let dir=v(b).clone().sub(v(a));
  m.position.copy(v(a)).addScaledVector(dir,.5);
  m.quaternion.setFromUnitVectors(up,dir.normalize());return m;
}
export function rod(p,c,a,b,r,r2=r,n=8){
  return aim(cyl(p,c,0,0,0,r2,r,v(a).distanceTo(v(b)),n),a,b);
}
export function beam(p,c,a,b,w,d=w){
  return aim(box(p,c,0,0,0,w,v(a).distanceTo(v(b)),d),a,b);
}
export function path(p,c,pts,r=.02,n=6,steps=0,closed=false){
  let curve=new T.CatmullRomCurve3(pts.map(v),closed);
  let geo=new T.TubeGeometry(curve,steps||Math.max(8,pts.length*3),r,n,closed);
  return mesh(p,geo,c);
}
export function line(p,c,pts,r=.02,n=6){
  for(let i=1;i<pts.length;i++)rod(p,c,pts[i-1],pts[i],r,r,n);
}
export function geoData(pos,indices,uvs,norms){
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  if(indices)g.setIndex(indices);if(uvs)g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  if(norms)g.setAttribute('normal',new T.Float32BufferAttribute(norms,3));else g.computeVertexNormals();
  return g;
}
// Draw a parametric patch. Adjacent strips share vertices.
export function surface(p,c,nu,nv,fn,flat=false){
  let pos=[],idx=[],uv=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    let u=i/nu,t=j/nv;pos.push(...fn(u,t,i,j));uv.push(u,t);
    let a=j*(nu+1)+i,b=a+nu+1;
    if(i<nu&&j<nv)idx.push(a,a+1,b,b,a+1,b+1);
  }
  let g=geoData(pos,idx,uv);if(flat){g=g.toNonIndexed();g.computeVertexNormals()}
  return mesh(p,g,c);
}
export function quad(p,c,a,b,d,e){
  return mesh(p,geoData([...a,...b,...d,...e],[0,1,2,0,2,3],[0,0,1,0,1,1,0,1]),c);
}
export function tri(p,c,a,b,d){return mesh(p,geoData([...a,...b,...d],null,[0,0,1,0,.5,1]),c)}
export function poly(p,c,pts){
  let idx=[];for(let i=1;i<pts.length-1;i++)idx.push(0,i,i+1);
  return mesh(p,geoData(pts.flat(),idx),c);
}
export function prism(p,c,pts,depth,x=0,y=0,z=0,rx=0,ry=0,rz=0,bevel=.0){
  let s=new T.Shape(pts.map(a=>new T.Vector2(...a)));
  let g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});
  g.translate(0,0,-depth/2);return mesh(p,g,c,x,y,z,rx,ry,rz);
}
export function sag(p,c,a,b,drop,r=.015,n=6){
  let m=v(a).clone().lerp(v(b),.5);m.y-=drop;
  return path(p,c,[a,m,b],r,n,16);
}
export function orient(p,c,x,y,z,r,major,normal,n=16){
  let m=ring(p,c,x,y,z,r,major,0,0,0,n,6);
  m.quaternion.setFromUnitVectors(V(0,0,1),v(normal).normalize());return m;
}
export function bake(root,materials){
  const tmp=V(),nm=new T.Matrix3(),I=new T.Matrix4();
  // A pivot becomes one small batch per render layer. Ordinary groups are flattened.
  const compile=g=>{
    const groups=new Map(),next=[];
    function collect(obj,matrix){
      obj.updateMatrix();
      const world=new T.Matrix4().multiplyMatrices(matrix,obj.matrix);
      if(obj.userData.pivot||obj.isMesh||obj.isPoints||obj.isLine||obj.isSprite){
        world.decompose(obj.position,obj.quaternion,obj.scale);next.push(obj);return;
      }
      if(obj.userData.part){
        const {geo,ink}=obj.userData.part;
        let key=ink.layer??0;
        if(!groups.has(key))groups.set(key,{list:[],vertices:0,indices:0});
        const b=groups.get(key);b.vertices+=geo.attributes.position.count;
        b.indices+=geo.index?geo.index.count:geo.attributes.position.count;b.list.push({geo,ink,world});
      }
      for(const child of obj.children)collect(child,world);
    }
    for(const child of g.children)collect(child,I);
    g.clear();
    for(const obj of next){g.add(obj);if(obj.userData.pivot)compile(obj)}
    for(const [layer,b] of groups){
      const n=b.vertices,m=b.indices;
      const pos=new Float32Array(3*n),norm=new Float32Array(3*n),uv=new Float32Array(2*n);
      const tint=new Uint8Array(4*n),kind=new Uint8Array(n),indices=n<65534?new Uint16Array(m):new Uint32Array(m);
      let base=0,k=0;
      for(const {geo,ink,world} of b.list){
        nm.getNormalMatrix(world);
        const {position:P,normal:N,uv:U}=geo.attributes;
        const rgb=ink.c,tex=ink.tex;
        // With no atlas entry, a negative U skips texture lookup. Keep V
        // available for the distance from a weed root or a flag's luff.
        const bend=ink.k===K.burgee||ink.k===K.weed||ink.k===K.seaweed||ink.k===29||ink.k===32||ink.k===33;
        for(let j=0;j<P.count;j++){
          const i=base+j;
          tmp.fromBufferAttribute(P,j).applyMatrix4(world).toArray(pos,i*3);
          if(!Number.isFinite(tmp.x+tmp.y+tmp.z))throw Error('Broken geometry: '+geo.type+' '+JSON.stringify(ink)+' '+world.elements.join(','));
          tmp.fromBufferAttribute(N,j).applyNormalMatrix(nm).toArray(norm,i*3);
          tint[4*i]=rgb>>16;tint[4*i+1]=(rgb>>8)&255;tint[4*i+2]=rgb&255;tint[4*i+3]=Math.round(255*(ink.alpha??1));
          kind[i]=ink.k||0;
          uv[2*i]=tex?tex[0]+U.getX(j)*tex[2]:-1;
          uv[2*i+1]=tex?tex[1]+U.getY(j)*tex[3]:bend?(ink.k===K.burgee?U.getX(j):U.getY(j)):-1;
        }
        const ii=geo.index?.array;
        if(ii)for(let j=0;j<ii.length;j++)indices[k++]=base+ii[j];else for(let j=0;j<P.count;j++)indices[k++]=base+j;
        base+=P.count;
      }
      const geo=new T.BufferGeometry();
      for(const [key,arr,size,normalized] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['tint',tint,4,true],['kind',kind,1]]){
        geo.setAttribute(key,new T.BufferAttribute(arr,size,!!normalized));
      }
      geo.setIndex(new T.BufferAttribute(indices,1));
      let result=new T.Mesh(geo,materials[layer]||materials[0]);result.layers.set(+layer);
      if(layer==1)result.renderOrder=3;
      if(layer==3)result.renderOrder=1;
      g.add(result);
    }
  };
  compile(root);cache.clear();
}


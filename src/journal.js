import {T,V,PI,group,pivot,motion,box,round,disc,rect,rod,wood,metal,lit} from './model.js';
import {log,save,trip} from './angling.js';
import {life,clockLabel} from './life.js';
import {conditions} from './weather.js';
import {target} from './interact.js';

// The album stores player photographs separately from the tiny game save.
// The eight slots have a hard pixel budget and can be renewed in the field.
export const subjects=[
 ['汐见港','港猫','码头倒扣的木船旁，留心刚踩出的湿脚印。',120],
 ['青羽礁','斑海豹','矮礁前的平台上，母子俩轮流抬头。',220],
 ['白帆洞','白鹭','白石拱门前，寻找浅滩上垂钓的长腿客。',260],
 ['潮风筏','鸬鹚','鲤鱼旗旁的渔排木桩，是它晾翅膀的地方。',260],
 ['自由取景','旅行照片','在任何地点按 K 举起相机，按 E 留念。',0],
 ['月牙沙洲','海龟','伞下的沙滩，偶尔能看到海龟抬头。',220],
 ['双子岬','海豚','两根石柱之间，水纹会比跃起的海豚先出现。',380],
 ['黑潮灯船','座头鲸','在红船前等一等，从海面升起的水雾能指路。',500]
];
export const wildlife=[];
export function watchAnimal(id,anchor,y,radius){
 anchor.name='观察 · '+subjects[id][1];
 const record={id,anchor,center:V(0,y,0),radius,awake:true};
 wildlife.push(record);
 return record;
}

const photoKey='shiomi.photo.v1.',order=[0,1,2,3,5,6,7,4];
const shots=subjects.map((_,i)=>{
 try{
   const p=JSON.parse(localStorage.getItem(photoKey+i));
   if(p&&/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(p.image)&&Number.isFinite(p.time)&&typeof p.sky==='string')return p;
 }catch{}
 return null;
});
const paid=i=>!!(log.stamps&(1<<i));
const canSubmit=i=>i!==4&&shots[i]&&!paid(i);
let printPhoto=()=>{};

// A physical contact sheet hangs beside the waiting-room door. Text and
// photos share a single canvas, so every new print fits an existing frame.
export function exhibition(parent){
 const g=pivot(parent,-1.928,1.681,2.313);
 g.name='港口摄影栏';
 const frame=wood(0x905a39),brass=metal(0xe2af50);
 round(g,frame,0,0,0,1.37,.923,.075,.015);
 box(g,0x295c61,0,.505,.035,1.446,.061,.224,-.13);
 for(const s of [-1,1]){
   box(g,frame,s*.495,.972,-.078,.035,1.022,.042);
   disc(g,brass,s*.645,.418,.041,.017,.01,10,PI/2);
   rod(g,brass,[s*.532,.638,-.053],[s*.532,.49,.103],.012);
 }
 const sheet=document.createElement('canvas');sheet.width=1100;sheet.height=704;
 const ctx=sheet.getContext('2d'),texture=new T.CanvasTexture(sheet);
 texture.anisotropy=4;texture.colorSpace=T.NoColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(1.281,.823),new T.MeshBasicMaterial({map:texture}));
 m.position.z=.041;m.layers.set(3);g.add(m);
 const render=()=>{
   ctx.fillStyle='#174858';ctx.fillRect(0,0,1100,704);
   ctx.font='bold 54px "Yu Gothic",sans-serif';ctx.fillStyle='#ffecca';ctx.textAlign='center';
   ctx.fillText('汐見港　海の写真展',550,71);
   ctx.fillStyle='#70d2c9';ctx.fillRect(43,92,1014,4);
   let offset=0;
   for(const i of order){
     const x=26+(offset%4)*264,y=120+Math.floor(offset/4)*283;offset++;
     ctx.save();ctx.translate(x+124,y+135);ctx.rotate(i%2?.038:-.032);
     ctx.fillStyle='#f7efd5';ctx.fillRect(-121,-128,242,262);
     ctx.fillStyle=i%2?'#33758a':'#32636c';ctx.fillRect(-109,-114,218,181);
     ctx.font='bold 30px sans-serif';ctx.fillStyle='#183e4c';
     ctx.fillText(i===4?'SHIOMI':subjects[i][0],0,112);
     ctx.font='bold 87px serif';ctx.fillStyle='#d3e8cf';ctx.fillText(i===4?'◎':i===0?'港':'0'+i,0,7);
     ctx.fillStyle='#d2b26e';ctx.fillRect(-37,-137,74,29);
     if((paid(i)||i===4)&&shots[i]){
       const src=shots[i].image,img=new Image();
       img.onload=()=>{
         if(shots[i]?.image!==src)return;
         ctx.save();ctx.translate(x+124,y+135);ctx.rotate(i%2?.038:-.032);
         const f=Math.max(218/img.width,181/img.height),w=218/f,h=181/f;
         ctx.drawImage(img,(img.width-w)/2,(img.height-h)/2,w,h,-109,-114,218,181);
         ctx.restore();texture.needsUpdate=true;
       };img.src=src;
     }
     ctx.restore();
   }
   texture.needsUpdate=true;
 };
 printPhoto=render;render();
 motion((t,w)=>{
   g.visible=w?.clock!==undefined;
   if(g.visible)m.material.color.setScalar(.89+.08*Math.cos((life.minutes-720)*PI/720));
 });
 target(g,[0,0,.044],[1.395,.98,.165],()=>order.some(canSubmit)?'投稿领奖 · 海岸摄影展':'查看摄影委托',({openJournal})=>openJournal(true),2.72,eye=>eye.z>.01);
}
function develop(canvas){
 const c=document.createElement('canvas'),ctx=c.getContext('2d');
 let width=1440,image='';
 do{
   const k=Math.min(1,width/Math.max(canvas.width,canvas.height));
   c.width=Math.round(k*canvas.width);c.height=Math.round(k*canvas.height);
   ctx.drawImage(canvas,0,0,c.width,c.height);
   image=c.toDataURL('image/jpeg',.86);width*=.79;
 }while(image.length>298000&&width>=480);
 return image;
}
// Only test visibility on the shutter press. Testing every triangle of the
// harbour on every pointer movement would interrupt smooth lens panning.
function unblocked(scene,eye,at,r){
 const dir=at.clone().sub(eye),dist=dir.length();
 const ray=new T.Raycaster(eye,dir.normalize(),.06,Math.max(.07,dist-r*.86));
 ray.layers.enable(3);
 const hits=[];
 scene.traverseVisible(m=>{
   if(m.isMesh&&m.layers.test(ray.layers)&&!m.material.transparent)ray.intersectObject(m,false,hits);
 });
 return !hits.length;
}
function archive(i,canvas){
 const shot=shots[i]={image:develop(canvas),time:life.minutes,sky:conditions.name};
 if(paid(i)||i===4)printPhoto();
 try{localStorage.setItem(photoKey+i,JSON.stringify(shot))}
 catch{return '存储空间不足　O 查看本次照片并下载'}
 return subjects[i][1]+' 已保存'+(canSubmit(i)?'　回候船室投稿　¥'+subjects[i][3]:'　O 查看');
}

function focus(camera){
 let best=null,min=Infinity;
 const tangent=Math.tan(camera.fov*PI/360),eye=camera.position;
 const pos=V(),view=V(),ndc=V();
 for(const record of wildlife){
   const {id,anchor,center,radius,awake}=record;
   pos.copy(center).applyMatrix4(anchor.matrixWorld);
   const d=pos.distanceTo(eye);
   if(d>(id===0?20:id===7?73:54))continue;
   view.copy(pos).applyMatrix4(camera.matrixWorldInverse);
   const turn=Math.atan2(view.x,-view.z)*180/PI;
   const tilt=Math.atan2(view.y,Math.hypot(view.x,view.z))*180/PI;
   ndc.copy(pos).project(camera);
   const score=(awake?0:150)+Math.abs(turn)+Math.abs(tilt)+d*.05;
   if(score>=min)continue;
   min=score;
   const inFrame=view.z<0&&Math.abs(ndc.x)<.7&&Math.abs(ndc.y)<.68;
   const size=radius/(d*tangent);
   let hint='';
   if(!inFrame)hint=Math.abs(turn)*.86>Math.abs(tilt)?(turn>0?'向右 ':'向左 ')+Math.round(Math.abs(turn))+'°':(tilt>0?'向上 ':'向下 ')+Math.round(Math.abs(tilt))+'°';
   else if(!awake)hint='留意水面，等它浮出';
   else if(size<.12)hint='滚轮放大或稍微靠近';
   else if(size>1.42)hint='缩小画面或后退几步';
   best={id,radius,d,at:pos.clone(),hint,inFrame,x:50+ndc.x*50,y:50-ndc.y*50};
 }
 return best;
}

export function journal(camera,canvas,hud,close){
 const lens=document.createElement('section');
 lens.id='finder';lens.hidden=true;
 lens.innerHTML='<header><b>汐见港　/　野外观察</b><strong></strong></header><i></i><div><span></span><em></em></div><footer>滚轮变焦　 E 或左键拍摄　 O 相册　 K 收起</footer>';
 hud.append(lens);
 const mark=lens.querySelector('i'),status=lens.querySelector('span'),tip=lens.querySelector('em'),readout=lens.querySelector('strong');
 const album=document.createElement('div');
 album.id='album';album.hidden=true;album.setAttribute('role','dialog');album.setAttribute('aria-modal','true');album.setAttribute('aria-label','海岸观察册');
 album.innerHTML='<article><header><div>汐見港　 /　 SHIOMI<b>海岸观察册</b></div><strong></strong><button aria-label="收起相册">×</button></header><nav></nav><main><figure><img alt="本地拍摄的照片"><figcaption></figcaption></figure><section><small></small><h2></h2><p></p><b></b><a>下载照片</a></section></main><footer><span></span><button></button></footer></article>';
 document.body.append(album);
 const $=s=>album.querySelector(s),steps=$('nav'),go=$('footer button');
 let active=false,fov=67,zoom=1,flash=0,board=false,selected=0,recent=-1;
 let shown=null;
 const submit=()=>{
   let count=0,total=0;
   for(const i of order)if(canSubmit(i)){count++;total+=subjects[i][3];log.stamps|=1<<i}
   if(count){log.coin+=total;printPhoto();save();update('已展出 '+count+' 张照片　入账 ¥'+total+'　余额 ¥'+log.coin)}
 };
 function update(msg=''){
   const ids=order.filter(i=>i!==4),claimed=ids.filter(paid).length;
   const pending=order.filter(canSubmit),total=pending.reduce((v,i)=>v+subjects[i][3],0);
   const [spot,name,tip,reward]=subjects[selected],photo=shots[selected];
   steps.replaceChildren();
   order.forEach(i=>{
     const b=document.createElement('button');
     b.setAttribute('aria-pressed',i===selected);b.onclick=()=>{selected=i;update()};
     b.textContent=(i===0?'港':i===4?'自由':i)+' '+subjects[i][1]+(paid(i)?' ✓':shots[i]?' •':'');steps.append(b);
   });
   $('header strong').textContent='已展出 '+claimed+' / 7';
   $('img').hidden=!photo;$('a').hidden=!photo;$('figcaption').hidden=!!photo;
   if(photo){
     $('img').src=$('a').href=photo.image;$('a').download='汐见港-'+name+'-'+clockLabel(photo.time).replace(':','')+'.jpg';
   }else $('figcaption').textContent='K 举起相机　·　滚轮变焦　·　E 拍摄';
   $('section small').textContent=spot+(photo?'　·　'+clockLabel(photo.time)+'　'+photo.sky:'');
   $('h2').textContent=name;
   $('p').textContent=tip;
   $('section b').textContent=selected===4?'保留最后一张风景照':paid(selected)?'已盖章　·　照片在候船室展出':(photo?'可以投稿':'征集照片')+'　¥'+reward;
   $('footer span').textContent=msg||(pending.length?(board?'可一次投稿 '+pending.length+' 张':'8 候船室门边的摄影栏　·　待领 ¥'+total):'每个主题保留最近一张，重拍前可先下载');
   go.disabled=board&&!total||!board&&!!(trip.sailing||log.cargo);
   go.textContent=board?(total?'投稿　+¥'+total:claimed===7?'已全部展出':'暂无新照片'):go.disabled?'上岸交货后可前往':'前往摄影栏';
   go.onclick=board?submit:()=>close(true);
 }
 $('header button').onclick=()=>close(false);
 function putAway(){
   if(!active)return;
   active=false;shown=null;lens.hidden=true;mark.classList.remove('focused');hud.classList.remove('composing');
   camera.fov=fov;camera.updateProjectionMatrix();
 }
 // The renderer preserves its drawing buffer. Record exactly the image
 // and focus state the player saw when pressing the shutter, not the
 // dolphin's position in the following simulation frame.
 function shutter(){
   const now=performance.now();
   if(!shown||!active||flash&&now-flash<320)return;
   const {view,scene}=shown;
   flash=now;
     const blocked=view&&!view.hint&&!unblocked(scene,camera.position,view.at,view.radius);
     const id=view&&!view.hint&&!blocked?view.id:4;
     recent=id;status.textContent=archive(id,canvas);
     if(blocked)status.textContent='主体被遮挡　已保存为旅行照片';
     lens.classList.remove('snap');void lens.offsetWidth;lens.classList.add('snap');
 }
 function frame(scene){
   if(!active)return;
   const view=focus(camera),now=performance.now();
   shown={view,scene};
   const ready=!!view&&!view.hint;
   mark.style.left=(view?.inFrame?view.x:50)+'%';mark.style.top=(view?.inFrame?view.y:50)+'%';
   mark.classList.toggle('focused',ready);
   if(now-flash>1970||!flash)status.textContent=view?subjects[view.id][1]+'　'+view.d.toFixed(1)+' m':'自由取景';
   tip.textContent=view?(view.hint||'已对焦　·　按 E 拍摄'):'寻找港猫或到六处钓场观察';
   readout.textContent=clockLabel()+'　'+zoom.toFixed(1)+'×';
 }
 return {
   get active(){return active},get visible(){return !album.hidden},
   get ratio(){return active?1/zoom:1},
   enter(){
     active=true;fov=camera.fov;zoom=1;flash=0;lens.hidden=false;
     hud.classList.add('composing');
   },
   wheel(d){
     zoom=T.MathUtils.clamp(zoom*Math.exp(-d*.22),1,12);
     camera.fov=360/PI*Math.atan(Math.tan(fov*PI/360)/zoom);
     camera.updateProjectionMatrix();
   },
   shutter,
   open(atBoard){
     putAway();board=atBoard;
     selected=board&&order.some(canSubmit)?order.find(canSubmit):recent>=0?recent:trip.sailing&&trip.spot?trip.spot:order.find(canSubmit)??0;
     album.hidden=false;update();$('header button').focus({preventScroll:true});
   },
   hide(){album.hidden=true},putAway,frame
 };
}

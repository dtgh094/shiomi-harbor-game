// A manifest, two independent calls and a single acknowledged delivery.
// Only the permanent hand-offs go into the save. Dials reset between visits.
import {trip,log,save} from './angling.js';
import {life} from './life.js';
import {conditions,skyNames} from './weather.js';

export const reward=1800, signalInk=[0x28d4cb,0xffb72c,0xff665b];
const codes=['123','132','213','231','312','321'];
export const code=()=>codes[log.call]||codes[0];
export const signalLabel=()=>code().split('').join(' · ');
export const liveLamp=t=>Number(code()[Math.floor(t*1.7)%4]||0)-1;
export const sent=bit=>!!(log.relay&bit);
export const nextCall=()=>!sent(2)?1:!sent(4)?2:3;
export const duty=[
 ['潮汐观测站','转动气象台的收报旋钮，抄下三位灯号。'],
 ['潮风筏','开动绞盘，取出渔民打捞到的反射镜。'],
 ['黑潮灯船','进值班室装好备灯，按灯号依次试亮。']
];
export function routeNote(){
 if(!log.relay)return 'U 到补给车领取备用灯泡';
 if(sent(8))return '值班交接完成　夜钓自动点亮夜光漂';
 return '8 导航到'+duty[nextCall()-1][0]+(sent(2)?'　灯号 '+signalLabel():'');
}
export function collectBulb(){
 if(log.relay)return routeNote();
 log.relay=1;save();
 return '已装好备用灯箱　N 登艇，按 8 导航至观测站';
}
const request=()=>!log.relay?'港后补给车有一张值班单　U 前往接单':!trip.outpost?'请驾船靠近黄梯，停稳、离舵后按 H 登临':'';
export function readSignal(){
 const report=conditions.name+'　'+Math.floor(life.minutes/60)+' 时气象通报';
 const warn=request();
 if(warn)return report+'　'+warn;
 if(!sent(2)){
   log.call=(Math.floor(life.minutes/60)+Math.max(0,skyNames.indexOf(conditions.name)))%6;
   log.relay|=2;save();
 }
 return report+'　灯号 '+signalLabel()+'　已抄在航海图上';
}
export function takeMirror(){
 const warn=request();
 if(warn)return warn;
 if(sent(4))return '反射镜已收好';
 log.relay|=4;save();
 return '已包好反射镜　'+routeNote();
}
export const switches={count:0,last:-1,installed:false,blink:0};
export function resetSwitches(){
 switches.count=0;switches.last=-1;switches.installed=sent(8);switches.blink=0;
}
export function install(){
 const warn=request();
 if(warn)return warn;
 if(!sent(4)||!sent(2))return '尚缺'+[sent(2)?'':'灯号',sent(4)?'':'反射镜'].filter(Boolean).join('和')+'　'+routeNote();
 switches.installed=true;
 return '备灯装好了　按 '+signalLabel()+' 的顺序试亮三盏信号灯';
}
export function testSwitch(index,time){
 const done=sent(8),s=switches;
 s.last=index;s.blink=time+.23;
 if(done)return '试灯 '+(index+1)+'　信号正常';
 if(!s.installed)return '先对准左边的备灯座按 E 装灯';
 if(!trip.outpost||log.relay!==7)return '请从黄梯登船后再试灯';
 const n=String(index+1),seq=code();
 if(n!==seq[s.count]){
   s.count=n===seq[0]?1:0;
   return '顺序有误　灯号 '+signalLabel()+'　下一盏 '+seq[s.count];
 }
 if(++s.count<3)return '应答 '+s.count+' / 3　下一盏 '+seq[s.count];
 log.relay=15;log.coin+=reward;save();
 return '黑潮灯船已应答　+¥'+reward+'　获得夜光漂，入夜自动点亮';
}
export function relayPage(info,item,button,close){
 info('黑潮灯船的备用灯坏了。把新灯泡送到船上，帮值班员重新校灯。');
 const icon=(i,ok)=>'<svg viewBox="0 0 60 48" aria-hidden="true">'+[
  '<path fill="#1d727a" d="M5 14H55V44H5Z"/><path fill="none" stroke="#153948" stroke-width="4" d="M22 14V8H38V14M6 24H54"/><path fill="#fed57d" d="M11 17H17V39H11ZM43 17H49V39H43Z"/><circle fill="#f6ead5" cx="30" cy="29" r="8"/>',
  '<rect fill="#cf6a34" x="6" y="13" width="47" height="27" rx="4"/><path stroke="#164350" stroke-width="3" d="M11 13L37 3M11 21H33M11 26H33M11 31H33"/><circle fill="#fbe9b6" cx="43" cy="26" r="7"/>',
  '<circle fill="#247179" cx="30" cy="24" r="20"/><circle fill="#ffe1a5" cx="30" cy="24" r="16"/><circle fill="#80c5c2" cx="30" cy="24" r="13"/><path stroke="#fff" stroke-width="3" d="M22 26L32 16M27 31L37 21"/>',
  '<path fill="#c74229" d="M1 29H59L51 41H10Z"/><path fill="#275266" d="M12 17H27V29H12ZM33 29L36 12H42L46 29Z"/><circle fill="#efa825" cx="39" cy="10" r="7"/><path fill="#207077" d="M6 40L57 39V44H6Z"/>'
 ][i]+(ok?'<circle cx="49" cy="35" r="10" fill="#147759"/><path d="M44 35L48 39L55 31" stroke="#fff" stroke-width="3" fill="none"/>':'')+'</svg>';
 item(icon(0,!!log.relay),'07　灯船值班便',log.relay?'已领备用灯箱 · 不占鱼箱':'酬金 ¥'+reward+'　另赠夜光漂',
   button(log.relay?'已领取':'领取灯箱',()=>close(collectBulb()),!!log.relay));
 duty.forEach(([title,task],i)=>{
   const ok=sent(2<<i);
   item(icon(i+1,ok),title,ok?['已抄灯号 '+signalLabel(),'已收好反射镜','试灯通过 · 酬金已入账'][i]:task);
 });
}

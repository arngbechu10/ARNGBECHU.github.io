/* 그림: 관절 인형(puppet), 도트 아이콘, 무대 */
var IMG={},FACE={},SC=.36,D2R=Math.PI/180;
function loadImgs(cb){var n=0,t=ROSTER.length*2;ROSTER.forEach(function(f){
  [[IMG,''],[FACE,'_f']].forEach(function(p){var i=new Image();i.onload=i.onerror=function(){if(++n===t)cb();else if(cb.p)cb.p(n/t);};i.src='img/'+f.id+p[1]+'.webp?v=1';p[0][f.id]=i;});});}
/* 관절 자료 정리: 처음 자세의 각도·길이 */
Object.keys(RIG).forEach(function(id){var r=RIG[id],j=r.j,b={};
 function bone(k,a,c,neg){var dx=j[c][0]-j[a][0],dy=j[c][1]-j[a][1],an=Math.atan2(dy,dx)/D2R;if(neg&&an<-90)an+=360;b[k]={a:an,l:Math.hypot(dx,dy),p:j[a]};}
 bone('RU','SR','ER');bone('RF','ER','WR');bone('LU','SL','EL');bone('LF','EL','WL',1);bone('BT','HB','KB');bone('BS','KB','AB');bone('FT','HF','KF');bone('FS','KF','AF');
 r.b=b;r.pv=[(j.HB[0]+j.HF[0])/2,(j.HB[1]+j.HF[1])/2];
 r.stand=Math.max(j.AB[1],j.AF[1])-r.pv[1];r.sole=r.foot-Math.max(j.AB[1],j.AF[1]);
 r.rest={RU:b.RU.a,RF:b.RF.a,LU:b.LU.a,LF:b.LF.a,BT:b.BT.a,BS:b.BS.a,FT:b.FT.a,FS:b.FS.a,t:0,h:0,xR:0,xL:0,rot:0,air:0};
});
/* 자세 (각도: 0 앞, 90 아래, -90 위). 없는 값은 처음 자세 */
var POSE={
 idle:{},
 jabW:{LU:100,LF:-50,t:-3},jab:{LU:0,LF:-4,xL:1,t:7,RU:120,RF:-50,BT:122},
 crossW:{RU:150,RF:10,t:-6},cross:{RU:4,RF:-3,xR:1,t:17,LU:110,LF:-60,BT:130,BS:112,FT:58},
 kickW:{BT:40,BS:120,t:-6,LU:60,LF:-60},kick:{BT:-12,BS:-10,t:-20,h:12,FT:92,FS:88,RU:140,RF:60,LU:60,LF:-30},
 heavyW:{RU:-130,RF:-60,t:-14,LU:40,LF:10,BT:112,FT:60},heavy:{RU:18,RF:22,xR:1,t:26,h:-8,LU:140,LF:60,BT:138,BS:118,FT:44,FS:84},
 crouch:{BT:158,BS:62,FT:22,FS:112,t:10,LU:60,LF:-60},
 sweep:{BT:160,BS:58,FT:14,FS:8,t:-12,h:8,RU:130,RF:60,LU:80,LF:-20},
 airW:{BT:60,BS:150,FT:40,FS:130,t:6},airkick:{BT:28,BS:26,FT:70,FS:160,t:-10,RU:150,RF:80,LU:40,LF:-20},
 jump:{BT:80,BS:140,FT:42,FS:118,t:6,RU:130,RF:-20,LU:40,LF:-40},
 guard:{RU:70,RF:-74,LU:42,LF:-96,t:-6,h:6,BT:122,FT:62},guardC:{RU:70,RF:-74,LU:42,LF:-96,t:4,BT:158,BS:62,FT:22,FS:112},
 upperW:{BT:150,BS:70,FT:30,FS:108,RU:125,RF:60,t:20},upper:{RU:-66,RF:-84,xR:1,t:-10,h:-10,LU:100,LF:20,BT:104,BS:100,FT:70,FS:110},
 throwW:{RU:-150,RF:-110,t:-16,LU:10,LF:-10,BT:120},throw:{RU:4,RF:10,xR:1,t:18,LU:120,LF:40,BT:132,BS:114},
 aim:{RU:-6,RF:-4,xR:.7,LU:6,LF:0,xL:.7,t:8,BT:126,FT:60},eye:{RU:130,RF:120,LU:70,LF:80,t:16,h:-4},
 raise:{RU:-104,RF:-84,LU:-70,LF:-92,t:-6,h:-8},stomp:{RU:60,RF:62,xR:1,LU:76,LF:70,xL:.6,t:24,h:-14,BT:140,BS:88,FT:44,FS:96},
 ride:{RU:20,RF:-10,LU:10,LF:-10,t:14,BT:120,BS:80,FT:30,FS:100},
 hitH:{t:-20,h:-18,RU:70,RF:10,LU:50,LF:10,BT:108,FT:60},hitL:{t:22,h:18,RU:60,RF:90,LU:70,LF:110},
 fall:{rot:-64,air:1,t:-14,h:-10,RU:-40,RF:-10,LU:-20,LF:10,BT:60,BS:80,FT:40,FS:70},
 lie:{rot:-88,t:0,h:0,RU:130,RF:110,LU:60,LF:70,BT:96,BS:92,FT:76,FS:100},
 up:{BT:160,BS:50,FT:20,FS:100,t:34,h:14,RU:80,RF:80,LU:70,LF:60},
 stun:{t:10,h:22,RU:96,RF:80,LU:86,LF:90},
 win:{RU:-108,RF:-80,xR:.4,t:-5,h:-6,LU:100,LF:190},tired:{BT:160,BS:56,FT:24,FS:110,t:32,h:24,RU:80,RF:80,LU:80,LF:90}
};
function restPose(id){var o={},r=RIG[id].rest;for(var k in r)o[k]=r[k];return o;}
function easePose(cur,id,tg,k){var r=RIG[id].rest;for(var q in r){var v=tg[q]===undefined?r[q]:tg[q];cur[q]+=(v-cur[q])*k;}}
/* 인형 그리기: 발바닥이 (0,0). opt.tint 번쩍임 */
var _pc=document.createElement('canvas');
function puppet(c,id,p){
 var r=RIG[id],P=r.p,b=r.b,im=IMG[id];if(!im||!im.width)return null;
 function dir(a,l){return [Math.cos(a*D2R)*l,Math.sin(a*D2R)*l];}
 function add(a,d){return [a[0]+d[0],a[1]+d[1]];}
 var pv=r.pv,t=p.t*D2R,ct=Math.cos(t),st=Math.sin(t),wst=[r.pv[0],pv[1]-30];
 function up(q){var x=q[0]-wst[0],y=q[1]-wst[1];return [wst[0]+x*ct-y*st,wst[1]+x*st+y*ct];}
 var HB=r.j.HB,HF=r.j.HF,KB=add(HB,dir(p.BT,b.BT.l)),AB=add(KB,dir(p.BS,b.BS.l)),KF=add(HF,dir(p.FT,b.FT.l)),AF=add(KF,dir(p.FS,b.FS.l));
 var h=Math.max(AB[1],AF[1])-pv[1],lay=Math.min(1,Math.abs(p.rot)/88);
 h=h*(1-lay)+(p.air>.5?200:70)*lay; h=h+(r.stand-h)*Math.min(1,p.air)*(1-lay);
 var SR=up([r.j.SR[0]+p.xR*14,r.j.SR[1]+p.xR*34]),SL=up(r.j.SL),NK=up(r.j.neck);
 function len(k,x){return b[k].l*(1+(Math.max(1,Math.min(1.55,152/b[k].l))-1)*x);}
 var a=p.t*.5,ER=add(SR,dir(p.RU+a,b.RU.l*(1+.1*p.xR))),WR=add(ER,dir(p.RF+a,len('RF',p.xR))),EL=add(SL,dir(p.LU+a,b.LU.l*(1+.1*p.xL))),WL=add(EL,dir(p.LF+a,len('LF',p.xL)));
 c.save();c.scale(SC,SC);c.translate(0,-h-r.sole*(1-lay));c.rotate(p.rot*D2R);c.translate(-pv[0],-pv[1]);
 c.imageSmoothingEnabled=true;
 function part(n,rest,now,rot,ba,k){var q=P[n];c.save();c.translate(now[0],now[1]);c.rotate(rot);if(k&&k!==1){c.rotate(ba*D2R);c.scale(k,1);c.rotate(-ba*D2R);}
  c.drawImage(im,q[0],q[1],q[2],q[3],q[4]-rest[0],q[5]-rest[1],q[2]*2,q[3]*2);c.restore();}
 /* 발은 땅에 평평하게: 정강이가 많이 꺾일 때(발차기·눕기)만 같이 돌아감 */
 function leg(u,s,k,H,K,A,jA){var q=P[s],rt=p[k+'S']-b[k+'S'].a,cut=Math.round((jA[1]-q[5])/2),f=Math.max(lay,Math.min(1,p.air),Math.min(1,Math.max(0,(Math.abs(rt)-52)/22)));
  function sub(y,h,rest,now,an){c.save();c.translate(now[0],now[1]);c.rotate(an*D2R);c.drawImage(im,q[0],q[1]+y,q[2],h,q[4]-rest[0],q[5]+y*2-rest[1],q[2]*2,h*2);c.restore();}
  sub(cut-4,q[3]-cut+4,jA,A,rt*f);sub(0,cut+3,b[k+'S'].p,K,rt);part(u,H,H,(p[k+'T']-b[k+'T'].a)*D2R);}
 leg('bt','bs','B',HB,KB,AB,r.j.AB);leg('ft','fs','F',HF,KF,AF,r.j.AF);
 part('torso',wst,wst,t);
 part('lu',r.j.SL,SL,(p.LU+a-b.LU.a)*D2R,b.LU.a,1+.1*p.xL);part('ru',r.j.SR,SR,(p.RU+a-b.RU.a)*D2R,b.RU.a,1+.1*p.xR);
 part('head',r.j.neck,NK,(p.t*.55+p.h)*D2R);
 part('lf',b.LF.p,EL,(p.LF+a-b.LF.a)*D2R,b.LF.a,1+(len('LF',p.xL)/b.LF.l-1)*.8);part('rf',b.RF.p,ER,(p.RF+a-b.RF.a)*D2R,b.RF.a,1+(len('RF',p.xR)/b.RF.l-1)*.8);
 c.restore();
 return {WR:WR,WL:WL};
}
/* ===== 도트 아이콘 64×64 ===== */
var ICO={};
function mkIcon(n,fn,s){var k=document.createElement('canvas');k.width=k.height=s||64;var c=k.getContext('2d');c.lineJoin='round';fn(c);
 /* 가장자리를 딱딱하게 + 검은 테두리 = 도트 느낌 */
 var w=k.width,d=c.getImageData(0,0,w,w),a=d.data,m=new Uint8Array(w*w),i;for(i=0;i<w*w;i++){m[i]=a[i*4+3]>110?1:0;a[i*4+3]=m[i]?255:0;for(var q=0;q<3;q++)a[i*4+q]=Math.round(a[i*4+q]/17)*17;}
 for(i=0;i<w*w;i++)if(!m[i]){var x=i%w;if((x>0&&m[i-1])||(x<w-1&&m[i+1])||m[i-w]||m[i+w]){a[i*4]=18;a[i*4+1]=12;a[i*4+2]=26;a[i*4+3]=255;}}
 c.putImageData(d,0,0);ICO[n]=k;}
function R(c,f,x,y,w,h){c.fillStyle=f;c.fillRect(x,y,w,h);}
function O(c,f,x,y,r,r2){c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,r2||r,0,0,7);c.fill();}
function PL(c,f,p){c.fillStyle=f;c.beginPath();for(var i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();}
function T(c,s,x,y,z,f){c.fillStyle=f;c.font='900 '+z+'px "Noto Sans KR","Malgun Gothic",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);}
mkIcon('bag',function(c){R(c,'#5a3216',6,20,52,34);R(c,'#7a4822',8,22,48,14);R(c,'#3a2010',24,12,16,4);R(c,'#3a2010',22,12,4,10);R(c,'#3a2010',38,12,4,10);R(c,'#e8c14a',15,33,7,7);R(c,'#e8c14a',42,33,7,7);R(c,'#3a2010',6,36,52,2);});
mkIcon('coal',function(c){PL(c,'#ff8a1e',[14,26,18,8,25,18,32,3,39,18,47,8,50,26]);PL(c,'#ffe066',[22,26,26,16,32,10,38,16,42,26]);R(c,'#26222c',10,26,44,28);O(c,'#3a3542',32,26,22,8);O(c,'#26222c',32,54,22,7);[[32,26],[22,26],[42,26],[27,22],[37,22],[27,30],[37,30]].forEach(function(p){O(c,'#ff5a1e',p[0],p[1],2.6,1.8);});});
mkIcon('ball',function(c){O(c,'#f5f1e6',32,32,25);O(c,'#d9d2c4',38,39,16);O(c,'#f5f1e6',30,29,21);c.strokeStyle='#d8342c';c.lineWidth=2.5;c.beginPath();c.arc(6,32,20,-.9,.9);c.stroke();c.beginPath();c.arc(58,32,20,2.24,4.04);c.stroke();});
function bill(c,a,b,t,z){R(c,a,3,16,58,32);R(c,b,6,19,52,26);R(c,a,9,22,46,20);O(c,b,46,32,8);T(c,t,27,33,z,'#fff');}
mkIcon('bill',function(c){bill(c,'#3f8f5a','#8fd19a','29만',15);});
mkIcon('ticket',function(c){bill(c,'#2f62d8','#ffd84a','지역',14);});
mkIcon('tv',function(c){R(c,'#6a4424',3,13,58,42);R(c,'#8a5c34',3,13,58,5);R(c,'#1a2030',8,20,38,30);R(c,'#3f7fd0',10,22,34,26);T(c,'땡!',27,35,17,'#fff');O(c,'#d8b34a',53,26,4);O(c,'#d8b34a',53,37,4);R(c,'#2a1c10',49,44,9,2);R(c,'#2a1c10',49,48,9,2);c.strokeStyle='#bbb';c.lineWidth=2;c.beginPath();c.moveTo(20,2);c.lineTo(31,13);c.lineTo(45,2);c.stroke();R(c,'#3a2614',10,55,7,6);R(c,'#3a2614',46,55,7,6);});
mkIcon('hoop',function(c){c.lineWidth=5;['#2f7fe0','#e8c12c','#2a2a30','#2fa04a','#e0342c'].forEach(function(f,i){c.strokeStyle=f;c.beginPath();c.arc(32,32,27,i*1.2566,(i+1)*1.2566+.03);c.stroke();});});
mkIcon('cock',function(c){PL(c,'#1f7a5a',[4,18,16,22,18,40,8,42,2,32]);PL(c,'#2fae7c',[8,12,20,24,16,34,6,26]);O(c,'#e8762c',28,38,16,13);O(c,'#ffb347',24,38,9,7);PL(c,'#ffd27a',[34,42,34,20,48,18,50,30,44,46]);O(c,'#ffd27a',44,18,8);PL(c,'#e0342c',[36,12,38,4,42,8,46,2,49,8,53,6,52,14]);PL(c,'#ffb000',[51,16,61,20,51,22]);O(c,'#e0342c',50,26,3,5);R(c,'#111',46,15,3,3);R(c,'#ffb000',24,49,3,10);R(c,'#ffb000',33,49,3,10);R(c,'#ffb000',22,58,8,3);R(c,'#ffb000',31,58,8,3);});
mkIcon('lock',function(c){c.strokeStyle='#b8c0cc';c.lineWidth=7;c.beginPath();c.arc(32,24,14,Math.PI,0);c.lineTo(46,34);c.moveTo(18,24);c.lineTo(18,34);c.stroke();R(c,'#e0a81e',8,30,48,30);R(c,'#ffd35a',8,30,48,6);T(c,'실명',32,47,17,'#3a2400');});
mkIcon('gate',function(c){PL(c,'#2c4a52',[0,18,10,6,54,6,64,18]);PL(c,'#3f6a70',[4,15,12,7,52,7,60,15]);R(c,'#a8322a',2,18,60,7);R(c,'#2f8f6a',2,20,60,2);R(c,'#8a2a22',5,25,7,37);R(c,'#8a2a22',52,25,7,37);R(c,'#5a3218',12,27,20,35);R(c,'#6a3c1e',32,27,20,35);R(c,'#2a1608',31,27,2,35);for(var i=0;i<4;i++)for(var j=0;j<2;j++){R(c,'#e8c14a',16+j*9,33+i*7,2,2);R(c,'#e8c14a',37+j*9,33+i*7,2,2);}O(c,'#e8c14a',28,46,3);O(c,'#e8c14a',36,46,3);R(c,'#1c1c24',18,8,28,9);T(c,'大道無門',32,13,7,'#ffd84a');});
mkIcon('flower',function(c){R(c,'#2f8f3a',31,28,3,34);O(c,'#46b04f',22,48,9,4);O(c,'#46b04f',43,42,9,4);for(var i=0;i<6;i++)O(c,i%2?'#fff6d8':'#ffdf7a',32+Math.cos(i*1.047)*12,20+Math.sin(i*1.047)*12,8);O(c,'#ff9f2c',32,20,6);});
mkIcon('medal',function(c){PL(c,'#2f62d8',[18,0,30,0,38,22,28,26]);PL(c,'#4a86ff',[46,0,34,0,26,22,36,26]);O(c,'#c98a12',32,40,22);O(c,'#ffd23c',32,39,20);O(c,'#e8ab1e',32,39,15);T(c,'平和',32,40,14,'#7a4a00');});
mkIcon('talk',function(c){O(c,'#ffffff',32,27,29,21);PL(c,'#ffffff',[14,40,10,60,32,46]);T(c,'토론!',32,28,19,'#c08a00');});
mkIcon('plate',function(c){R(c,'#3a2414',4,20,56,24);R(c,'#5c3a20',4,20,56,5);R(c,'#e8c14a',9,27,46,13);T(c,'국회의원',32,34,10,'#2a1808');R(c,'#2a1808',2,44,60,5);});
mkIcon('balloon',function(c){[[18,20,'#ffd800'],[45,16,'#ffe95a'],[32,30,'#ffc400']].forEach(function(b){c.strokeStyle='#c9a000';c.lineWidth=1.6;c.beginPath();c.moveTo(b[0],b[1]+12);c.lineTo(32,62);c.stroke();O(c,b[2],b[0],b[1],13,15);O(c,'#fffbe0',b[0]-5,b[1]-5,3,4);});});
mkIcon('dozer',function(c){R(c,'#2a2a30',10,46,38,14);[16,24,32,41].forEach(function(x){O(c,'#777',x,53,4);});R(c,'#ffb81e',8,30,40,17);R(c,'#ffd35a',8,30,40,4);R(c,'#ffb81e',12,8,22,22);R(c,'#8fd0ff',16,12,15,13);R(c,'#555',40,20,4,11);PL(c,'#9aa0aa',[50,30,56,28,60,58,50,62,53,46]);R(c,'#777',46,42,7,4);});
mkIcon('car',function(c){R(c,'#2f7fe0',2,32,60,18);PL(c,'#2f7fe0',[12,32,20,16,42,16,54,32]);PL(c,'#bfe4ff',[17,31,23,19,30,19,30,31]);PL(c,'#bfe4ff',[33,31,33,19,41,19,49,31]);R(c,'#6fb0ff',2,33,60,3);O(c,'#1a1a20',15,50,8);O(c,'#1a1a20',49,50,8);O(c,'#ccc',15,50,4);O(c,'#ccc',49,50,4);R(c,'#fff2a0',58,37,5,6);});
mkIcon('flake',function(c){c.strokeStyle='#dff6ff';c.lineWidth=4.5;for(var i=0;i<6;i++){c.save();c.translate(32,32);c.rotate(i*1.0472);c.beginPath();c.moveTo(0,0);c.lineTo(0,-28);c.moveTo(-8,-23);c.lineTo(0,-15);c.lineTo(8,-23);c.stroke();c.restore();}O(c,'#7fd0ff',32,32,6);});
mkIcon('pot',function(c){O(c,'#ddd',14,8,4,6);O(c,'#ddd',32,5,4,6);O(c,'#ddd',50,8,4,6);R(c,'#3a2a24',6,26,52,24);O(c,'#3a2a24',32,50,26,11);O(c,'#5a4238',32,26,28,11);O(c,'#e0401e',32,26,24,8);R(c,'#fff0d8',20,22,9,6);R(c,'#fff0d8',36,25,9,5);O(c,'#4fae3a',31,23,4,2);R(c,'#ffb347',14,26,5,3);R(c,'#2a1c18',0,30,7,6);R(c,'#2a1c18',57,30,7,6);});
mkIcon('gavel',function(c){c.save();c.translate(32,26);c.rotate(-.5);R(c,'#8a5426',-4,4,8,42);R(c,'#6a3a18',-22,-15,44,22);R(c,'#a86a34',-22,-15,44,6);R(c,'#e8c14a',-16,-15,5,22);R(c,'#e8c14a',11,-15,5,22);c.restore();});
mkIcon('gourd',function(c){O(c,'#e0a01e',32,42,24,20);O(c,'#ffc93c',29,39,20,16);O(c,'#e0a01e',32,17,14,13);O(c,'#ffc93c',30,15,11,10);O(c,'#fff0a8',22,33,5,7);O(c,'#fff0a8',25,12,3,4);R(c,'#4a7a2a',31,0,4,7);T(c,'대박',32,44,16,'#a01e10');});
mkIcon('star',function(c){var p=[];for(var i=0;i<10;i++){var r=i%2?12:29;p.push(32+Math.sin(i*.6283)*r,33-Math.cos(i*.6283)*r);}PL(c,'#ffe066',p);O(c,'#fff8d0',30,30,7);});
mkIcon('drop',function(c){PL(c,'#4ab4ff',[32,4,50,36,48,50,32,60,16,50,14,36]);O(c,'#d8f2ff',25,40,5,8);});
mkIcon('fist',function(c){O(c,'#f0b07a',32,34,24,20);R(c,'#d88a50',14,22,3,20);R(c,'#d88a50',25,17,3,20);R(c,'#d88a50',36,17,3,20);R(c,'#d88a50',46,22,3,18);R(c,'#fff',14,50,36,9);});
mkIcon('eye',function(c){O(c,'#fff',32,32,29,16);O(c,'#e0342c',32,32,13);O(c,'#200',32,32,6);R(c,'#fff',34,26,4,4);});
mkIcon('sun',function(c){for(var i=0;i<8;i++){c.save();c.translate(32,32);c.rotate(i*.785);PL(c,'#ffb01e',[-5,-18,5,-18,0,-31]);c.restore();}O(c,'#ffd84a',32,32,17);O(c,'#fff2b0',28,28,7);});
mkIcon('cider',function(c){R(c,'#2fae6a',17,8,30,50);R(c,'#8ff2c0',19,10,5,46);R(c,'#c8ccd4',17,5,30,5);R(c,'#c8ccd4',17,55,30,5);T(c,'톡!',33,33,18,'#fff');});
mkIcon('oil',function(c){R(c,'#2a2a34',12,12,40,44);O(c,'#4a4a58',32,12,20,6);R(c,'#e0342c',12,22,40,4);R(c,'#e0342c',12,43,40,4);T(c,'油',32,35,15,'#ffd84a');});
mkIcon('candle',function(c){R(c,'#e0342c',8,38,10,18);R(c,'#e0342c',22,28,10,20);R(c,'#e0342c',36,16,10,22);R(c,'#ff6a5a',50,4,10,24);[12,26,40,54].forEach(function(x,i){R(c,'#e0342c',x,30-i*9>0?30-i*9:0,2,34);});});
mkIcon('snow',ICOcopy('flake'));mkIcon('water',ICOcopy('drop'));mkIcon('spring',function(c){for(var i=0;i<5;i++)O(c,'#ff9fc8',32+Math.cos(i*1.257-1.57)*15,32+Math.sin(i*1.257-1.57)*15,12);O(c,'#ffe066',32,32,7);});
function ICOcopy(n){return function(c){c.drawImage(ICO[n],0,0);};}
function skIcon(s){return s.ic||(s.k==='beam'?(s.eye?'eye':s.bub?'cider':'sun'):'fist');}

/* ===== 무대 (낮은 해상도로 그려서 3배 확대) ===== */
var ST=null;
function mk(w,h){var k=document.createElement('canvas');k.width=w;k.height=h;return k;}
function rnd(s){return function(){s=(s*16807)%2147483647;return s/2147483647;};}
function grad(c,w,h,a){var n=a.length-1,bands=26;for(var i=0;i<bands;i++){var f=i/(bands-1)*n,k=Math.min(n-1,Math.floor(f)),t=f-k,q=a[k].map(function(v,j){return Math.round(v+(a[k+1][j]-v)*t);});c.fillStyle='rgb('+q+')';c.fillRect(0,Math.floor(i*h/bands),w,Math.ceil(h/bands)+1);}}
function hill(c,w,h,base,amp,col,seed,f){var r=rnd(seed),a=r()*9,b=r()*9;c.fillStyle=col;for(var x=0;x<w;x+=2){var y=base-amp*(.55*Math.sin(x*f+a)+.3*Math.sin(x*f*2.7+b)+.15*Math.sin(x*f*6.1));c.fillRect(x,Math.round(y),2,h);}}
function pine(c,x,y,s,a,b){for(var i=0;i<4;i++){PL(c,i%2?b:a,[x-s*(.25+.13*i),y-s*1.1+i*s*.3+s*.35,x,y-s*1.5+i*s*.3,x+s*(.25+.13*i),y-s*1.1+i*s*.3+s*.35]);}R(c,'#4a3020',x-1,y-s*.02,3,s*.18);}
function roof(c,x,y,w,h,a,b){/* 기와지붕 */for(var i=0;i<h;i++){var k=i/h,ww=w*(.6+.4*k*k);c.fillStyle=(i%3===0)?b:a;c.fillRect(Math.round(x-ww/2),y+i,Math.round(ww),1);}c.fillStyle=b;for(var j=-w/2+4;j<w/2;j+=4)c.fillRect(x+j*(.8),y+1,1,h-2);R(c,'#e8e4d8',x-w*.3,y-2,w*.6,2);R(c,b,x-w/2-2,y+h-3,4,2);R(c,b,x+w/2-2,y+h-3,4,2);}
function crowd(c,w,y,n,seed){var r=rnd(seed),cs=['#c04a4a','#3f6ab0','#e0c04a','#5a9a5a','#8a5ab0','#ddd','#444a5a'];for(var i=0;i<n;i++){var x=r()*w,yy=y+r()*7;R(c,cs[Math.floor(r()*7)],x-3,yy,7,14);O(c,'#e8b48a',x+.5,yy-3,3);R(c,'#2a2024',x-2.5,yy-6.5,6,3);}}
function buildStage(id){
 var W=760,H=214,far=mk(W,H),mid=mk(900,H),fl=mk(1000,60),f=far.getContext('2d'),m=mid.getContext('2d'),g=fl.getContext('2d'),r=rnd(77),i,x,S={id:id,far:far,mid:mid,fl:fl};
 if(id==='blue'){grad(f,W,H,[[88,160,232],[170,212,246],[232,244,250]]);
  for(i=0;i<9;i++){x=r()*W;var y=14+r()*60;O(f,'#fff',x,y,22,7);O(f,'#fff',x+14,y-5,14,7);O(f,'#eef6fc',x-12,y+3,15,5);}
  hill(f,W,H,140,30,'#8fb0b8',5,.011);PL(f,'#6f9a88',[230,190,330,96,372,60,400,56,440,92,560,190]);PL(f,'#86ad96',[372,60,400,56,410,110,360,130]);PL(f,'#d8d0c0',[384,58,398,56,402,78,390,84]);hill(f,W,H,170,16,'#5f8f6a',9,.02);
  for(i=0;i<60;i++)pine(f,r()*W,196+r()*14,14+r()*10,'#3f7a4a','#356a42');
  /* 본관 */x=450;R(m,'#e9e4d6',x-120,128,240,60);R(m,'#cfc8b6',x-120,128,240,5);roof(m,x,84,290,46,'#2f73b8','#24568c');roof(m,x,66,170,22,'#3580c8','#24568c');for(i=0;i<9;i++){R(m,'#f7f3e8',x-114+i*27,133,8,52);R(m,'#7a4a34',x-104+i*27,146,15,36);}
  [x-220,x+220].forEach(function(q){R(m,'#e9e4d6',q-66,146,132,42);roof(m,q,118,156,30,'#2f73b8','#24568c');for(var k=0;k<6;k++){R(m,'#f7f3e8',q-62+k*23,149,6,38);R(m,'#7a4a34',q-54+k*23,158,13,24);}});
  for(i=0;i<16;i++){x=i*60+r()*20;if(Math.abs(x-450)>140)pine(m,x,196,34+r()*14,'#2f6a3a','#285a32');}
  R(m,'#5fa04a',0,186,900,28);R(m,'#76b85c',0,186,900,4);[250,650].forEach(function(q){R(m,'#ddd',q,70,3,118);flag(m,q+3,72,44);});crowd(m,230,190,24,3);
  floorT(g,'#cfc6b2','#b8ad96','#a3977e','#8a7f68');S.dust='#d8cfba';}
 if(id==='gwang'){grad(f,W,H,[[12,10,38],[36,24,78],[96,44,104]]);for(i=0;i<110;i++)R(f,'#fff',r()*W,r()*120,1,1);O(f,'#fff3cc',600,36,15);O(f,'#24184e',594,32,13);
  hill(f,W,H,140,26,'#1c1840',8,.012);for(i=0;i<34;i++){x=i*23;var h=50+r()*80;R(f,i%2?'#1e2050':'#262a60',x,H-h,22,h);for(var a=0;a<h/7-1;a++)for(var b=0;b<4;b++)if(r()<.5)R(f,r()<.7?'#ffd97a':'#8fd0ff',x+3+b*5,H-h+4+a*7,2,3);}
  x=450;R(m,'#8a8478',x-190,138,380,52);for(i=0;i<5;i++)for(var j=0;j<14;j++)R(m,'#787266',x-190+j*28+(i%2)*14,140+i*10,1,9);[-95,0,95].forEach(function(q){R(m,'#ffcf7a',x+q-17,152,34,40);O(m,'#ffcf7a',x+q,154,17,14);R(m,'#5a2418',x+q-13,158,12,34);R(m,'#5a2418',x+q+1,158,12,34);});
  R(m,'#a8382c',x-150,112,300,26);R(m,'#2f8f6a',x-150,112,300,5);for(i=0;i<13;i++){R(m,'#7a241c',x-148+i*24,116,5,22);R(m,'#ffdf9a',x-140+i*24,121,12,12);}roof(m,x,82,350,31,'#38465a','#263040');R(m,'#a8382c',x-120,66,240,16);roof(m,x,42,290,26,'#3c4a60','#263040');R(m,'#111',x-26,88,52,16);T(m,'光化門',x,96,13,'#ffd84a');
  [90,790].forEach(function(q){R(m,'#3a3a4a',q,100,4,90);O(m,'#fff0b0',q+2,98,8);m.globalAlpha=.16;O(m,'#ffe08a',q+2,98,40);m.globalAlpha=1;});crowd(m,900,186,80,5);
  R(m,'#2a2844',0,198,900,16);for(i=0;i<34;i++){x=i*27+8;R(m,i%3?'#ffb84a':'#ff7a5a',x,190+r()*3,3,4);}
  floorT(g,'#5a5870','#4c4a62','#3e3c54','#302e44');S.night=1;S.dust='#8a86a8';}
 if(id==='yeo'){grad(f,W,H,[[60,40,110],[214,92,104],[255,178,92],[255,226,150]]);O(f,'#fff2c0',380,132,30);O(f,'#ffe08a',380,132,24);for(i=0;i<12;i++){x=r()*W;O(f,i%2?'#e87a7a':'#c25a80',x,20+r()*70,40,4);}
  for(i=0;i<30;i++){x=i*26;var h2=30+r()*70;if(Math.abs(x-380)<70)h2*=.5;R(f,i%2?'#5a3a62':'#6a4468',x,H-20-h2,24,h2+20);for(var a2=0;a2<h2/8-1;a2++)if(r()<.6)R(f,'#ffd08a',x+4+Math.floor(r()*3)*6,H-16-h2+a2*8,3,3);}R(f,'#7a4a62',560,60,22,140);R(f,'#c89a5a',562,60,5,140);
  x=450;R(m,'#d8c4b0',x-180,120,360,66);R(m,'#efe0cc',x-186,112,372,10);for(i=0;i<13;i++)R(m,'#fff0dc',x-176+i*28.4,122,9,64);for(i=0;i<12;i++)R(m,'#8a6a70',x-165+i*28.4,126,15,58);R(m,'#e0ccb8',x-100,98,200,14);O(m,'#5a9a90',x,98,72,44);O(m,'#7ac0b0',x-14,90,44,30);R(m,'#efe0cc',x-80,96,160,8);R(m,'#d8c4b0',0,186,0,0);
  R(m,'#6a7a44',0,186,900,28);R(m,'#8a9a54',0,186,900,4);for(i=0;i<14;i++){x=i*66+r()*18;if(Math.abs(x-450)>200){R(m,'#5a3a2a',x-2,160,5,30);O(m,'#f0a0b8',x,150,20,17);O(m,'#ffc4d4',x-6,144,12,9);}}crowd(m,900,190,46,11);[240,660].forEach(function(q){R(m,'#ddd',q,66,3,122);flag(m,q+3,68,44);});
  floorT(g,'#c89a80','#b4866e','#9c705c','#80584a');S.dust='#e8c0a0';}
 if(id==='dokdo'){grad(f,W,H,[[70,150,220],[150,206,240],[255,232,200]]);O(f,'#fff6d0',560,104,18);R(f,'#2f7fb8',0,140,W,80);for(i=0;i<240;i++)R(f,r()<.5?'#5aa8d8':'#8fd0ee',r()*W,142+r()*70,4+r()*10,1);
  PL(f,'#7a7466',[190,146,214,92,236,44,250,40,268,80,300,120,322,146]);PL(f,'#96907e',[214,92,236,44,250,40,246,110,220,146]);PL(f,'#5f8a4a',[232,52,238,42,250,40,258,58,246,64]);PL(f,'#7a7466',[380,146,396,100,420,66,452,62,480,92,510,120,520,146]);PL(f,'#96907e',[396,100,420,66,440,62,430,120,400,146]);PL(f,'#5f8a4a',[410,78,422,64,454,62,470,82,440,80]);R(f,'#fff',446,50,5,14);R(f,'#e0342c',446,48,5,4);
  m.clearRect(0,0,900,H);for(i=0;i<14;i++){x=i*70+r()*30;PL(m,'#6a665a',[x-40,214,x-24,190-r()*14,x+4,182-r()*10,x+30,194,x+50,214]);PL(m,'#8a8676',[x-24,192,x+4,184,x-2,214,x-30,214]);}[200,700].forEach(function(q){R(m,'#ddd',q,76,3,122);flag(m,q+3,78,52);});R(m,'#8a8676',410,150,80,50);R(m,'#a8a490',410,150,80,5);T(m,'독도',450,174,26,'#2a2a2a');R(m,'#78746a',0,204,900,10);
  floorT(g,'#a8a294','#969082','#827c6e','#6a6458');S.dust='#ddd6c4';S.sea=1;}
 ST=S;
 function flag(c,x,y,w){var h=w*.66;R(c,'#fff',x,y,w,h);var cx=x+w/2,cy=y+h/2,q=h*.25;c.fillStyle='#d8302c';c.beginPath();c.arc(cx,cy,q,Math.PI,0);c.fill();c.fillStyle='#2050b0';c.beginPath();c.arc(cx,cy,q,0,Math.PI);c.fill();c.fillStyle='#d8302c';c.beginPath();c.arc(cx-q/2,cy,q/2,0,7);c.fill();c.fillStyle='#2050b0';c.beginPath();c.arc(cx+q/2,cy,q/2,0,7);c.fill();
  c.strokeStyle='#222';c.lineWidth=1;[[.2,.22,-1],[.8,.78,-1],[.8,.22,1],[.2,.78,1]].forEach(function(t){c.save();c.translate(x+w*t[0],y+h*t[1]);c.rotate(t[2]*.6);for(var i=-1;i<2;i++){c.beginPath();c.moveTo(i*2.4,-3.6);c.lineTo(i*2.4,3.6);c.stroke();}c.restore();});}
 function floorT(c,a,b,d,e){for(var y=0;y<60;y++){c.fillStyle=y%20<10?a:b;c.fillRect(0,y,1000,1);}
  for(var y2=0;y2<3;y2++)for(var x2=0;x2<20;x2++){if((x2+y2)%2)R(c,b,x2*50,y2*20,50,20);else R(c,a,x2*50,y2*20,50,20);R(c,d,x2*50,y2*20,50,1);R(c,d,x2*50,y2*20,1,20);}
  for(var i=0;i<900;i++)R(c,r()<.5?d:e,r()*1000,r()*60,2,1);
  /* 가운데 원 문양 */c.strokeStyle=d;c.lineWidth=2;c.beginPath();c.ellipse(500,30,120,24,0,0,7);c.stroke();c.beginPath();c.ellipse(500,30,108,20,0,0,7);c.stroke();T(c,'大拳',500,31,26,e);}
}
/* 화면에 무대 그리기: 카메라 cx, 확대 z, 바닥선 gy(화면) */
function drawStage(c,VW,VH,cx,z,gy,t){
 var S=ST;if(!S)return;c.imageSmoothingEnabled=false;
 var hz=gy-34*z,k=3*(1+(z-1)*.35),k2=3*(1+(z-1)*.75);
 var w=S.far.width*k,h=S.far.height*k;c.drawImage(S.far,VW/2-w/2-cx*.16,hz-h+6,w,h);
 if(hz-h>0){c.fillStyle=S.id==='gwang'?'#0c0a26':S.id==='yeo'?'#3c286e':'#58a0e8';c.fillRect(0,0,VW,hz-h+7);}
 w=S.mid.width*k2;h=S.mid.height*k2;c.drawImage(S.mid,VW/2-w/2-cx*.62*z,hz-h+4,w,h);
 var bot=VH-hz,rows=60;for(var i=0;i<rows;i++){var y0=hz+bot*Math.pow(i/rows,1.25),y1=hz+bot*Math.pow((i+1)/rows,1.25),s=(.78+.62*(y0-hz)/bot)*z*2.9;
  c.drawImage(S.fl,0,i,1000,1,VW/2-500*s-cx*s/2.9,Math.floor(y0),1000*s,Math.ceil(y1-y0)+1);}
 var g=c.createLinearGradient(0,hz,0,hz+60);g.addColorStop(0,'rgba(10,6,30,.5)');g.addColorStop(1,'rgba(10,6,30,0)');c.fillStyle=g;c.fillRect(0,hz,VW,60);
}

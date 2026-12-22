/* 격투 규칙: 1초에 60칸씩 계산. 좌표 x는 가운데가 0, y는 땅에서 높이 */
var EDGE=820,G={on:false};
function mkF(id,side,ai){var f=FBY[id];return {id:id,f:f,side:side,ai:ai||null,x:side?170:-170,y:0,vx:0,vy:0,face:side?-1:1,st:'idle',t:0,hp:100,max:100,shp:100,gauge:0,gd:100,cd:[0,0,0],mv:null,
 pose:restPose(id),hit:false,combo:0,cdmg:0,cshow:0,wins:0,fx:{burn:0,slow:0,lock:0,buff:0},inp:{},prev:{},buf:null,bt:0,tapT:0,tapD:0,flash:0,jug:0,ghost:[],aiT:0,aiP:{},stats:{dmg:0,maxc:0},inv:0,wk:0};}
function newMatch(o){G={on:true,mode:o.mode,diff:o.diff,P:[mkF(o.a,0,o.aiA),mkF(o.b,1,o.aiB)],round:1,best:o.mode==='train'?99:2,ph:'intro',pt:0,time:60,ents:[],fx:[],txt:[],stop:0,shake:0,slow:0,cut:null,cx:0,z:1,fr:0,done:o.done,dmgK:o.dmgK||1};
 buildStage(o.stage);startRound();}
function startRound(){G.ents=[];G.ph='intro';G.pt=0;G.time=60;G.cut=null;G.slow=0;G.P.forEach(function(p,i){p.x=i?170:-170;p.y=0;p.vx=p.vy=0;p.face=i?-1:1;p.st='idle';p.t=0;p.hp=p.shp=100;p.gd=100;p.cd=[0,0,0];p.fx={burn:0,slow:0,lock:0,buff:0};p.combo=0;p.jug=0;p.buf=null;p.inv=0;p.pose=restPose(p.id);p.ghost=[];if(G.mode==='train')p.gauge=100;});SND.round();}
function opp(p){return G.P[p.side?0:1];}
function set(p,s){p.st=s;p.t=0;p.hit=false;}
var FREE={idle:1,walk:1,crouch:1,guard:1,guardC:1};
function big(s,c,o){G.txt.push(Object.assign({s:s,c:c||'#fff',t:0,life:70,big:1},o||{}));}
function pop(x,y,s,c,z){G.txt.push({s:s,c:c||'#fff',x:x,y:y,t:0,life:48,z:z||26});}
function spark(x,y,n,c,v){for(var i=0;i<n;i++){var a=Math.random()*6.28,q=(v||7)*(.3+Math.random());G.fx.push({k:'p',x:x,y:y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,c:c,l:14+Math.random()*14,m:28,s:3+Math.random()*5});}}
function dust(x,n,v){for(var i=0;i<n;i++)G.fx.push({k:'d',x:x+(Math.random()-.5)*40,y:4,vx:(Math.random()-.5)*(v||4),vy:Math.random()*1.6,l:22,m:22,s:10+Math.random()*12});}
function ring(x,y,c,r){G.fx.push({k:'r',x:x,y:y,c:c,l:16,m:16,s:r||90});}
/* ----- 맞기 ----- */
function hurt(p,d,o){ /* p가 맞음. o: src,x,y,stun,kb,down,launch,gb,st,sp(스킬) */
 var a=o.src,dir=o.dir||(a.x<p.x?1:-1);
 if(p.inv>0||p.st==='lie'||p.st==='up'||p.st==='ko')return 0;
 var front=(p.face===-dir),gd=(p.st==='guard'||p.st==='guardC')&&front&&p.y<=0;
 var atk=a.f.pow*(a.fx.buff>0?1.35:1)*(a.hp<=25?1.12:1);
 if(gd){
  if(p.gt<8&&!o.nop){p.gauge=Math.min(100,p.gauge+14);a.gauge=Math.max(0,a.gauge-4);SND.parry();ring(p.x+p.face*46,210,'#9fe8ff',120);pop(p.x,370,'딱 막기!','#9fe8ff',30);if(!o.pj){set(a,'stag');a.vx=-a.face*7;}G.stop=7;return 0;}
  p.gd-=(d*1.5+4)*(o.gb||1);SND.guard();spark(p.x+p.face*46,o.y||210,7,'#bfe6ff',5);p.vx=dir*(o.kb||4)*.7;p.gauge=Math.min(100,p.gauge+2);
  if(o.sp){p.hp=Math.max(1,p.hp-d*.12*atk);}
  p.bs=Math.max(p.bs||0,8);
  if(p.gd<=0){p.gd=100;set(p,'stun');p.dur=78;SND.brk();ring(p.x,220,'#ff5a5a',170);big('가드 브레이크!','#ff7a6a',{y:.34,z:54,life:50});G.shake=9;}
  return 0;}
 var sc=Math.max(.32,1-.11*Math.max(0,a.combo-1)),rage=1,dd=d*atk*sc*(a.ai?G.dmgK:1)*(100/(p.f.hp||100));
 a.combo++;a.cdmg=(a.combo===1?0:a.cdmg)+dd;a.cshow=90;a.stats.dmg+=dd;a.stats.maxc=Math.max(a.stats.maxc,a.combo);
 a.gauge=Math.min(100,a.gauge+(o.ult?0:d*.85+1.5));p.gauge=Math.min(100,p.gauge+d*.6);
 p.hp-=dd;p.flash=6;var hy=o.y||220;
 SND.hit(o.sfx||.6);spark(o.x!==undefined?o.x:p.x-dir*24,hy,8+d*.7|0,'#ffd86a',6+d*.25);spark(p.x-dir*20,hy,5,'#fff',5);ring(p.x-dir*20,hy,'#fff3c0',46+d*3);
 pop(p.x+(Math.random()-.5)*40,330+Math.random()*30,String(Math.max(1,Math.round(dd))),d>=11?'#ffb03a':'#fff',d>=11?34:24);
 G.stop=Math.max(G.stop,o.stop||(d>=10?9:5));G.shake=Math.max(G.shake,Math.min(14,d*.7));
 if(o.st==='burn')p.fx.burn=150;if(o.st==='slow')p.fx.slow=170;if(o.st==='lock'){p.fx.lock=300;pop(p.x,390,'스킬 봉인!','#ffd35a',30);}
 p.mv=null;p.sk=null;p.vx=dir*(o.kb||4);
 if(p.hp<=0){if(G.mode==='train')p.hp=100;else{p.hp=0;set(p,'fall');p.vy=11;p.vx=dir*9;return dd;}}
 if(p.y>0||p.st==='fall'){p.jug++;set(p,'fall');p.vy=Math.max(3.5,(o.launch?11:7)-p.jug*.9);p.vx=dir*(3+(o.kb||3)*.25);}
 else if(o.launch){set(p,'fall');p.jug=1;p.vy=o.launch===true||o.launch===1?13:o.launch;p.vx=dir*3.6;}
 else if(o.down){set(p,'fall');p.jug=3;p.vy=6.5;p.vx=dir*(o.kb||6)*.75;}
 else if(o.st==='stun'){set(p,'stun');p.dur=72;}
 else{set(p,'hit');p.dur=o.stun||18;p.hk=hy<120?'hitL':(a.combo%2?'hitH':'hitL');}
 return dd;}
/* ----- 스킬 ----- */
function castSkill(p,i){var s=p.f.s[i];
 if(p.fx.lock>0){if(!p.ai)pop(p.x,390,'봉인됨!','#ffd35a');return false;}
 if(i<2&&p.cd[i]>0)return false;if(i===2&&p.gauge<100)return false;
 set(p,'skill');p.sk=s;p.si=i;p.vx=0;p.fired=0;p.lh=0;
 if(i<2)p.cd[i]=s.cd*60;else{p.gauge=0;G.cut={p:p,t:0,s:s};p.inv=70;SND.ult();}
 if(i<2)big(s.n,p.f.col,{side:p.side,sk:1,life:64});return true;}
var CASTF={swing:14,proj:14,rush:10,upper:9,beam:16,wave:16,heal:20,buff:18,drop:18,pillar:18};
function stepSkill(p){var s=p.sk,o=opp(p),t=p.t,F=CASTF[s.k],ult=p.si===2,end=F+20;
 function H(d,e){return Object.assign({src:p,sp:1,ult:ult,st:s.st,kb:7,stun:26,sfx:.9,gb:s.gb||1.4,nop:ult},e);}
 function box(r,lo,hi){return Math.abs(o.x-p.x)<r+38&&(o.x-p.x)*p.face>-30&&o.y<hi&&o.y+300>lo;}
 if(s.k==='swing'){if(t===F-5)SND.whoosh(1);if(t>=F&&t<F+6&&!p.lh&&box(s.reach-38,40,320)){p.lh=1;hurt(o,s.dmg,H(0,{kb:14,down:1,y:230}));}if(t<F)p.vx=p.face*3;}
 else if(s.k==='proj'){var n=s.cnt||1,gap=s.fan?0:9;end=F+(n-1)*gap+16;
  while(p.fired<n&&t>=F+p.fired*gap){var i=p.fired++,u=(s.up||0)+(s.fan?(i-1)*2.4:0);
   G.ents.push({k:'proj',o:p,s:s,ic:s.ic,x:p.x+p.face*70,y:s.roll?s.sz/2:s.hop?s.sz/2+40:205+(s.cnt&&!s.fan?(i-1)*26:0),vx:p.face*s.sp,vy:u,g:s.gr||(s.hop?.55:0),t:0,life:s.back?170:130,rot:0,dir:p.face,hits:0,ult:ult});
   SND[s.ic==='cock'?'cock':'shot']();}}
 else if(s.k==='rush'){end=F+s.fr+14;if(t===F)SND.whoosh(1);if(t>=F&&t<F+s.fr&&!p.lh){p.vx=p.face*s.sp;if(t%3===0){p.ghost.push({x:p.x,y:p.y,t:14});dust(p.x-p.face*50,1);}
   if(box(s.ic?100:78,20,300)){p.lh=1;p.vx=p.face*3;p.t=F+s.fr;hurt(o,s.dmg,H(0,s.ic?{launch:10,kb:8}:{down:1,kb:14}));if(s.ic){SND.boom();dust(o.x,8,9);}}}
   if(Math.abs(p.x)>EDGE-6&&t<F+s.fr&&t>F+3)p.t=Math.max(t,F+s.fr);}
 else if(s.k==='upper'){end=F+40;if(t===F){SND.whoosh(1);p.vy=9.5;p.y=1;p.vx=p.face*5;}if(t>=F&&t<F+12&&!p.lh&&box(105,40,420)){p.lh=1;hurt(o,s.dmg,H(0,{launch:15.5,kb:4,y:290}));G.fx.push({k:'arc',x:p.x+p.face*60,y:120,c:p.f.col,l:16,m:16,s:200});}}
 else if(s.k==='beam'){end=F+34;if(t===F){SND[s.bub?'water':'beam']();G.ents.push({k:'beam',o:p,s:s,t:0,life:26,dir:p.face});}
   if(t>=F&&t<F+24&&(t-F)%6===0&&(o.x-p.x)*p.face>0&&o.y<290){var last=t-F>=18;hurt(o,s.dmg/4,H(0,{kb:last?12:2,stun:last?26:16,stop:2,sfx:.4,y:230,pj:1,nop:1,down:last}));}}
 else if(s.k==='wave'){var c=s.cnt||1;end=F+(c-1)*13+18;while(p.fired<c&&t>=F+p.fired*13){p.fired++;G.ents.push({k:'wave',o:p,s:s,ic:s.ic,x:p.x+p.face*60,vx:p.face*(ult?14:11),t:0,life:120,dir:p.face,ult:ult,h:s.big?1.45:ult?1.2:1,last:p.fired===c});SND.water();G.shake=Math.max(G.shake,5);}
   if(s.heal&&t===F+10)heal(p,s.heal);}
 else if(s.k==='heal'){end=F+22;if(t===F){heal(p,s.heal);}}
 else if(s.k==='buff'){end=F+18;if(t===F){p.fx.buff=420;p.gauge=Math.min(100,p.gauge+s.gain);SND.heal();ring(p.x,190,'#ffe066',220);pop(p.x,390,'공격력 UP!','#ffe066',32);for(var q=0;q<24;q++)G.fx.push({k:'i',ic:'star',x:p.x+(Math.random()-.5)*240,y:Math.random()*320,vx:0,vy:3+Math.random()*3,l:40,m:40,s:24});}}
 else if(s.k==='drop'){end=F+50;if(t===F)G.ents.push({k:'drop',o:p,s:s,ic:s.ic,x:o.x,y:760,t:0,life:150,sz:s.sz,dir:p.face,ult:1});}
 else if(s.k==='pillar'){end=F+s.cnt*15+16;while(p.fired<s.cnt&&t>=F+p.fired*15){p.fired++;G.ents.push({k:'pillar',o:p,s:s,ic:s.ic,x:s.ic==='candle'?Math.max(-EDGE,Math.min(EDGE,o.x+(p.fired-1)*8*p.face)):o.x,t:0,life:46,n:p.fired,dir:p.face,ult:1});}}
 if(p.t>=end&&p.y<=0){set(p,'idle');p.sk=null;}
}
function heal(p,v){var h=Math.max(0,Math.min(100-p.hp,v));p.hp+=h;SND.heal();if(h>=1)pop(p.x,390,'+'+Math.round(h),'#7dff9a',34);for(var q=0;q<16;q++)G.fx.push({k:'i',ic:p.f.id==='jin'?'spring':p.f.id==='mhyun'?'balloon':'flower',x:p.x+(Math.random()-.5)*180,y:Math.random()*260,vx:0,vy:2+Math.random()*2.5,l:40,m:40,s:28});}
function stepEnts(){for(var i=G.ents.length-1;i>=0;i--){var e=G.ents[i],p=e.o,o=opp(p),s=e.s,hitO=null;e.t++;
  function HH(x){return Object.assign({src:p,sp:1,ult:e.ult,pj:1,st:s.st,kb:7,stun:24,sfx:.8,dir:(e.vx||0)>0?1:(e.vx||0)<0?-1:0,gb:1.2,nop:!!e.ult},x);}
  if(e.k==='proj'){e.vy-=e.g;e.x+=e.vx;e.y+=e.vy;e.rot+=.16*e.dir*(s.ic==='talk'||s.ic==='pot'?0:1)*(s.roll?1.2:1);
   if(s.hop&&e.y<s.sz/2){e.y=s.sz/2;e.vy=6.5;}if(s.roll)e.y=s.sz/2;
   if(s.back&&e.t===62){e.vx*=-1;e.dir*=-1;e.hits=0;}
   if(e.hits<1&&Math.abs(e.x-o.x)<44+s.sz*.38&&e.y+s.sz*.35>o.y&&e.y-s.sz*.35<o.y+(o.st==='crouch'||o.st==='guardC'?225:320)&&o.inv<=0&&o.st!=='lie'&&o.st!=='up'){e.hits++;hurt(o,s.dmg,HH({x:e.x,y:Math.max(60,e.y),launch:s.launch?11:0,down:!s.launch&&s.dmg>=11,stun:s.fan?30:24}));if(!s.back)e.life=0;}
   for(var j=0;j<G.ents.length;j++){var q=G.ents[j];if(q!==e&&q.k==='proj'&&q.o!==p&&!s.roll&&!q.s.roll&&Math.abs(q.x-e.x)<50&&Math.abs(q.y-e.y)<70){q.life=e.life=0;spark(e.x,e.y,14,'#fff',7);ring(e.x,e.y,'#fff',90);SND.guard();}}
   if(e.y<s.sz*.3&&!s.roll&&!s.hop){e.life=0;spark(e.x,20,10,s.st==='burn'?'#ff8a3a':'#ddd',5);dust(e.x,4);}
   if(s.st==='burn'&&e.t%2===0)G.fx.push({k:'p',x:e.x,y:e.y+14,vx:-e.vx*.1,vy:1.5,c:'#ff8a1e',l:14,m:14,s:9});
   if(Math.abs(e.x)>EDGE+260)e.life=0;}
  else if(e.k==='wave'){e.x+=e.vx;if(!e.hits&&Math.abs(e.x-o.x)<72&&o.y<150*e.h){e.hits=1;hurt(o,s.dmg,HH({y:120,kb:e.last?13:6,down:e.last&&(s.cnt||1)>1,stun:30}));}if(e.t%2===0)G.fx.push({k:'i',ic:e.ic,x:e.x+(Math.random()-.5)*60,y:20+Math.random()*120*e.h,vx:e.vx*.3,vy:2+Math.random()*2,l:18,m:18,s:22});if(Math.abs(e.x)>EDGE+300)e.life=0;}
  else if(e.k==='drop'){var TL=30;if(e.t<TL){e.x+=(o.x-e.x)*.12;}else{e.vy=(e.vy||6)+2.6;e.y-=e.vy;var land=e.sz*.42;if(e.y<=land){e.y=land;if(!e.hits){e.hits=1;SND.boom();if(e.ic==='tv'||e.ic==='gavel')SND.bell();G.shake=22;G.stop=8;dust(e.x,22,16);ring(e.x,40,'#fff0b0',330);if(Math.abs(o.x-e.x)<e.sz*.52+30&&o.y<260)hurt(o,s.dmg,HH({dir:o.x>=e.x?1:-1,launch:s.st?0:12,y:260,kb:5,sfx:1,gb:3,stop:14}));e.end=e.t+34;}}}
   if(e.end&&e.t>e.end)e.life=0;}
  else if(e.k==='pillar'){if(e.t===14){SND.boom();G.shake=Math.max(G.shake,9);dust(e.x,8,8);}if(e.t>=14&&e.t<26&&!e.hits&&Math.abs(o.x-e.x)<76&&o.y<480){e.hits=1;hurt(o,s.dmg,HH({dir:e.dir,launch:9+e.n,kb:2,y:200+o.y,gb:2}));}}
  if(--e.life<=0)G.ents.splice(i,1);}}
/* ----- 조작 → 행동 ----- */
function control(p){var I=p.inp,V=p.prev,o=opp(p),fw=(p.face>0?I.r:I.l),bw=(p.face>0?I.l:I.r);
 ['a','s1','s2','s3'].forEach(function(k){if(I[k]&&!V[k]){p.buf=k;p.bt=9;}});if(p.bt>0)p.bt--;else p.buf=null;
 var sd=I.r&&!V.r?1:I.l&&!V.l?-1:0;if(sd){if(p.tapD===sd&&G.fr-p.tapT<15&&FREE[p.st]&&p.y<=0){set(p,'dash');p.dd=sd;p.tapD=0;SND.whoosh(.3);dust(p.x,4);}else{p.tapD=sd;p.tapT=G.fr;}}
 var sl=p.fx.slow>0?.6:1;
 if(FREE[p.st]&&p.y<=0){
  if(p.buf){var b=p.buf;if(b==='a'){p.buf=null;atk(p,I.d?'sweep':fw?'heavy':'jab');return;}if(castSkill(p,b==='s1'?0:b==='s2'?1:2)){p.buf=null;return;}p.buf=null;}
  if(p.bs>0){p.bs--;return;}
  if(I.g){var gs=I.d?'guardC':'guard';if(p.st!=='guard'&&p.st!=='guardC'){p.gt=0;}if(p.st!==gs)p.st=gs;p.vx*=.7;return;}
  if(I.u&&!V.u){set(p,'jump');p.vy=14.5;p.y=1;p.vx=(I.r?1:I.l?-1:0)*6.5*sl;SND.jump();dust(p.x,4);return;}
  if(I.d){if(p.st!=='crouch')set(p,'crouch');p.vx*=.6;return;}
  if(I.l||I.r){if(p.st!=='walk')set(p,'walk');p.vx=(I.r?1:-1)*(fw?5.2:4)*p.f.spd*sl;}else{if(p.st!=='idle')set(p,'idle');p.vx*=.6;}
 }else if(p.st==='jump'&&p.buf==='a'){p.buf=null;atk(p,'air');}
 else if(p.st==='dash'&&p.t>4&&p.buf){if(p.buf==='a'){p.buf=null;atk(p,'heavy');}else{set(p,'idle');}}
}
function atk(p,m){p.mv=MOVES[m];p.st='atk';p.t=0;p.lh=0;p.vx*=.4;}
function stepF(p){var o=opp(p),I=p.inp;p.t++;if(p.gt!==undefined)p.gt++;
 for(var i=0;i<2;i++)if(p.cd[i]>0)p.cd[i]-=G.mode==='train'?4:1;if(G.mode==='train')p.gauge=100;
 ['slow','lock','buff'].forEach(function(k){if(p.fx[k]>0)p.fx[k]--;});
 if(p.fx.burn>0){p.fx.burn--;if(p.fx.burn%30===0&&p.hp>1.5)p.hp-=1;if(p.fx.burn%4===0)G.fx.push({k:'p',x:p.x+(Math.random()-.5)*60,y:p.y+60+Math.random()*200,vx:0,vy:2.4,c:Math.random()<.5?'#ff7a1e':'#ffc83a',l:16,m:16,s:9});}
 if(p.inv>0)p.inv--;if(p.flash>0)p.flash--;if(p.cshow>0)p.cshow--;if(p.gd<100&&p.st!=='guard'&&p.st!=='guardC')p.gd=Math.min(100,p.gd+.28);
 p.shp+=(p.hp-p.shp)*(p.st==='hit'||p.st==='fall'?0:.09);
 if(o.st!=='hit'&&o.st!=='fall'&&o.st!=='stun'&&p.combo&&p.cshow<70)p.combo=0;
 if(FREE[p.st]&&Math.abs(o.x-p.x)>14)p.face=o.x>p.x?1:-1;
 control(p);
 if(p.st==='atk'){var m=p.mv,T=m.su+m.ac+m.re;
  if(p.t===m.su-2)SND.whoosh(m.dmg/12);if(p.t<=m.su&&m.step)p.vx=p.face*m.step*.8;
  if(p.t>=m.su&&p.t<m.su+m.ac&&!p.lh){var ex=(o.x-p.x)*p.face,oh=o.st==='crouch'||o.st==='guardC'?215:o.st==='lie'?40:320;
   if(ex>-20&&ex<m.reach+34&&p.y+m.lo<o.y+oh&&p.y+m.hi>o.y+(m.low&&o.y>0?0:0)){p.lh=1;hurt(o,m.dmg,{src:p,dir:p.face,stun:m.stun,kb:m.kb,down:m.down,launch:m.launch,gb:m.gb,sfx:m.sfx,x:p.x+p.face*Math.min(m.reach*.8,ex),y:p.y+(m.low?35:(m.lo+m.hi)/2+20)});if(p.st!=='atk')return;}}
  if(p.lh&&m.next&&p.buf==='a'&&p.t>m.su+2){p.buf=null;atk(p,m.next);}
  else if(p.lh&&p.buf&&p.buf!=='a'&&p.t>m.su+2&&p.y<=0){var b=p.buf;p.buf=null;castSkill(p,+b[1]-1);}
  else if(m===MOVES.air){if(p.y<=0){set(p,'idle');}}else if(p.t>=T)set(p,'idle');}
 else if(p.st==='skill')stepSkill(p);
 else if(p.st==='dash'){p.vx=p.dd*(p.t<11?14:5)*p.f.spd*(p.fx.slow>0?.6:1);if(p.t%3===0)p.ghost.push({x:p.x,y:p.y,t:9});if(p.dd!==p.face&&p.t<8)p.inv=1;if(p.t>15)set(p,'idle');}
 else if(p.st==='hit'){if(p.t>p.dur)set(p,'idle');}
 else if(p.st==='stag'){if(p.t>26)set(p,'idle');}
 else if(p.st==='stun'){if(p.t>p.dur)set(p,'idle');}
 else if(p.st==='lie'){if(p.hp<=0){p.st='ko';}else if(p.t>26||(p.t>10&&(I.u||I.a||I.g)))set(p,'up');}
 else if(p.st==='up'){p.inv=2;if(p.t>16){set(p,'idle');p.inv=16;p.jug=0;}}
 /* 움직임 */
 if(p.y>0||p.vy>0){p.y+=p.vy;p.vy-=p.st==='fall'?.62:.78;if(p.y<=0){p.y=0;p.vy=0;SND.land();dust(p.x,5);if(p.st==='fall'){set(p,'lie');SND.hit(.3);G.shake=Math.max(G.shake,5);p.vx*=.4;}else if(p.st==='jump')set(p,'idle');}}
 else if(p.st==='fall'&&p.t>1)set(p,'lie');
 if(p.y<=0&&(p.st==='hit'||p.st==='atk'||p.st==='guard'||p.st==='guardC'||p.st==='lie'||p.st==='stag'||p.st==='stun'||p.st==='ko'||p.st==='win'))p.vx*=.84;if(p.st==='skill'&&p.y<=0)p.vx*=.8;
 p.x+=p.vx;if(Math.abs(p.x)>EDGE)p.x=EDGE*Math.sign(p.x);p.wk+=p.vx*p.face;
}
function push(){var a=G.P[0],b=G.P[1];if(a.st==='lie'||b.st==='lie'||a.st==='ko'||b.st==='ko'||a.st==='up'||b.st==='up')return;var d=b.x-a.x,ad=Math.abs(d),mn=96;if(ad<mn&&Math.abs(a.y-b.y)<230){var s=d>=0?1:-1,q=(mn-ad)/2;a.x-=s*q;b.x+=s*q;[a,b].forEach(function(p,i){if(Math.abs(p.x)>EDGE){var ov=Math.abs(p.x)-EDGE;p.x-=ov*Math.sign(p.x);G.P[1-i].x-=ov*Math.sign(p.x);}});}
 var far=1080;if(ad>far){var q2=(ad-far)/2,s2=d>0?1:-1;a.x+=s2*q2;b.x-=s2*q2;}}
/* 자세 고르기 */
function animF(p){var n='idle',k=.3,x=null,t=p.t;
 switch(p.st){
  case 'walk':n='idle';var w=Math.sin(p.wk*.045);x={BT:RIG[p.id].rest.BT+w*17,BS:RIG[p.id].rest.BS+w*6+Math.max(0,-Math.cos(p.wk*.045))*22,FT:RIG[p.id].rest.FT-w*17,FS:RIG[p.id].rest.FS-w*6+Math.max(0,Math.cos(p.wk*.045))*22,t:p.vx*p.face>0?5:-3};k=.45;break;
  case 'crouch':n='crouch';k=.4;break;case 'guard':n='guard';k=.55;break;case 'guardC':n='guardC';k=.55;break;case 'jump':n='jump';k=.3;x={air:0};break;
  case 'dash':n=p.dd===p.face?'ride':'guard';k=.35;break;
  case 'atk':n=t<p.mv.su-2?p.mv.wind:t<p.mv.su+p.mv.ac+(p.mv.re*.4)?p.mv.pose:'idle';k=t<p.mv.su-2?.42:t<p.mv.su+p.mv.ac+p.mv.re*.4?.66:.25;break;
  case 'hit':n=p.hk||'hitH';k=.5;break;case 'stag':n='hitH';k=.4;break;case 'stun':n='stun';x={t:10+Math.sin(G.fr*.13)*8,h:20+Math.sin(G.fr*.13+1)*10};k=.2;break;
  case 'fall':n='fall';k=.24;break;case 'lie':case 'ko':n='lie';k=.32;break;case 'up':n='up';k=.2;break;case 'win':n='win';k=.16;x={RU:-108+Math.sin(G.fr*.16)*8};break;case 'tired':n='tired';k=.12;break;
  case 'skill':var F=CASTF[p.sk.k],b=t<F;k=b?.28:.55;
   switch(p.sk.k){case 'swing':n=b?'throwW':'throw';break;case 'proj':n=(b||((t-F)%9>5&&p.fired<(p.sk.cnt||1)))?'throwW':'throw';break;case 'rush':n=p.sk.ic?'ride':b?'crossW':'cross';break;case 'upper':n=b?'upperW':'upper';break;case 'beam':n=p.sk.eye?'eye':b?'throwW':'aim';break;case 'wave':n=b?'raise':'stomp';break;case 'pillar':n=b?'raise':'stomp';break;default:n='raise';}}
 if(p.st==='idle'){var br=Math.sin(G.fr*.09+p.side*2);x={BT:RIG[p.id].rest.BT+br*2.4,BS:RIG[p.id].rest.BS-br*2.2,FT:RIG[p.id].rest.FT-br*2.4,FS:RIG[p.id].rest.FS+br*2.2,RF:RIG[p.id].rest.RF+br*5,LF:RIG[p.id].rest.LF-br*5,h:br*1.2};}
 var tg=POSE[n];if(x){tg=Object.assign({},tg,x);}easePose(p.pose,p.id,tg,k);
 for(var i=p.ghost.length-1;i>=0;i--)if(--p.ghost[i].t<=0)p.ghost.splice(i,1);
}
/* ----- 컴퓨터 ----- */
function think(p){var o=opp(p),D=DIFF[G.diff],I={},d=Math.abs(o.x-p.x),f=p.face>0?'r':'l',b=p.face>0?'l':'r',R=Math.random;
 var P=p.aiP;p.aiT--;
 /* 막기: 상대가 때리려 할 때 */
 var dang=(o.st==='atk'&&d<o.mv.reach+60&&o.t<o.mv.su+o.mv.ac)||(o.st==='skill'&&(o.sk.k==='rush'||o.sk.k==='swing'||o.sk.k==='upper')&&d<430)||(o.st==='skill'&&o.sk.k==='beam');
 var pj=G.ents.some(function(e){return e.o===o&&((e.vx&&(p.x-e.x)*e.vx>0&&Math.abs(p.x-e.x)<Math.abs(e.vx)*17)||e.k==='drop'&&e.t>26||e.k==='pillar');});
 if((dang||pj)&&!P.dk){P.dk=1;P.g=R()<D.guard;P.gt=(R()*D.react*.5)|0;P.jm=pj&&R()<.3;}
 if(!dang&&!pj)P.dk=0;
 if(P.dk&&P.g){if(P.gt-->0)return I;if(P.jm){I.u=1;I[f]=1;return I;}I.g=1;if(o.mv&&o.mv.low)I.d=1;return I;}
 if(p.aiT<=0){p.aiT=8+R()*D.react;P.act='';
  var canU=p.gauge>=100&&p.fx.lock<=0,hitme=o.st==='hit'||o.st==='stun'||o.st==='fall';
  if(canU&&(hitme||R()<D.skill*.5))P.act='s3';
  else if(p.fx.lock<=0&&R()<D.skill){var c=[];p.f.s.slice(0,2).forEach(function(s,i){if(p.cd[i]>0)return;var ok={swing:d<200,rush:d<480,upper:d<150,proj:d>190,beam:d>150,wave:d>150,heal:p.hp<62&&d>240,buff:d>260}[s.k];if(ok)c.push('s'+(i+1));});if(c.length)P.act=c[(R()*c.length)|0];}
  if(!P.act){if(d<205)P.act=R()<D.agg?(R()<.62?'combo':R()<.5?'sweep':'heavy'):R()<.4?'back':'wait';else P.act=R()<D.agg+.15?(d>420&&R()<.3?'dash':d<330&&R()<.16?'jumpin':'go'):R()<.4?'back':'wait';}
  P.n=0;}
 P.n=(P.n||0)+1;
 switch(P.act){case 's1':case 's2':case 's3':if(P.n===2)I[P.act]=1;break;
  case 'combo':p.aiT=Math.max(p.aiT,2);if(p.st==='atk'?(p.lh&&p.t%4===0):P.n%6===1)I.a=1;if(P.n>34)p.aiT=0;break;
  case 'sweep':I.d=1;if(P.n===4)I.a=1;break;case 'heavy':I[f]=1;if(P.n===3)I.a=1;break;
  case 'go':I[f]=1;if(d<150)p.aiT=0;break;case 'back':I[b]=1;break;case 'dash':if(P.n===2||P.n===6)I[f]=1;break;
  case 'jumpin':I[f]=1;if(P.n===2)I.u=1;if(p.st==='jump'&&p.vy<1&&d<170)I.a=1;p.aiT=Math.max(p.aiT,2);if(P.n>45)p.aiT=0;break;}
 return I;}
/* ----- 한 칸 진행 ----- */
function tick(){
 G.fr++;var a=G.P[0],b=G.P[1];
 for(var i=G.txt.length-1;i>=0;i--)if(++G.txt[i].t>G.txt[i].life)G.txt.splice(i,1);
 if(G.shake>0)G.shake*=.88;
 if(G.cut){G.cut.t++;if(G.cut.t>62)G.cut=null;return;}
 if(G.stop>0){G.stop--;return;}
 for(i=G.fx.length-1;i>=0;i--){var e=G.fx[i];e.l--;e.x+=e.vx||0;e.y+=e.vy||0;if(e.k==='p')e.vy-=.32;if(e.l<=0)G.fx.splice(i,1);}
 G.pt++;
 if(G.ph==='intro'){a.inp=b.inp={};if(G.pt===10)big(G.mode==='train'?'연습':(a.wins===1&&b.wins===1?'마지막 라운드':'제 '+G.round+' 라운드'),'#ffe08a',{y:.42,z:92,life:62});if(G.pt===80){big('대결!','#ff5a4a',{y:.42,z:130,life:40});SND.fight();}if(G.pt>=92){G.ph='fight';G.pt=0;}
  [a,b].forEach(animF);cam();return;}
 if(G.ph==='fight'){
  if(G.mode!=='train'&&G.fr%60===0){G.time--;if(G.time<=10&&G.time>0)SND.tick();}
  [a,b].forEach(function(p){p.prev=p.inp;p.inp=p.ai==='cpu'?think(p):p.ai==='dummy'?{}:readInput(p.side);});
 }else{a.prev=a.inp;b.prev=b.inp;a.inp={};b.inp={};}
 stepF(a);stepF(b);push();stepEnts();animF(a);animF(b);cam();
 if(G.ph==='fight'){var ka=a.hp<=0,kb=b.hp<=0;
  if(ka||kb||G.time<=0){G.ph='ko';G.pt=0;G.w=ka&&kb?null:ka?b:kb?a:a.hp===b.hp?null:a.hp>b.hp?a:b;
   if(ka||kb){G.slow=70;SND.ko();G.shake=18;big('K.O.','#ff4a3a',{y:.42,z:170,life:95});}else big('시간 끝!','#ffe08a',{y:.42,z:110,life:90});
   if(G.w){G.w.wins++;if(G.w.hp>=99.5)G.perf=1;else G.perf=0;}else{a.wins++;b.wins++;}}}
 else if(G.ph==='ko'){if(G.slow>0)G.slow--;
  if(G.pt===105){[a,b].forEach(function(p){if(p.hp>0){set(p,p===G.w?'win':'tired');p.y=0;}});if(G.w){SND.win();big(G.w.f.n+' 승리!',G.w.f.col,{y:.3,z:84,life:100});if(G.perf)big('퍼펙트!','#ffe066',{y:.45,z:60,life:100});}else big('무승부','#fff',{y:.36,z:90,life:100});}
  if(G.pt>225){var am=a.wins>=2,bm=b.wins>=2;if((am||bm)&&a.wins!==b.wins){G.ph='end';G.on=false;G.done(a.wins>b.wins?0:1);}else{G.round++;startRound();}}}
}
function cam(){var a=G.P[0],b=G.P[1],d=Math.abs(a.x-b.x),m=(a.x+b.x)/2,zt=Math.max(.8,Math.min(1.22,1.36-d/1500));if(G.ph==='ko'&&G.w){zt=1.3;if(G.pt>100)m=G.w.x;}G.z+=(zt-G.z)*.06;var lim=Math.max(0,EDGE+150-(VIEW.w/2)/G.z);m=Math.max(-lim,Math.min(lim,m));G.cx+=(m-G.cx)*.12;}

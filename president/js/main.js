/* 화면·조작·메뉴 */
var $=function(i){return document.getElementById(i);},VIEW={w:1280,h:720},INPUT=[{},{}],cv=$('cv'),cx=cv.getContext('2d');
var SET={diff:localStorage.getItem('dg-diff')||'normal'},SEL={mode:'arcade',a:null,b:null,step:0,stage:-1},ARC=null,PAUSE=false,touch=matchMedia('(pointer:coarse)').matches;
if(!DIFF[SET.diff])SET.diff='normal';
function resize(){var w=innerWidth,h=innerHeight,r=Math.max(1.2,Math.min(2.3,w/h));VIEW.w=Math.round(720*r);VIEW.h=720;var sc=Math.min(w/VIEW.w,h/720),d=Math.min(2,devicePixelRatio||1);cv.style.width=VIEW.w*sc+'px';cv.style.height=720*sc+'px';VIEW.s=Math.min(1.6,sc*d);cv.width=Math.round(VIEW.w*VIEW.s);cv.height=Math.round(720*VIEW.s);}
addEventListener('resize',resize);resize();
/* ===== 그리기 ===== */
var GY=628;
function sx(x){return VIEW.w/2+(x-G.cx)*G.z;}
function sy(y){return GY-y*G.z;}
function txt(s,x,y,z,c,al,lw,sk){cx.save();cx.translate(x,y);if(sk)cx.transform(1,0,-.18,1,0,0);cx.font='900 '+z+'px '+(z<23?'':'"Black Han Sans",')+'"Noto Sans KR","Malgun Gothic",sans-serif';cx.textAlign=al||'center';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=lw===undefined||lw===null?(z<23?3.5:z*.16):lw;cx.strokeStyle='#140a20';if(cx.lineWidth)cx.strokeText(s,0,0);cx.fillStyle=c;cx.fillText(s,0,0);cx.restore();}
function drawF(p){var a=cx,x=sx(p.x),z=G.z;
 p.ghost.forEach(function(g){a.save();a.globalAlpha=g.t/30;a.translate(sx(g.x),sy(g.y));a.scale(z*p.face,z);puppet(a,p.id,p.pose);a.restore();});
 if(p.fx.buff>0||p.hp<=25&&p.hp>0){a.save();a.globalCompositeOperation='lighter';var c=p.fx.buff>0?'255,214,80':'255,60,40',q=.2+.08*Math.sin(G.fr*.2),g=a.createRadialGradient(x,sy(p.y+170),10,x,sy(p.y+170),190*z);g.addColorStop(0,'rgba('+c+','+q*1.7+')');g.addColorStop(1,'rgba('+c+',0)');a.fillStyle=g;a.fillRect(x-200*z,sy(p.y+370),400*z,400*z);a.restore();}
 var s=p.sk,F=s&&CASTF[s.k];
 a.save();a.translate(x+(p.st==='hit'&&G.stop?(G.fr%2?4:-4):0),sy(p.y));a.scale(z*p.face,z);
 if(p.inv>0&&p.st!=='skill'&&G.fr%4<2)a.globalAlpha=.55;
 if(p.flash>3)a.filter='brightness(2.1)';else if(p.fx.slow>0)a.filter='saturate(.6) hue-rotate(160deg) brightness(1.15)';
 var j=puppet(a,p.id,p.pose);a.filter='none';
 a.imageSmoothingEnabled=false;
 if(s&&p.st==='skill'){if(s.k==='rush'&&s.ic&&p.t>F-4&&p.t<F+s.fr+4){var b=Math.sin(G.fr)*3;a.drawImage(ICO[s.ic],-120,-196+b,250,205);}
  if((s.k==='swing'&&p.t<F+14)||(s.k==='proj'&&p.t<F)){var t=Math.min(1,Math.max(0,(p.t-F+6)/8)),an=s.k==='swing'?(-140+t*150)*D2R:-140*D2R;a.save();a.translate(-10+Math.cos(an)*110,-262+Math.sin(an)*100);if(s.k==='swing')a.rotate(an+.6);var w=s.k==='swing'?120:s.sz;a.drawImage(ICO[s.ic],-w/2,-w/2,w,w);a.restore();}}
 a.restore();
 if(p.st==='stun')for(var i=0;i<3;i++){var an2=G.fr*.09+i*2.09;a.imageSmoothingEnabled=false;a.drawImage(ICO.star,x+Math.cos(an2)*46*z-13,sy(p.y+350)+Math.sin(an2)*12-13,26,26);}
 if(p.fx.lock>0)a.drawImage(ICO.lock,x-17,sy(p.y+405),34,34);
}
function drawE(e){var a=cx,z=G.z,x=sx(e.x||0);a.save();a.imageSmoothingEnabled=false;
 if(e.k==='proj'){var s=e.s.sz*z;a.globalAlpha=.3;a.fillStyle='#000';a.beginPath();a.ellipse(x,sy(0),s*.4,s*.1,0,0,7);a.fill();a.globalAlpha=1;a.translate(x,sy(e.y));if(!e.s.roll&&e.s.ic!=='talk'){a.globalAlpha=.25;a.drawImage(ICO[e.ic],-s/2-e.vx*2*z,-s/2,s,s);a.globalAlpha=1;}if(e.dir<0&&(e.ic==='cock'))a.scale(-1,1);a.rotate(e.ic==='cock'?0:e.rot);a.drawImage(ICO[e.ic],-s/2,-s/2,s,s);}
 else if(e.k==='wave'){var h=e.h*z,cs={water:['#1f7fd8','#5ac0ff','#e8fbff'],snow:['#7ab8e8','#c0e8ff','#ffffff'],balloon:['#e0a800','#ffd800','#fff6a0'],spring:['#e87aa8','#ffb0d0','#fff0f6']}[e.ic];a.translate(x,sy(0)+6);a.scale(e.dir,1);
  for(var k=0;k<3;k++){a.fillStyle=cs[k];a.beginPath();a.moveTo(-120*h,0);for(var i=0;i<=12;i++){var q=i/12,hh=Math.pow(q,2.1)*(190-k*46)*h+Math.sin(e.t*.5+i)*7;a.lineTo((-120+q*165-k*8)*h,-hh);}a.quadraticCurveTo((84-k*18)*h,-(170-k*50)*h,(56-k*16)*h,-(118-k*34)*h);a.quadraticCurveTo(26*h,-50*h,(66-k*12)*h,0);a.fill();}
  for(i=0;i<4;i++){var sz=(e.ic==='water'?30:50)*h;a.drawImage(ICO[e.ic],(-54+i*30)*h-sz/2,-(48+i*32+Math.sin(e.t*.4+i*2)*12)*h-sz/2,sz,sz);}}
 else if(e.k==='drop'){var w=e.sz*z,p=Math.min(1,e.t/30);if(!e.hits){a.fillStyle='rgba(255,50,30,'+(.25+.2*Math.sin(e.t*.8))+')';a.strokeStyle='#ffe08a';a.lineWidth=4;a.beginPath();a.ellipse(x,sy(0),w*.5*p,w*.11*p,0,0,7);a.fill();a.stroke();}
  if(e.t>28){a.translate(x,sy(e.y));if(e.ic==='gavel')a.rotate(e.hits?.5:-.5);var sq=e.hits&&e.t<e.end-28?.86:1;if(e.end&&e.t>e.end-10)a.globalAlpha=Math.max(0,(e.end-e.t)/10);a.drawImage(ICO[e.ic],-w/2/sq,-w/2+(1-sq)*w*.9,w/sq,w*sq);}}
 else if(e.k==='pillar'){if(e.t<14){a.fillStyle='rgba(255,70,30,.4)';a.beginPath();a.ellipse(x,sy(0),70*z*e.t/14,15*z,0,0,7);a.fill();}else{var q2=Math.min(1,(e.t-14)/6),al=Math.min(1,e.life/10),hh2=(e.ic==='candle'?200+e.n*75:430)*q2*z,ww=(e.ic==='candle'?64:80)*z;a.globalAlpha=al;
   if(e.ic==='candle'){a.fillStyle='#5a0c0c';a.fillRect(x-3*z,sy(0)-hh2-50*z*q2,6*z,hh2+50*z);a.fillStyle='#8a1414';a.fillRect(x-ww/2-4,sy(0)-hh2-4,ww+8,hh2+4);a.fillStyle='#f03a34';a.fillRect(x-ww/2,sy(0)-hh2,ww,hh2);a.fillStyle='#ff8a7a';a.fillRect(x-ww/2+6*z,sy(0)-hh2+6*z,10*z,hh2-10*z);if(e.n===4)txt('5000!',x,sy(0)-hh2-70*z,46*z,'#ffe066');}
   else{for(var m=0;m<3;m++){a.fillStyle=['#0c0a12','#2a2434','#6a5a80'][m];var w3=ww*(1-m*.33);a.beginPath();a.moveTo(x-w3*.6-m*6,sy(0));for(var r=0;r<=8;r++)a.lineTo(x-w3/2+Math.sin(e.t*.7+r)*6-m*6,sy(0)-hh2*r/8);a.lineTo(x-w3,sy(0)-hh2-20*z);a.lineTo(x,sy(0)-hh2-40*z);a.lineTo(x+w3,sy(0)-hh2-20*z);for(r=8;r>=0;r--)a.lineTo(x+w3/2+Math.sin(e.t*.7+r+2)*6-m*6,sy(0)-hh2*r/8);a.fill();}for(m=0;m<6;m++){a.fillStyle='#1a1622';a.beginPath();a.arc(x+Math.sin(m*2+e.t*.2)*90*z,sy(0)-hh2+Math.cos(m*3+e.t*.3)*50*z,(8+m)*z,0,7);a.fill();}}}}
 else if(e.k==='beam'){var P=e.o,y=sy(P.y+(e.s.eye?300:225)),x0=sx(P.x+P.face*(e.s.eye?22:120)),x1=P.face>0?VIEW.w+50:-50,t=Math.min(1,e.t/4)*Math.min(1,e.life/6),wd=(e.s.eye?26:62)*z*t*(1+.12*Math.sin(e.t*2));
  a.globalAlpha=.35;a.fillStyle=e.s.c;a.fillRect(Math.min(x0,x1),y-wd,Math.abs(x1-x0),wd*2);a.globalAlpha=.95;a.fillRect(Math.min(x0,x1),y-wd*.6,Math.abs(x1-x0),wd*1.2);a.fillStyle='#fff';a.fillRect(Math.min(x0,x1),y-wd*.26,Math.abs(x1-x0),wd*.52);a.beginPath();a.arc(x0,y,wd*.8,0,7);a.fill();
  for(var b=0;b<16;b++){var bx=x0+P.face*((b*97+e.t*34)%(VIEW.w));a.fillStyle=b%2?'#fff':e.s.c;var br=(e.s.bub?9:5)*z;a.beginPath();a.arc(bx,y+Math.sin(b*3+e.t*.5)*wd,br,0,7);a.fill();}
  if(!e.s.eye&&!e.s.bub){var S=120*z;a.translate(x0,y);a.rotate(e.t*.1);a.drawImage(ICO.sun,-S/2,-S/2,S,S);}}
 a.restore();}
function drawFx(){G.fx.forEach(function(e){var k=e.l/e.m,x=sx(e.x),y=sy(e.y),a=cx;
 if(e.k==='p'){a.globalAlpha=Math.min(1,k*1.8);a.fillStyle=e.c;var s=e.s*G.z;a.fillRect(x-s/2,y-s/2,s,s);}
 else if(e.k==='d'){a.globalAlpha=k*.5;a.fillStyle=ST.dust;a.beginPath();a.arc(x,y,e.s*(1.8-k)*G.z,0,7);a.fill();}
 else if(e.k==='i'){a.globalAlpha=Math.min(1,k*1.6);a.imageSmoothingEnabled=false;a.drawImage(ICO[e.ic],x-e.s/2,y-e.s/2,e.s,e.s);}
 else if(e.k==='r'){a.globalAlpha=k;a.strokeStyle=e.c;a.lineWidth=9*k+1;a.beginPath();a.arc(x,y,e.s*(1-k*k)*G.z,0,7);a.stroke();if(k>.7){a.fillStyle='#fff';a.save();a.translate(x,y);a.rotate(e.x);a.beginPath();for(var i=0;i<16;i++){var r=(i%2?.18:.62)*e.s*G.z;a.lineTo(Math.cos(i*.3927)*r,Math.sin(i*.3927)*r);}a.fill();a.restore();}}
 else if(e.k==='arc'){a.globalAlpha=k;a.fillStyle=e.c;a.beginPath();a.ellipse(x,y-e.s*.6*G.z,34*G.z*k,e.s*G.z,0,0,7);a.fill();}
 a.globalAlpha=1;});}
function hud(){var a=cx,W=VIEW.w,bw=Math.min(520,W/2-86),y=30;
 G.P.forEach(function(p,i){var L=!i,x0=L?W/2-52-bw:W/2+52,dir=L?1:-1;
  function bar(yy,h,v,c,bg,w){w=w||bw;var xx=L?W/2-52-w:W/2+52;a.fillStyle='#120a1e';a.fillRect(xx-4,yy-4,w+8,h+8);a.fillStyle=bg;a.fillRect(xx,yy,w,h);a.fillStyle=c;var q=w*Math.max(0,Math.min(1,v));a.fillRect(L?xx+w-q:xx,yy,q,h);}
  bar(y,28,p.shp/100,'#fff2d0','#4a1420');var q=bw*Math.max(0,p.hp/100);var g=a.createLinearGradient(0,y,0,y+28);var lo=p.hp<=25;g.addColorStop(0,lo?'#ff8a5a':'#ffe97a');g.addColorStop(.5,lo?'#ff3a2a':'#ffb21e');g.addColorStop(1,lo?'#b0101a':'#e07a10');a.fillStyle=g;a.fillRect(L?W/2-52-q:W/2+52,y,q,28);a.fillStyle='rgba(255,255,255,.35)';a.fillRect(L?W/2-52-q:W/2+52,y+3,q,5);
  bar(y+38,7,p.gd/100,p.gd<35?'#ff6a5a':'#7fd0ff','#1c2a40',bw*.55);
  /* 얼굴 */var fx=L?x0-8:x0+bw+8,im=FACE[p.id];a.save();a.fillStyle=p.f.col;a.fillRect(L?fx-4:fx-68,y+42,72,66);a.beginPath();a.rect(L?fx:fx-64,y+46,64,58);a.fillStyle='#1a1230';a.fill();a.clip();a.translate(L?fx+32:fx-32,y+46);if(!L)a.scale(-1,1);if(im)a.drawImage(im,-54,-2,108,96);a.restore();
  txt(p.f.n,L?fx+80:fx-80,y+62,25,'#fff',L?'left':'right');txt(p.f.g+(p.ai==='cpu'?' · 컴퓨터':G.mode==='two'?' · '+(i+1)+'P':''),L?fx+80:fx-80,y+88,14,'#d8cff0',L?'left':'right',3);
  for(var k=0;k<2;k++){a.fillStyle='#120a1e';var wx=W/2+(L?-1:1)*(66+k*26);a.beginPath();a.arc(wx,y+72,11,0,7);a.fill();a.fillStyle=p.wins>k?'#ffd23c':'#463a5e';a.beginPath();a.arc(wx,y+72,7.5,0,7);a.fill();}
  /* 기 + 스킬 */
  var gw=Math.min(300,W*.24),gx=L?24:W-24-gw,gy=676,full=p.gauge>=100;if(!(touch&&G.mode!=='two')||1){a.fillStyle='#120a1e';a.fillRect(gx-4,gy-4,gw+8,24);a.fillStyle='#241a40';a.fillRect(gx,gy,gw,16);a.fillStyle=full?(G.fr%16<8?'#fff':'#ff9a3a'):'#8a5aff';var gq=gw*p.gauge/100;a.fillRect(L?gx:gx+gw-gq,gy,gq,16);txt(full?'필살기 준비!':'기 '+Math.floor(p.gauge),gx+gw/2,gy+8,15,'#fff',null,4);}
  if(!(touch&&!p.ai&&G.mode!=='two'))p.f.s.forEach(function(s,n){var sx0=L?24+n*52:W-24-44-n*52,sy0=618,rd=n<2?p.cd[n]<=0:full;a.globalAlpha=.92;a.fillStyle='#120a1e';a.fillRect(sx0-3,sy0-3,50,50);a.fillStyle=n===2?'#5a2410':'#2a2050';a.fillRect(sx0,sy0,44,44);a.imageSmoothingEnabled=false;a.globalAlpha=rd&&p.fx.lock<=0?1:.4;a.drawImage(ICO[skIcon(s)],sx0+4,sy0+4,36,36);a.globalAlpha=1;if(!rd&&n<2)txt(Math.ceil(p.cd[n]/60),sx0+22,sy0+22,22,'#fff');else if(!p.ai)txt(G.mode==='two'&&i?'456'[n]:'UIO'[n],sx0+36,sy0+37,14,'#ffe08a',null,4);});
  /* 콤보 */if(p.cshow>0&&p.combo>1||p.cshow>30&&p.lc>1){if(p.combo>1){p.lc=p.combo;p.ld=p.cdmg;}var cx0=L?40:W-40;txt(p.lc+' 콤보!',cx0,190,46+Math.max(0,p.cshow-82)*2,'#ffd23c',L?'left':'right',null,1);txt('피해 '+Math.round(p.ld),cx0,226,22,'#fff',L?'left':'right');}else if(p.cshow<=0)p.lc=0;
 });
 a.fillStyle='#120a1e';a.fillRect(W/2-44,18,88,56);a.strokeStyle='#ffd23c';a.lineWidth=3;a.strokeRect(W/2-44,18,88,56);txt(G.mode==='train'?'∞':Math.max(0,G.time),W/2,48,40,G.time<=10&&G.mode!=='train'?'#ff5a4a':'#fff');
}
function drawTxt(){G.txt.forEach(function(e){var k=e.t/e.life;cx.globalAlpha=k>.75?(1-k)*4:1;
 if(e.sk){var L=!e.side,o=Math.min(1,e.t/7),x=(L?-300+o*330:VIEW.w+300-o*330);txt(e.s,x,560,36,e.c,L?'left':'right',null,1);}
 else if(e.big){var z=e.z||60,s=e.t<8?1+(8-e.t)*.16:1;txt(e.s,VIEW.w/2,720*(e.y||.4),z*s,e.c,null,null,1);}
 else txt(e.s,sx(e.x),sy(e.y+e.t*1.4),e.z*(e.t<5?1.35:1),e.c);cx.globalAlpha=1;});}
function drawCut(){var c=G.cut;if(!c)return;var a=cx,W=VIEW.w,t=c.t,p=c.p,L=!p.side,o=Math.min(1,t/8),q=t>52?(62-t)/10:1,h=270*Math.min(o,q),y=360;
 a.fillStyle='rgba(6,2,16,'+.62*Math.min(o,q)+')';a.fillRect(0,0,W,720);a.save();a.beginPath();a.moveTo(0,y-h/2+30);a.lineTo(W,y-h/2-30);a.lineTo(W,y+h/2-30);a.lineTo(0,y+h/2+30);a.clip();
 a.fillStyle='#1c0f3a';a.fillRect(0,0,W,720);a.fillStyle=p.f.col;for(var i=0;i<26;i++){a.globalAlpha=.16+.3*((i*7%5)/5);var yy=(i*53)%300+210,xx=((i*331+t*(60+i%5*14))%(W+700))-500;a.fillRect(L?xx:W-xx-420,yy,420,4+i%4*4);}a.globalAlpha=1;
 a.save();var px=(L?W*.27:W*.73)+(L?-1:1)*(1-o)*500+(L?t:-t)*.6;a.translate(px,y+190);a.scale((L?1:-1)*2.6,2.6);a.imageSmoothingEnabled=false;var im=FACE[p.id];if(im)a.drawImage(im,-92,-150,185,165);a.restore();
 a.imageSmoothingEnabled=false;var ii=ICO[skIcon(c.s)];a.globalAlpha=.9;a.drawImage(ii,(L?W*.86:W*.14)-80,y-150,160,160);a.globalAlpha=1;
 txt('필살기',L?W*.66:W*.34,y-70,34,'#ffe08a',null,null,1);txt(c.s.n,(L?W*.66:W*.34)+(L?1:-1)*(1-o)*400,y+4,Math.min(84,W*.44/c.s.n.length*1.12),'#fff',null,null,1);a.restore();
 a.strokeStyle='#ffd23c';a.lineWidth=6;a.beginPath();a.moveTo(0,y-h/2+30);a.lineTo(W,y-h/2-30);a.moveTo(W,y+h/2-30);a.lineTo(0,y+h/2+30);a.stroke();}
function render(){if(!G.P)return;var a=cx,s=VIEW.s,k=G.shake>.5?G.shake:0;a.setTransform(s,0,0,s,0,0);a.globalAlpha=1;a.save();if(k)a.translate((Math.random()-.5)*k,(Math.random()-.5)*k);
 drawStage(a,VIEW.w,720,G.cx,G.z,GY,G.fr);
 if(G.ents.some(function(e){return e.ult;})){a.fillStyle='rgba(8,2,24,.38)';a.fillRect(-20,-20,VIEW.w+40,760);}
 G.P.forEach(function(p){a.globalAlpha=.42*Math.max(.3,1-p.y/500);a.fillStyle='#05020c';a.beginPath();a.ellipse(sx(p.x),sy(-4),(p.st==='lie'||p.st==='ko'?150:92)*G.z,15*G.z,0,0,7);a.fill();a.globalAlpha=1;});
 var A=G.P[0],B=G.P[1],top=(A.st==='atk'||A.st==='skill')?A:B;[top===A?B:A,top].forEach(drawF);
 G.ents.forEach(drawE);drawFx();a.restore();
 if(G.on||G.ph==='end')hud();drawTxt();drawCut();
 if(G.ph==='ko'&&G.pt<7){a.fillStyle='rgba(255,255,255,'+(.8-G.pt*.11)+')';a.fillRect(0,0,VIEW.w,720);}}
/* ===== 반복 ===== */
var last=0,acc=0;
function loop(t){requestAnimationFrame(loop);var d=Math.min(100,t-last);last=t;if(!G.on||PAUSE)return;acc+=d*(G.slow>0?.32:1);var n=0;while(acc>=16.667&&n<6){tick();acc-=16.667;n++;if(!G.on)break;}if(n>=6)acc=0;render();if(touch)padUI();}
requestAnimationFrame(loop);
/* ===== 조작 ===== */
/* 아주 짧게 톡 눌러도 안 씹히게: 누른 순간을 LATCH에 남겨 다음 칸에서 꼭 읽음 */
var LATCH=[{},{}];
function press(s,k){INPUT[s][k]=1;LATCH[s][k]=1;}
function readInput(s){var o=Object.assign({},INPUT[s],LATCH[s]);LATCH[s]={};return o;}
var K1={KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'d',KeyJ:'a',KeyK:'g',KeyU:'s1',KeyI:'s2',KeyO:'s3'},
 K2={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',Numpad1:'a',Numpad2:'g',Numpad4:'s1',Numpad5:'s2',Numpad6:'s3',Comma:'a',Period:'g',BracketLeft:'s1',BracketRight:'s2',Backslash:'s3'};
function key(e,v){if(!G.on)return;if(v&&(e.code==='Escape'||e.code==='KeyP')&&!e.repeat){pause(!PAUSE);return;}var k=K1[e.code],s=0;if(!k){k=K2[e.code];s=G.mode==='two'?1:0;}if(!k&&G.mode!=='two')k={Space:'a',ShiftLeft:'g'}[e.code];if(k){e.preventDefault();if(!v)INPUT[s][k]=0;else if(!e.repeat)press(s,k);}}
addEventListener('keydown',function(e){SND.init();key(e,1);});addEventListener('keyup',function(e){key(e,0);});
addEventListener('blur',function(){INPUT[0]={};INPUT[1]={};});document.addEventListener('visibilitychange',function(){if(document.hidden&&G.on)pause(true);});
addEventListener('pointerdown',function(e){SND.init();if(e.pointerType==='touch'&&!touch){touch=true;if(G.on)$('pad').classList.toggle('on',G.mode!=='two');}},true);
['gesturestart','dblclick','contextmenu'].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault();},{passive:false});});
/* 터치: 왼쪽 조이스틱, 오른쪽 버튼 */
(function(){var j=$('joy'),kn=$('knob'),pid=null,last='';function mv(e){var r=j.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1,m=Math.hypot(x,y),I=INPUT[0];if(m>1){x/=m;y/=m;}kn.style.transform='translate('+x*52+'%,'+y*52+'%)';I.l=x<-.32?1:0;I.r=x>.32?1:0;I.u=y<-.5?1:0;I.d=y>.5?1:0;}
 j.addEventListener('pointerdown',function(e){e.preventDefault();pid=e.pointerId;j.setPointerCapture(pid);mv(e);});j.addEventListener('pointermove',function(e){if(e.pointerId===pid)mv(e);});function up(e){if(e.pointerId!==pid)return;pid=null;kn.style.transform='';var I=INPUT[0];I.l=I.r=I.u=I.d=0;}j.addEventListener('pointerup',up);j.addEventListener('pointercancel',up);
 document.querySelectorAll('#btns button').forEach(function(b){var k=b.dataset.k;b.addEventListener('pointerdown',function(e){e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(_){ }press(0,k);b.classList.add('dn');});function u(){INPUT[0][k]=0;b.classList.remove('dn');}b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('lostpointercapture',u);});})();
function padUI(){var p=G.P[0];['s1','s2','s3'].forEach(function(k,i){var b=document.querySelector('#btns [data-k='+k+']'),s=p.f.s[i],v=i<2?1-p.cd[i]/(s.cd*60):p.gauge/100;v=Math.max(0,Math.min(1,v));b.style.setProperty('--v',Math.round(v*100)+'%');b.classList.toggle('rd',v>=1&&p.fx.lock<=0);var c=b.firstElementChild;if(c.dataset.i!==skIcon(s)){c.dataset.i=skIcon(s);var g=c.getContext('2d');g.clearRect(0,0,64,64);g.drawImage(ICO[skIcon(s)],0,0);}});}
/* ===== 메뉴 ===== */
function show(id){document.querySelectorAll('.scr').forEach(function(s){s.classList.toggle('on',s.id===id);});document.body.classList.toggle('play',!id);$('pad').classList.toggle('on',!id&&touch&&G.mode!=='two');$('pz').style.display=id?'none':'block';}
function face(id,cv2){var c=document.createElement('canvas');c.width=185;c.height=165;var i=FACE[id];if(i&&i.width)c.getContext('2d').drawImage(i,0,0);return c;}
function icon(n){var c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').drawImage(ICO[n],0,0);return c;}
function home(){G.on=false;PAUSE=false;SND.susp(false);$('mPause').classList.remove('on');show('home');SND.music(1);var b=+localStorage.getItem('dg-clear')||0;$('rec').textContent=b?'🏆 대권 제패 '+b+'번':'';diffUI();}
function diffUI(){document.querySelectorAll('[data-diff]').forEach(function(b){b.classList.toggle('on',b.dataset.diff===SET.diff);});}
document.querySelectorAll('[data-diff]').forEach(function(b){b.onclick=function(){SET.diff=b.dataset.diff;localStorage.setItem('dg-diff',SET.diff);SND.tick();diffUI();};});
document.querySelectorAll('[data-mode]').forEach(function(b){b.onclick=function(){if(b.dataset.mode==='two'&&touch&&!matchMedia('(any-pointer:fine)').matches){toast('둘이서 하기는 키보드가 있는 컴퓨터에서 할 수 있어요');return;}SND.ok();SEL={mode:b.dataset.mode,a:null,b:null,step:0,stage:-1};select();};});
var CUR='choi';
function select(){show('select');$('selT').textContent=SEL.mode==='two'?(SEL.step?'2P 고르기':'1P 고르기'):SEL.step?'상대 고르기':'내 대통령 고르기';
 var g=$('grid');g.textContent='';FIGHTERS.forEach(function(f){var b=document.createElement('button');b.className='ch'+(f.lock?' lk':'')+(SEL.a===f.id?' pa':'');b.style.setProperty('--c',f.col);b.setAttribute('aria-label',f.n);if(!f.lock)b.appendChild(face(f.id));else{var q=document.createElement('i');q.textContent='?';b.appendChild(q);}
  var s=document.createElement('span');s.textContent=f.n;b.appendChild(s);b.onclick=function(){if(f.lock){SND.tick();toast(f.n+' 대통령은 그림이 준비되면 나와요');return;}if(CUR===f.id&&b.classList.contains('cur')&&!touch){pick();return;}CUR=f.id;SND.tick();info();};b.dataset.id=f.id;g.appendChild(b);});
 $('stRow').style.display=SEL.mode==='arcade'?'none':'';info();stUI();}
function info(){var f=FBY[CUR];document.querySelectorAll('.ch').forEach(function(b){b.classList.toggle('cur',b.dataset.id===CUR);});$('iN').textContent=f.n;$('iG').textContent=f.g+' 대통령 · '+f.y+' · '+f.type;$('info').style.setProperty('--c',f.col);
 var l=$('iS');l.textContent='';f.s.forEach(function(s,i){var d=document.createElement('div');d.className='sk'+(i===2?' ul':'');d.appendChild(icon(skIcon(s)));var t=document.createElement('p'),b=document.createElement('b'),e=document.createElement('em');b.textContent=s.n;e.textContent=i===2?'필살기 · 기 100':s.cd+'초마다';b.appendChild(e);t.appendChild(b);t.appendChild(document.createTextNode(s.d));d.appendChild(t);l.appendChild(d);});
 $('ok').textContent=SEL.mode==='arcade'||SEL.mode==='train'||SEL.step?'시작! ▶':'선택 ▶';prev.id=CUR;prev.pose=restPose(CUR);prev.t=0;}
/* 고른 캐릭터 미리보기: 기본 동작을 차례로 보여줌 */
var prev={t:0,id:'choi',pose:restPose('choi')},SEQ=['idle','idle','jabW','jab','crossW','cross','kickW','kick','idle','guard','idle','upperW','upper','idle','win','win'];
setInterval(function(){if(!$('select').classList.contains('on')||!IMG[prev.id])return;prev.t++;var n=SEQ[Math.floor(prev.t/15)%SEQ.length],tg=Object.assign({},POSE[n]);if(n==='idle'){var r=RIG[prev.id].rest,b=Math.sin(prev.t*.17)*2.4;tg={BT:r.BT+b,FT:r.FT-b,BS:r.BS-b,FS:r.FS+b};}easePose(prev.pose,prev.id,tg,/W$/.test(n)?.35:.45);var c=$('pv'),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.save();x.translate(c.width*.47,c.height-22);x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.ellipse(0,0,120,16,0,0,7);x.fill();x.scale(1.32,1.32);puppet(x,prev.id,prev.pose);x.restore();},33);
function stUI(){var r=$('stBtns');r.textContent='';[{n:'무작위'}].concat(STAGES).forEach(function(s,i){var b=document.createElement('button');b.textContent=s.n;b.className=SEL.stage===i-1?'on':'';b.onclick=function(){SEL.stage=i-1;SND.tick();stUI();};r.appendChild(b);});}
function rs(n){return n[Math.floor(Math.random()*n.length)];}
function pick(){SND.ok();if(!SEL.step){SEL.a=CUR;if(SEL.mode==='arcade'){ARC={i:0,list:ROSTER.filter(function(f){return f.id!==CUR;}).map(function(f){return f.id;}),t:0,cont:0};return vs();}if(SEL.mode==='train'){SEL.b=rs(ROSTER.filter(function(f){return f.id!==CUR;})).id;return vs();}SEL.step=1;return select();}SEL.b=CUR;vs();}
$('ok').onclick=pick;$('rnd').onclick=function(){CUR=rs(ROSTER).id;SND.tick();info();};
$('back').onclick=function(){SND.tick();if(SEL.step){SEL.step=0;select();}else home();};
function vs(){if(SEL.mode==='arcade')SEL.b=ARC.list[ARC.i];show('vs');['a','b'].forEach(function(k){var f=FBY[SEL[k]],e=$('v'+k);e.textContent='';e.style.setProperty('--c',f.col);e.appendChild(face(f.id));var n=document.createElement('b');n.textContent=f.n;e.appendChild(n);var g=document.createElement('small');g.textContent=f.g;e.appendChild(g);});
 var st=SEL.mode==='arcade'?STAGES[ARC.i%4]:SEL.stage<0?rs(STAGES):STAGES[SEL.stage];$('vT').textContent=(SEL.mode==='arcade'?(ARC.i+1)+' / '+ARC.list.length+' 번째 상대 · ':'')+st.n;clearTimeout(vs.t);vs.t=setTimeout(function(){begin(st);},1900);$('vs').onclick=function(){clearTimeout(vs.t);begin(st);};}
function begin(st){$('vs').onclick=null;INPUT=[{},{}];LATCH=[{},{}];acc=0;var k=DIFF[SET.diff].dmg;if(SEL.mode==='arcade')k*=.82+.035*ARC.i;
 newMatch({mode:SEL.mode,diff:SET.diff,a:SEL.a,b:SEL.b,stage:st.id,aiB:SEL.mode==='two'?null:SEL.mode==='train'?'dummy':'cpu',dmgK:k,done:result});show('');SND.music(2);if(SEL.mode==='train')toast('연습: 스킬이 빨리 차고 기는 늘 가득이에요. 일시정지에서 나갈 수 있어요');}
function btn(t,f,c){var b=document.createElement('button');b.textContent=t;b.className='bt '+(c||'');b.onclick=function(){SND.ok();f();};$('rB').appendChild(b);}
function result(w){var W=G.P[w],me=G.P[0];show('result');SND.music(1);$('rB').textContent='';var last=false;
 $('rF').textContent='';$('rF').appendChild(face(W.id));$('result').style.setProperty('--c',W.f.col);
 $('rT').textContent=W.f.n+' 승리!';$('rS').textContent='준 피해 '+Math.round(me.stats.dmg)+' · 최고 콤보 '+me.stats.maxc+' · '+me.wins+' : '+G.P[1].wins;
 if(SEL.mode==='arcade'){if(w===0){ARC.i++;if(ARC.i>=ARC.list.length){last=true;localStorage.setItem('dg-clear',(+localStorage.getItem('dg-clear')||0)+1);$('rT').textContent='🏆 대권 제패!';$('rS').textContent=W.f.n+'(으)로 열 명을 모두 이겼어요! · 다시 도전 '+ARC.cont+'번 · '+DIFF[SET.diff].n;confetti();SND.win();btn('처음 화면으로',home,'y');}else btn('다음 상대 ▶',vs,'y');}else{btn('다시 도전 ↻',function(){ARC.cont++;vs();},'y');}}
 else btn('한 판 더 ↻',vs,'y');
 if(!last){btn('캐릭터 바꾸기',function(){SEL.step=0;select();});btn('처음 화면',home);}}
function confetti(){for(var i=0;i<70;i++){var d=document.createElement('i');d.className='cf';d.style.cssText='left:'+Math.random()*100+'%;background:'+rs(['#ffd23c','#e0342c','#2f6bff','#fff','#2fae6a'])+';animation-delay:'+Math.random()*2+'s';$('result').appendChild(d);setTimeout(function(q){q.remove();},7000,d);}}
function pause(v){if(!G.on)return;PAUSE=v;INPUT=[{},{}];$('mPause').classList.toggle('on',v);SND.susp(v);}
$('pz').onclick=function(){pause(true);};$('pC').onclick=function(){pause(false);};$('pH').onclick=home;$('pS').onclick=function(){pause(false);G.on=false;SEL.step=0;select();SND.music(1);};
document.querySelectorAll('.snd').forEach(function(b){function u(){b.textContent=SND.isOn()?'🔊 소리 켬':'🔇 소리 끔';}u();b.onclick=function(){SND.init();SND.toggle();document.querySelectorAll('.snd').forEach(function(q){q.textContent=SND.isOn()?'🔊 소리 켬':'🔇 소리 끔';});};});
$('how').onclick=function(){SND.tick();$('mHow').classList.add('on');};$('hX').onclick=function(){$('mHow').classList.remove('on');};
function toast(s){var t=$('toast');t.textContent=s;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('on');},2600);}
loadImgs.p=null;loadImgs(function(){$('load').classList.remove('on');home();});

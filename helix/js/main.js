/* HELIX WORKS — 시작 · 조작 · 메인 루프 */
'use strict';
const CTL={x:0,z:4,yaw:0,pitch:.78,dist:62,vx:0,vz:0};let SEL=null,MODE=null,QAUTO=true,RUN=false;
/* ---------- 카메라 ---------- */
function camTick(dt){const k=KEYS,s=CTL.dist*.9*dt;let mx=(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0),mz=(k.s||k.arrowdown?1:0)-(k.w||k.arrowup?1:0);if(k.q)CTL.yaw+=dt*1.6;if(k.e)CTL.yaw-=dt*1.6;const c=Math.cos(CTL.yaw),n=Math.sin(CTL.yaw);CTL.x+=(mx*c+mz*n)*s;CTL.z+=(-mx*n+mz*c)*s;CTL.dist=clamp(CTL.dist,16,150);CTL.pitch=clamp(CTL.pitch,.22,1.45);CTL.x=clamp(CTL.x,-52,52);CTL.z=clamp(CTL.z,-52,52);
  const o=CAM.o||(CAM.o=Object.assign({},CTL)),e=1-Math.exp(-dt*12);for(const q of['x','z','yaw','pitch','dist'])o[q]+=(CTL[q]-o[q])*e;CAM.dist=o.dist;const h=Math.cos(o.pitch)*o.dist;CAM.position.set(o.x+Math.sin(o.yaw)*h,1+Math.sin(o.pitch)*o.dist,o.z+Math.cos(o.yaw)*h);const g=terrH(CAM.position.x,CAM.position.z)+2;if(CAM.position.y<g)CAM.position.y=g;CAM.lookAt(o.x,1,o.z);
  SUN.target.position.set(o.x,0,o.z);const r=clamp(o.dist*.95,26,95),q=SUN.shadow.camera;SUN.position.copy(SUN.target.position).addScaledVector(SUN.dir,150);if(Math.abs(q.right-r)>2){q.left=q.bottom=-r;q.right=q.top=r;q.near=10;q.far=320;q.updateProjectionMatrix()}}
const KEYS={};const typing=()=>/INPUT|SELECT|TEXTAREA/.test(document.activeElement&&document.activeElement.tagName||'');
addEventListener('keydown',e=>{if(typing()||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase();KEYS[k]=1;if(!RUN||!$('modal').classList.contains('hide'))return;if(k==='escape'){if(WIN)winClose();else if(!$('gene').classList.contains('hide'))closeGene();else if(STG)closeArena();else if(MODE)setMode(null);else if(SEL)select(null);else trayShow(false)}if(STG||WIN)return;if(k==='r'||k==='ㄱ'){if(MODE&&MODE.t==='place'){MODE.r=(MODE.r+1)%4;ghost()}else if(SEL&&!SEL.belt&&BLD[SEL.k].rec){SEL.r=(SEL.r+1)%4;SV++}}if(k==='b'||k==='ㅠ')document.querySelector('[data-m=build]').click();if(k==='enter'&&MODE&&(MODE.t==='place'||MODE.t==='move'))confirmPlace()});
addEventListener('keyup',e=>{delete KEYS[e.key.toLowerCase()]});addEventListener('blur',()=>{for(const k in KEYS)delete KEYS[k]});
/* ---------- 화면 → 칸 ---------- */
const RAY=new T3.Raycaster(),_nd=new T3.Vector2(),PLN=new T3.Plane(V3(0,1,0),0);
function groundPt(cx,cy,y){_nd.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);RAY.setFromCamera(_nd,CAM);PLN.constant=-(y||0);const p=V3();return RAY.ray.intersectPlane(PLN,p)?p:null}
const cellOf=p=>[Math.floor(p.x/TILE+MAP/2),Math.floor(p.z/TILE+MAP/2)];
/* 건물은 높이가 있어서 상자로 검사 */
function pickObj(cx,cy){_nd.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);RAY.setFromCamera(_nd,CAM);let best=null,bd=1e9;const bx=new T3.Box3(),v=V3();for(const b of G.b){const s=BLD[b.k].s*TILE/2-.1,q=bPos(b),h=b.k==='helix'?13:b.k==='hq'?9:s*1.35+.6;bx.min.set(q[0]-s,0,q[1]-s);bx.max.set(q[0]+s,h,q[1]+s);if(RAY.ray.intersectBox(bx,v)){const d=v.distanceTo(RAY.ray.origin);if(d<bd){bd=d;best=b}}}
  const p=groundPt(cx,cy,.5);if(p){const c=cellOf(p),o=at(c[0],c[1]);if(o&&o.belt&&p.distanceTo(RAY.ray.origin)<bd)best=o}return best}
/* ---------- 선택 표시·미리보기 ---------- */
let RING=null,GH=null;
function select(o){SEL=o;infoDraw();if(!RING){RING=new T3.LineSegments(new T3.EdgesGeometry(new T3.BoxGeometry(1,1,1)),new T3.LineBasicMaterial({color:0x9ff4ff}));SCN.add(RING)}RING.visible=!!o}
function ringTick(){if(!RING||!SEL)return;const s=SEL.belt?1:BLD[SEL.k].s,h=SEL.belt?1:s*1.5+.6;RING.position.set(wx(SEL.x+s/2),h/2+.05,wx(SEL.z+s/2));RING.scale.set(s*TILE,h,s*TILE)}
const GMAT=[new T3.MeshBasicMaterial({color:0x40ff90,transparent:true,opacity:.42,depthWrite:false}),new T3.MeshBasicMaterial({color:0xff4050,transparent:true,opacity:.42,depthWrite:false})];
function ghost(){if(GH){SCN.remove(GH);GH=null}const m=MODE;if(!m||(m.t!=='place'&&m.t!=='move'))return;const e=canPlace(m.k,m.x,m.z,m.t==='move'?m.b:null);m.ok=!e;m.err=e;const mt=GMAT[e?1:0],p=protoOf(m.k),g=GH=new T3.Group();for(const k in p.geos)if(k!=='glass')g.add(new T3.Mesh(p.geos[k],mt));const s=BLD[m.k].s;const pl=new T3.Mesh(new T3.PlaneGeometry(s*TILE,s*TILE),mt);pl.rotation.x=-Math.PI/2;pl.position.y=.1;g.add(pl);if(BLD[m.k].rec){const a=new T3.Mesh(IM.ar.geometry,MT.glow);a.position.set(s+.9,.12,0);a.scale.setScalar(1.5);g.add(a)}g.position.set(wx(m.x+s/2),.02,wx(m.z+s/2));g.rotation.y=-m.r*Math.PI/2;SCN.add(g)}
function setMode(m){MODE=m;ghost();const e=$('modeBar');e.classList.toggle('hide',!m);document.body.classList.toggle('mode',!!m);if(m){select(m.t==='link'?m.b:null);if(m.t==='link'){$('info').classList.add('hide')}const btn=(id,t,c)=>`<button class="b ${c||''}" id="${id}">${t}</button>`;e.innerHTML=m.t==='place'||m.t==='move'?`${btn('mR','⟳')}${btn('mO',m.t==='move'?'✓ 여기로':'✓ 짓기','gr')}${btn('mC','✕')}`:`<span>${m.t==='belt'?(m.k==='belt'?'벨트: 시작 칸에서 끝 칸까지 끌어요':BELT[m.k].n+': 놓을 칸을 눌러요'):m.t==='del'?'지울 벨트 위를 끌어요':'물건을 보낼 건물을 누르세요'}</span>${btn('mC','끝내기')}`;
    if($('mR'))$('mR').onclick=()=>{m.r=(m.r+1)%4;sfx('click');ghost()};if($('mO'))$('mO').onclick=confirmPlace;$('mC').onclick=()=>{sfx('click');setMode(null)}}TRK='';if(!$('tray').classList.contains('hide'))trayDraw()}
function startPlace(k){const s=BLD[k].s,c=cellOf(V3(CTL.x,0,CTL.z));let b=null,bd=1e9;for(let z=0;z<=MAP-s;z++)for(let x=0;x<=MAP-s;x++){const d=Math.hypot(x+s/2-c[0],z+s/2-c[1]);if(d<bd&&!canPlace(k,x,z)){bd=d;b=[x,z]}}b=b||[clamp(c[0],0,MAP-s),clamp(c[1],0,MAP-s)];setMode({t:'place',k,x:b[0],z:b[1],r:0})}
function ghostTo(cx,cy){const p=groundPt(cx,cy);if(!p)return;const s=BLD[MODE.k].s,x=clamp(Math.round(p.x/TILE+MAP/2-s/2),0,MAP-s),z=clamp(Math.round(p.z/TILE+MAP/2-s/2),0,MAP-s);if(x!==MODE.x||z!==MODE.z){MODE.x=x;MODE.z=z;ghost()}}
function confirmPlace(){const m=MODE;if(m.t==='move'){const e=moveB(m.b,m.x,m.z);if(e){sfx('err');return toast(e)}m.b.r=m.r;SV++;sfx('place');const b=m.b;setMode(null);select(b);save();return}
  const r=place(m.k,m.x,m.z,m.r);if(typeof r==='string'){sfx('err');return toast(r)}sfx('place');dust(r);save();const D=BLD[m.k];
  if(m.k==='helix'){setMode(null);giftCr();modal('<h2>🧬 유전자 연구소 완공!</h2><p>첫 생명체 두 마리가 기다리고 있어요.<br>DNA 샘플을 모아 유전자를 조합해 보세요.</p>',[['나중에'],['들어가 보기',openGene,'p']]);return}
  if(D.rec){setMode(null);select(r)}else if(D.max&&cnt(m.k)>=D.max)setMode(null);else{ghost()}}
function dust(b){const q=bPos(b),s=BLD[b.k].s,c=lin(0xc8d0dc,.7);for(let i=0;i<26;i++){const a=Math.random()*6.283;puff(q[0]+Math.cos(a)*s,.3,q[1]+Math.sin(a)*s,Math.cos(a)*2.4,.7,Math.sin(a)*2.4,.8,1,3.4,c,.4,1)}}
/* ---------- 벨트 끌기 ---------- */
let DRAG=null;
function beltStart(c){DRAG={x:c[0],z:c[1],in:null,n:0};const o=at(c[0],c[1]);if(MODE.k!=='belt'){if(o&&!o.belt)return;const r=putBelt(MODE.k,c[0],c[1],o?o.d:0);if(r){sfx('err');toast(r)}else{sfx('belt');save();if(MODE.k==='sort'){const b=at(c[0],c[1]);setMode(null);select(b)}}DRAG=null}}
function beltTo(c){if(!DRAG)return;let g=0;while((DRAG.x!==c[0]||DRAG.z!==c[1])&&g++<80){const dx=c[0]-DRAG.x,dz=c[1]-DRAG.z,d=Math.abs(dx)>=Math.abs(dz)?(dx>0?0:2):(dz>0?1:3),x=DRAG.x,z=DRAG.z,o=at(x,z);
    if(!o||o.belt){const cross=o&&o.belt&&o.k==='belt'&&(o.d+d)%2===1&&DRAG.in===d&&!DRAG.own;let e='';if(!owned(x,z))e='내 땅이 아니에요';else if(o&&o.belt&&o.k!=='belt'){}else e=putBelt(cross?'junc':'belt',x,z,d);if(e){sfx('err');toast(e);DRAG=null;return}if(DRAG.n%2===0)sfx('belt')}
    DRAG.x+=DX[d];DRAG.z+=DZ[d];DRAG.in=d;DRAG.n++;DRAG.own=false}}
function beltEnd(){if(!DRAG)return;const{x,z,n}=DRAG,d=DRAG.in,o=at(x,z);if(!o&&owned(x,z)){const e=putBelt('belt',x,z,d==null?0:d);if(e)toast(e);else sfx('belt')}else if(o&&o.belt&&n===0){o.d=(o.d+1)%4;SV++;sfx('belt')}DRAG=null;save()}
/* ---------- 마우스·터치 ---------- */
const PTR=new Map();let PST=null;const cv=$('cv');
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(!RUN||STG)return;try{cv.setPointerCapture(e.pointerId)}catch(q){}if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();PTR.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button});if(PTR.size===1){PST={x:e.clientX,y:e.clientY,m:0,b:e.button};if(e.button===0&&MODE&&(MODE.t==='belt'||MODE.t==='del')){const p=groundPt(e.clientX,e.clientY,.4);if(p){const c=cellOf(p);if(MODE.t==='belt')beltStart(c);else{DRAG={del:1};delAt(c)}PST.dr=1}}}else{if(DRAG&&!DRAG.del)DRAG=null;PST=null}});
function delAt(c){const o=at(c[0],c[1]);if(o&&o.belt){delBelt(o);sfx('belt')}}
cv.addEventListener('pointermove',e=>{if(!RUN||STG)return;const p=PTR.get(e.pointerId);if(!p){if(e.pointerType==='mouse'&&MODE&&(MODE.t==='place'||MODE.t==='move'))ghostTo(e.clientX,e.clientY);return}const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(PTR.size===1){if(PST)PST.m=Math.max(PST.m,Math.hypot(e.clientX-PST.x,e.clientY-PST.y));if(PST&&PST.dr){const q=groundPt(e.clientX,e.clientY,.4);if(q&&DRAG){const c=cellOf(q);if(DRAG.del)delAt(c);else beltTo(c)}}else if(p.b===2||p.b===1){CTL.yaw-=dx*.006;CTL.pitch+=dy*.005}else if(!PST||PST.m>7){const a=groundPt(p.x,p.y),b=groundPt(e.clientX,e.clientY);if(a&&b){const l=Math.hypot(a.x-b.x,a.z-b.z),k=l>12?12/l:1;CTL.x+=(a.x-b.x)*k;CTL.z+=(a.z-b.z)*k}}}
  else if(PTR.size===2){const o=[...PTR.entries()].find(([i])=>i!==e.pointerId)[1],d0=Math.hypot(p.x-o.x,p.y-o.y),d1=Math.hypot(e.clientX-o.x,e.clientY-o.y),a0=Math.atan2(p.y-o.y,p.x-o.x),a1=Math.atan2(e.clientY-o.y,e.clientX-o.x);let da=a1-a0;if(da>3)da-=6.283;if(da<-3)da+=6.283;CTL.dist*=clamp(d0/Math.max(d1,1),.8,1.25);CTL.yaw+=da;CTL.pitch+=dy*.0022}
  p.x=e.clientX;p.y=e.clientY});
const up=e=>{const p=PTR.get(e.pointerId);PTR.delete(e.pointerId);if(!p||!RUN||STG)return;if(PST&&PST.dr){if(DRAG&&!DRAG.del)beltEnd();DRAG=null;PST=null;save();return}if(PST&&PTR.size===0&&PST.m<=7&&p.b===0&&e.type==='pointerup')tap(e);if(PST&&p.b===2&&PST.m<=5&&MODE)setMode(null);if(!PTR.size)PST=null};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{if(!RUN||STG)return;CTL.dist*=Math.exp(clamp(e.deltaY,-120,120)*.0014);e.preventDefault()},{passive:false});
function tap(e){if(MODE&&(MODE.t==='place'||MODE.t==='move')){ghostTo(e.clientX,e.clientY);if(e.pointerType==='mouse')confirmPlace();else if(!MODE.ok)toast(MODE.err);return}
  const o=pickObj(e.clientX,e.clientY);if(MODE&&MODE.t==='link'){if(!o||o.belt||o===MODE.b)return;const D=BLD[o.k],b=MODE.b;if(o.k!=='hq'&&o.k!=='hub'&&!(D.fuel===b.rec)&&!(D.rec&&D.rec.some(r=>REC[r].in[b.rec]))){sfx('err');return toast(D.n+'에는 '+ITEMS[b.rec].n+' 필요 없어요')}if(D.rec&&!REC[o.rec].in[b.rec]&&D.fuel!==b.rec){const r=D.rec.find(r=>REC[r].in[b.rec]);if(r)toast('⚠️ '+D.n+'의 제조법을 '+ITEMS[r].n+'(으)로 바꿔야 써요')}
    const r=connect(b,o);if(r){sfx('err');return toast(r)}sfx('up');toast(BLD[b.k].n+' → '+D.n+' 연결 완료!');setMode(null);select(b);save();return}
  if(o){sfx('click');select(o);if(o.k==='hq'||!o.belt)trayShow(false)}else select(null)}

/* ---------- 사육관 안 생명체 ---------- */
const HAB=new Map();
function habTick(dt){const hs=G.b.filter(b=>b.k==='habitat'),max=QL>1?6:QL>0?4:2;const cs=G.cr.slice().sort((a,b)=>rarity(b.g)-rarity(a.g)||a.id-b.id);for(const[b,o]of HAB){const i=hs.indexOf(b);if(i<0||i>=max||!cs[i]||cs[i].id!==o.id){freeCr(o.c);HAB.delete(b)}}
  for(let i=0;i<hs.length&&i<max;i++){const b=hs[i];if(!cs[i])break;let o=HAB.get(b);if(!o){o={id:cs[i].id,c:mkCreature(cs[i].g),a:Math.random()*6};o.s=Math.min(.95,1.7/o.c.h)*o.c.root.scale.x;o.c.root.scale.setScalar(o.s);o.c.walk=1;SCN.add(o.c.root);HAB.set(b,o)}const q=bPos(b);o.a+=dt*.4;const w=Math.sin(o.a*.5)>-.3;o.c.walk+=((w?1:0)-o.c.walk)*Math.min(1,dt*3);if(!w)o.a-=dt*.4*.97;o.c.root.position.set(q[0]+Math.cos(o.a)*1.0,1.33,q[1]+Math.sin(o.a)*1.0);o.c.root.rotation.y=-o.a-Math.PI/2;o.c.tick(dt)}}

/* ---------- 메인 루프 ---------- */
let LT=0,ACC=0,SLW=0,SAVT=0,FPS=60,FPT=0;
function loop(now){requestAnimationFrame(loop);const raw=Math.min((now-LT)/1000,1);LT=now;if(document.hidden)return;const dt=Math.min(raw,.1);CRU.t.value+=dt;
  if(G){ACC=Math.min(ACC+raw,1);while(ACC>=.05){step(.05);ACC-=.05}}
  thumbTick();ptTick(dt);
  if(STG){STG.tick(dt);renderFX(STG.sc,STG.cam,1,.5)}
  else{dayTick(dt);if(!RUN){CTL.yaw+=dt*.03}camTick(dt);world3(dt);if(G)habTick(dt);ringTick();renderFX(SCN,CAM,SKY.ex,mix(.42,.7,SKY.night))}
  if(RUN){hudTick(dt);floatTick(dt);SLW+=dt;if(SLW>.25){SLW=0;hudSlow();eggTick()}SAVT+=dt;if(SAVT>10){SAVT=0;save()}
    /* 느리면 화질 자동으로 낮춤 */FPS+=(1/Math.max(raw,.001)-FPS)*.03;FPT+=raw;if(QAUTO&&FPT>8&&QL>0&&FPS<24){FPT=0;FPS=40;setQ(QL-1);news('화면이 끊겨서 화질을 '+['낮음','보통'][QL]+'으로 바꿨어요 (⚙️에서 변경)')}}}
document.addEventListener('visibilitychange',()=>{if(!RUN||!G)return;if(document.hidden)save(true);else{offMsg();LT=performance.now()}});
addEventListener('pagehide',()=>{if(RUN)save()});
function offMsg(){const o=offline();G.t=Date.now();if(o&&o.v>0)modal(`<h2>🌙 다녀오셨어요?</h2><p>${mmss(o.s)} 동안 공장이 번 돈</p><div class="big">🪙 +${fmt(o.v)}</div>`,[['받기',()=>sfx('coin'),'p']])}

/* ---------- 시작 ---------- */
function startGame(s,name){for(const[b,o]of HAB)freeCr(o.c);HAB.clear();SEL=null;setMode(null);G=s||newGame();if(name)G.name=name;rebuild();if(!s){place('hq',18,18,0,true)}LANDV=0;VER=-1;S.t=0;S.inc=0;S.mktT=0;S.boomT=150;S.ordT=10;FLO.clear();select(null);PA=PB=GSEL=null;ALIST=AMINE=null;shown=G.money;$('goal').dataset.k='';CTL.x=0;CTL.z=6;CTL.yaw=0;CTL.pitch=.78;CTL.dist=58;SKY.t=.1;RUN=true;$('title').classList.add('hide');$('hud').classList.remove('hide');FPT=0;hudSlow();if(!s){trayShow(true);save(true);modal(`<h2>HELIX WORKS에 어서 오세요!</h2><p>작은 땅과 3,000원으로 시작해요.<br>광석을 캐고 → 만들고 → 팔아서 회사를 키우세요.<br>레벨 5가 되면 <b class="y">유전자 연구소</b>가 열려요!</p><input class="field" id="stN" maxlength="12" placeholder="회사 이름 (2~12자)" value="${esc(G.name)}">`,[['시작하기',()=>{const n=cleanName($('stN').value);if(n.length>=2&&!BAD_NAME.test(n)){G.name=n;save(true)}},'p']])}else offMsg()}
function toTitle(){save(true);RUN=false;select(null);setMode(null);trayShow(false);$('hud').classList.add('hide');$('title').classList.remove('hide');if(SES&&!SES.guest)showCont();else showForm()}
/* 타이틀 뒤에 보이는 멋진 공장 */
function demoFactory(){G=newGame();G.lv=20;G.money=1e9;G.land=[6,7,8,11,12,13,16,17,18];rebuild();place('hq',18,18,0,true);for(const l of[['miner',10,18],['miner',27,17],['smelter',14,20],['pump',10,24],['green',13,27],['vat',17,25],['glass',24,17],['reactor',24,21],['assem',9,9],['pharma',13,9],['dnalab',17,9],['corefab',21,9],['helix',26,9],['habitat',24,26],['solar',9,14],['bio',12,14],['fusion',16,13],['habitat',28,26]])place(l[0],l[1],l[2],0,true);const F=k=>G.b.find(b=>b.k===k);for(const[a,b]of[['miner','smelter'],['smelter','hq'],['pump','vat'],['green','vat'],['vat','reactor'],['glass','hq'],['reactor','hq']])if(F(a)&&F(b))connect(F(a),F(b));const m=G.b.filter(b=>b.k==='miner')[1];if(m)connect(m,F('glass'));for(let i=0;i<2;i++){const g=wildGenome(1);g.body=[i?5:0,i?5:0];g.elem=[i?4:0,i?4:0];g.wing=[i*3,i*3];G.cr.push(newCr(g,0))}for(let i=0;i<900;i++)step(.05);LANDV=0;VER=-1;SKY.t=.5;CTL.dist=62;CTL.x=-9;CTL.z=0;CTL.pitch=.5;CTL.yaw=.5}
let upMode=false,busy=false;
const lMsg=(t,ok)=>{$('lMsg').textContent=t||'';$('lMsg').className=ok?'ok':''};
function tabSet(u){upMode=u;$('tabIn').classList.toggle('on',!u);$('tabUp').classList.toggle('on',u);$('lPw2').classList.toggle('hide',!u);$('lGo').textContent=u?'새로 만들고 시작':'로그인';$('lPw').autocomplete=u?'new-password':'current-password';lMsg('')}
$('tabIn').onclick=()=>tabSet(false);$('tabUp').onclick=()=>tabSet(true);
function showCont(){$('tForm').classList.add('hide');$('tCont').classList.remove('hide');$('lWho').textContent='👤 '+SES.id+' 님, 어서 오세요!';lMsg('')}
function showForm(){$('tForm').classList.remove('hide');$('tCont').classList.add('hide');lMsg('')}
$('lGo').onclick=async()=>{if(busy)return;const id=$('lId').value.trim().toLowerCase(),pw=$('lPw').value;if(!okId(id))return lMsg('아이디는 영어 소문자·숫자·_ 로 3~16자예요.');if(pw.length<6)return lMsg('비밀번호는 6자 이상이어야 해요.');if(upMode&&pw!==$('lPw2').value)return lMsg('비밀번호 두 개가 달라요.');busy=true;lMsg('연결 중…',true);
  try{let j;if(upMode){j=await sbAuth('signup',{email:id+MAILD,password:pw,data:{gid:id}});if(!j.access_token)j=await sbAuth('token?grant_type=password',{email:id+MAILD,password:pw})}else j=await sbAuth('token?grant_type=password',{email:id+MAILD,password:pw});SES=sesFrom(j,id);if(!SES)throw new Error('not confirmed');sesSave();$('lPw').value=$('lPw2').value='';await enter()}catch(e){lMsg(korErr(e.message))}busy=false};
[$('lId'),$('lPw'),$('lPw2')].forEach(e=>e.addEventListener('keydown',ev=>{if(ev.key==='Enter')$('lGo').click()}));
$('lGuest').onclick=()=>{SES={guest:true,uid:'guest',id:'손님'};enter()};
$('lEnter').onclick=async()=>{if(busy)return;busy=true;lMsg('불러오는 중…',true);try{await enter()}catch(e){lMsg(korErr(e.message))}busy=false};
$('lOut').onclick=()=>{try{localStorage.removeItem(LS_SES)}catch(e){}SES=null;showForm()};
/* 서버 저장과 기기 저장 중 더 최근 것 */
async function enter(){let c=null,l=localLoad();if(!SES.guest)try{c=await cloudLoad()}catch(e){if(/refresh|Invalid|token/i.test(e.message)){try{localStorage.removeItem(LS_SES)}catch(q){}SES=null;showForm();return lMsg('로그인이 풀렸어요. 다시 로그인해 주세요.')}NETERR=/40[04]/.test(e.message)?'sql':'net';
    if(NETERR==='net'&&!l)return lMsg('인터넷 연결을 확인해 주세요. (저장을 못 불러왔어요)')}
  c=c&&unpack(c);l=l&&unpack(l);const s=c&&l?(c.t>=l.t?c:l):c||l;startGame(s||null);if(NETERR==='sql'&&!SES.guest)news('서버 표가 아직 없어서 이 기기에만 저장돼요')}
function buildThumbs(){const S=shotStage(),P=Object.keys(PROTO).filter(k=>k!=='hq');const fl=new T3.Mesh(new T3.CircleGeometry(30,30),new T3.MeshStandardMaterial({color:lin(0x33455f),roughness:.7}));fl.rotation.x=-Math.PI/2;for(const k of P){const p=protoOf(k),g=new T3.Group();for(const m in p.geos)g.add(new T3.Mesh(p.geos[m],MT[m]));for(const[q,fn]of p.an){const w=new T3.Group();w.matrixAutoUpdate=false;fn({},2.2,w.matrix);for(const m in q)w.add(new T3.Mesh(q[m],MT[m]));g.add(w)}g.add(fl);S.sc.add(g);const s=BLD[k].s,h=k==='helix'?14:s*1.55,r=Math.max(s*1.75,h*.62);S.cam.fov=28;S.cam.position.set(-r*1.9,h*.45+r*2,r*3.1);S.cam.lookAt(0,h*.36,0);TH[k]=snap(S.sc,S.cam,224,140);S.sc.remove(g);g.remove(fl)}}
(function boot(){const er=t=>{$('tLoad').textContent=t};if(!window.THREE)return er('3D 엔진을 못 불러왔어요. 인터넷을 확인하고 새로고침해 주세요.');
  setTimeout(()=>{try{let q=null;try{q=localStorage.getItem('hx-q')}catch(e){}if(q!=null&&q!==''){QL=clamp(q|0,0,2);QAUTO=false}else if(isTouch&&Math.min(screen.width,screen.height)<500)QL=1;
    initRD(cv);makeMats();makeWorld();initPT(SCN);SCN.add(PT.m);initB3();buildThumbs();demoFactory();sizeRD();requestAnimationFrame(t=>{LT=t;loop(t)});$('tLoad').classList.add('hide');try{SES=JSON.parse(localStorage.getItem(LS_SES)||'null')}catch(e){}if(SES&&SES.rt&&SES.id)showCont();else{SES=null;showForm()}}catch(e){console.error(e);er('이 기기에서는 3D 화면을 켤 수 없어요. 다른 브라우저로 열어 주세요.')}},60)})();
/* 아이폰 확대 막기 */
for(const t of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});

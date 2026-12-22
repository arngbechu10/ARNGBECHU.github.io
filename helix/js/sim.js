/* HELIX WORKS — 공장 시뮬레이션 (화면과 상관없는 계산만) */
'use strict';
let G=null;                       // 저장되는 상태
let CELL=[];                      // 칸 → 건물/벨트 객체 (0=빈칸)
let ORE=new Uint8Array(MAP*MAP);  // 0 없음 1 광석 2 결정
let BELTS=[];                     // 벨트 객체 목록
let PWR={gen:0,use:0,k:1};
let SV=0;                         // 건물 배치가 바뀔 때마다 +1 (그래픽이 보고 다시 그림)
const EV={sell:null,level:null,make:null,toast:null};   // 화면 쪽에서 붙이는 함수
const at=(x,z)=>x<0||z<0||x>=MAP||z>=MAP?null:CELL[z*MAP+x];
const cnt=k=>G.b.reduce((n,b)=>n+(b.k===k),0);
const R=k=>G.res[k]||0;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* 광맥: 시작 구역은 손으로, 나머지는 시드로 (모두 같은 지도) */
(function(){const put=(cx,cz,r,k,rd)=>{for(let z=cz-3;z<=cz+3;z++)for(let x=cx-3;x<=cx+3;x++)if(x>=0&&z>=0&&x<MAP&&z<MAP&&Math.hypot(x-cx+.3,z-cz+.2)<r+(rd()-.5)*.7)ORE[z*MAP+x]=k};
  const rd=rng(77);
  put(11,19,1.9,1,rd);put(28,28,1.9,1,rd);put(28,18,1.8,2,rd);put(11,28,1.7,2,rd);
  for(let pz=0;pz<5;pz++)for(let px=0;px<5;px++){if(pz>=2&&pz<=3&&px>=1&&px<=3)continue;const k=(px+pz)%2+1;put(px*PAR+2+(rd()*4|0),pz*PAR+2+(rd()*4|0),1.7+rd()*.9,k,rd);if(rd()<.45)put(px*PAR+1+(rd()*6|0),pz*PAR+1+(rd()*6|0),1.3,3-k,rd)}
})();

function newGame(){return {v:1,name:'',money:3000,gem:5,xp:0,lv:1,land:[11,12,13,16,17,18],b:[],w:[],store:{},hold:{},sold:{},made:{},mkt:{},res:{},q:0,
  ord:[],ordN:0,cr:[],egg:[],crN:1,dex:{},team:[],arena:null,npc:{},boom:null,rate:0,st:{earned:0,orders:0,bred:0,win:0,lose:0,bestR:0,play:0},t:Date.now()}}
const parOf=(x,z)=>(z/PAR|0)*5+(x/PAR|0);
const owned=(x,z)=>x>=0&&z>=0&&x<MAP&&z<MAP&&G.land.includes(parOf(x,z));
function canBuyLand(p){if(G.land.includes(p))return false;const x=p%5,z=p/5|0;return G.land.some(q=>Math.abs(q%5-x)+Math.abs((q/5|0)-z)===1)}

/* 저장 상태 → 실행 상태 */
function rebuild(){CELL=new Array(MAP*MAP).fill(0);BELTS=[];
  for(const b of G.b){initB(b);fill(b,b)}
  for(const w of G.w){const o={k:w[0],x:w[1],z:w[2],d:w[3],sel:w[4]||null,it:[],rr:0,belt:true};BELTS.push(o);CELL[o.z*MAP+o.x]=o}
  SV++;power()}
function packW(){return BELTS.map(o=>o.sel?[o.k,o.x,o.z,o.d,o.sel]:[o.k,o.x,o.z,o.d])}
function initB(b){b.lv=b.lv||1;b.ib={};b.out=0;b.pr=0;b.rr=0;b.st='ok';b.act=0;b.fuel=0;
  const D=BLD[b.k];if(b.k==='miner'){let a=0,c=0;for(let z=0;z<2;z++)for(let x=0;x<2;x++){const o=ORE[(b.z+z)*MAP+b.x+x];if(o===1)a++;if(o===2)c++}b.rec=a>=c?'ore':'crystal';b.dep=Math.max(a,c)/4}
  else if(D.rec&&!D.rec.includes(b.rec))b.rec=D.rec[0]}
function fill(b,v){const s=BLD[b.k].s;for(let z=0;z<s;z++)for(let x=0;x<s;x++)CELL[(b.z+z)*MAP+b.x+x]=v}
function canPlace(k,x,z,skip){const D=BLD[k];let ore=0;for(let j=0;j<D.s;j++)for(let i=0;i<D.s;i++){const X=x+i,Z=z+j;if(!owned(X,Z))return '내 땅이 아니에요';const c=at(X,Z);if(c&&c!==skip)return '다른 건물이 있어요';if(ORE[Z*MAP+X])ore++}
  if(k==='miner'&&!ore)return '광맥 위에 지어야 해요';return ''}
function place(k,x,z,r,free){const D=BLD[k];if(D.lv>G.lv)return '회사 레벨 '+D.lv+'부터 지을 수 있어요';if(D.max&&cnt(k)>=D.max)return '더 지을 수 없어요';const e=canPlace(k,x,z);if(e)return e;
  if(!free){if(G.money<D.cost)return '돈이 부족해요';G.money-=D.cost}
  const b={k,x,z,r:r||0,lv:1};initB(b);G.b.push(b);fill(b,b);SV++;power();return b}
function moveB(b,x,z){const e=canPlace(b.k,x,z,b);if(e)return e;fill(b,0);b.x=x;b.z=z;const lv=b.lv;initB(b);b.lv=lv;fill(b,b);SV++;return ''}
function removeB(b){const i=G.b.indexOf(b);if(i<0)return 0;G.b.splice(i,1);fill(b,0);const D=BLD[b.k];let v=D.cost;for(let l=1;l<b.lv;l++)v+=upCost({k:b.k,lv:l});v=Math.round(v*.7);G.money+=v;SV++;power();return v}
function upgrade(b){if(b.lv>=MAXLV)return '최고 단계예요';const c=upCost(b);if(G.money<c)return '돈이 부족해요';G.money-=c;b.lv++;SV++;power();return ''}
function putBelt(k,x,z,d,free){if(!owned(x,z))return '내 땅이 아니에요';const c=at(x,z);if(c&&!c.belt)return '건물이 있어요';
  if(c&&c.k===k&&c.d===d)return '';if(!free&&!c){if(G.money<BELT[k].cost)return '돈이 부족해요'}
  const co=BELT[k].cost-(c?BELT[c.k].cost:0);if(!free&&co>0){if(G.money<co)return '돈이 부족해요';G.money-=co}
  if(c){c.k=k;c.d=d;c.it=[];if(k!=='sort')c.sel=null}else{const o={k,x,z,d,sel:null,it:[],rr:0,belt:true};BELTS.push(o);CELL[z*MAP+x]=o}SV++;return ''}
function delBelt(o){const i=BELTS.indexOf(o);if(i<0)return;BELTS.splice(i,1);CELL[o.z*MAP+o.x]=0;G.money+=Math.round(BELT[o.k].cost*.7);SV++}

/* ---- 전력 ---- */
function useOf(b){const p=BLD[b.k].pw;return p<0?-p*PW_LV[b.lv]*(1-.07*R('power')):0}
function power(){let g=0,u=0;for(const b of G.b){const D=BLD[b.k];if(D.pw>0){if(!D.fuel||b.fuel>0)g+=D.pw*SPD_LV[b.lv]}else u+=useOf(b)}PWR.gen=g;PWR.use=u;PWR.k=u>g?Math.max(.1,g/u):1}
/* ---- 기계 ---- */
const mSpeed=b=>SPD_LV[b.lv]*(1+.08*R('speed'))*(b.k==='miner'?b.dep:1);
const cap=(b,i)=>{const D=BLD[b.k];return D.fuel?6:REC[b.rec].in[i]*2+3};
function wants(b,i){const D=BLD[b.k];if(D.fuel)return i===D.fuel&&(b.ib[i]||0)<6;if(!D.rec)return false;const n=REC[b.rec].in[i];return !!n&&(b.ib[i]||0)<cap(b,i)}
function price(i){const m=G.mkt[i];return ITEMS[i].p*(m?m.m:1)*(1+.05*R('trade'))*(G.boom&&G.boom.i===i?2:1)}
function sell(i,n,noImpact){const v=price(i)*n;G.money+=v;G.st.earned+=v;G.sold[i]=(G.sold[i]||0)+n;S.inc+=v;addXp(v);const m=G.mkt[i];if(m&&!noImpact)m.m=Math.max(.6,m.m-.0004*n);return v}
function addXp(v){G.xp+=v;while(G.lv<MAXCL&&G.xp>=LVXP[G.lv+1]){G.lv++;G.gem+=5;EV.level&&EV.level(G.lv)}}
const STCAP=300;
function deposit(i,b){S.flow[i]=(S.flow[i]||0)+1;
  if(G.hold[i]&&(G.store[i]||0)<STCAP)G.store[i]=(G.store[i]||0)+1;
  else{const v=sell(i,1);EV.sell&&EV.sell(b,i,v)}}
/* 물건 넘기기: md=움직이는 방향 */
function canGive(o,md,i){if(!o)return false;if(!o.belt){if(o.k==='hq'||o.k==='hub')return true;return wants(o,i)}
  if(o.k==='belt')return md!==(o.d+2)%4&&(!o.it.length||o.it[o.it.length-1].p>=.27);
  if(o.k==='junc'){let n=0;for(const t of o.it)if(t.f===md)n++;return n<2&&!o.it.some(t=>t.f===md&&t.p<.4)}
  return o.it.length<1}
function give(o,md,i){if(!canGive(o,md,i))return false;if(!o.belt){if(o.k==='hq'||o.k==='hub')deposit(i,o);else o.ib[i]=(o.ib[i]||0)+1;return true}
  o.it.push({i,p:0,f:md});return true}
function outCells(b){const s=BLD[b.k].s,a=[];for(let n=0;n<s;n++)a.push(b.r===0?[b.x+s,b.z+n]:b.r===2?[b.x-1,b.z+n]:b.r===1?[b.x+n,b.z+s]:[b.x+n,b.z-1]);return a}

const S={t:0,inc:0,flow:{},rateT:0,mktT:0,ordT:0,boomT:150};
function step(dt){if(!G)return;S.t+=dt;G.st.play+=dt;
  const k=PWR.k,bs=2*(1+.2*R('belt'));
  for(const b of G.b){const D=BLD[b.k];
    if(D.fuel){b.fuel-=dt;if(b.fuel<=0){if((b.ib[D.fuel]||0)>0){b.ib[D.fuel]--;const w=b.fuel;b.fuel=D.ft;if(w<-.2)power()}else if(b.fuel>-dt*1.5)power();b.st=b.fuel>0?'ok':'in'}b.act=b.fuel>0?1:0;continue}
    if(!D.rec){b.act=k;b.st=k<.6&&D.pw<0?'pw':'ok';continue}
    const r=REC[b.rec];
    if(b.out>0){const cs=outCells(b);for(let n=0;n<cs.length&&b.out>0;n++){const c=cs[(b.rr+n)%cs.length],o=at(c[0],c[1]);if(o&&o.belt&&give(o,b.r,b.rec)){b.out--;b.rr=(b.rr+n+1)%cs.length;break}}}
    if(b.out>=5){b.st='out';b.act=0;continue}
    if(!b.run){let ok=true;for(const i in r.in)if((b.ib[i]||0)<r.in[i]){ok=false;break}
      if(ok){for(const i in r.in)b.ib[i]-=r.in[i];b.run=true}else{b.st='in';b.act=0;continue}}
    b.st=k<.6?'pw':'ok';b.act=k;b.pr+=dt*k*mSpeed(b)/r.t;
    if(b.pr>=1){b.pr=0;b.run=false;let n=1;if(RAW.includes(b.rec)&&Math.random()<.08*R('yield'))n=2;b.out+=n;G.made[b.rec]=(G.made[b.rec]||0)+n}}
  /* 벨트 */
  for(let q=0;q<BELTS.length;q++){const o=BELTS[q],it=o.it;if(!it.length)continue;
    if(o.k==='belt'){let lim=9;for(let n=0;n<it.length;n++){const t=it[n];t.p=Math.min(t.p+bs*dt,Math.max(t.p,lim-.27));if(n===0&&t.p>=1){const nx=at(o.x+DX[o.d],o.z+DZ[o.d]);if(nx&&give(nx,o.d,t.i)){it.shift();n--;continue}t.p=1}lim=t.p}}
    else if(o.k==='junc'){for(let n=0;n<it.length;n++){const t=it[n];t.p+=bs*dt;if(t.p>=1){t.p=1;const nx=at(o.x+DX[t.f],o.z+DZ[t.f]);if(nx&&give(nx,t.f,t.i)){it.splice(n,1);n--}}}}
    else{const t=it[0];t.p+=bs*dt*1.3;if(t.p>=1){t.p=1;let ds;
      if(o.k==='split')ds=[0,1,2,3].map(a=>(a+o.rr)%4).filter(a=>a!==(t.f+2)%4);
      else ds=t.i===o.sel?[t.f]:[(t.f+1+o.rr*2)%4,(t.f+3+o.rr*2)%4];
      for(const a of ds){const nx=at(o.x+DX[a],o.z+DZ[a]);if(nx&&give(nx,a,t.i)){it.shift();o.rr=o.k==='split'?(a+1)%4:1-(o.rr&1);break}}}}}
  /* 시장·주문·수입 평균 */
  S.rateT+=dt;if(S.rateT>=5){G.rate=G.rate*.85+S.inc/S.rateT*.15;S.inc=0;S.rateT=0;power()}
  S.mktT-=dt;if(S.mktT<=0){S.mktT=20;market()}
  S.boomT-=dt;if(S.boomT<=0){if(G.boom){G.boom=null;S.boomT=150+Math.random()*120}else{const a=Object.keys(ITEMS).filter(i=>ITEMS[i].lv<=G.lv&&(G.made[i]||0)>0);if(a.length){const i=a[Math.random()*a.length|0];G.boom={i};S.boomT=75;EV.toast&&EV.toast('📣 '+ITEMS[i].n+' 수요 폭발! 75초 동안 가격 2배')}else S.boomT=60}}
  if(G.ord.length<3&&G.lv>=2){S.ordT-=dt;if(S.ordT<=0){S.ordT=25;newOrder()}}
}
function market(){for(const i in ITEMS){let m=G.mkt[i];if(!m)m=G.mkt[i]={m:1,h:[1],a:Math.random()*6.28};m.a+=.12+Math.random()*.16;const tg=1+.2*Math.sin(m.a)+.08*Math.sin(m.a*2.7);m.m+=(tg-m.m)*.18+(Math.random()-.5)*.03;m.m=Math.max(.6,Math.min(1.45,m.m));m.h.push(+m.m.toFixed(3));if(m.h.length>30)m.h.shift()}}
const CLIENT=['네오메드 병원','오로라 연구재단','제타 우주항공','그린플래닛','블루오션 제약','미르 바이오','헬리오스 에너지','하늘도시 시청','아틀라스 로봇','새벽 농업조합'];
function newOrder(){const a=Object.keys(ITEMS).filter(i=>ITEMS[i].lv<=G.lv&&(G.made[i]||0)>0);if(!a.length)return;
  const w=a.map(i=>Math.sqrt(ITEMS[i].p));let r=Math.random()*w.reduce((x,y)=>x+y,0),i=a[0];for(let n=0;n<a.length;n++){r-=w[n];if(r<=0){i=a[n];break}}
  const val=Math.max(250,G.rate*70)*(.6+Math.random()*.9),n=Math.max(4,Math.min(200,Math.round(val/ITEMS[i].p)));
  G.ord.push({id:++G.ordN,c:CLIENT[Math.random()*CLIENT.length|0],i,n,m:Math.round(ITEMS[i].p*n*(1.7+Math.random()*.6)),g:1+(Math.random()*3|0)})}
function doOrder(o){if((G.store[o.i]||0)<o.n)return false;G.store[o.i]-=o.n;G.money+=o.m;G.st.earned+=o.m;G.gem+=o.g;G.st.orders++;addXp(o.m);G.ord=G.ord.filter(x=>x!==o);S.ordT=20;return true}
function sellStore(i,n){n=Math.min(n,G.store[i]||0);if(n<=0)return 0;let v=0;for(let k=0;k<n;k++)v+=sell(i,1);G.store[i]-=n;S.inc-=v;return v}

/* ---- 자동 연결: 건물 b의 출구 → 목적지(건물)까지 벨트 길 찾기 (다른 벨트는 교차로로 가로지름) ---- */
function route(b,dst){const start=outCells(b),goal=o=>o===dst;const key=(x,z,d)=>(z*MAP+x)*4+d;const dist=new Map(),prev=new Map();const bk=[];const push=(c,n)=>{(bk[c]=bk[c]||[]).push(n)};
  const crossOK=(o,d)=>{if(!o||!o.belt)return false;if(o.k==='junc')return true;if(o.k!=='belt'||(o.d+d)%2===0)return false;/* 옆에서 들어오는 벨트가 있으면 교차로로 못 바꿈 */
    const s1=at(o.x-DX[d],o.z-DZ[d]),s2=at(o.x+DX[d],o.z+DZ[d]);if(s1&&s1.belt&&s1.k==='belt'&&s1.d===d)return false;if(s2&&s2.belt&&s2.k==='belt'&&s2.d===(d+2)%4)return false;
    const bf=at(o.x-DX[o.d],o.z-DZ[o.d]),nx=at(o.x+DX[o.d],o.z+DZ[o.d]);if(!bf||!bf.belt||bf.k!=='belt'||bf.d!==o.d)return false;return !!nx};
  /* 노드: 칸 + 나가는 방향. 다른 기계 출구 앞을 지나면 섞이니 피함 */
  const near=(x,z)=>{for(const c of G.b){if(c===b||!BLD[c.k].rec)continue;for(const q of outCells(c))if(q[0]===x&&q[1]===z)return 6}return 0};
  const enter=(x,z,d,c,from)=>{const o=at(x,z);if(!owned(x,z))return;if(!o){const cc=c+1+near(x,z);for(let nd=0;nd<4;nd++){if(nd===(d+2)%4&&from!=null)continue;const k=key(x,z,nd),q=cc+(nd!==d?.0:0);if(!(dist.get(k)<=q)){dist.set(k,q);prev.set(k,from);push(q,[x,z,nd,k,q])}}}
    else if(from!=null&&crossOK(o,d)){const k=key(x,z,d),q=c+3;if(!(dist.get(k)<=q)){dist.set(k,q);prev.set(k,from);push(q,[x,z,d,k,q])}}};
  for(const s of start){const dd=at(s[0],s[1]);if(dd===dst&&(dst.k==='hq'||dst.k==='hub'||BLD[dst.k].rec||BLD[dst.k].fuel))return {err:'한 칸 이상 떨어져 있어야 벨트를 놓을 수 있어요'};enter(s[0],s[1],b.r,0,null)}
  for(let c=0;c<bk.length&&c<400;c++){const l=bk[c];if(!l)continue;for(let q=0;q<l.length;q++){const [x,z,d,k,cc]=l[q];if(dist.get(k)!==cc)continue;const nx=x+DX[d],nz=z+DZ[d],o=at(nx,nz);
    if(o&&goal(o)){const path=[];let u=k;while(u!=null){path.push([(u>>2)%MAP,(u>>2)/MAP|0,u&3]);u=prev.get(u)}path.reverse();return {path}}
    enter(nx,nz,d,cc,k)}}
  return {err:'길이 막혔어요. 출구(주황 화살표) 앞을 비우거나 건물을 돌려 보세요'}}
function layRoute(path){let c=0;for(const p of path){const o=at(p[0],p[1]);c+=o?(o.k==='junc'?0:BELT.junc.cost-BELT.belt.cost):BELT.belt.cost}if(G.money<c)return '벨트 값 '+c+'원이 부족해요';
  for(const p of path){const o=at(p[0],p[1]);putBelt(o?'junc':'belt',p[0],p[1],p[2])}return ''}
/* 연결할 때 출구 방향을 목적지 쪽으로 자동으로 골라서 가장 짧은 길 */
function connect(b,dst){let best=null,br=b.r,err='';const wired=outCells(b).some(c=>{const o=at(c[0],c[1]);return o&&o.belt&&o.d!==(b.r+2)%4});
  for(const r of wired?[b.r]:[b.r,(b.r+1)%4,(b.r+2)%4,(b.r+3)%4]){const o=b.r;b.r=r;const q=route(b,dst);b.r=o;if(q.path){if(!best||q.path.length<best.length){best=q.path;br=r}}else err=err||q.err}
  if(!best)return err;const old=b.r;b.r=br;const e=layRoute(best);if(e){b.r=old;return e}SV++;return ''}

/* 접속 안 한 동안 번 돈 */
function offline(){const s=Math.min((Date.now()-G.t)/1000,3600*(3+R('off')));if(!(s>120)||!(G.rate>0))return null;const v=Math.round(G.rate*s*(.4+.1*R('off')));G.money+=v;G.st.earned+=v;addXp(v);return {s,v}}

/* HELIX WORKS — 배틀 규칙 (턴제 3:3, 속도가 빠르면 더 자주 공격) */
'use strict';
const ESK=[{n:'해일 강타',p:1.45,e:'heal'},{n:'화염 폭발',p:1.4,e:'burn'},{n:'생명의 덩굴',p:1.2,e:'regen'},{n:'번개 사슬',p:1.3,e:'stun'},{n:'공허 붕괴',p:1.75,e:'weak'},{n:'별빛 심판',p:1.9,e:''}];
const EDESC={heal:'준 피해의 25% 회복',burn:'3턴 동안 화상',regen:'체력 18% 회복',stun:'35% 확률로 기절',weak:'2턴 동안 상대 공격 −25%','':'아주 강력한 한 방'};
/* 특성 기술: 가장 희귀한 부위가 정함 */
function traitSkill(p){const c=[];if(p.horn)c.push([LOCI.horn.a[p.horn].r+.3,{n:'꿰뚫는 뿔',p:1.35+.1*p.horn,k:'pierce',d:'방어를 60% 무시'}]);if(p.tail===2)c.push([2.2,{n:'철퇴 내려찍기',p:1.2,k:'stun',d:'45% 확률로 기절'}]);if(p.tail===3)c.push([3.2,{n:'칼날 휘두르기',p:1.3,k:'bleed',d:'3턴 동안 출혈'}]);if(p.wing>1)c.push([LOCI.wing.a[p.wing].r+.1,{n:'급강하',p:1.5,k:'evade',d:'2턴 동안 회피 35%'}]);if(p.armor>1)c.push([LOCI.armor.a[p.armor].r+.2,{n:'가시 방패',p:.7,k:'reflect',d:'2턴 동안 피해 40% 반사'}]);c.sort((a,b)=>b[0]-a[0]);return c.length?c[0][1]:{n:'온몸 돌진',p:1.3,k:'',d:'단순하지만 묵직한 한 방'}}
function unit(c){const s=crStats(c),p=pheno(c.g);return {c,p,s,hp:s.hp,max:s.hp,g:0,cd:[0,1,2,0],st:{},ts:traitSkill(p)}}
function mkBattle(A,B,o){return Object.assign({u:[A.map(unit),B.map(unit)],i:[0,0],over:null,n:0},o)}
const cur=(B,s)=>B.u[s][B.i[s]];
/* 다음에 행동할 쪽 */
function nextTurn(B){const a=cur(B,0),b=cur(B,1);for(let k=0;k<999;k++){if(a.g>=100||b.g>=100)return a.g>=b.g?0:1;const f=100/Math.max(a.s.spd,b.s.spd)/4;a.g+=a.s.spd*f;b.g+=b.s.spd*f}return 0}
const chance=p=>Math.random()<p;
function hurt(u,d){d=Math.max(1,Math.round(d));u.hp=Math.max(0,u.hp-d);return d}
/* 차례 시작: 상태 이상. 기절이면 true */
function turnStart(B,s,log){const u=cur(B,s);u.g-=100;for(let i=0;i<4;i++)if(u.cd[i]>0)u.cd[i]--;for(const k of['burn','bleed'])if(u.st[k]>0){u.st[k]--;const d=hurt(u,u.max*(k==='burn'?.05:.06));log.push({t:k,s,d})}for(const k of['weak','evade','reflect','guard'])if(u.st[k]>0)u.st[k]--;if(u.st.stun>0){u.st.stun--;log.push({t:'stunned',s});return true}return u.hp<=0}
function act(B,s,a){const u=cur(B,s),v=cur(B,1-s),log=[];if(a===3){u.st.guard=2;const h=Math.round(u.max*.08);u.hp=Math.min(u.max,u.hp+h);u.cd[3]=3;log.push({t:'guard',s,h});return log}
  const E=ESK[u.p.elem],pw=a===0?1:a===1?E.p:u.ts.p,k=a===1?E.e:a===2?u.ts.k:'';if(a===1)u.cd[1]=3;if(a===2)u.cd[2]=4;
  if(v.st.evade>0&&chance(.35)){log.push({t:'miss',s});return log}
  const el=a===2?1:ELADV[u.p.elem][v.p.elem],df=v.s.def*(k==='pierce'?.4:1),cr=chance(.08+u.s.spd/1200);let d=u.s.atk*pw*(70/(70+df))*el*(cr?1.6:1)*(.92+Math.random()*.16)*(u.st.weak>0?.75:1)*(v.st.guard>0?.5:1);d=hurt(v,d);log.push({t:'hit',s,a,d,cr,el});
  if(k==='heal'||k==='regen'){const h=Math.round(k==='heal'?d*.25:u.max*.18);u.hp=Math.min(u.max,u.hp+h);log.push({t:'heal',s,h})}
  if(k==='burn'||k==='bleed'){v.st[k]=3;log.push({t:'st',s:1-s,k})}if(k==='stun'&&chance(a===1?.35:.45)){v.st.stun=1;log.push({t:'st',s:1-s,k})}if(k==='weak'){v.st.weak=2;log.push({t:'st',s:1-s,k})}if(k==='evade'||k==='reflect'){u.st[k]=3;log.push({t:'st',s,k})}
  if(v.st.reflect>0){const r=hurt(u,d*.4);log.push({t:'reflect',s,d:r})}return log}
/* 쓰러짐 처리. 바뀐 쪽 돌려줌 */
function checkKO(B){const r=[];for(const s of[0,1])if(cur(B,s).hp<=0){if(B.i[s]<B.u[s].length-1){B.i[s]++;r.push(s)}else B.over=1-s}return r}
function aiPick(B,s){const u=cur(B,s),v=cur(B,1-s);if(u.cd[3]===0&&u.hp/u.max<.35&&chance(.35))return 3;const c=[];if(u.cd[1]===0)c.push([ESK[u.p.elem].p*ELADV[u.p.elem][v.p.elem],1]);if(u.cd[2]===0)c.push([u.ts.p,2]);c.push([ELADV[u.p.elem][v.p.elem],0]);c.sort((a,b)=>b[0]-a[0]);return chance(.82)?c[0][1]:0}

/* ---- AI 배틀장 8곳 ---- */
const NPCN=['새내기 훈련장','호수 투기장','강철 케이지','네온 콜로세움','심연의 링','폭풍 돔','왕관의 아레나','헬릭스 챔피언십'];
const NPCB=['연습 로봇 R-1','조련사 하늘','철근 형제','DJ 볼트','그림자 K','폭풍술사 윤','챔피언 레온','마스터 헬릭스'];
function npcArena(i){const rd=rng(900+i*37),old=Math.random;Math.random=rd;let t=[];try{const n=i<2?1+i:3;for(let k=0;k<n;k++){const g=wildGenome(1+i*1.1);for(const q of SK)g[q]=[0,1].map(()=>Math.min(10,Math.round(2+i*.85+rd()*2)));t.push({id:0,n:autoName(g),g,lv:Math.min(CRMAX,1+Math.round(i*3.4)),xp:0,gen:0,w:0})}}finally{Math.random=old}
  const prize=Math.round(12000*Math.pow(2.1,i)/1000)*1000;return {npc:i,title:NPCN[i],owner:NPCB[i],team:t,prize,fee:Math.round(prize*.08),gem:2+i,cd:15*60e3}}

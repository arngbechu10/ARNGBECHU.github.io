/* HELIX WORKS — 유전자 계산 */
'use strict';
const rnd=n=>Math.random()*n|0;
/* 겉으로 나타나는 유전자 = 우성(dom)이 큰 쪽 */
function pheno(g){const o={};for(const k of LK){const [a,b]=g[k],A=LOCI[k].a;o[k]=A[a].dom>=A[b].dom?a:b}return o}
function rarity(g){const p=pheno(g);let m=0,s=0;for(const k of LK){const r=LOCI[k].a[p[k]].r;m=Math.max(m,r);s+=r}return Math.min(4,Math.max(m,s>=14?4:s>=10?3:s>=6?2:s>=3?1:0))}
function statG(g,k){return (g[k][0]+g[k][1])/2}
function crStats(c){const p=pheno(c.g),B=BODYST[p.body],l=1+.12*(c.lv-1),r=1+.05*rarity(c.g),z=[1,.9,1.18][p.size];
  return {hp:Math.round((90+statG(c.g,'hp')*16)*B.hp*l*r*z),atk:Math.round((14+statG(c.g,'atk')*3)*B.atk*l*r*(p.horn?1+.04*p.horn:1)),def:Math.round((10+statG(c.g,'def')*2.6)*B.def*l*r*(p.armor?1+.06*p.armor:1)),spd:Math.round((20+statG(c.g,'spd')*4)*B.spd*(1+.04*(c.lv-1))*(p.wing?1+.06*p.wing:1)/(z>1?1.12:z<1?.9:1))}}
function crPower(c){const s=crStats(c);return Math.round(s.hp*.5+s.atk*4+s.def*3+s.spd*1.5)}
const crXpNeed=l=>Math.round(30*Math.pow(l,1.7));
const CRMAX=30;
function crAddXp(c,x){x*=1+.15*R('train');c.xp+=x;let up=0;while(c.lv<CRMAX&&c.xp>=crXpNeed(c.lv)){c.xp-=crXpNeed(c.lv);c.lv++;up++}if(c.lv>=CRMAX)c.xp=0;return up}
/* 희귀도 안에서 유전자 하나 뽑기 */
function rollAllele(k,luck){const A=LOCI[k].a,w=A.map(a=>[60,24,9,3,.8][a.r]*(a.r?luck:1));let r=Math.random()*w.reduce((x,y)=>x+y,0);for(let i=0;i<A.length;i++){r-=w[i];if(r<=0)return i}return 0}
function wildGenome(luck){const g={};for(const k of LK)g[k]=[rollAllele(k,luck),rollAllele(k,luck*1.6)];for(const k of SK)g[k]=[1+rnd(5),1+rnd(5)];return g}
const mutP=()=>.03+.02*R('mut');
function breedGenome(a,b){const g={},mut=[],mp=mutP(),good=R('scan')>=3?.1:0;
  for(const k of LK){g[k]=[a[k][rnd(2)],b[k][rnd(2)]];for(let i=0;i<2;i++)if(Math.random()<mp){const n=rollAllele(k,5);if(n!==g[k][i]){g[k][i]=n;mut.push(k)}}}
  for(const k of SK){g[k]=[a,b].map(p=>{const hi=Math.max(...p[k]),lo=Math.min(...p[k]);let v=Math.random()<.5+good?hi:lo;const r=Math.random();if(r<mp*2){v=Math.min(10,v+1+rnd(2));mut.push(k)}else if(r<mp*2.6)v=Math.max(1,v-1);return v})}
  return {g,mut}}
/* 부모 둘 → 자식 겉모습 확률표 (퍼넷 사각형, 돌연변이는 빼고) */
function punnett(a,b,k){const A=LOCI[k].a,o={};for(const x of a[k])for(const y of b[k]){const t=A[x].dom>=A[y].dom?x:y;o[t]=(o[t]||0)+25}return Object.entries(o).map(([i,p])=>[+i,p]).sort((x,y)=>y[1]-x[1])}
function autoName(g){const p=pheno(g);return NAMEA[p.elem]+NAMEB[p.body]}
function newCr(g,gen){return {id:G.crN++,n:autoName(g),g,lv:1,xp:0,gen:gen||0,w:0}}
const crSlots=()=>6+6*cnt('habitat');
const breedCost=(a,b)=>({dna:3+Math.max(rarity(a.g),rarity(b.g))*2,m:2000*Math.pow(2,Math.max(rarity(a.g),rarity(b.g)))+500*Math.max(a.gen,b.gen)});
const hatchTime=g=>[45,90,180,300,480][rarity(g)]*(1-.1*R('incub'));
function crClean(c){try{if(!c||typeof c!=='object'||!c.g)return null;const g={};for(const k of LK){const a=c.g[k],n=LOCI[k].a.length;if(!Array.isArray(a))return null;g[k]=[0,1].map(i=>Math.max(0,Math.min(n-1,a[i]|0)))}for(const k of SK){const a=c.g[k];if(!Array.isArray(a))return null;g[k]=[0,1].map(i=>Math.max(1,Math.min(10,a[i]|0)))}
  let n=cleanName(c.n);if(!n||BAD_NAME.test(n))n=autoName(g);return {id:c.id|0,n,g,lv:Math.max(1,Math.min(CRMAX,c.lv|0)),xp:Math.max(0,+c.xp||0),gen:Math.max(0,c.gen|0),w:Math.max(0,c.w|0)}}catch(e){return null}}

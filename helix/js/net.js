/* HELIX WORKS — 로그인·저장·플레이어 배틀장 (Supabase: LAST HUMAN·카지노와 같은 프로젝트, 표는 hx_ 로 따로) */
'use strict';
const SB_URL='https://cefnwcsriisrznigpsue.supabase.co';
const SB_KEY='sb_publishable_GBf-p_mtNYngUAfw9KPPJA_orrcJEjJ';
const MAILD='@helix.example.com', LS_SES='hx-session';    // 아이디 → 가짜 이메일 (메일은 안 보냄)
let SES=null;   // {at,rt,exp,uid,id} 또는 {guest:true,uid:'guest',id:'손님'}
const okId=s=>/^[a-z0-9_]{3,16}$/.test(s);
async function sbAuth(path,body){const r=await fetch(SB_URL+'/auth/v1/'+path,{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error((j.msg||j.error_description||j.message||j.error||('오류 '+r.status))+'');return j}
function sesFrom(j,id){if(!j.access_token)return null;return {at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000-60000,uid:j.user&&j.user.id,id:id||(j.user&&j.user.user_metadata&&j.user.user_metadata.gid)||'player'}}
function sesSave(){try{if(SES&&!SES.guest)localStorage.setItem(LS_SES,JSON.stringify(SES))}catch(e){}}
let freshP=null;
async function sesFresh(){if(!SES||SES.guest||Date.now()<SES.exp)return SES;if(!freshP)freshP=(async()=>{const j=await sbAuth('token?grant_type=refresh_token',{refresh_token:SES.rt});const n=sesFrom(j,SES&&SES.id);if(n&&SES){SES=n;sesSave()}})().finally(()=>freshP=null);await freshP;return SES}
function korErr(m){m=String(m);
  if(/Invalid login/i.test(m))return '아이디나 비밀번호가 틀렸어요.';
  if(/already registered|already exists/i.test(m))return '이미 있는 아이디예요. 다른 아이디를 써 주세요.';
  if(/not confirmed/i.test(m))return '서버 설정이 아직 안 됐어요. 우선 "로그인 없이 해 보기"를 써 주세요.';
  if(/Password should|at least 6/i.test(m))return '비밀번호는 6자 이상이어야 해요.';
  if(/rate limit|too many/i.test(m))return '잠깐 너무 많이 시도했어요. 조금 뒤에 다시 해 주세요.';
  if(/Failed to fetch|NetworkError|Load failed/i.test(m))return '인터넷 연결을 확인해 주세요.';
  return '오류: '+m}
const hdr=()=>({apikey:SB_KEY,Authorization:'Bearer '+SES.at,'Content-Type':'application/json'});
async function cloudLoad(){if(!SES||SES.guest)return null;await sesFresh();const r=await fetch(SB_URL+'/rest/v1/hx_saves?select=data&user_id=eq.'+encodeURIComponent(SES.uid),{headers:hdr()});if(!r.ok)throw new Error('load '+r.status);const a=await r.json();return a[0]?a[0].data:null}
async function cloudSave(d){if(!SES||SES.guest)return;await sesFresh();const r=await fetch(SB_URL+'/rest/v1/hx_saves?on_conflict=user_id',{method:'POST',headers:Object.assign(hdr(),{Prefer:'resolution=merge-duplicates,return=minimal'}),body:JSON.stringify({user_id:SES.uid,name:SES.id,lv:d.lv,earned:Math.min(9e15,Math.floor(d.st.earned)),data:d,updated_at:new Date().toISOString()})});if(!r.ok)throw new Error('save '+r.status)}
async function rpc(fn,body){if(!SES||SES.guest)throw new Error('guest');await sesFresh();const r=await fetch(SB_URL+'/rest/v1/rpc/'+fn,{method:'POST',headers:hdr(),body:JSON.stringify(body||{})});let j=null;try{j=await r.json()}catch(e){}if(!r.ok){const m=(j&&(j.code+' '+j.message))||'';const e=new Error(/PGRST202|Could not find/i.test(m)||r.status===404?'sql':'net');throw e}return j}

/* ---- 저장 ---- */
const lsKey=()=>'hx-save:'+(SES?SES.uid:'x');
function localLoad(){try{const s=localStorage.getItem(lsKey());return s?JSON.parse(s):null}catch(e){return null}}
function pack(){const o=Object.assign({},G);o.t=Date.now();o.b=G.b.map(b=>[b.k,b.x,b.z,b.r,b.lv,b.rec||0]);o.w=packW();o.mkt={};for(const i in G.mkt)o.mkt[i]={m:G.mkt[i].m,a:+G.mkt[i].a.toFixed(2)};return o}
const num=(v,d,a,b)=>{v=+v;return isFinite(v)?Math.max(a,Math.min(b,v)):d};
const isO=o=>o&&typeof o==='object'&&!Array.isArray(o);
function unpack(s){if(!isO(s)||s.v!==1||!Array.isArray(s.b))return null;const n=newGame();n.name=cleanName(s.name);n.money=num(s.money,3000,0,1e15);n.gem=Math.floor(num(s.gem,5,0,1e9));n.xp=num(s.xp,0,0,1e15);n.lv=1;while(n.lv<MAXCL&&n.xp>=LVXP[n.lv+1])n.lv++;n.t=num(s.t,Date.now(),0,Date.now());n.rate=num(s.rate,0,0,1e9);n.q=Math.floor(num(s.q,0,0,QUESTS.length));
  if(Array.isArray(s.land)){for(const p of s.land)if(Number.isInteger(p)&&p>=0&&p<25&&!n.land.includes(p))n.land.push(p)}
  const occ=new Uint8Array(MAP*MAP),free=(x,z,k)=>{for(let j=0;j<k;j++)for(let i=0;i<k;i++){const X=x+i,Z=z+j;if(X<0||Z<0||X>=MAP||Z>=MAP||occ[Z*MAP+X]||!n.land.includes(parOf(X,Z)))return false}for(let j=0;j<k;j++)for(let i=0;i<k;i++)occ[(z+j)*MAP+x+i]=1;return true};
  for(const b of s.b){if(!Array.isArray(b)||!BLD[b[0]])continue;const x=b[1]|0,z=b[2]|0;if(free(x,z,BLD[b[0]].s))n.b.push({k:b[0],x,z,r:(b[3]|0)&3,lv:Math.max(1,Math.min(MAXLV,b[4]|0)),rec:b[5]||undefined})}
  if(!n.b.some(b=>b.k==='hq'))return null;
  for(const w of s.w||[])if(Array.isArray(w)&&BELT[w[0]]&&free(w[1]|0,w[2]|0,1))n.w.push([w[0],w[1]|0,w[2]|0,(w[3]|0)&3,ITEMS[w[4]]?w[4]:null]);
  for(const k of['store','sold','made'])if(isO(s[k]))for(const i in ITEMS)if(s[k][i])n[k][i]=Math.floor(num(s[k][i],0,0,k==='store'?STCAP:1e12));if(isO(s.hold))for(const i in ITEMS)if(s.hold[i])n.hold[i]=true;
  if(isO(s.res))for(const k in RESEARCH)if(s.res[k])n.res[k]=Math.floor(num(s.res[k],0,0,RESEARCH[k].max));if(isO(s.mkt))for(const i in ITEMS)if(isO(s.mkt[i]))n.mkt[i]={m:num(s.mkt[i].m,1,.6,1.45),a:num(s.mkt[i].a,0,0,1e6),h:[num(s.mkt[i].m,1,.6,1.45)]};
  if(Array.isArray(s.ord))n.ord=s.ord.filter(o=>isO(o)&&ITEMS[o.i]&&o.n>0).slice(0,3).map((o,i)=>({id:i+1,c:String(o.c).slice(0,20),i:o.i,n:Math.floor(num(o.n,4,1,300)),m:num(o.m,0,0,1e9),g:num(o.g,1,0,9)}));n.ordN=9;
  n.crN=Math.floor(num(s.crN,1,1,1e9));if(Array.isArray(s.cr))for(const c of s.cr.slice(0,60)){const q=crClean(c);if(q&&!n.cr.some(e=>e.id===q.id)){n.cr.push(q);n.crN=Math.max(n.crN,q.id+1)}}
  if(Array.isArray(s.egg))for(const e of s.egg.slice(0,4)){const q=isO(e)&&crClean(e.c);if(q)n.egg.push({c:q,end:num(e.end,0,0,Date.now()+36e5),d:num(e.d,60,1,3600),mut:Array.isArray(e.mut)?e.mut.filter(k=>LOCI[k]||STATS[k]):[]})}
  if(isO(s.dex))for(const k in s.dex)if(/^\d_\d$/.test(k))n.dex[k]=1;if(Array.isArray(s.team))n.team=s.team.filter(i=>n.cr.some(c=>c.id===i)).slice(0,3);if(isO(s.npc))for(const k in s.npc)n.npc[k]=num(s.npc[k],0,0,Date.now()+36e5);
  if(isO(s.st))for(const k in n.st)n.st[k]=num(s.st[k],0,0,1e15);return n}
let saveT=0,saveBusy=false,cloudT=0;
function save(cloud){if(!G)return;const d=pack();G.t=d.t;try{localStorage.setItem(lsKey(),JSON.stringify(d))}catch(e){}if(cloud||Date.now()-cloudT>60000){cloudT=Date.now();clearTimeout(saveT);saveT=setTimeout(()=>saveCloud(d),300)}}
async function saveCloud(d){if(saveBusy)return;saveBusy=true;try{await cloudSave(d);NETERR=''}catch(e){NETERR=/40[04]/.test(e.message)?'sql':'net'}saveBusy=false}
let NETERR='';

/* HELIX WORKS — 게임 자료 (숫자만 바꾸면 밸런스 조절) */
'use strict';
const MAP=40, PAR=8, TILE=2;                    // 땅 40×40칸, 구역 8×8칸(5×5개), 한 칸 2m
const DX=[1,0,-1,0], DZ=[0,1,0,-1];             // 방향 0:+x 1:+z 2:-x 3:-z

/* 물건: p=기본 가격, c=색, s=모양 */
const ITEMS={
  water:  {n:'정제수',      p:3,   c:0x4fb8ff,s:'drop', lv:1},
  ore:    {n:'금속 광석',   p:8,   c:0xb98a5e,s:'rock', lv:1},
  crystal:{n:'에너지 결정', p:14,  c:0x9fe8ff,s:'gem',  lv:1},
  algae:  {n:'조류',        p:6,   c:0x57d257,s:'blob', lv:2},
  plate:  {n:'합금판',      p:26,  c:0xc9d3e0,s:'plate',lv:1},
  culture:{n:'배양액',      p:27,  c:0x6dff8a,s:'vial', lv:2},
  vial:   {n:'유리 바이알', p:27,  c:0xd8f4ff,s:'vial', lv:3},
  enzyme: {n:'효소',        p:88,  c:0xff9d3c,s:'vial', lv:4},
  chip:   {n:'바이오칩',    p:92,  c:0x3cf0c8,s:'chip', lv:4},
  dna:    {n:'DNA 샘플',    p:250, c:0x9a6bff,s:'vial', lv:5},
  vaccine:{n:'백신',        p:210, c:0xff5d8f,s:'vial', lv:6},
  nano:   {n:'나노봇',      p:390, c:0xffd24a,s:'orb',  lv:7},
  serum:  {n:'성장 혈청',   p:760, c:0xff4df0,s:'vial', lv:8},
  core:   {n:'바이오 코어', p:1500,c:0xffffff,s:'orb',  lv:9},
};
const RAW=['water','ore','crystal','algae'];

/* 제조법: in 재료, t 초 */
const REC={
  water:{t:1.5,in:{}}, ore:{t:2,in:{}}, crystal:{t:3,in:{}}, algae:{t:2,in:{}},
  plate:{t:3,in:{ore:2}}, culture:{t:3,in:{water:2,algae:1}}, vial:{t:2,in:{crystal:1}},
  enzyme:{t:4,in:{culture:1,crystal:1}}, chip:{t:4,in:{plate:1,crystal:1}},
  dna:{t:6,in:{enzyme:1,culture:2}}, vaccine:{t:5,in:{enzyme:1,vial:1}},
  nano:{t:6,in:{chip:2,plate:1}}, serum:{t:8,in:{vaccine:1,dna:1}}, core:{t:10,in:{nano:1,dna:1}},
};

/* 건물: cat raw/make/lab/util · s 크기 · pw 전력(+생산 −사용) · rec 만들 수 있는 것 */
const BLD={
  hq:     {n:'본사 물류센터',s:4,cat:'none',cost:0,pw:20,lv:1,d:'들어온 물건을 창고에 넣고 자동으로 팔아요.'},
  miner:  {n:'광물 채굴기',  s:2,cat:'raw',cost:500,pw:-3,lv:1,rec:['ore','crystal'],d:'광맥 위에 지어요. 광맥 칸이 많을수록 빨라요.'},
  pump:   {n:'정제수 펌프',  s:2,cat:'raw',cost:350,pw:-2,lv:1,rec:['water'],d:'깨끗한 물을 뽑아요. 아무 데나 지을 수 있어요.'},
  smelter:{n:'합금 제련소',  s:2,cat:'make',cost:1200,pw:-5,lv:1,rec:['plate'],d:'광석 2개를 녹여 합금판으로 만들어요.'},
  green:  {n:'조류 온실',    s:3,cat:'raw',cost:900,pw:-3,lv:2,rec:['algae'],d:'옥상 온실에서 조류를 길러요.'},
  vat:    {n:'배양 탱크',    s:2,cat:'make',cost:1800,pw:-6,lv:2,rec:['culture'],d:'물과 조류로 빛나는 배양액을 만들어요.'},
  glass:  {n:'유리 공방',    s:2,cat:'make',cost:2600,pw:-5,lv:3,rec:['vial'],d:'결정을 녹여 바이알 병을 만들어요.'},
  reactor:{n:'효소 반응기',  s:3,cat:'make',cost:6500,pw:-12,lv:4,rec:['enzyme'],d:'배양액과 결정으로 효소를 만들어요.'},
  assem:  {n:'정밀 조립 라인',s:3,cat:'make',cost:8000,pw:-12,lv:4,rec:['chip','nano'],d:'로봇 팔이 바이오칩과 나노봇을 조립해요.'},
  dnalab: {n:'DNA 합성기',   s:3,cat:'lab',cost:14000,pw:-18,lv:5,rec:['dna'],d:'유전자 조합에 꼭 필요한 DNA 샘플을 만들어요.'},
  pharma: {n:'제약 라인',    s:3,cat:'make',cost:24000,pw:-18,lv:6,rec:['vaccine','serum'],d:'백신과 성장 혈청을 만들어요.'},
  corefab:{n:'바이오 코어 공장',s:4,cat:'make',cost:150000,pw:-40,lv:9,rec:['core'],d:'가장 비싼 물건, 바이오 코어를 만들어요.'},
  helix:  {n:'유전자 연구소',s:4,cat:'lab',cost:20000,pw:-20,lv:5,max:1,d:'생명체의 유전자를 조합하는 곳이에요. 하나만 지을 수 있어요.'},
  habitat:{n:'생명체 사육관',s:3,cat:'lab',cost:12000,pw:-6,lv:5,max:6,d:'내 생명체가 안에서 살아요. 하나마다 보관 칸 +6.'},
  solar:  {n:'태양광 패널',  s:2,cat:'util',cost:700,pw:8,lv:1,d:'전력 +8. 연료가 필요 없어요.'},
  bio:    {n:'바이오 발전소',s:3,cat:'util',cost:4500,pw:60,lv:3,fuel:'algae',ft:5,d:'조류를 태워 전력 +60. 5초에 조류 1개를 써요.'},
  fusion: {n:'융합 발전소',  s:4,cat:'util',cost:90000,pw:320,lv:8,d:'전력 +320. 연료가 필요 없어요.'},
  hub:    {n:'물류 허브',    s:2,cat:'util',cost:3000,pw:-2,lv:3,d:'본사 창고로 바로 보내는 문이에요. 본사가 멀 때 지어요.'},
};
/* 벨트 종류 (1칸) */
const BELT={
  belt:{n:'컨베이어 벨트',cost:10,lv:1,d:'끌어서 깔아요. 다른 벨트를 가로지르면 교차로가 저절로 생겨요.'},
  junc:{n:'교차로',cost:40,lv:1,d:'벨트 두 줄이 섞이지 않고 지나가요.'},
  split:{n:'분배기',cost:80,lv:2,d:'들어온 물건을 여러 방향으로 나눠요.'},
  sort:{n:'선별기',cost:150,lv:3,d:'고른 물건만 앞으로, 나머지는 옆으로 보내요.'},
};
const MAXLV=5, SPD_LV=[0,1,1.4,1.9,2.5,3.2], PW_LV=[0,1,1.3,1.7,2.1,2.6];
const upCost=b=>Math.round(BLD[b.k].cost*[0,.8,1.6,3.2,6][b.lv]);

/* 회사 레벨: 누적 경험치 (판 금액 = 경험치) */
const LVXP=[0,0,300,1500,5000,14000,36000,85000,180000,360000,700000,1250000,2100000,3400000,5500000,8500000,13000000,20000000,31000000,48000000,75000000];
const MAXCL=LVXP.length-1;

/* 연구 (여러 단계) */
const RESEARCH={
  belt:  {n:'고속 벨트',      ic:'⏩',max:5,lv:2,c:1500,  g:2.4,d:'벨트 속도 +20%'},
  speed: {n:'공정 최적화',    ic:'⚙️',max:8,lv:2,c:2500,  g:2.2,d:'모든 기계 속도 +8%'},
  power: {n:'절전 회로',      ic:'🔋',max:5,lv:3,c:4000,  g:2.3,d:'전력 사용량 −7%'},
  trade: {n:'무역 협상',      ic:'📈',max:8,lv:3,c:5000,  g:2.2,d:'판매 가격 +5%'},
  yield: {n:'이중 채굴',      ic:'⛏️',max:5,lv:4,c:8000,  g:2.3,d:'원료가 2개 나올 확률 +8%'},
  off:   {n:'야간 자동 운영', ic:'🌙',max:5,lv:4,c:9000,  g:2.0,d:'접속 안 한 동안 수익 +10%, 최대 시간 +1시간'},
  mut:   {n:'돌연변이 유도',  ic:'🧬',max:6,lv:5,c:20000, g:2.1,d:'돌연변이 확률 +2%'},
  incub: {n:'급속 배양',      ic:'🥚',max:6,lv:5,c:16000, g:2.0,d:'부화 시간 −10%'},
  scan:  {n:'유전체 해독',    ic:'🔬',max:3,lv:6,c:40000, g:2.6,d:'1단계: 숨은 유전자 보기 · 2단계: 능력 유전자 보기 · 3단계: 좋은 쪽 유전 확률 +10%'},
  train: {n:'전투 훈련 AI',   ic:'🥊',max:6,lv:7,c:50000, g:2.1,d:'생명체가 받는 경험치 +15%'},
};
const resCost=(k,l)=>Math.round(RESEARCH[k].c*Math.pow(RESEARCH[k].g,l)/100)*100;

/* 구역 값: 산 개수에 따라 */
const landCost=n=>Math.round(4000*Math.pow(1.55,n)/100)*100;

/* 생명체 먹이 → 경험치 */
const FEED={algae:2,culture:8,enzyme:25,vaccine:60,serum:260};

/* ============ 유전자 ============ 
   한 자리에 유전자 2개(부모에게 하나씩). dom이 큰 쪽이 겉으로 나타나고, 작은 쪽은 숨어 있어요. r=희귀도 0~4 */
const RAR=[{n:'일반',c:'#9fb2c8'},{n:'고급',c:'#58d68d'},{n:'희귀',c:'#4aa8ff'},{n:'영웅',c:'#b26bff'},{n:'전설',c:'#ffb83d'}];
const LOCI={
  body:{n:'몸 형태',a:[
    {n:'늑대형',dom:6,r:0},{n:'도마뱀형',dom:5,r:0},{n:'갑충형',dom:4,r:1},{n:'맹금형',dom:3,r:1},{n:'뱀형',dom:2,r:2},{n:'용형',dom:1,r:4}]},
  elem:{n:'속성',a:[
    {n:'물',dom:6,r:0,c:0x35a8ff,i:'💧'},{n:'불',dom:5,r:0,c:0xff6a2a,i:'🔥'},{n:'숲',dom:4,r:0,c:0x4fe06a,i:'🌿'},{n:'번개',dom:3,r:1,c:0xffe04a,i:'⚡'},{n:'공허',dom:2,r:3,c:0xa04bff,i:'🌑'},{n:'별빛',dom:1,r:4,c:0xbff4ff,i:'✨'}]},
  horn:{n:'뿔',a:[{n:'없음',dom:4,r:0},{n:'외뿔',dom:3,r:1},{n:'쌍뿔',dom:2,r:2},{n:'왕관뿔',dom:1,r:3}]},
  wing:{n:'날개',a:[{n:'없음',dom:4,r:0},{n:'지느러미',dom:3,r:1},{n:'깃날개',dom:2,r:3},{n:'에너지 날개',dom:1,r:4}]},
  tail:{n:'꼬리',a:[{n:'짧은 꼬리',dom:4,r:0},{n:'긴 꼬리',dom:3,r:0},{n:'철퇴 꼬리',dom:2,r:2},{n:'칼날 꼬리',dom:1,r:3}]},
  armor:{n:'등갑',a:[{n:'없음',dom:4,r:0},{n:'등지느러미',dom:3,r:1},{n:'가시',dom:2,r:2},{n:'결정 갑옷',dom:1,r:3}]},
  mark:{n:'무늬',a:[{n:'민무늬',dom:4,r:0},{n:'줄무늬',dom:3,r:0},{n:'점무늬',dom:2,r:1},{n:'회로 무늬',dom:1,r:2}]},
  size:{n:'크기',a:[{n:'보통',dom:3,r:0},{n:'소형',dom:2,r:0},{n:'거대',dom:1,r:2}]},
};
const LK=Object.keys(LOCI);
const STATS={hp:'체력',atk:'공격',def:'방어',spd:'속도'}, SK=Object.keys(STATS);   // 능력 유전자 1~10, 둘의 평균
/* 몸 형태마다 능력 배수 */
const BODYST=[{hp:1,atk:1.08,def:.95,spd:1.05},{hp:1.05,atk:1,def:1.05,spd:.95},{hp:1.05,atk:.92,def:1.25,spd:.8},{hp:.9,atk:1.1,def:.88,spd:1.25},{hp:.95,atk:1.18,def:.9,spd:1.1},{hp:1.18,atk:1.18,def:1.1,spd:1}];
/* 속성 상성: 줄=공격 */
const ELADV=[[1,1.5,.7,.8,1,1],[.7,1,1.5,1,1,1],[1.4,.7,1,.8,1,1],[1.5,1,1.3,1,1,1],[1.1,1.1,1.1,1.1,.8,1.5],[1.1,1.1,1.1,1.1,1.5,.8]];
const NAMEA=['아쿠','이그','리프','볼트','녹스','루미'],NAMEB=['울프','자드','비틀','랩터','서펜','드레이크'];

/* 목표 (차례대로) */
const QUESTS=[
  {t:'광맥 위에 채굴기 짓기',h:'아래 카드에서 [광물 채굴기]를 누르고, 갈색이나 하늘색 광맥 위에 놓으세요.',f:()=>cnt('miner')>=1,m:400},
  {t:'채굴기를 본사에 연결하기',h:'채굴기를 누르고 [🔗 연결] → 본사를 누르면 벨트가 저절로 깔려요.',f:()=>(G.sold.ore||0)+(G.sold.crystal||0)>=3,m:700},
  {t:'합금판 5개 팔기',h:'제련소를 짓고 [채굴기 → 제련소 → 본사] 차례로 연결하세요.',f:()=>(G.sold.plate||0)>=5,m:1500,g:3},
  {t:'태양광 패널 짓기',h:'전력이 모자라면 기계가 모두 느려져요.',f:()=>cnt('solar')>=1,m:900},
  {t:'회사 레벨 2 달성',h:'물건을 팔면 경험치가 올라요.',f:()=>G.lv>=2,m:1000,g:3},
  {t:'배양액 5개 팔기',h:'배양 탱크에 정제수와 조류를 둘 다 넣어 주세요. 서로 다른 쪽에서 들어오게 하면 안 막혀요.',f:()=>(G.sold.culture||0)>=5,m:2500,g:3},
  {t:'기계 업그레이드하기',h:'건물을 누르고 [⬆ 업그레이드]. 최대 5단계예요.',f:()=>G.b.some(b=>b.lv>1),m:1500},
  {t:'주문 1개 납품하기',h:'[주문] 메뉴에서 원하는 물건을 모아 납품하면 시장보다 비싸게 팔려요. 자동 판매를 끄면 창고에 쌓여요.',f:()=>G.st.orders>=1,m:3000,g:5},
  {t:'효소 10개 팔기',h:'배양액 + 결정 → 효소 반응기.',f:()=>(G.sold.enzyme||0)+(G.made.enzyme||0)>=10,m:6000,g:5},
  {t:'새 땅 1구역 넓히기',h:'[땅] 메뉴에서 이웃한 구역을 사세요.',f:()=>G.land.length>6,m:4000,g:5},
  {t:'유전자 연구소 짓기',h:'회사 레벨 5가 되면 지을 수 있어요. 첫 생명체 두 마리를 선물로 드려요!',f:()=>cnt('helix')>=1,m:10000,g:10},
  {t:'DNA 샘플 5개 만들기',h:'효소 1 + 배양액 2 → DNA 합성기. 자동 판매를 꺼서 모으세요.',f:()=>(G.made.dna||0)>=5,m:12000,g:8},
  {t:'첫 유전자 조합 성공',h:'[유전자] 메뉴에서 부모 둘을 고르고 조합하세요.',f:()=>G.st.bred>=1,m:15000,g:12},
  {t:'배틀장에서 1승',h:'레벨 7부터 [배틀장]에 도전할 수 있어요.',f:()=>G.st.win>=1,m:25000,g:12},
  {t:'희귀 등급 생명체 만들기',h:'숨은 유전자끼리 만나면 희귀한 모습이 나타나요.',f:()=>G.st.bestR>=2,m:40000,g:15},
  {t:'바이오 코어 10개 만들기',h:'공장의 끝판왕! 나노봇 + DNA 샘플.',f:()=>(G.made.core||0)>=10,m:200000,g:30},
  {t:'전설 유전자 가진 생명체 만들기',h:'용형·별빛·에너지 날개가 전설이에요.',f:()=>G.st.bestR>=4,m:500000,g:60},
];
const BAD_NAME=/(시발|씨발|씨빨|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|좆|존나|지랄|fuck|shit|bitch)/i;
const cleanName=s=>String(s||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>&"'`\\]/g,'').trim().slice(0,12);

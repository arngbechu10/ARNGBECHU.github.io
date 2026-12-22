/* 대권(大拳) — 캐릭터·스킬 숫자. 밸런스는 여기만 고치면 돼요.
   스킬 k(종류): proj 던지기 / rush 돌진 / upper 올려치기 / swing 휘두르기 / beam 광선 / wave 바닥 파도 /
   heal 회복 / buff 강화 / drop 위에서 떨어짐 / pillar 바닥에서 솟음.
   s1·s2는 cd(초)마다, s3(필살기)는 기 100이 필요해요.
   st: 맞았을 때 효과 burn 화상 / slow 느려짐 / lock 스킬 봉인 / stun 기절 */
var FIGHTERS=[
 {id:'rhee',n:'이승만',g:'1~3대',y:'1948~1960',col:'#9aa7b8',lock:1},
 {id:'yposun',n:'윤보선',g:'4대',y:'1960~1962',col:'#b89a6a',lock:1},
 {id:'park',n:'박정희',g:'5~9대',y:'1963~1979',col:'#6f8f6a',lock:1},
 {id:'choi',n:'최규하',g:'10대',y:'1979~1980',col:'#8d99b5',type:'꼼꼼한 외교관형',hp:103,pow:1.01,spd:.98,
  s:[{n:'외교관의 서류가방',d:'묵직한 서류가방을 크게 휘둘러요. 짧지만 아파요.',k:'swing',ic:'bag',cd:4,dmg:13,reach:205},
     {n:'연탄 던지기',d:'불붙은 연탄을 포물선으로! 맞으면 화상.',k:'proj',ic:'coal',cd:6,dmg:9,sp:9.5,up:9,gr:.42,sz:62,st:'burn'},
     {n:'중동 석유 외교',d:'상대 발밑에서 석유가 세 번 솟구쳐요.',k:'pillar',ic:'oil',dmg:11,cnt:3}]},
 {id:'chun',n:'전두환',g:'11~12대',y:'1980~1988',col:'#c9a14a',type:'힘 위주 압박형',hp:102,pow:.99,spd:.94,
  s:[{n:'프로야구 개막 시구',d:'아주 빠른 직구를 던져요.',k:'proj',ic:'ball',cd:4,dmg:11,sp:21,sz:46},
     {n:'전 재산 29만 원',d:'29만 원을 탈탈 털어 세 갈래로 뿌려요.',k:'proj',ic:'bill',cd:7,dmg:5,sp:12,sz:54,cnt:3,fan:1},
     {n:'땡! 9시 뉴스',d:'“땡” 소리와 함께 거대한 TV가 떨어져 기절!',k:'drop',ic:'tv',dmg:24,sz:250,st:'stun'}]},
 {id:'roh',n:'노태우',g:'13대',y:'1988~1993',col:'#6fb1d8',type:'균형형',hp:105,pow:1.06,spd:1,
  s:[{n:'보통 사람의 주먹',d:'보통이 아닌 돌진 펀치.',k:'rush',cd:4,dmg:12,sp:17,fr:20},
     {n:'88 굴렁쇠',d:'굴렁쇠가 바닥을 굴러가요. 끝에서 되돌아와요!',k:'proj',ic:'hoop',cd:6,dmg:8,sp:12,sz:110,roll:1,back:1},
     {n:'북방외교',d:'북쪽 찬바람이 세 번 몰아쳐요. 맞으면 느려져요.',k:'wave',ic:'snow',dmg:11,cnt:3,st:'slow'}]},
 {id:'ysam',n:'김영삼',g:'14대',y:'1993~1998',col:'#e0803a',type:'돌파형',hp:101,pow:1.03,spd:1.02,
  s:[{n:'새벽을 여는 닭',d:'“꼬끼오!” 닭이 튀어 나가요.',k:'proj',ic:'cock',cd:4,dmg:11,sp:13,sz:76,hop:1},
     {n:'금융실명제',d:'자물쇠! 맞으면 5초 동안 스킬을 못 써요.',k:'proj',ic:'lock',cd:9,dmg:6,sp:14,sz:64,st:'lock'},
     {n:'대도무문',d:'큰길에는 문이 없다! 거대한 대문이 쾅.',k:'drop',ic:'gate',dmg:33,sz:300}]},
 {id:'djung',n:'김대중',g:'15대',y:'1998~2003',col:'#f2b63c',type:'버티기형',hp:106,pow:1.02,spd:.97,
  s:[{n:'햇볕정책',d:'따뜻한 햇볕 광선. 상대 가드를 확 녹여요.',k:'beam',c:'#ffd25a',cd:5,dmg:12,gb:2.6},
     {n:'인동초',d:'겨울을 견디는 꽃처럼 체력을 회복해요.',k:'heal',ic:'flower',cd:12,heal:14},
     {n:'노벨평화상',d:'하늘에서 거대한 금메달이 내려와요.',k:'drop',ic:'medal',dmg:32,sz:250}]},
 {id:'mhyun',n:'노무현',g:'16대',y:'2003~2008',col:'#ffd800',type:'말로 싸우는 원거리형',hp:98,pow:1,spd:1.04,
  s:[{n:'토론의 달인',d:'말풍선 세 개를 연달아 날려요.',k:'proj',ic:'talk',cd:5,dmg:5,sp:13,sz:62,cnt:3},
     {n:'청문회 명패',d:'명패를 빙글빙글 던져요. 맞으면 떠올라요.',k:'proj',ic:'plate',cd:6,dmg:11,sp:16,sz:70,up:3,gr:.16,launch:1},
     {n:'사람 사는 세상',d:'노란 풍선 물결이 밀려가고 나는 조금 회복해요.',k:'wave',ic:'balloon',dmg:10,cnt:3,heal:9}]},
 {id:'mbak',n:'이명박',g:'17대',y:'2008~2013',col:'#4aa3ff',type:'돌진형',hp:106,pow:1.1,spd:1.05,
  s:[{n:'컴퓨터 달린 불도저',d:'불도저를 타고 밀어붙여요.',k:'rush',ic:'dozer',cd:5,dmg:14,sp:13,fr:32},
     {n:'청계천 물길',d:'바닥을 타고 물길이 흘러가요. 맞으면 느려져요.',k:'wave',ic:'water',cd:6,dmg:10,cnt:1,st:'slow'},
     {n:'4대강',d:'한강·낙동강·금강·영산강! 물결 네 번.',k:'wave',ic:'water',dmg:9,cnt:4,big:1}]},
 {id:'ghye',n:'박근혜',g:'18대',y:'2013~2017',col:'#9a7bff',type:'빠른 원거리형',hp:97,pow:1,spd:1.08,
  s:[{n:'레이저 눈빛',d:'눈에서 붉은 광선이 나가요.',k:'beam',c:'#ff4a5e',cd:5,dmg:13,eye:1},
     {n:'우주의 기운',d:'온 우주가 도와서 7초 동안 공격력이 올라가고 기가 차요.',k:'buff',ic:'star',cd:12,pow:1.35,gain:22},
     {n:'통일은 대박',d:'진짜 커다란 황금 박이 떨어져요.',k:'drop',ic:'gourd',dmg:32,sz:270}]},
 {id:'jin',n:'문재인',g:'19대',y:'2017~2022',col:'#3f8cff',type:'움직임이 좋은 균형형',hp:105,pow:1.05,spd:1.04,
  s:[{n:'한반도 운전자',d:'운전석에 앉아 자동차로 돌진해요.',k:'rush',ic:'car',cd:5,dmg:13,sp:15,fr:28},
     {n:'평창 눈꽃',d:'커다란 눈꽃을 날려요. 맞으면 느려져요.',k:'proj',ic:'flake',cd:5,dmg:9,sp:12,sz:78,st:'slow'},
     {n:'판문점의 봄',d:'봄꽃 물결이 세 번 피어나고 조금 회복해요.',k:'wave',ic:'spring',dmg:10,cnt:3,heal:9}]},
 {id:'yoon',n:'윤석열',g:'20대',y:'2022~2025',col:'#e23b3b',type:'한 방이 센 힘형',hp:101,pow:.99,spd:.93,
  s:[{n:'어퍼컷 세리머니',d:'힘찬 어퍼컷! 상대를 높이 띄워요.',k:'upper',cd:5,dmg:12},
     {n:'김치찌개',d:'펄펄 끓는 냄비를 던져요. 맞으면 화상.',k:'proj',ic:'pot',cd:6,dmg:9,sp:9,up:9,gr:.42,sz:76,st:'burn'},
     {n:'법과 원칙',d:'거대한 의사봉이 땅! 땅! 기절시켜요.',k:'drop',ic:'gavel',dmg:22,sz:270,st:'stun'}]},
 {id:'jmyung',n:'이재명',g:'21대',y:'2025~',col:'#2f6bff',type:'빠른 연타형',hp:98,pow:1,spd:1.07,
  s:[{n:'사이다 발언',d:'속이 뻥 뚫리는 사이다 물줄기!',k:'beam',c:'#8ff2d0',cd:5,dmg:12,bub:1},
     {n:'지역화폐',d:'상품권 세 장을 부채꼴로 날려요.',k:'proj',ic:'ticket',cd:6,dmg:5,sp:14,sz:56,cnt:3,fan:1},
     {n:'코스피 5000',d:'빨간 양봉이 네 번 치솟아 상대를 띄워요.',k:'pillar',ic:'candle',dmg:9,cnt:4}]}
];
var FBY={};FIGHTERS.forEach(function(f){FBY[f.id]=f;});
var ROSTER=FIGHTERS.filter(function(f){return !f.lock;});

/* 기본 공격: su 준비, ac 판정, re 빈틈 (1/60초), lo~hi 맞는 높이 */
var MOVES={
 jab:{pose:'jab',wind:'jabW',su:5,ac:4,re:9,dmg:4,reach:158,lo:170,hi:330,stun:15,kb:3,next:'cross',sfx:.35},
 cross:{pose:'cross',wind:'crossW',su:7,ac:4,re:11,dmg:5,reach:172,lo:170,hi:330,stun:18,kb:4,next:'kick',sfx:.5,step:5},
 kick:{pose:'kick',wind:'kickW',su:10,ac:5,re:18,dmg:8,reach:172,lo:90,hi:300,stun:22,kb:11,sfx:.8,step:6,down:1},
 heavy:{pose:'heavy',wind:'heavyW',su:17,ac:5,re:20,dmg:12,reach:185,lo:80,hi:340,stun:28,kb:9,sfx:1,step:9,gb:2,launch:9},
 sweep:{pose:'sweep',wind:'crouch',su:9,ac:5,re:18,dmg:6,reach:175,lo:0,hi:70,stun:20,kb:5,sfx:.5,down:1,low:1},
 air:{pose:'airkick',wind:'airW',su:5,ac:16,re:8,dmg:7,reach:140,lo:-70,hi:240,stun:20,kb:5,sfx:.6}
};
/* 난이도: react 반응(프레임), guard 가드 확률, agg 공격성, skill 스킬 확률, dmg 상대가 주는 피해 */
var DIFF={easy:{n:'쉬움',react:26,guard:.22,agg:.4,skill:.18,dmg:.72},
 normal:{n:'보통',react:15,guard:.48,agg:.62,skill:.4,dmg:.92},
 hard:{n:'어려움',react:7,guard:.76,agg:.85,skill:.7,dmg:1.08}};
var STAGES=[{id:'blue',n:'청와대 앞마당'},{id:'gwang',n:'광화문 광장의 밤'},{id:'yeo',n:'여의도 노을'},{id:'dokdo',n:'독도의 아침'}];

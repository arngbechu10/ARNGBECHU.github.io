/* 소리: 전부 코드로 합성 */
var SND=(function(){
 var A=null,M=null,mus=null,nb=null,on=localStorage.getItem('dg-snd')!=='0',step=0,nt=0,mode=0;
 function init(){ if(A){if(A.state==='suspended')A.resume();return;}
  var C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();
  M=A.createGain();M.gain.value=on?.8:0;var c=A.createDynamicsCompressor();M.connect(c);c.connect(A.destination);
  mus=A.createGain();mus.gain.value=.3;mus.connect(M);
  nb=A.createBuffer(1,A.sampleRate,A.sampleRate);var d=nb.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 }
 function tone(f0,f1,t,v,ty,at,out){if(!A)return;var s=A.currentTime+(at||0),o=A.createOscillator(),g=A.createGain();o.type=ty||'square';
  o.frequency.setValueAtTime(f0,s);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),s+t);
  g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0008,s+t);o.connect(g);g.connect(out||M);o.start(s);o.stop(s+t+.02);}
 function noise(t,v,f,q,at,ty,out,f1){if(!A)return;var s=A.currentTime+(at||0),b=A.createBufferSource(),g=A.createGain(),l=A.createBiquadFilter();
  b.buffer=nb;b.loop=true;l.type=ty||'lowpass';l.frequency.setValueAtTime(f,s);if(f1)l.frequency.exponentialRampToValueAtTime(f1,s+t);l.Q.value=q||.7;
  g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0008,s+t);b.connect(l);l.connect(g);g.connect(out||M);b.start(s,Math.random()*.5);b.stop(s+t+.02);}
 var S={
  whoosh:function(k){noise(.13,.16+.12*(k||.5),900,1.2,0,'bandpass',null,2600);},
  hit:function(k){k=k||.5;noise(.09+.1*k,.55+.3*k,2600-900*k,.6);tone(190-60*k,45,.13+.12*k,.7,'sine');noise(.03,.5,5200,.5,0,'highpass');},
  guard:function(){tone(520,300,.09,.22,'triangle');noise(.06,.35,1500,2,0,'bandpass');},
  parry:function(){tone(1200,2400,.18,.2,'triangle');tone(1800,3200,.22,.12,'sine',.04);},
  brk:function(){noise(.4,.6,3800,.5,0,'highpass',null,900);tone(300,60,.35,.4,'sawtooth');},
  boom:function(){noise(.7,1,700,.5,0,'lowpass',null,80);tone(95,28,.6,.9,'sine');},
  jump:function(){tone(180,420,.12,.12,'triangle');},land:function(){noise(.09,.3,420,.6);},
  shot:function(){noise(.16,.3,1400,1,0,'bandpass',null,500);tone(500,220,.14,.14,'square');},
  beam:function(){tone(700,520,.5,.12,'sawtooth');tone(1050,800,.5,.09,'square');noise(.5,.2,3000,1,0,'bandpass');},
  water:function(){noise(.6,.42,700,.8,0,'bandpass',null,1800);},
  heal:function(){[523,659,784,1046].forEach(function(f,i){tone(f,f,.22,.13,'triangle',i*.07);});},
  ult:function(){tone(90,520,.55,.3,'sawtooth');noise(.6,.35,400,.8,0,'bandpass',null,4200);tone(660,660,.5,.16,'square',.5);tone(990,990,.5,.12,'square',.5);},
  bell:function(){[880,1320,1760].forEach(function(f,i){tone(f,f*.99,1,.16/(i+1),'sine');});},
  cock:function(){tone(700,1000,.1,.16,'sawtooth');tone(850,1300,.12,.16,'sawtooth',.12);tone(1300,600,.4,.16,'sawtooth',.26);},
  round:function(){tone(196,196,.25,.25,'square');tone(294,294,.4,.25,'square',.2);},
  fight:function(){tone(392,784,.3,.28,'sawtooth');noise(.4,.4,1800,.6);tone(98,60,.4,.6,'sine');},
  ko:function(){S.boom();tone(440,55,1.2,.3,'sawtooth',.05);},
  win:function(){[392,523,659,784,1046].forEach(function(f,i){tone(f,f,.3,.18,'square',i*.12);});},
  tick:function(){tone(880,880,.04,.1,'square');},ok:function(){tone(520,1040,.12,.15,'square');}
 };
 /* 음악: 5음계(국악 느낌) + 북 */
 var SC=[0,3,5,7,10],BS=[0,0,-5,-5,3,3,-2,-2];
 var ML=[0,-1,2,-1,4,3,2,-1, 5,-1,4,2,3,-1,-1,1, 0,2,4,-1,5,-1,7,5, 4,-1,2,3,0,-1,-1,-1];
 function nf(n){return 220*Math.pow(2,n/12);}
 function deg(d){return SC[((d%5)+5)%5]+12*Math.floor(d/5);}
 setInterval(function(){ if(!A||!mode||A.state!=='running')return;
  if(nt<A.currentTime-.3)nt=A.currentTime+.05;
  while(nt<A.currentTime+.25){var at=nt-A.currentTime,s=step%64,bar=(s>>3)%8,b=BS[bar],sp=mode===2?.108:.135;
   if(s%2===0){tone(nf(b-24+(s%8===6?7:0)),nf(b-24),.18,.42,'sawtooth',at,mus);}
   var m=ML[s%32];if(m>=0&&(mode===2||s%64<32||s%2===0)){tone(nf(deg(m)+(s>=32?12:0)),nf(deg(m)+(s>=32?12:0))*1.004,.2,.16,'square',at,mus);tone(nf(deg(m)-12),nf(deg(m)-12),.16,.12,'triangle',at,mus);}
   if(s%8===0||s%8===3||(mode===2&&s%8===6))tone(120,38,.2,1,'sine',at,mus);
   if(s%8===4)noise(.13,.6,2200,.7,at,'bandpass',mus);
   if(mode===2||s%2===0)noise(.03,.16,7000,.7,at,'highpass',mus);
   if(s===0)noise(.9,.3,5000,.4,at,'highpass',mus);
   step++;nt+=sp;}
 },60);
 S.init=init;S.music=function(m){if(m!==mode){mode=m;step=0;nt=0;}};
 S.toggle=function(){on=!on;localStorage.setItem('dg-snd',on?'1':'0');if(M)M.gain.value=on?.8:0;return on;};
 S.isOn=function(){return on;};S.susp=function(b){if(A)b?A.suspend():A.resume();};
 return S;
})();

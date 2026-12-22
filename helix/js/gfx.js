/* HELIX WORKS — 그래픽 기본 (렌더러·빛 번짐·재질·하늘·지형) */
'use strict';
const T3=THREE, V3=(x,y,z)=>new T3.Vector3(x,y,z);
const lin=(h,k)=>{const c=new T3.Color(h).convertSRGBToLinear();return k?c.multiplyScalar(k):c};
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let RD,SCN,CAM,SUN,HEMI,QL=2;       // QL 화질 2 높음 1 보통 0 낮음
const isTouch=matchMedia('(pointer:coarse)').matches;

/* ---------- 도형 모으기: 재질별로 합치고 색은 꼭짓점에 ---------- */
class GB{
  constructor(){this.m={}}
  add(mat,geo,x,y,z,color,o){o=o||{};const g=geo.index?geo.toNonIndexed():geo.clone();const M=new T3.Matrix4().compose(V3(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')),o.s?V3(...(Array.isArray(o.s)?o.s:[o.s,o.s,o.s])):V3(1,1,1));g.applyMatrix4(M);
    const c=color instanceof T3.Color?color:lin(color,o.k),t=this.m[mat]||(this.m[mat]={p:[],n:[],u:[],c:[]}),P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;
    for(let i=0;i<P.count;i++){const px=P.getX(i),py=P.getY(i),pz=P.getZ(i),nx=N.getX(i),ny=N.getY(i),nz=N.getZ(i);t.p.push(px,py,pz);t.n.push(nx,ny,nz);
      if(o.uv&&U)t.u.push(U.getX(i),U.getY(i));else{const ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz);if(ay>ax&&ay>az)t.u.push(px*.22,pz*.22);else if(ax>az)t.u.push(pz*.22,py*.22);else t.u.push(px*.22,py*.22)}
      let k=1;if(o.grad)k=mix(o.grad[0],o.grad[1],clamp((py-o.grad[2])/(o.grad[3]-o.grad[2]),0,1));t.c.push(c.r*k,c.g*k,c.b*k)}
    return this}
  geos(){const r={};for(const k in this.m){const t=this.m[k],g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(t.p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(t.n,3));g.setAttribute('uv',new T3.Float32BufferAttribute(t.u,2));g.setAttribute('color',new T3.Float32BufferAttribute(t.c,3));r[k]=g}return r}
  /* 자주 쓰는 모양 */
  box(mat,w,h,d,x,y,z,c,o){return this.add(mat,new T3.BoxGeometry(w,h,d),x,y+h/2,z,c,o)}
  cb(mat,w,h,d,x,y,z,c,o){return this.add(mat,chamfer(w,h,d,(o&&o.ch)||Math.min(w,d)*.12),x,y,z,c,o)}
  cyl(mat,r1,r2,h,x,y,z,c,o){return this.add(mat,new T3.CylinderGeometry(r2,r1,h,(o&&o.seg)||20,1,!!(o&&o.open)),x,y+h/2,z,c,o)}
  tor(mat,r,t,x,y,z,c,o){return this.add(mat,new T3.TorusGeometry(r,t,(o&&o.ts)||6,(o&&o.seg)||28,(o&&o.arc)||Math.PI*2),x,y,z,c,Object.assign({rx:Math.PI/2},o))}
  sph(mat,r,x,y,z,c,o){return this.add(mat,new T3.SphereGeometry(r,(o&&o.seg)||14,(o&&o.seg2)||10),x,y,z,c,o)}
  pipe(mat,pts,r,c,seg){const cv=new T3.CatmullRomCurve3(pts.map(p=>V3(...p)),false,'catmullrom',.08);return this.add(mat,new T3.TubeGeometry(cv,seg||pts.length*5,r,7),0,0,0,c)}
}
/* 모서리 깎은 상자 (바닥 y=0) */
function chamfer(w,h,d,c){const s=new T3.Shape(),a=w/2,b=d/2,e=Math.min(.12,h*.2,c*.6);const A=a-e,B=b-e;s.moveTo(-A+c,-B);s.lineTo(A-c,-B);s.lineTo(A,-B+c);s.lineTo(A,B-c);s.lineTo(A-c,B);s.lineTo(-A+c,B);s.lineTo(-A,B-c);s.lineTo(-A,-B+c);s.closePath();
  const g=new T3.ExtrudeGeometry(s,{depth:h-e*2,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:1,curveSegments:1});g.translate(0,0,e);g.rotateX(-Math.PI/2);return g}

/* ---------- 무늬 (캔버스) ---------- */
function cvs(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
function tex(c,rep,srgb){const t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;if(rep)t.repeat.set(rep,rep);if(srgb!==false)t.encoding=T3.sRGBEncoding;t.anisotropy=8;return t}
function noiseFill(x,w,h,n,a){const d=x.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){const v=(Math.random()-.5)*n;p[i]+=v;p[i+1]+=v;p[i+2]+=v}x.putImageData(d,0,0)}
let MT={};
function makeMats(){
  const panel=cvs(512,512,(x,w,h)=>{x.fillStyle='#e9ebee';x.fillRect(0,0,w,h);const r=rng(5);
    const cut=(X,Y,W,H,d)=>{if(d&&(W>90||H>90)&&r()<.92){if(W>H){const k=W*(.35+r()*.3)|0;cut(X,Y,k,H,d-1);cut(X+k,Y,W-k,H,d-1)}else{const k=H*(.35+r()*.3)|0;cut(X,Y,W,k,d-1);cut(X,Y+k,W,H-k,d-1)}return}
      const v=218+r()*34|0;x.fillStyle=`rgb(${v},${v+1},${v+3})`;x.fillRect(X,Y,W,H);x.strokeStyle='rgba(20,28,40,.62)';x.lineWidth=2.5;x.strokeRect(X+1,Y+1,W-2,H-2);x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1;x.strokeRect(X+4,Y+4,W-8,H-8);
      if(r()<.35){x.fillStyle='rgba(30,38,50,.5)';for(let i=0;i<4;i++)x.fillRect(X+W*.25,Y+H*.3+i*9,W*.4,4)}else if(r()<.3){x.fillStyle='rgba(30,38,50,.35)';x.fillRect(X+W*.2,Y+H*.2,W*.25,H*.25)}
      x.fillStyle='rgba(20,28,40,.55)';for(const q of[[9,9],[W-11,9],[9,H-11],[W-11,H-11]])x.fillRect(X+q[0],Y+q[1],3,3)};cut(0,0,w,h,5);
    for(let i=0;i<60;i++){const X=r()*w,Y=r()*h,g=x.createLinearGradient(X,Y,X,Y+60);g.addColorStop(0,'rgba(60,50,40,.13)');g.addColorStop(1,'rgba(60,50,40,0)');x.fillStyle=g;x.fillRect(X,Y,3+r()*8,60)}noiseFill(x,w,h,10)});
  const pt=tex(panel),pb=tex(panel,0,false);
  MT.hull=new T3.MeshStandardMaterial({vertexColors:true,map:pt,bumpMap:pb,bumpScale:.03,metalness:.35,roughness:.5});
  MT.metal=new T3.MeshStandardMaterial({vertexColors:true,metalness:.85,roughness:.32});
  MT.veg=new T3.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:.95,flatShading:true});
  MT.glow=new T3.MeshBasicMaterial({vertexColors:true});
  MT.glass=new T3.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.13,roughness:.04,metalness:.1,depthWrite:false,envMapIntensity:1.6});
  const bub=cvs(256,256,(x,w,h)=>{x.fillStyle='#8a8a8a';x.fillRect(0,0,w,h);const r=rng(3);for(let i=0;i<260;i++){const X=r()*w,Y=r()*h,q=2+r()*r()*16,g=x.createRadialGradient(X,Y,q*.3,X,Y,q),v=r()<.5?'255,255,255':'40,40,40';g.addColorStop(0,`rgba(${v},.0)`);g.addColorStop(.75,`rgba(${v},.35)`);g.addColorStop(1,`rgba(${v},0)`);x.fillStyle=g;for(const dx of[-w,0,w])for(const dy of[-h,0,h]){x.save();x.translate(dx,dy);x.fillRect(X-q,Y-q,q*2,q*2);x.restore()}}});
  MT.liq=new T3.MeshBasicMaterial({vertexColors:true,map:tex(bub)});
  MT.add=new T3.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T3.AdditiveBlending,depthWrite:false,side:T3.DoubleSide});
  /* 벨트 고무판: 화살표 무늬가 흐름 */
  const tr=cvs(128,128,(x,w,h)=>{x.fillStyle='#2b3039';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle=i%2?'#343b46':'#22262e';x.fillRect(i*16,0,14,h);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(i*16,0,2,h)}x.strokeStyle='#5fd8e8';x.globalAlpha=.75;x.lineWidth=7;x.beginPath();x.moveTo(44,36);x.lineTo(76,64);x.lineTo(44,92);x.stroke()});
  MT.tread=new T3.MeshStandardMaterial({vertexColors:true,map:tex(tr),emissiveMap:tex(tr),emissive:0x335560,roughness:.75,metalness:.2});
  /* 콘크리트 바닥 */
  const fl=cvs(1024,1024,(x,w,h)=>{x.fillStyle='#7f8a9a';x.fillRect(0,0,w,h);const r=rng(9),n=8,s=w/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=(r()-.5)*16;x.fillStyle=`rgb(${116+v|0},${127+v|0},${143+v|0})`;x.fillRect(i*s,j*s,s,s);x.strokeStyle='rgba(50,60,78,.55)';x.lineWidth=2;x.strokeRect(i*s+.5,j*s+.5,s-1,s-1);x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=1.5;x.strokeRect(i*s+3,j*s+3,s-6,s-6);
      if(r()<.12){x.fillStyle='rgba(45,55,72,.4)';for(let q=0;q<5;q++)x.fillRect(i*s+30,j*s+38+q*11,s-60,5)}}
    for(let i=0;i<70;i++){const X=r()*w,Y=r()*h,q=30+r()*110,g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,`rgba(40,46,58,${.05+r()*.1})`);g.addColorStop(1,'rgba(40,46,58,0)');x.fillStyle=g;x.fillRect(X-q,Y-q,q*2,q*2)}
    x.strokeStyle='rgba(120,235,255,.5)';x.lineWidth=5;x.strokeRect(2,2,w-4,h-4);noiseFill(x,w,h,9)});
  MT.floor=new T3.MeshStandardMaterial({map:tex(fl),bumpMap:tex(fl,0,false),bumpScale:.02,roughness:.62,metalness:.18});
}
const spriteTex=(()=>{let t;return()=>t||(t=tex(cvs(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)})))})();

/* ---------- 렌더러 + 빛 번짐(블룸) + 톤매핑 ---------- */
const FX={};
function initRD(cv){RD=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});RD.outputEncoding=T3.LinearEncoding;RD.shadowMap.enabled=true;RD.shadowMap.type=T3.PCFSoftShadowMap;RD.info.autoReset=true;
  FX.q=new T3.Scene();FX.c=new T3.OrthographicCamera(-1,1,1,-1,0,1);FX.mesh=new T3.Mesh(new T3.PlaneGeometry(2,2),null);FX.mesh.frustumCulled=false;FX.q.add(FX.mesh);
  const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';const sh=(u,f)=>new T3.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
  FX.br=sh({t:{value:null},th:{value:1.0}},'uniform sampler2D t;uniform float th;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th+.8,l),1.);}');
  FX.bl=sh({t:{value:null},d:{value:new T3.Vector2()}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.384).rgb+texture2D(t,v-d*1.384).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
  FX.fin=sh({t:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},ex:{value:1},vig:{value:.35},bs:{value:.55}},`uniform sampler2D t,b0,b1,b2;uniform float ex,vig,bs;
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec3 c=texture2D(t,v).rgb;vec3 b=texture2D(b0,v).rgb*.5+texture2D(b1,v).rgb*.7+texture2D(b2,v).rgb*.9;c+=b*bs;c*=ex;c=aces(c*.78);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.08);vec2 q=v-.5;c*=1.-vig*dot(q,q)*1.5;
    c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`);
  setQ(QL);addEventListener('resize',sizeRD)}
function setQ(q){QL=q;const lo=q===0;RD.toneMapping=lo?T3.ACESFilmicToneMapping:T3.NoToneMapping;RD.outputEncoding=lo?T3.sRGBEncoding:T3.LinearEncoding;RD.shadowMap.enabled=q>0;
  if(SUN){SUN.castShadow=q>0;const n=q>1?2048:1024;if(SUN.shadow.map&&SUN.shadow.mapSize.x!==n){SUN.shadow.map.dispose();SUN.shadow.map=null}SUN.shadow.mapSize.set(n,n)}
  for(const k in MT)MT[k].needsUpdate=true;for(const s of [SCN,typeof ST!=="undefined"&&ST.lab&&ST.lab.sc,typeof ST!=="undefined"&&ST.arena&&ST.arena.sc])s&&s.traverse(o=>{const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(a=>a.needsUpdate=true)});sizeRD()}
function sizeRD(){const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,QL===2?(isTouch?1.5:1.75):QL===1?1.1:.85);RD.setPixelRatio(d);RD.setSize(w,h,false);if(CAM){CAM.aspect=w/h;CAM.updateProjectionMatrix()}if(typeof STG!=="undefined"&&STG&&STG.cam){STG.cam.aspect=w/h;STG.cam.updateProjectionMatrix()}
  for(const k of['rt','a0','a1','b0','b1','c0','c1'])FX[k]&&FX[k].dispose();const W=Math.max(2,w*d|0),H=Math.max(2,h*d|0),op={type:T3.HalfFloatType,format:T3.RGBAFormat,minFilter:T3.LinearFilter,magFilter:T3.LinearFilter};
  if(QL===0){FX.rt=null;return}
  const gl2=RD.capabilities.isWebGL2;FX.rt=gl2?new T3.WebGLMultisampleRenderTarget(W,H,op):new T3.WebGLRenderTarget(W,H,op);const mk=k=>new T3.WebGLRenderTarget(Math.max(2,W/k|0),Math.max(2,H/k|0),Object.assign({depthBuffer:false},op));
  FX.a0=mk(3);FX.a1=mk(3);FX.b0=mk(8);FX.b1=mk(8);FX.c0=mk(20);FX.c1=mk(20)}
function pass(m,rt){FX.mesh.material=m;RD.setRenderTarget(rt);RD.render(FX.q,FX.c)}
function renderFX(sc,cam,ex,bs){if(QL===0||!FX.rt){RD.toneMappingExposure=ex*.85;RD.setRenderTarget(null);RD.render(sc,cam);return}
  RD.setRenderTarget(FX.rt);RD.render(sc,cam);RD.shadowMap.autoUpdate=false;
  FX.br.uniforms.t.value=FX.rt.texture;pass(FX.br,FX.a0);const bl=(s,a,b)=>{FX.bl.uniforms.t.value=s.texture;FX.bl.uniforms.d.value.set(1/a.width,0);pass(FX.bl,b);FX.bl.uniforms.t.value=b.texture;FX.bl.uniforms.d.value.set(0,1/a.height);pass(FX.bl,a)};
  bl(FX.a0,FX.a0,FX.a1);bl(FX.a0,FX.b0,FX.b1);bl(FX.b0,FX.c0,FX.c1);bl(FX.c0,FX.c0,FX.c1);const u=FX.fin.uniforms;u.t.value=FX.rt.texture;u.b0.value=FX.a0.texture;u.b1.value=FX.b0.texture;u.b2.value=FX.c0.texture;u.ex.value=ex;u.bs.value=bs==null?.55:bs;pass(FX.fin,null);RD.shadowMap.autoUpdate=true}

/* ---------- 하늘 · 시간 ---------- */
const DAY=[ // t, 해 높이°, 해 방향°, 해 색, 세기, 하늘빛, 땅빛, 세기, 꼭대기, 지평선, 노출, 별
  [0,   48,-50,0xffeccc,2.35,0x8fb8f4,0x4c4a42,.55,0x2a66c8,0x9fc0ea,1.0,0],
  [.38, 30,-10,0xffdcae,2.4,0x8fb4ec,0x4c463c,.55, 0x2f68c4,0xc6d6ea,1.0,0],
  [.55, 9,  18,0xffa458,2.4,0x9a9cd0,0x5a4a40,.6, 0x33509c,0xffb878,1.05,.1],
  [.66,-4,  30,0x7f8fd8,.7,0x4a62b0,0x1c2030,.55,0x0a1438,0x54508a,1.25,.8],
  [.88,-6, -80,0x8fa8f0,.8,0x4660a8,0x1a2030,.55,0x060d28,0x2a3a6c,1.3,1],
  [.95, 8, -66,0xffc090,1.9,0x90a0d0,0x4a4440,.6, 0x2a4c9c,0xffc49a,1.1,.2],
  [1,   48,-50,0xffeccc,2.35,0x8fb8f4,0x4c4a42,.55,0x2a66c8,0x9fc0ea,1.0,0]];
const DAYLEN=840;const SKY={t:.12,ex:1,night:0};
function makeSky(){SKY.u={top:{value:new T3.Color()},hor:{value:new T3.Color()},sun:{value:V3(0,1,0)},sc:{value:new T3.Color()},st:{value:0},tm:{value:0}};
  SKY.mat=new T3.ShaderMaterial({uniforms:SKY.u,side:T3.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader:`varying vec3 d;uniform vec3 top,hor,sun,sc;uniform float st,tm;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
    void main(){vec3 r=normalize(d);float y=max(r.y,0.);vec3 c=mix(hor,top,pow(1.-exp(-y*4.2),1.1));float s=max(dot(r,sun),0.);c+=sc*(pow(s,900.)*14.+pow(s,24.)*.22+pow(s,5.)*.08);
    if(st>.01){vec2 q=r.xz/(r.y+.25)*90.;vec2 i=floor(q);float k=h(i);vec2 f=fract(q)-.5;c+=st*step(.985,k)*smoothstep(.22,.0,length(f))*(.5+.5*sin(tm*2.+k*90.))*vec3(.8,.9,1.2)*1.4*smoothstep(.02,.3,r.y);}
    if(r.y>.01){vec2 p=r.xz/(r.y+.12)*1.15+tm*.004;float w=fb(p);w=smoothstep(.5,.86,w)*smoothstep(.02,.2,r.y);float l=fb(p+sun.xz*.12);vec3 cc=mix(hor*1.05,vec3(1.)*(.25+.75*dot(sc,vec3(.33))),.6)+sc*.25*pow(s,3.);c=mix(c,cc*(1.12-.45*l),w*.8);}
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    }`});
  const m=new T3.Mesh(new T3.SphereGeometry(10,32,20),SKY.mat);m.frustumCulled=false;m.renderOrder=-10;return m}
const _a=new T3.Color(),_b=new T3.Color();
function dayTick(dt){SKY.t=(SKY.t+dt/DAYLEN)%1;const t=SKY.t;let i=0;while(i<DAY.length-2&&DAY[i+1][0]<=t)i++;const A=DAY[i],B=DAY[i+1],k=(t-A[0])/(B[0]-A[0]);const cl=(n,o)=>o.copy(_a.set(A[n]).convertSRGBToLinear()).lerp(_b.set(B[n]).convertSRGBToLinear(),k),nm=n=>mix(A[n],B[n],k);
  const night=nm(1)<2;let el=nm(1),az=nm(2)*Math.PI/180;SKY.u.st.value=nm(11);SKY.night=sm(12,-3,el);const e1=(night?38:Math.max(el,6))*Math.PI/180;const lift=sm(-2,6,el);const ea=mix(38*Math.PI/180,Math.max(el,7)*Math.PI/180,lift);
  SUN.dir=V3(Math.sin(az)*Math.cos(ea),Math.sin(ea),-Math.cos(az)*Math.cos(ea)*-1).normalize();SKY.u.sun.value.set(Math.sin(az)*Math.cos(el*.01745),Math.sin(el*.01745),-Math.cos(az)*Math.cos(el*.01745)).normalize();
  cl(3,SUN.color);SUN.intensity=nm(4);cl(5,HEMI.color);cl(6,HEMI.groundColor);HEMI.intensity=nm(7);cl(8,SKY.u.top.value);cl(9,SKY.u.hor.value);SKY.u.sc.value.copy(SUN.color).multiplyScalar(el>-3?1:.08);SKY.u.tm.value+=dt;
  if(SCN.fog)SCN.fog.color.copy(SKY.u.hor.value).lerp(SKY.u.top.value,.18);SKY.ex=nm(10);const ei=mix(1,.3,SKY.night);if(Math.abs((SKY.ei||0)-ei)>.02){SKY.ei=ei;for(const m of['hull','metal','veg','tread','floor'])MT[m].envMapIntensity=ei*.8;MT.glass.envMapIntensity=1.6*ei;if(MT.water)MT.water.envMapIntensity=1.5*ei*ei;if(MT.land)MT.land.envMapIntensity=.35*ei}}

/* ---------- 지형 ---------- */
const HN=(()=>{const h=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};return(x,z)=>{const X=Math.floor(x),Z=Math.floor(z);let a=x-X,b=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(h(X,Z),h(X+1,Z),a),mix(h(X,Z+1),h(X+1,Z+1),a),b)}})();
const fbm=(x,z,o)=>{let a=.5,s=0;for(let i=0;i<o;i++){s+=a*HN(x,z);x=x*2.03+3.1;z=z*2.03+1.7;a*=.5}return s};
const HALFM=MAP*TILE/2, SEA=-5;
function terrH(x,z){const d=Math.max(Math.abs(x),Math.abs(z))-HALFM,r=Math.hypot(x,z);if(d<=1)return -.12;
  let h=(fbm(x*.012+5,z*.012+9,4)-.42)*34*sm(4,90,d);
  const lk=sm(14,60,-(z+HALFM)+Math.sin(x*.02)*14)*sm(330,235,r)*sm(230,120,Math.abs(x+20));h=mix(h,-13,lk);                       // 북쪽 호수
  const m=sm(210,420,r+(fbm(x*.008,z*.008,3)-.5)*110);if(m>0){const rg=1-Math.abs(fbm(x*.0075+40,z*.0075,5)*2-1);h+=m*(18+Math.pow(rg,2.2)*165)}
  return h-.12}
function rockG(seed){const g=new T3.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.75+HN(x*3+seed*7,z*3+y*5)*.5;p.setXYZ(i,x*k,y*k*.8,z*k)}g.computeVertexNormals();return g}
function pineG(){const g=new GB(),r=rng(4);g.cyl('veg',.16,.1,1.4,0,0,0,0x4a3526,{seg:5});for(let i=0;i<5;i++){const k=1-i*.17;g.add('veg',new T3.ConeGeometry(1.35*k,1.7,8),0,1.5+i*.92,0,i%2?0x2c5a3a:0x25503a,{ry:i*1.1+r(),grad:[.55,1.25,1+i*.9,2.6+i*.9]})}return g.geos().veg}
const WORLD={};
function makeWorld(){SCN=new T3.Scene();CAM=new T3.PerspectiveCamera(46,innerWidth/innerHeight,.5,1600);
  SUN=new T3.DirectionalLight(0xffffff,3);SUN.castShadow=QL>0;SUN.shadow.mapSize.set(2048,2048);SUN.shadow.bias=-.0006;SUN.shadow.normalBias=.06;SCN.add(SUN,SUN.target);HEMI=new T3.HemisphereLight(0xffffff,0x444444,1);SCN.add(HEMI);SCN.fog=new T3.Fog(0xffffff,150,980);
  const sky=makeSky();SCN.add(sky);dayTick(0);
  {const p=new T3.PMREMGenerator(RD),s=new T3.Scene();const sk=sky.clone();sk.material=SKY.mat;const g=new T3.Mesh(new T3.CircleGeometry(9,24),new T3.MeshBasicMaterial({color:0x4a5058}));g.rotation.x=-Math.PI/2;g.position.y=-.8;s.add(sk,g);const old=RD.toneMapping,oe=RD.outputEncoding;RD.toneMapping=T3.NoToneMapping;RD.outputEncoding=T3.LinearEncoding;WORLD.env=p.fromScene(s,0,.1,100).texture;RD.toneMapping=old;RD.outputEncoding=oe;SCN.environment=WORLD.env}
  /* 땅 */
  const N=QL>1?190:130,SZ=1100,g=new T3.PlaneGeometry(SZ,SZ,N,N);g.rotateX(-Math.PI/2);const P=g.attributes.position,C=new Float32Array(P.count*3),warp=v=>{const s=Math.sign(v),a=Math.abs(v)/(SZ/2);return s*(a*.42+a*a*a*.58)*SZ/2};
  for(let i=0;i<P.count;i++){const x=warp(P.getX(i)),z=warp(P.getZ(i));P.setXYZ(i,x,terrH(x,z),z)}g.computeVertexNormals();const nn=g.attributes.normal,c=new T3.Color(),gr=lin(0x4a6636),gr2=lin(0x6b7a42),rk=lin(0x7c7468),sn=lin(0xf2f6ff),sd=lin(0xa89c7c);
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),sl=1-nn.getY(i),n=fbm(x*.05,z*.05,3);c.copy(gr).lerp(gr2,sm(.35,.65,n));c.lerp(rk,sm(.16,.36,sl+(n-.45)*.2));c.lerp(rk,sm(45,75,y));c.lerp(sn,sm(78,100,y+(n-.5)*40)*sm(.62,.3,sl));c.lerp(sd,sm(-2.4,-4.2,y));C.set([c.r,c.g,c.b],i*3)}
  g.setAttribute('color',new T3.BufferAttribute(C,3));const dt=tex(cvs(256,256,(x,w,h)=>{x.fillStyle='#d8d8d8';x.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=150+Math.random()*105|0;x.fillStyle=`rgba(${v},${v},${v-12},.5)`;x.fillRect(Math.random()*w,Math.random()*h,1.5,3+Math.random()*3)}}));
  const uv=g.attributes.uv;for(let i=0;i<P.count;i++)uv.setXY(i,P.getX(i)*.12,P.getZ(i)*.12);
  MT.land=new T3.MeshStandardMaterial({vertexColors:true,map:dt,roughness:1,metalness:0,envMapIntensity:.35});const land=new T3.Mesh(g,MT.land);land.receiveShadow=true;SCN.add(land);
  /* 호수 */
  const wt=cvs(256,256,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);for(let i=0;i<420;i++){const v=Math.random()<.5?255:0;x.strokeStyle=`rgba(${v},${v},${v},.13)`;x.lineWidth=1+Math.random()*3;const X=Math.random()*w,Y=Math.random()*h,l=14+Math.random()*40;for(const dx of[-w,0,w]){x.beginPath();x.moveTo(X+dx,Y);x.quadraticCurveTo(X+dx+l/2,Y+(Math.random()-.5)*8,X+dx+l,Y);x.stroke()}}});
  MT.water=new T3.MeshStandardMaterial({color:lin(0x1d5a78),roughness:.12,metalness:.35,bumpMap:tex(wt,60,false),bumpScale:.12,envMapIntensity:1.6});const wa=new T3.Mesh(new T3.PlaneGeometry(900,520),MT.water);wa.rotation.x=-Math.PI/2;wa.position.set(0,SEA,-250);SCN.add(wa);
  /* 소나무·바위 */
  const r=rng(21),tr=[],ro=[];for(let i=0;i<9000&&tr.length<(QL>1?1700:900);i++){const a=r()*6.283,q=HALFM+6+Math.pow(r(),1.6)*260,x=Math.cos(a)*q*1.1,z=Math.sin(a)*q*1.1;if(Math.max(Math.abs(x),Math.abs(z))<HALFM+5)continue;const y=terrH(x,z);if(y<SEA+1.2||y>62||fbm(x*.03+9,z*.03,3)<.42)continue;if(r()<.09)ro.push([x,y,z,.6+r()*2.6,r()*6]);else tr.push([x,y-.2,z,.75+r()*1.0,r()*6])}
  const im=(geo,mat,a,sh)=>{const m=new T3.InstancedMesh(geo,mat,Math.max(1,a.length)),M=new T3.Matrix4(),Q=new T3.Quaternion();a.forEach((t,i)=>{Q.setFromAxisAngle(V3(0,1,0),t[4]);M.compose(V3(t[0],t[1],t[2]),Q,V3(t[3],t[3]*(t[5]||1),t[3]));m.setMatrixAt(i,M)});m.count=a.length;m.castShadow=!!sh;m.receiveShadow=true;m.frustumCulled=false;return m};
  WORLD.im=im;WORLD.pine=pineG();SCN.add(im(WORLD.pine,MT.veg,tr,true));const rg=new GB();rg.add('veg',rockG(1),0,0,0,0x8b8478);WORLD.rock=rg.geos().veg;SCN.add(im(WORLD.rock,MT.veg,ro,true));
  /* 먼 산 위 고리 기지 (사진 6) */
  {const b=new GB(),bx=95,bz=-330;const y=terrH(bx,bz)+10;b.add('hull',new T3.TorusGeometry(34,5,10,48),bx,y+30,bz,0x9aa6bc);b.add('glow',new T3.TorusGeometry(29,.7,6,60),bx,y+30,bz,0x6fdcff,{k:2.4});for(let i=0;i<10;i++){const a=i/10*6.283;b.cb('hull',9,9,12,bx+Math.cos(a)*34,y+30+Math.sin(a)*34-4,bz,0x707c92,{ch:2})}
    b.cyl('hull',7,2.4,88,bx+62,y-22,bz+6,0x8a96ae,{seg:8});b.cyl('metal',.8,.2,40,bx+62,y+66,bz+6,0x9aa6bc,{seg:6});b.cb('hull',17,9,17,bx+62,y+20,bz+6,0x707c92,{ch:4});b.cyl('glow',5.2,5.2,1.2,bx+62,y+44,bz+6,0x6fdcff,{k:2.5,seg:10});
    const G2=b.geos();for(const k in G2){const m=new T3.Mesh(G2[k],MT[k]);SCN.add(m)}}
  /* 하늘 드론 */
  {const b=new GB();b.cb('hull',2.6,.6,1.3,0,0,0,0xaab4c6);b.cb('hull',1.1,.5,.8,.4,.5,0,0x39424f);for(const q of[-1,1]){b.box('hull',.8,.14,1.9,-.6,.25,q*1.4,0x7f8aa0);b.cyl('glow',.32,.32,.12,-.6,.1,q*2,0x6fe0ff,{k:3,seg:10})}b.box('glow',.1,.2,.8,-1.33,.2,0,0xffa040,{k:3});const q=b.geos();WORLD.dr=[];for(const k in q){const m=new T3.InstancedMesh(q[k],MT[k],7);m.frustumCulled=false;m.castShadow=k==='hull';SCN.add(m);WORLD.dr.push(m)}}
}
/* 불꽃·연기 알갱이 (한 번에 그림) */
const PT={n:420,i:0,p:[]};
function initPT(sc){const g=new T3.BufferGeometry(),n=PT.n;PT.pos=new Float32Array(n*3);PT.col=new Float32Array(n*4);PT.sz=new Float32Array(n);g.setAttribute('position',new T3.BufferAttribute(PT.pos,3));g.setAttribute('ac',new T3.BufferAttribute(PT.col,4));g.setAttribute('sz',new T3.BufferAttribute(PT.sz,1));for(let i=0;i<n;i++)PT.p.push({l:0});
  const mk=add=>new T3.ShaderMaterial({uniforms:{t:{value:spriteTex()},h:{value:1}},transparent:true,depthWrite:false,blending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor,vertexShader:'attribute vec4 ac;attribute float sz;varying vec4 c;uniform float h;void main(){c=ac;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(sz*h/-p.z,420.);}',fragmentShader:'varying vec4 c;uniform sampler2D t;void main(){float a=texture2D(t,gl_PointCoord).a;gl_FragColor=vec4(c.rgb*a,c.a*a);}'});
  PT.m=new T3.Points(g,mk());PT.m.frustumCulled=false;PT.m.renderOrder=5}
/* a: 0이면 빛(더하기), 1이면 연기 */
function puff(x,y,z,vx,vy,vz,life,s0,s1,col,op,a,gr){const p=PT.p[PT.i=(PT.i+1)%PT.n];p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.l=p.L=life;p.s0=s0;p.s1=s1;p.c=col;p.o=op;p.a=a;p.g=gr||0}
function ptTick(dt){for(let i=0;i<PT.n;i++){const p=PT.p[i];if(p.l<=0){PT.sz[i]=0;continue}p.l-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const k=1-Math.max(p.l,0)/p.L,o=p.o*Math.min(1,k*8)*(1-k);PT.pos.set([p.x,p.y,p.z],i*3);PT.col.set([p.c.r*o,p.c.g*o,p.c.b*o,p.a*o],i*4);PT.sz[i]=mix(p.s0,p.s1,k)}
  const A=PT.m.geometry.attributes;A.position.needsUpdate=A.ac.needsUpdate=A.sz.needsUpdate=true;PT.m.material.uniforms.h.value=RD.domElement.height*1.2}

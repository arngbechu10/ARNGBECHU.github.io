import glob,os,json,sys
import numpy as np,cv2
from scipy import ndimage as nd
# 원본 그림(assets/president) → 관절 조각(president/img) + president/js/rig.js. 필요: pip install opencv-python-headless scipy numpy
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
U=ROOT+'assets/president/'
OUT=ROOT+'president/img/'; os.makedirs(OUT,exist_ok=True)
# id,file, R sleeve poly, R fist box, L sleeve poly, L fist box, hem, joints SR ER SL EL
F=[
('choi','eebb1934',[(330,200),(350,215),(355,300),(340,315),(342,375),(330,408),(250,412),(235,340),(295,225)],(340,262,440,385),
 [(605,215),(640,205),(665,300),(718,375),(720,492),(670,490),(615,420),(598,375),(592,300),(592,240)],(635,375,720,480),
 [(318,560),(400,574),(475,600),(545,575),(630,560)],(335,245),(290,365),(622,250),(652,370)),
('chun','77911fb3',[(345,185),(375,195),(372,235),(360,262),(352,290),(385,325),(365,365),(320,390),(250,390),(240,310),(300,225)],(345,195,455,322),
 [(640,195),(680,200),(750,330),(750,410),(690,444),(655,430),(682,415),(680,370),(650,350),(628,325),(622,260)],(575,325,690,425),
 [(320,548),(400,570),(482,595),(530,570),(660,548)],(355,225),(290,345),(660,240),(712,385)),
('roh','f1f47783',[(325,190),(352,205),(358,250),(360,290),(345,300),(348,365),(365,370),(330,402),(250,407),(245,330),(305,225)],(345,232,456,370),
 [(620,200),(665,215),(728,370),(722,430),(660,466),(625,440),(662,435),(658,385),(630,365),(603,335),(600,250)],(547,345,662,440),
 [(325,550),(410,565),(478,595),(520,565),(637,548)],(338,238),(295,362),(635,245),(690,400)),
('ysam','d5c1702e',[(325,225),(355,238),(360,280),(348,305),(340,315),(345,372),(362,380),(330,420),(255,428),(238,380),(300,260)],(337,254,447,378),
 [(640,230),(685,240),(745,400),(738,460),(685,506),(650,490),(670,485),(668,430),(645,405),(625,380),(618,330),(622,280)],(563,397,672,488),
 [(320,580),(405,605),(485,630),(525,607),(658,588)],(340,268),(290,385),(650,280),(705,440)),
('djung','635b821e',[(305,225),(332,238),(345,300),(352,320),(358,385),(370,395),(340,433),(255,436),(240,370),(285,255)],(350,278,450,390),
 [(598,230),(628,240),(655,330),(690,365),(700,440),(740,440),(738,466),(650,466),(600,430),(583,385),(580,320),(585,270)],(685,328,772,440),
 [(308,578),(410,602),(465,630),(540,597),(620,577)],(320,270),(290,392),(608,275),(645,415)),
('mhyun','e5314abd',[(332,225),(358,238),(355,280),(343,310),(333,330),(337,372),(355,382),(325,422),(262,428),(242,370),(300,260)],(330,250,432,380),
 [(625,230),(660,240),(715,390),(710,450),(665,499),(632,482),(662,480),(660,425),(640,412),(610,395),(596,330),(602,270)],(558,400,665,482),
 [(305,575),(390,590),(468,615),(525,602),(635,582)],(338,268),(292,385),(630,275),(682,435)),
('mbak','a9187011',[(318,220),(345,232),(355,300),(352,330),(350,385),(365,395),(335,428),(255,430),(235,370),(290,250)],(347,280,455,393),
 [(615,230),(648,245),(715,400),(710,465),(685,506),(655,488),(688,485),(685,430),(660,412),(625,405),(598,370),(592,310),(600,265)],(596,406,690,490),
 [(315,575),(390,592),(468,610),(540,585),(620,575)],(328,262),(285,388),(620,270),(680,430)),
('ghye','9ad7eb19',[(370,228),(395,245),(392,300),(368,330),(362,370),(378,380),(360,414),(300,416),(283,370),(335,290)],(358,287,456,380),
 [(595,236),(622,245),(645,320),(678,400),(676,450),(640,482),(612,450),(640,445),(640,410),(612,392),(590,370),(580,310),(580,270)],(556,388,645,448),
 [(358,550),(445,578),(488,598),(500,580),(627,550)],(382,270),(325,380),(598,275),(650,420)),
('jin','100d8f9e',[(325,232),(350,250),(370,300),(368,330),(370,390),(385,400),(355,438),(270,444),(252,390),(300,270)],(363,275,467,395),
 [(590,242),(618,255),(645,340),(660,380),(665,445),(700,440),(698,464),(625,466),(585,420),(570,380),(568,325),(575,280)],(646,334,727,445),
 [(315,548),(420,577),(465,590),(550,550),(602,535)],(340,278),(300,400),(594,285),(625,410)),
('yoon','e378a57c',[(325,195),(352,210),(345,245),(325,285),(313,300),(318,352),(335,362),(320,395),(290,417),(245,416),(228,350),(285,240)],(308,229,434,360),
 [(640,215),(690,235),(752,400),(745,455),(680,491),(640,468),(660,462),(656,400),(635,392),(625,350),(608,310),(606,265)],(539,360,662,465),
 [(287,575),(370,600),(475,635),(540,617),(680,600)],(335,245),(275,365),(655,265),(710,420)),
('jmyung','157a6160',[(340,220),(365,228),(358,262),(345,285),(338,300),(342,342),(362,350),(340,385),(305,412),(262,412),(248,350),(300,245)],(335,218,445,346),
 [(620,225),(665,240),(722,380),(715,425),(660,466),(618,445),(648,442),(645,385),(615,370),(600,335),(598,270)],(536,349,650,444),
 [(335,553),(400,577),(488,605),(540,583),(640,560)],(350,262),(300,370),(635,268),(688,400)),
]
yy,xx=np.mgrid[0:1024,0:1024].astype(np.float32)
def poly(p):
    m=np.zeros((1024,1024),np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)],1); return m>0
def disc(c,r): return (xx-c[0])**2+(yy-c[1])**2<r*r
def segd(a,b):
    a=np.array(a,float);b=np.array(b,float);d=b-a
    t=np.clip(((xx-a[0])*d[0]+(yy-a[1])*d[1])/(d@d),0,1)
    return np.hypot(xx-a[0]-t*d[0],yy-a[1]-t*d[1])
def inpaint(rgb,known,need):
    # 가까운 아는 색으로 채우고 살짝 번지게
    im=rgb.copy(); 
    idx=nd.distance_transform_edt(~known,return_distances=False,return_indices=True)
    im[need]=rgb[idx[0],idx[1]][need]
    r=cv2.inpaint(im,(need*255).astype(np.uint8),7,cv2.INPAINT_TELEA)
    im[need]=r[need]; return im
def one(a):
    (id,f,pr,br,pl,bl,hem,SR,ER,SL,EL)=a; meta={}; sheet=[]; cv2.setNumThreads(1)
    im=cv2.imread(U+id+'.webp')[:,:,:3]; rgb=im.astype(np.int32)
    bgc=np.median(im[5:200,5:200].reshape(-1,3),0)
    d=np.abs(rgb-bgc).max(2)
    bg=(d<17)
    lb,n=nd.label(bg); sz=nd.sum(bg,lb,range(n+1)); edge=set(np.unique(np.r_[lb[0],lb[-1],lb[:,0],lb[:,-1]]))
    keep=np.zeros(n+1,bool)
    for i in range(1,n+1): keep[i]= i in edge or sz[i]>900
    fg=~keep[lb]; fg[930:,920:]=False
    fg=nd.binary_opening(fg,iterations=2)
    lb,n=nd.label(fg); sz=nd.sum(fg,lb,range(n+1)); fg=lb==sz.argmax()
    b,g,r=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
    skin=(r-b>35)&(r>95)&(g>50)&(r-g>15)
    white=(rgb.min(2)>95)&(rgb.max(2)-rgb.min(2)<75)
    def fist(bx,ptn):
        m=np.zeros_like(fg); m[bx[1]:bx[3],bx[0]:bx[2]]=True
        s=skin&m&(r-g>28); l,n=nd.label(nd.binary_closing(s,iterations=3)); s=l==(nd.sum(s,l,range(1,n+1)).argmax()+1)
        w=(white|(b>120))&m&nd.binary_dilation(s,iterations=34 )
        # 셔츠(가슴)는 빼기: 소매 쪽만
        sx,sy=nd.center_of_mass(s)[::-1]
        e=np.array(ptn,float); u=e-[sx,sy]; u/=np.hypot(*u)
        w&=((xx-sx)*u[0]+(yy-sy)*u[1])>8
        k=nd.binary_dilation(nd.binary_closing(s|w,iterations=5),iterations=5)&fg
        return nd.binary_fill_holes(k),(sx,sy)
    if id=='ghye': b2=b;  # 보라 옷: 흰 소매 없음
    fr,WR=fist(br,ER); fl,WL=fist(bl,(EL[0],EL[1]+30))
    ar=(poly(pr)&fg)|fr; al=(poly(pl)&fg)|fl
    hx=[p[0] for p in hem]; hy=[p[1] for p in hem]
    hemy=np.interp(np.arange(1024),hx,hy)[None,:]
    low=yy>hemy
    # 머리
    g_=fg&(yy>185); y0=min(np.where(g_[:,int(SR[0])])[0].min(),np.where(g_[:,int(SL[0])])[0].min())-2
    CH=dict(choi=214,chun=198,roh=220,ysam=240,djung=226,mhyun=230,mbak=241,ghye=224,jin=242,yoon=230,jmyung=246)[id]
    sk=skin&fg&(yy<300)&~nd.binary_dilation(ar,iterations=6)&(xx>400)&(xx<620)
    l,n=nd.label(nd.binary_closing(sk,iterations=4)); s=l==(nd.sum(sk,l,range(1,n+1)).argmax()+1)
    hd=(fg&(yy<y0-34))|(fg&(yy<y0)&(xx>(410 if id!='ghye' else 395))&(xx<600)&(yy<nd.center_of_mass(s)[0]+45))
    s2=s&(yy<CH)
    bright=white&(yy>y0-25)
    hd=hd&~(bright&~nd.binary_dilation(s2,iterations=2)&(xx<560)&(yy>y0-20))
    hd=nd.binary_opening((hd&(yy<CH)|nd.binary_dilation(s2,iterations=4))&fg,iterations=2)
    l,n=nd.label(hd); hd=l==(nd.sum(hd,l,range(1,n+1)).argmax()+1)
    tor=fg&~low&~ar&~al&~hd
    tor=nd.binary_opening(tor,iterations=5); l,n=nd.label(tor); tor=l==(nd.sum(tor,l,range(1,n+1)).argmax()+1)
    # 가려졌던 몸통 채우기
    def side(am,left,S):
        yb=int(np.where(am.any(1))[0].max())+14
        row=np.where(tor[yb])[0]; return (row.min() if left else row.max()),yb
    x1,y1=side(ar,True,SR); x2,y2=side(al,False,SL)
    ta=[(SR[0]-8,SR[1]-26),(x1,y1),(x2,y2),(SL[0]+8,SL[1]-26)]
    body=poly([ta[0],ta[1],(x1,y1+10),(x2,y2+10),ta[2],ta[3],(500,min(SR[1],SL[1])-20)])
    need=(body&(ar|al)&~tor)
    neck=nd.binary_dilation(s2,iterations=3)&hd&(yy>s2.nonzero()[0].max()-55)&(xx>430)&(xx<550)&~tor
    core=nd.binary_erosion(tor&~skin,iterations=4)
    sat=(rgb.max(2)-rgb.min(2)); suit=np.median(im[core&(yy>380)],0)
    ok=core&~nd.binary_dilation(white|skin|(np.abs(rgb-suit).max(2)>60),iterations=7)
    idx=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True)
    nn=im[idx[0],idx[1]]; bl_=cv2.medianBlur(nn,25); bl_=cv2.blur(bl_,(19,19))
    fold=(np.sin((xx+yy*1.7)/17)*5+np.sin((xx*1.3-yy)/29)*4)[...,None]
    T=im.copy(); T[need]=np.clip(bl_+fold,8,255).astype(np.uint8)[need]
    T=np.where(need[...,None],cv2.resize(cv2.resize(T,(170,170),interpolation=cv2.INTER_AREA),(1024,1024),interpolation=cv2.INTER_NEAREST),T)
    tm=nd.binary_closing(tor|need,iterations=3)|neck
    T[neck]=(np.median(im[s2],0)*.66).astype(np.uint8)
    hole=tm&~tor&~need&~neck; T[hole]=(24,16,18)
    # 다리
    leg=fg&low&~ar&~al; cx=hem[2][0]
    def legpart(rear):
        m=leg&((xx<cx) if rear else (xx>=cx))
        l,n=nd.label(m); m=l==(nd.sum(m,l,range(1,n+1)).argmax()+1)
        W=hem[-1][0]-hem[0][0]
        hip=(hem[0][0]+W*(.30 if rear else .72),hem[2][1]-42)
        ky=700; row=np.where(m[ky])[0]; kn=((row.min()+row.max())/2,ky)
        bot=np.where(m.any(1))[0].max(); ay=bot-90; row=np.where(m[ay])[0]; an=((row.min()+row.max())/2,ay)
        # 엉덩이 쪽 이어 붙이기
        capm=(disc(hip,W*.22)|(segd(hip,kn)<W*.17)&(yy<hemy+30))&~m&(yy<hemy+40)
        L=inpaint(im,nd.binary_erosion(m,iterations=5),capm)
        mm=m|capm
        # 무릎에서 나누기
        t=((xx-kn[0])*(an[0]-hip[0])+(yy-kn[1])*(an[1]-hip[1]))
        kr=(np.where(m[ky])[0].ptp() if hasattr(np.ndarray,'ptp') else np.ptp(np.where(m[ky])[0]))/2
        up=mm&((t<0)|disc(kn,kr)); dn=mm&((t>=0)|disc(kn,kr*.98))
        return L,up,dn,hip,kn,an
    LR=legpart(True); LF=legpart(False)
    def arm(am,fm,S,E,W):
        d1=segd(S,E); d2=segd(E,W); r=36
        near=np.hypot(xx-S[0],yy-S[1])
        up=am&~fm&((d1<=d2)|disc(E,r)); fo=am&(fm|(d2<d1)|disc(E,r))&~(~fm&(near<np.hypot(E[0]-S[0],E[1]-S[1])*.62))
        def big(m):
            m=nd.binary_opening(m,iterations=1);l,n=nd.label(m); return l==(nd.sum(m,l,range(1,n+1)).argmax()+1)
        return big(up),big(fo)
    ru,rf=arm(ar,fr,SR,ER,WR); lu,lf=arm(al,fl,SL,EL,WL)
    parts=[('head',im,hd),('torso',T,tm),('ru',im,ru),('rf',im,rf),('lu',im,lu),('lf',im,lf),('bt',LR[0],LR[1]),('bs',LR[0],LR[2]),('ft',LF[0],LF[1]),('fs',LF[0],LF[2])]
    # 아틀라스 (0.5배)
    P={};X=2;Y=2;H=0;AW=640;cells=[]
    for nme,src,m in parts:
        ys,xs=np.where(m); a,b_,c,e=xs.min()//2*2,ys.min()//2*2,xs.max()+2,ys.max()+2
        cut=np.dstack([src[b_:e,a:c],(m[b_:e,a:c]*255).astype(np.uint8)]).astype(np.float32)
        al_=cut[...,3:]/255; pm=cut[...,:3]*al_; w,h=(c-a+1)//2,(e-b_+1)//2
        A=cv2.resize(al_,(w,h),interpolation=cv2.INTER_AREA); C=cv2.resize(pm,(w,h),interpolation=cv2.INTER_AREA)/np.maximum(A[...,None],1e-3)
        cells.append((nme,np.dstack([np.clip(C,0,255),A*255]).astype(np.uint8),a,b_,w,h))
    cells.sort(key=lambda c:-c[5]); atl=np.zeros((1200,AW,4),np.uint8)
    for nme,c,a,b_,w,h in cells:
        if X+w+2>AW: X=2;Y+=H+3;H=0
        atl[Y:Y+h,X:X+w]=c; P[nme]=[X,Y,w,h,int(a),int(b_)]; X+=w+3; H=max(H,h)
    atl=atl[:Y+H+2]
    cv2.imwrite(OUT+id+'.webp',atl,[cv2.IMWRITE_WEBP_QUALITY,90])
    hs=np.where(hd); hc=(float((hs[1].min()+hs[1].max())/2),float(hs[0].max()-12))
    rr=lambda p:[round(float(p[0]),1),round(float(p[1]),1)]
    meta[id]=dict(p=P,j=dict(neck=rr(((SR[0]+SL[0])/2-10,hs[0].max()-14)),SR=rr(SR),ER=rr(ER),WR=rr(WR),SL=rr(SL),EL=rr(EL),WL=rr(WL),
      HB=rr(LR[3]),KB=rr(LR[4]),AB=rr(LR[5]),HF=rr(LF[3]),KF=rr(LF[4]),AF=rr(LF[5])),hem=hem[2][1],foot=int(np.where(fg.any(1))[0].max()),top=int(hs[0].min()),hx=round(hc[0]))
    # 얼굴 사진(선택 화면)
    full=np.dstack([im,(fg*255).astype(np.uint8)])
    cxh=int(hc[0]); po=full[0:330,max(0,cxh-185):cxh+185]; po=cv2.resize(po,(185,165),interpolation=cv2.INTER_AREA)
    cv2.imwrite(OUT+id+'_f.webp',po,[cv2.IMWRITE_WEBP_QUALITY,90])
    cols=np.array([[80,200,80],[60,90,200],[200,80,80],[80,200,220],[220,120,60],[200,60,200],[90,160,90],[160,160,60],[60,160,160],[120,120,240]],np.uint8)
    dbg=np.zeros((1024,1024,3),np.uint8)+60
    o={'bt':(-90,20),'bs':(-90,60),'ft':(60,20),'fs':(60,60),'torso':(0,0),'head':(0,-60),'lu':(100,0),'lf':(180,20),'ru':(-100,0),'rf':(-180,30)}
    for nme,src,m in sorted(parts,key=lambda q:['bt','bs','ft','fs','torso','head','lu','lf','ru','rf'].index(q[0])):
        dx,dy=o[nme]; dy+=0; M=np.float32([[1,0,dx],[0,1,dy+40]])
        s=cv2.warpAffine(src,M,(1024,1024)); q=cv2.warpAffine(m.astype(np.uint8),M,(1024,1024))>0; dbg[q]=s[q]
    sheet.append(cv2.resize(dbg[0:800],(512,400),interpolation=cv2.INTER_AREA)); print(id,atl.shape,os.path.getsize(OUT+id+'.webp'))
    return meta,sheet[0]
from multiprocessing import Pool
with Pool(min(4,os.cpu_count())) as p: R=p.map(one,F,1)
meta={}; sheet=[]
for m,q in R: meta.update(m); sheet.append(q)
while len(sheet)<12: sheet.append(np.zeros((400,512,3),np.uint8))
if len(sys.argv)>1: cv2.imwrite(sys.argv[1],np.vstack([np.hstack(sheet[i:i+4]) for i in (0,4,8)]))
open(ROOT+'president/js/rig.js','w').write('// tools/president_rig.py 가 만든 관절 자료 (손으로 고치지 않기)\nvar RIG='+json.dumps(meta,separators=(',',':'),default=float)+';\n')

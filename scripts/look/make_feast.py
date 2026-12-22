"""The feast of the sword (swordfeast) and the new man under it (swordend): real couch, fresco, lampstands and heads from the Met, our own sword. ui/look/art/scenes, 1600 x 1000."""
import os,sys,numpy as np,cv2
from PIL import Image
from cut_heads import load
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); A=ROOT+'/ui/look/art'
W,H=1600,1000; y,x=np.mgrid[0:H,0:W].astype(np.float32)
G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
rgb=lambda m:load(m)[...,::-1].astype(np.float32)/255
def put(b,im,a,cx,top,w,flip=False,gain=1.,blur=0):
    h=int(im.shape[0]*w/im.shape[1]); im=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA); a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)
    if flip: im=im[:,::-1];a=a[:,::-1]
    if blur: im=G(im,blur);a=G(a,blur)
    X0=int(cx-w/2);Y0=int(top); x0,y0=max(0,X0),max(0,Y0);x1,y1=min(W,X0+w),min(H,Y0+h)
    s=np.s_[y0-Y0:y1-Y0,x0-X0:x1-X0]; q=a[s][...,None]; b[y0:y1,x0:x1]=b[y0:y1,x0:x1]*(1-q)+im[s]*gain*q; return b
def cutlight(m,thr=.10):   # an object on a pale studio ground
    f=rgb(m); h,w=f.shape[:2]; k=1400/max(h,w); f=cv2.resize(f,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); h,w=f.shape[:2]
    g=np.full((h,w),cv2.GC_PR_FGD,np.uint8); m8=(f*255).astype(np.uint8); e=max(6,w//50); g[:e]=0;g[-e:]=0;g[:,:e]=0;g[:,-e:]=0
    sat=f.max(2)-f.min(2); sd=np.sqrt(np.maximum(cv2.blur(f[...,1]**2,(7,7))-cv2.blur(f[...,1],(7,7))**2,0)); g[(sat<.07)&(sd<.012)&(f.mean(2)>.45)]=0
    cv2.grabCut(m8,g,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK); a=((g==1)|(g==3)).astype(np.uint8); a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((3,3)))
    ys,xs=np.where(a); return f[ys.min():ys.max()+1,xs.min():xs.max()+1],G(a,1.)[ys.min():ys.max()+1,xs.min():xs.max()+1]
def pic(p): im=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)/255; return im[...,:3],im[...,3]
glow=lambda cx,cy,rx,ry,p=2.: np.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2)**(p/2))[...,None]
C=lambda *v:np.array(v,np.float32)
wall=rgb(250942); h,w=wall.shape[:2]; wall=wall[int(h*.04):int(h*.985),int(w*.05):int(w*.95)]
couch=cutlight(249232); _h,_w=couch[1].shape; couch[1][int(_h*.60):,int(_w*.26):int(_w*.74)]=0   # the footstool goes: a laid table stands there
def thin(m):   # a thin dark thing on a pale ground: darkness itself is the mask
    f=rgb(m); k=1400/max(f.shape[:2]); f=cv2.resize(f,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); L=f.mean(2); bg=cv2.GaussianBlur(cv2.dilate(L,np.ones((61,61))),(0,0),30); a=np.clip((bg-L-.13)/.16,0,1); h,w=a.shape
    a[:, :int(w*.03)]=0; a[:,int(w*.97):]=0; a[:int(h*.02)]=0; a[int(h*.985):]=0; ys,xs=np.where(a>.6); return f[ys.min():ys.max()+1,xs.min():xs.max()+1],a[ys.min():ys.max()+1,xs.min():xs.max()+1]
import kit; ware=[kit.cutlight(m,900,p,1) for m,p in ((247977,.34),(251091,.24),(255298,.5))]; wood=np.asarray(Image.open(A+'/wood.webp').convert('RGB')).astype(np.float32)/255
stand=thin(255099); sword=pic(A+'/sword.webp')
def finish(b):
    v=np.hypot((x/W-.5)/.70,(y/H-.52)/.72); b*=(1-.75*np.clip(v-.55,0,1)**1.3)[...,None]
    rng=np.random.default_rng(1); b*=1+.03*rng.standard_normal((H,W,1)).astype(np.float32)
    b=b*(1+.15*b)/(1+.30*b)*1.12
    return (np.clip(b,0,1)**.92*255).astype(np.uint8)
def scene(end=False,empty=False):   # empty: the hall alone, lamps drawn in, for the title
    lamps=(440,1160) if empty else (300,1300)
    b=np.zeros((H,W,3),np.float32)
    p=cv2.resize(wall,(560,760),interpolation=cv2.INTER_AREA)
    for k in range(-1,3): 
        X=int(W/2-280+(k-.0)*560) if k<2 else int(W/2-280+k*560)
        x0,x1=max(0,X),min(W,X+560)
        if x1>x0: b[0:760,x0:x1]=p[:,x0-X:x1-X]
        if 0<X<W: b[:760,max(0,X-9):X+9]=C(.10,.07,.05)
    st=np.asarray(Image.open(A+'/stone.webp').convert('RGB')).astype(np.float32)/255; fl=np.tile(st,(3,4,1))[:H-740,:W]*1.9+.03
    b[740:]=fl; b[726:744]=C(.30,.20,.11)
    # light the room
    if not end: L=.035+glow(800,560,520,430)*C(1.02,.88,.70)*.98+glow(lamps[0],300,330,360)*C(1.08,.86,.60)*.62+glow(lamps[1],300,330,360)*C(1.08,.86,.60)*.62
    else: L=.030+glow(800,430,430,480)*C(.86,.74,.64)*.95+glow(150,200,420,600)*C(.30,.42,.60)*.30+glow(1450,250,380,500)*C(1.,.20,.12)*.28
    b=(b@C(.3,.59,.11))[...,None]*.18+b*.82; b*=L
    refl=b[744-256:744][::-1]; b[744:1000]+=G(refl,9)*.16*np.linspace(1,0,256)[:,None,None]
    lit=lambda im,g,t: np.clip(im,0,1)**1.35*C(*t)*g
    b[770:900]*=1-.72*np.exp(-(((x-800)/440)**2+((y-838)/34)**2))[770:900][...,None]
    # lampstands
    for sx in lamps:
        b=put(b,lit(stand[0],1.15 if not end else .35,(1.2,.9,.6)),stand[1],sx,250,int(540*stand[0].shape[1]/stand[0].shape[0]),sx>800)
    if not end:
        for sx in lamps:
            b+=glow(sx,226,90,100,1.1)*C(1.,.52,.18)*.95; r=((x-sx-np.sin(y/11)*2.4)/ (13*np.clip((y-168)/60,.05,1)))**2+((y-222)/52)**2; b+=np.exp(-r**1.3)[...,None]*C(1.6,1.25,.70)
    else:
        for sx in lamps: b+=(np.exp(-((x-sx-np.sin(y/30+sx)*14*np.clip((240-y)/200,0,1))/9)**2)*np.clip((240-y)/40,0,1)*np.clip(y/240,0,1))[...,None]*C(.20,.22,.25)*.35
    if empty: return finish(b)
    cw=800; ch=int(cw*couch[0].shape[0]/couch[0].shape[1]); b=put(b,lit(couch[0],1.28 if not end else .95,(1.12,.90,.62) if not end else (.98,.86,.78)),couch[1],800,862-ch,cw)
    # the low table laid before it
    g=1. if not end else .55; ty=838; b[ty:]*=1-.55*np.exp(-(((x-800)/330)**2+((y-966)/26)**2))[ty:][...,None]
    for lx,dx in((640,-26),(960,26),(800,0)):
        q=np.clip((y-ty)/130,0,1); w2=13-5*q+9*np.exp(-((q-.94)/.07)**2); cxl=lx+dx*q**2*1.4; f=(np.clip(w2-np.abs(x-cxl),0,1)*(y>ty)*(y<ty+(128 if lx!=800 else 112)))[...,None]; b=b*(1-f)+f*C(.34,.19,.08)*(.35+.65*np.clip(1-((x-cxl+4)/12)**2,0,1))[...,None]*g
    top=(np.clip(268-np.abs(x-800)+(y-ty)*.5,0,1)*(y>ty-16)*(y<=ty+2))[...,None]; wd=np.tile(wood,(5,6,1))[:H,:W]; b=b*(1-top)+top*(wd*2.3+C(.05,.03,.01))*g; edge=(np.clip(270-np.abs(x-800),0,1)*(y>ty+2)*(y<ty+11))[...,None]; b=b*(1-edge)+edge*C(.40,.22,.09)*g*.8
    if not end: vs=((ware[2],640,122,0),(ware[1],785,150,0),(ware[0],945,150,1))
    else: vs=((ware[2],640,122,0),(ware[1],930,150,1))
    for o,cx,w,f in vs: hh=o[0].shape[0]*w/o[0].shape[1]; b=put(b,lit(o[0],1.5*g,(1.15,.92,.64)),o[1],cx,ty-3-hh,w,bool(f))
    b+=glow(800,862-ch*.86,330,60)*C(.9,.6,.3)*(.10 if not end else .03)
    # the sword on its hair
    sh,top=(400,118) if not end else (500,16); swd=int(sh/3)
    b+=glow(800,top+sh*.5,150,sh*.62)*C(.95,.70,.42)*(.20 if not end else .10); 
    b[:top+10]+=(np.exp(-((x-800)/.95)**2)*(.55+.45*np.sin(y/37)))[:top+10][...,None]*C(1.,.88,.62)*.95
    b=put(b,sword[0]*(1.18 if not end else 1.05)+.02,sword[1],800,top,swd)
    b+=glow(800-20,top+sh*.62,60,14)*C(1,.9,.7)*.05
    # the guests, near and dark
    row=[('hipparinus',70,560,560,0),('philistus',365,690,430,0),('polyxenus',1235,690,430,1),('leptines',1525,540,570,1)] if not end else [('timocrates',90,600,520,0),('andron',1500,590,540,1)]
    for m,cx,t,w,f in row:
        im,a=pic(f'{A}/men/{m}.webp'); L2=(im@C(.3,.59,.11))[...,None]; im=im*.10+np.clip(L2-.42,0,1)*C(1.,.55,.25)*.34; b=put(b,im,np.clip(a*1.4,0,1),cx,t,w,bool(f),1.,2.2)
    return finish(b)
for n,k in(('swordfeast',{}),('swordend',{'end':True}),('hall',{'empty':True})):
    Image.fromarray(scene(**k)).save(f'{A}/scenes/{n}.webp',quality=80,method=5)

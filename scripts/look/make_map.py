"""The new game's lit relief map: ui/look/art/map.webp, framed on ui/art/relief.json (802 x 494) with sea and mainland to spare on every side (PAD), two pixels to one.
Also ui/look/art/regions.json: each town's land, bounded by ridges and rivers instead of ruled lines (a cost-distance over the real ground; invention, not evidence).
Elevation and sea floor: AWS Terrain Tiles (Terrarium, zoom 10; SRTM, ETOPO1 and other public data). Today's coast: a drawing aid, not evidence.
Run: python3 scripts/look/make_map.py   (numpy, scipy, opencv, Pillow). Same tiles in, same picture out."""
import json, math, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE=os.path.join(ROOT,'.cache','terrain10'); os.makedirs(CACHE,exist_ok=True)
box=json.load(open(os.path.join(ROOT,'ui/art/sicily.json')))['box']
K,LEFT,S,Z=260,70,2,10; PAD=(260,50,230,130)  # left, top, right, bottom, in frame units
COS=math.cos(math.radians(37.5)); W=round((box['e']-box['w'])*COS*K)+LEFT; H=round((box['n']-box['s'])*K); FW,FH=W,H; W+=PAD[0]+PAD[2]; H+=PAD[1]+PAD[3]
def txy(lon,lat):
    r=math.radians(lat);n=2**Z
    return (lon+180)/360*n,(1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n
lon0=box['w']-(LEFT+PAD[0])/(COS*K); lat0=box['n']+PAD[1]/K; x0,y0=txy(lon0,lat0); x1,y1=txy(lon0+W/(COS*K),lat0-H/K)
xs,ys=range(int(x0),int(x1)+1),range(int(y0),int(y1)+1)
def tile(t):
    x,y=t;f=f'{CACHE}/{Z}_{x}_{y}.png'
    if not os.path.exists(f): open(f,'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png',timeout=60).read())
    a=cv2.imread(f)[...,::-1].astype(np.float32); return a[...,0]*256+a[...,1]+a[...,2]/256-32768
with ThreadPoolExecutor(8) as e: T=dict(zip([(x,y) for x in xs for y in ys],e.map(tile,[(x,y) for x in xs for y in ys])))
M=np.vstack([np.hstack([T[x,y] for x in xs]) for y in ys])
ow,oh=W*S,H*S
lon=lon0+(np.arange(ow)+.5)/S/(COS*K); lat=np.radians(lat0-(np.arange(oh)+.5)/S/K)
tx=((lon+180)/360*2**Z-xs[0])*256-.5; ty=((1-np.log(np.tan(lat)+1/np.cos(lat))/np.pi)/2*2**Z-ys[0])*256-.5
TX,TY=np.meshgrid(tx.astype(np.float32),ty.astype(np.float32))
E=cv2.remap(M,TX,TY,cv2.INTER_CUBIC)
G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
land=(G(E,1.0)>1.5).astype(np.uint8)
l,n=ndi.label(land); sz=ndi.sum(land,l,range(1,n+1)); land=np.isin(l,1+np.where(sz>60)[0]).astype(np.uint8)
l,n=ndi.label(1-land); sz=ndi.sum(1-land,l,range(1,n+1)); land[np.isin(l,1+np.where(sz<400)[0])]=1
A=G(land.astype(np.float32),.9)[...,None]
D=cv2.distanceTransform(1-land,cv2.DIST_L2,5); Din=cv2.distanceTransform(land,cv2.DIST_L2,5)
mpp=111320/(K*S)
def normals(e,z,s):
    e=G(e,s); gy,gx=np.gradient(e*z,mpp); n=np.dstack([-gx,-gy,np.ones_like(e)]); return n/np.linalg.norm(n,axis=2,keepdims=True)
Lv=np.array([-.62,-.50,.60],np.float32); Lv/=np.linalg.norm(Lv)
El=np.maximum(E,0)*land
nl=normals(El,3.4,.8)*.62+normals(El,3.4,5)*.38; nl/=np.linalg.norm(nl,axis=2,keepdims=True)
lam=np.clip(nl@Lv,0,1)/Lv[2]
# long evening shadows
hz=El*3.0/mpp; sh=np.zeros_like(hz); dx,dy=-Lv[0],-Lv[1]; dn=math.hypot(dx,dy); tanz=Lv[2]/dn*.8
for k in range(2,44,2):
    M2=np.float32([[1,0,k*dx/dn],[0,1,k*dy/dn]]); sh=np.maximum(sh,cv2.warpAffine(hz,M2,(ow,oh))-k*tanz-hz)
shadow=G(np.clip(sh/9,0,1),1.6)
rng=np.random.default_rng(480)
def fbm(s0,o=5):
    t=np.zeros((oh,ow),np.float32);a=1
    for i in range(o):
        g=rng.standard_normal((max(2,oh//int(s0/2**i))+3,max(2,ow//int(s0/2**i))+3)).astype(np.float32)
        t+=a*cv2.resize(g,(ow,oh),interpolation=cv2.INTER_CUBIC);a*=.5
    return t/1.6
n1=fbm(220); n2=fbm(40,4); grain=rng.standard_normal((oh,ow)).astype(np.float32)
c=lambda *v:np.array(v,np.float32)/255
def ramp(v,st):
    o=np.zeros(v.shape+(3,),np.float32)
    p=[s[0] for s in st]
    for k in range(3): o[...,k]=np.interp(v,p,[s[1][k] for s in st])
    return o
ev=El+n1*70
# the same island in four seasons; summer is the plain map.webp
R=lambda *v:[(e,c(*q)) for e,q in zip((0,120,420,800,1250,1750,2500,3300),v)]
SEASONS={'summer':dict(ramp=R((178,160,112),(160,146,96),(132,126,84),(116,106,74),(112,88,60),(116,98,82),(214,206,196),(246,242,236)),field=c(92,108,62),snow=0,key=c(255,232,190)*1.16,sky=c(92,104,132)*.62,wash=c(255,238,212),sea=1.,sun=c(214,140,74)),
'spring':dict(ramp=R((142,158,84),(118,146,72),(98,130,66),(98,116,66),(110,98,64),(128,116,100),(230,226,222),(250,250,250)),field=c(74,128,48),snow=2000,key=c(255,240,206)*1.18,sky=c(100,122,150)*.66,wash=c(250,246,224),sea=c(250,275,268),sun=c(214,170,110)),
'autumn':dict(ramp=R((168,146,88),(150,128,72),(134,106,60),(120,82,48),(108,74,48),(112,90,74),(208,198,190),(246,242,236)),field=c(128,100,46),snow=2500,key=c(255,214,158)*1.14,sky=c(96,92,120)*.60,wash=c(255,228,196),sea=c(250,240,232),sun=c(226,120,56)),
'winter':dict(ramp=R((126,124,102),(112,114,92),(104,104,88),(108,106,98),(120,116,112),(150,150,152),(236,240,246),(250,252,255)),field=c(84,96,74),snow=560,key=c(232,232,236)*1.10,sky=c(100,118,150)*.74,wash=c(232,240,255),sea=c(210,232,255),sun=c(130,130,140))}
for n0,k in (('spring',.50),('autumn',.34)):   # only part of the way from summer, so the land stays Sicily
    q,s0=SEASONS[n0],SEASONS['summer']; q['ramp']=[(e,v*k+u*(1-k)) for (e,v),(_,u) in zip(q['ramp'],s0['ramp'])]
for name,Q in SEASONS.items():
    base=ramp(ev,Q['ramp'])
    # grainland and scrub: small patchy fields, invention only
    patch=np.clip(n2*.5+.5,0,1)[...,None]; base=base*(1-.38*patch)+Q['field']*.38*patch
    if Q['snow']: s0=np.clip((El+n1*150+n2*110-Q['snow'])/420,0,1)[...,None]*(.55+.45*np.clip(nl[...,2:3]*1.5-.4,0,1)); base=base*(1-s0)+c(238,242,250)*1.05*s0
    key=Q['key']; sky=Q['sky']
    li=np.clip(lam,0,1.9)[...,None]
    lit=base*(key*(li**1.35)*(1-.72*shadow[...,None])+sky*.62)
    edge=np.exp(-Din/2.2)[...,None]; lit=lit*(1-.35*edge)+c(255,224,160)*.20*edge
    # the wine-dark sea
    bathy=np.clip(-G(E,3),0,3600)
    sea=ramp(bathy+n1*60,[(0,c(66,112,112)),(60,c(44,88,96)),(250,c(27,62,78)),(900,c(17,42,60)),(2000,c(12,29,46)),(3500,c(9,21,36))])
    ns=normals(np.minimum(E,0),2.2,3.5); sl=np.clip(ns@Lv,0,1)/Lv[2]; sea*=(.55+.45*sl)[...,None]
    sea*=(1+.07*n2+.05*n1)[...,None]
    # engraver's water lines hugging the coast
    for r,w,a in((4,.8,.40),(9,.75,.27),(15,.7,.19),(23,.7,.12),(33,.7,.07)):
        sea+=(np.exp(-((D-r-n2*1.2)/w)**2)*a)[...,None]*c(196,214,190)
    sea+=np.exp(-D/9)[...,None]*c(120,150,130)*.22
    # low sun on the water, from the west
    yy,xx=np.mgrid[0:oh,0:ow].astype(np.float32); 
    gl=np.exp(-(((xx/ow+.02)/.42)**2+((yy/oh-.12)/.5)**2))
    sea=sea*Q['sea']; sea+=gl[...,None]*Q['sun']*(.17+.05*np.clip(n2,-1,2))[...,None]
    img=sea*(1-A)+lit*A
    # land lifts off the water
    ds=G(cv2.warpAffine(land.astype(np.float32),np.float32([[1,0,9],[0,1,10]]),(ow,oh)),8)
    img*=(1-.50*ds[...,None]*(1-A))
    img*=(1+.022*grain)[...,None]
    v=np.clip(np.hypot((xx/ow-(PAD[0]+.50*FW)/W)/.50,(yy/oh-(PAD[1]+.46*FH)/H)/.56),0,1.6)
    img*=(1-.80*np.clip((v-.50)/.95,0,1)**1.15)[...,None]
    img*=Q['wash']
    img=np.clip(img*1.06,0,None); img=img*(1+.12*img)/(1+.22*img)
    out=(np.clip(img,0,1)**.93*255+.5).astype(np.uint8)
    Image.fromarray(out).save(os.path.join(ROOT,f"ui/look/art/{'map' if name=='summer' else 'map-'+name}.webp"),quality=80,method=5)
json.dump({'file':'map.webp','w':W,'h':H,'scale':S,'frame':[FW,FH],'pad':PAD,'box':box,'left':LEFT,'k':K,'credit':"Relief from AWS Terrain Tiles (SRTM, ETOPO1 and other public elevation data, via Mapzen). Today's coastline."},open(os.path.join(ROOT,'ui/look/art/map.json'),'w'),indent=1)
print(ow,oh,os.path.getsize(os.path.join(ROOT,'ui/look/art/map.webp'))//1024,'KB')

# ---- whose land ends where
import heapq
TOWNS={x['id']:(x['x'],x['y']) for x in json.load(open(os.path.join(ROOT,'scripts/look/towns.json')))}
q=4; gw,gh=FW*S//q,FH*S//q; sub=lambda a:cv2.resize(a[PAD[1]*S:(PAD[1]+FH)*S,PAD[0]*S:(PAD[0]+FW)*S],(gw,gh),interpolation=cv2.INTER_AREA)
e=sub(G(El,3)); gy,gx=np.gradient(e); ld=sub(cv2.dilate(land,np.ones((7,7))).astype(np.float32))>.3; cost=np.where(ld,1+np.hypot(gx,gy)/28+np.clip(e-250,0,None)/420,60.)
own=np.full((gh,gw),-1); dist=np.full((gh,gw),1e9); hq=[]; ids=list(TOWNS)
for i,k in enumerate(ids): a,b=int(TOWNS[k][1]*S/q),int(TOWNS[k][0]*S/q); a,b=min(a,gh-1),min(b,gw-1); yy2,xx2=np.where(ld); m_=np.argmin((yy2-a)**2+(xx2-b)**2); a,b=yy2[m_],xx2[m_]; dist[a,b]=0; own[a,b]=i; heapq.heappush(hq,(0,a,b))
while hq:
    d,a,b=heapq.heappop(hq)
    if d>dist[a,b]: continue
    for da,db,l0 in((1,0,1),(-1,0,1),(0,1,1),(0,-1,1),(1,1,1.41),(1,-1,1.41),(-1,1,1.41),(-1,-1,1.41)):
        i,j=a+da,b+db
        if 0<=i<gh and 0<=j<gw and d+l0*cost[i,j]<dist[i,j]: dist[i,j]=d+l0*cost[i,j]; own[i,j]=own[a,b]; heapq.heappush(hq,(dist[i,j],i,j))
sm=np.stack([G(cv2.resize((own==i).astype(np.float32),(gw*2,gh*2),interpolation=cv2.INTER_LINEAR),4) for i in range(len(ids))]); own=sm.argmax(0); R={}
for i,k in enumerate(ids):
    cs,_=cv2.findContours(np.pad((own==i).astype(np.uint8),1),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); R[k]=''.join('M'+'L'.join(f'{(p[0][0]-1)*q/2/S:.0f} {(p[0][1]-1)*q/2/S:.0f}' for p in cv2.approxPolyDP(c_,1.1,True))+'Z' for c_ in cs if cv2.contourArea(c_)>60)
json.dump(R,open(os.path.join(ROOT,'ui/look/art/regions.json'),'w'),indent=0)

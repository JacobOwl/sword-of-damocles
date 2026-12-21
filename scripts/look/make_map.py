"""The new game's lit relief map: ui/look/art/map.webp, in the same frame as ui/art/relief.json (802 x 494), three pixels to one.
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
K,LEFT,S,Z=260,70,3,10
COS=math.cos(math.radians(37.5)); W=round((box['e']-box['w'])*COS*K)+LEFT; H=round((box['n']-box['s'])*K)
def txy(lon,lat):
    r=math.radians(lat);n=2**Z
    return (lon+180)/360*n,(1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n
lon0=box['w']-LEFT/(COS*K); x0,y0=txy(lon0,box['n']); x1,y1=txy(box['e'],box['s'])
xs,ys=range(int(x0),int(x1)+1),range(int(y0),int(y1)+1)
def tile(t):
    x,y=t;f=f'{CACHE}/{Z}_{x}_{y}.png'
    if not os.path.exists(f): open(f,'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png',timeout=60).read())
    a=cv2.imread(f)[...,::-1].astype(np.float32); return a[...,0]*256+a[...,1]+a[...,2]/256-32768
with ThreadPoolExecutor(8) as e: T=dict(zip([(x,y) for x in xs for y in ys],e.map(tile,[(x,y) for x in xs for y in ys])))
M=np.vstack([np.hstack([T[x,y] for x in xs]) for y in ys])
ow,oh=W*S,H*S
lon=lon0+(np.arange(ow)+.5)/S/(COS*K); lat=np.radians(box['n']-(np.arange(oh)+.5)/S/K)
tx=((lon+180)/360*2**Z-xs[0])*256-.5; ty=((1-np.log(np.tan(lat)+1/np.cos(lat))/np.pi)/2*2**Z-ys[0])*256-.5
TX,TY=np.meshgrid(tx.astype(np.float32),ty.astype(np.float32))
E=cv2.remap(M,TX,TY,cv2.INTER_CUBIC)
G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
land=(G(E,1.0)>1.5).astype(np.uint8)
l,n=ndi.label(land); sz=ndi.sum(land,l,range(1,n+1)); land=np.isin(l,1+np.where(sz>110)[0]).astype(np.uint8)
l,n=ndi.label(1-land); sz=ndi.sum(1-land,l,range(1,n+1)); land[np.isin(l,1+np.where(sz<900)[0])]=1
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
for k in range(2,64,2):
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
base=ramp(ev,[(0,c(178,160,112)),(120,c(160,146,96)),(420,c(132,126,84)),(800,c(116,106,74)),(1250,c(112,88,60)),(1750,c(116,98,82)),(2500,c(214,206,196)),(3300,c(246,242,236))])
# grainland and scrub: small patchy fields, invention only
patch=np.clip(n2*.5+.5,0,1)[...,None]; base=base*(1-.38*patch)+c(92,108,62)*.38*patch
key=c(255,232,190)*1.16; sky=c(92,104,132)*.62
li=np.clip(lam,0,1.9)[...,None]
lit=base*(key*(li**1.35)*(1-.72*shadow[...,None])+sky*.62)
edge=np.exp(-Din/2.2)[...,None]; lit=lit*(1-.35*edge)+c(255,224,160)*.20*edge
# the wine-dark sea
bathy=np.clip(-G(E,3),0,3600)
sea=ramp(bathy+n1*60,[(0,c(66,112,112)),(60,c(44,88,96)),(250,c(27,62,78)),(900,c(17,42,60)),(2000,c(12,29,46)),(3500,c(9,21,36))])
ns=normals(np.minimum(E,0),2.2,3.5); sl=np.clip(ns@Lv,0,1)/Lv[2]; sea*=(.55+.45*sl)[...,None]
sea*=(1+.07*n2+.05*n1)[...,None]
# engraver's water lines hugging the coast
for r,w,a in((5,1.1,.42),(12,1.0,.28),(21,.9,.19),(33,.9,.12),(48,.9,.07)):
    sea+=(np.exp(-((D-r-n2*1.2)/w)**2)*a)[...,None]*c(196,214,190)
sea+=np.exp(-D/9)[...,None]*c(120,150,130)*.22
# low sun on the water, from the west
yy,xx=np.mgrid[0:oh,0:ow].astype(np.float32); 
gl=np.exp(-(((xx/ow+.02)/.42)**2+((yy/oh-.12)/.5)**2))
sea+=gl[...,None]*c(214,140,74)*(.17+.05*np.clip(n2,-1,2))[...,None]
img=sea*(1-A)+lit*A
# land lifts off the water
ds=G(cv2.warpAffine(land.astype(np.float32),np.float32([[1,0,9],[0,1,10]]),(ow,oh)),8)
img*=(1-.50*ds[...,None]*(1-A))
img*=(1+.022*grain)[...,None]
v=np.clip(np.hypot((xx/ow-.5)/.72,(yy/oh-.48)/.70),0,1.4)
img*=(1-.50*np.clip(v-.55,0,1)**1.4*1.5)[...,None]
img=np.clip(img*1.06,0,None); img=img*(1+.12*img)/(1+.22*img)
out=(np.clip(img,0,1)**.93*255+.5).astype(np.uint8)
Image.fromarray(out).save(os.path.join(ROOT,'ui/look/art/map.webp'),quality=80,method=5)
json.dump({'file':'map.webp','w':W,'h':H,'scale':S,'box':box,'left':LEFT,'k':K,'credit':"Relief from AWS Terrain Tiles (SRTM, ETOPO1 and other public elevation data, via Mapzen). Today's coastline."},open(os.path.join(ROOT,'ui/look/art/map.json'),'w'),indent=1)
print(ow,oh,os.path.getsize(os.path.join(ROOT,'ui/look/art/map.webp'))//1024,'KB')

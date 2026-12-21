"""The sword: a Greek xiphos, rendered from a height field. Our own drawing (invention), shaped after the type. ui/look/art/sword.webp, 420 x 1260, transparent."""
import os,numpy as np,cv2
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
W,H=840,2520; cx=W/2
y,x=np.mgrid[0:H,0:W].astype(np.float32); ax=np.abs(x-cx)
G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
rng=np.random.default_rng(5)
ramp=lambda v,p,q:np.interp(v,p,q).astype(np.float32)
Y=np.arange(H,dtype=np.float32)
# blade: leaf shape, y 760..2470
t=np.clip((Y-760)/(2470-760),0,1)
from numpy import interp
half=interp(t,[0,.06,.22,.42,.62,.78,.88,.95,.985,1],[70,66,57,60,80,88,74,44,17,0]); half=cv2.GaussianBlur(half.astype(np.float32).reshape(-1,1),(1,0) if False else (1,81),0).ravel()
half[Y>2470]=0; half*=np.clip((2474-Y)/6,0,1)
hb=half[:,None]; u=np.clip(ax/np.maximum(hb,1),0,2)
blade=(ax<hb)&(y>740)
rib=np.exp(-(ax/9)**2)*9+np.exp(-((ax-21)/4)**2)*-2.2
hh=(1-u)*30+rib; hh=np.where(u>.86,(1-u)*30*1.0-(u-.86)*30,hh)
Hm=np.where(blade,hh,0)
mat=np.zeros((H,W),np.uint8); mat[blade]=1
def add(mask,h,m):
    global Hm; Hm=np.where(mask,h,Hm); mat[mask]=m
# guard: broad curved cross, ivory between gold plates
gy=690; gw=236
gc=gy+ (ax/gw)**2*-26
gt=interp(np.arange(W)*0+0,[0],[0])
th=54*(1-.38*(ax/gw)**2)
g=(np.abs(y-gc)<th)&(ax<gw)
add(g,34*np.sqrt(np.clip(1-((y-gc)/th)**2,0,1))+10,2)
for o in(-1,1):
    e=np.abs(y-(gc+o*th*.86))<9; add(e&(ax<gw),30+8*np.sqrt(np.clip(1-((y-(gc+o*th*.86))/9)**2,0,1)),2)
for s in(-1,1):
    r=np.hypot(x-(cx+s*(gw-4)),y-(gy-26)); add(r<40,np.sqrt(np.clip(40**2-r**2,0,None))*.9+8,2)
    add(r<17,np.sqrt(np.clip(17**2-r**2,0,None))*.9+34,4)
# mouth of the blade in the guard: gold tongue
tg=((ax/86)**2+((y-735)/62)**2<1)&(y>720); add(tg,24*np.sqrt(np.clip(1-(ax/86)**2-((y-735)/62)**2,0,1))+14,2)
# grip: ivory with swelling and grooves, y 300..640
v=np.clip((y-300)/340,0,1); gr=52+15*np.clip(np.sin(v*np.pi),0,1)**1.3
m=(ax<gr)&(y>290)&(y<645); add(m,gr*.75*np.sqrt(np.clip(1-(ax/gr)**2,0,1))-3.2*np.abs(np.sin((y-300)/340*np.pi*9))**.35*0-2.6*(np.cos((y-300)/340*np.pi*18)>.8),3)
for yy in(300,470,640):
    b=(np.abs(y-yy)<17)&(ax<72); add(b,54*np.sqrt(np.clip(1-(ax/72)**2,0,1))+7*np.sqrt(np.clip(1-((y-yy)/17)**2,0,1)),2)
# pommel: gold disc-bulb with a garnet and a ring for the hair
r=np.hypot((x-cx)/1.12,y-205); add(r<92,np.sqrt(np.clip(92**2-r**2,0,None))*.62,2)
rr=np.abs(r-66); add(rr<6,58+4*np.sqrt(np.clip(1-(rr/6)**2,0,1)),2)
r=np.hypot(x-cx,y-205); add(r<34,50+np.sqrt(np.clip(34**2-r**2,0,None))*.7,4)
r=np.hypot(x-cx,y-78); q=np.abs(r-34); add(q<11,11*np.sqrt(np.clip(1-(q/11)**2,0,1))+20,2)
hs=Hm.copy()
fine=rng.standard_normal((H,W)).astype(np.float32)
brush=cv2.GaussianBlur(fine,(0,0),sigmaX=.8,sigmaY=26)*7
ham=G(fine,7)*60*.35
det=np.where(mat==1,brush*.35+G(fine,14)*20*.25,np.where(mat==2,ham*.35,0))
hs=G(hs,1.3)+det
gx=cv2.Sobel(hs,cv2.CV_32F,1,0,ksize=3)/8;gyy=cv2.Sobel(hs,cv2.CV_32F,0,1,ksize=3)/8
n=np.dstack([-gx,-gyy,np.ones_like(hs)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
# environment: dark hall, one lamp strip upper left, ember right, cold window low
R=np.dstack([2*n[...,2]*n[...,0],2*n[...,2]*n[...,1],2*n[...,2]**2-1])
def lobe(d,p): d=np.array(d,np.float32);d/=np.linalg.norm(d);return np.clip(R@d,0,1)**p
lamp=lobe([-.75,-.35,.56],7)*1.5+lobe([-.55,-.25,.8],40)*2.0+lobe([-.95,.1,.2],9)*.6
broad=lobe([-.25,-.35,.90],2.2)
ember=lobe([.9,.05,.35],8); cold=lobe([.15,.5,.85],5)*.5+lobe([.35,-.2,.9],14)*.35
C=np.array
env=broad[...,None]*C([.62,.52,.40])*.62+lamp[...,None]*C([1.0,.86,.64])+ember[...,None]*C([1.0,.27,.13])*.75+cold[...,None]*C([.50,.62,.78])
ndl=np.clip(n@(C([-.6,-.45,.66])/1.0),0,1)
f0={1:C([.80,.82,.84]),2:C([1.0,.70,.30])}
out=np.zeros((H,W,3))
stain=np.clip(G(fine,30)*30*.5+.5,0,1)[...,None]; pit=np.clip(G(fine,2.2)*5-1.1,0,1)[...,None]
m1=(mat==1)[...,None]; out=np.where(m1,env*f0[1]*(1-.22*stain)*(1-.45*pit)+.035,out)
m2=(mat==2)[...,None]; out=np.where(m2,env*f0[2]*1.12*(1-.22*stain)+C([.12,.065,.018]),out)
streak=G(cv2.GaussianBlur(fine,(0,0),sigmaX=1.5,sigmaY=60),.5)*12
m3=(mat==3)[...,None]; out=np.where(m3,C([.86,.74,.55])*(ndl[...,None]**1.1*1.05+.10)*(1+.10*streak[...,None])+env*.10,out)
m4=(mat==4)[...,None]; out=np.where(m4,C([.42,.02,.03])*(ndl[...,None]*1.2+.25)+lobe([-.55,-.25,.8],60)[...,None]*C([1.,.8,.7])*1.4+ember[...,None]*C([.6,.05,.03]),out)
# contact shade where parts meet
occ=G(np.maximum(cv2.dilate(Hm,np.ones((41,41)))-Hm-14,0),9)/60; out*=(1-np.clip(occ,0,.62))[...,None]
edge=(np.abs(u-.93)<.05)&blade; out+=(G(edge,1.5)*.20)[...,None]*C([1,.93,.8])
out=out*(1+.1*out)/(1+.32*out)*1.12; out=np.clip(out,0,1)**.94
a=G((mat>0)*1.0,.9)
im=Image.fromarray((np.dstack([np.clip(out,0,1),np.clip(a,0,1)])*255).astype(np.uint8),'RGBA').resize((420,1260),Image.LANCZOS)
im.save(os.path.join(ROOT,'ui/look/art/sword.webp'),quality=88,method=5)

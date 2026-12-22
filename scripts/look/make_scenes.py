"""Scene pictures: cropped old-master paintings and real objects from the Met's Open Access set, graded to one lamp. ui/look/art/scenes/<id>.webp, about 960 px.
Run: python3 scripts/look/make_scenes.py [id ...]"""
import os,sys,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from cut_heads import load
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); OUT=os.path.join(ROOT,'ui/look/art/scenes'); os.makedirs(OUT,exist_ok=True)
# (harvest, fire and street are made by make_battles.py)
# id: (met object, centre x, centre y, width as a share of the picture, brightness, shape as width over height)
P={'lyre':(247009,.52,.50,.74,.82,.95),'assembly':(437330,.56,.52,.76,1.5,1.1),'dagger':(437286,.42,.36,.90,1.35,1.0),
'gate':(437479,.50,.78,.96,1.5,1.15),'siege':(437795,.60,.62,.80,1.12,1.0),'hilltown':(436553,.48,.52,.80,1.0,1.05),
'sickness':(254801,.635,.40,.415,.8,1.0),'temple':(438949,.50,.42,.96,1.0,.95),
'wedding':(437268,.52,.42,.92,1.05,1.05),'walls':(436455,.56,.45,.90,1.1,.95),'herald':(437788,.50,.50,.92,1.15,.9),
'storm':(438950,.52,.52,.74,1.9,1.1),'camp':(437327,.52,.42,.94,1.2,.95),
'battle':(437794,.40,.48,.80,1.25,1.0),'riot':(437329,.46,.60,.72,1.4,1.1),'trial':(436105,.70,.60,.52,1.35,1.0),'sack':(438559,.52,.50,.80,1.1,1.05),'isle':(435683,.50,.50,.66,1.35,1.1)}
# things the painter got centuries wrong, painted out: polygons in the finished picture's pixels
RETOUCH={'siege':[[(171,300),(177,294),(184,300),(187,345),(170,345)],[(197,286),(203,272),(210,274),(214,300),(222,318),(221,341),(192,341),(193,312)]]}   # two church towers on the skyline
def lamp(im,gain=1.,cx=.42,cy=.40,warm=1.,edge=1.):
    h,w=im.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32); x=x/w; y=y/h
    f=im.astype(np.float32)/255; L=(f@np.array([.114,.587,.299],np.float32))[...,None]
    f=L+(f-L)*.86; f=f*gain; f=f/(1+.28*f)*1.18                       # lift, then roll off
    f=np.clip(f,0,1); f=f*f*(3-2*f)*.45+f*.55                          # a firmer curve
    r=np.hypot((x-cx)/.78,(y-cy)/.80); v=np.clip(1.12-.80*edge*np.clip(r-.22,0,1.3)**1.25,.05,1.2)[...,None]
    t=np.array([.80,.95,1.10],np.float32)*warm+(1-warm); return np.clip(f*v*t+np.array([.010,.012,.018]),0,1)
def painting(i):
    m,cx,cy,wf,g,ar=P[i]; W=int(960*min(1,ar)); W=max(W,840); H=int(W/ar); W,H=(960,int(960/ar)) if ar>=1 else (840,int(840/ar)); im=load(m); h,w=im.shape[:2]; cw=wf*w; ch=cw*H/W
    if ch>h*.97: ch=h*.97; cw=ch*W/H
    x0=np.clip(cx*w-cw/2,w*.015,w*.985-cw); y0=np.clip(cy*h-ch/2,h*.015,h*.985-ch)
    c=im[int(y0):int(y0+ch),int(x0):int(x0+cw)]; return lamp(cv2.resize(c,(W,H),interpolation=cv2.INTER_AREA),g)
def job(i):
    o=painting(i)
    if i in RETOUCH:
        u=(o*255+.5).astype(np.uint8); k=np.zeros(u.shape[:2],np.uint8)
        for q in RETOUCH[i]: cv2.fillPoly(k,[np.array(q,np.int32)],255)
        o=cv2.inpaint(u,k,7,cv2.INPAINT_TELEA).astype(np.float32)/255
    Image.fromarray((o[...,::-1]*255+.5).astype(np.uint8)).save(f'{OUT}/{i}.webp',quality=70,method=4)
if __name__=='__main__':
    ids=sys.argv[1:] or list(P)
    with ProcessPoolExecutor(4) as e: list(e.map(job,ids))

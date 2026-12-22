"""Small painter's kit shared by the scene scripts: cut a photographed object off its ground, place it, and glow light."""
import os,numpy as np,cv2
from PIL import Image
from cut_heads import load
A=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'ui/look/art')
G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
C=lambda *v:np.array(v,np.float32)
rgb=lambda m:load(m)[...,::-1].astype(np.float32)/255
def grid(w,h): y,x=np.mgrid[0:h,0:w].astype(np.float32); return x,y
def glow(x,y,cx,cy,rx,ry,p=2.): return np.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2)**(p/2))[...,None]
def pic(p,k=None):
    im=Image.open(p).convert('RGBA'); im=np.asarray(im).astype(np.float32)/255; return im[...,:3],im[...,3]
def put(b,im,a,cx,top,w,flip=False,blur=0,shadow=None):
    """paste im (alpha a) w wide, centred on cx; shadow=(dx,dy,soft,dark)"""
    H,W=b.shape[:2]; h=int(im.shape[0]*w/im.shape[1]); w=int(w); im=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA); a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)
    if flip: im=im[:,::-1];a=a[:,::-1]
    if blur: im=G(im,blur);a=G(a,blur)
    if shadow:
        dx,dy,s,d=shadow; f=np.zeros((H,W),np.float32); _blit(f,a,int(cx-w/2+dx),int(top+dy)); b*=(1-d*np.clip(G(f,s),0,1))[...,None]
    f=np.zeros((H,W),np.float32); g=np.zeros_like(b); _blit(f,a,int(cx-w/2),int(top)); _blit(g,im,int(cx-w/2),int(top)); f=f[...,None]; b[:]=b*(1-f)+g*f; return b
def _blit(dst,src,X,Y):
    H,W=dst.shape[:2]; h,w=src.shape[:2]; x0,y0,x1,y1=max(0,X),max(0,Y),min(W,X+w),min(H,Y+h)
    if x1>x0 and y1>y0: dst[y0:y1,x0:x1]=src[y0-Y:y1-Y,x0-X:x1-X]
def cutlight(m,size=1000,pale=.45,tight=0):
    """an object on a plain pale studio ground"""
    f=rgb(m); k=size/max(f.shape[:2]); f=cv2.resize(f,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); h,w=f.shape[:2]
    g=np.full((h,w),cv2.GC_PR_FGD,np.uint8); e=max(6,w//50); g[:e]=0;g[-e:]=0;g[:,:e]=0;g[:,-e:]=0
    sat=f.max(2)-f.min(2); sd=np.sqrt(np.maximum(cv2.blur(f[...,1]**2,(7,7))-cv2.blur(f[...,1],(7,7))**2,0)); g[(sat<.09)&(sd<.016)&(f.mean(2)>pale)]=0
    cv2.grabCut((f*255).astype(np.uint8),g,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK); a=((g==1)|(g==3)).astype(np.uint8); a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((5,5)))
    n,l,st,_=cv2.connectedComponentsWithStats(a); a=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
    if tight: a=cv2.erode(a,np.ones((3,3)),iterations=tight)
    ys,xs=np.where(a); s=np.s_[ys.min():ys.max()+1,xs.min():xs.max()+1]; return f[s],G(a,1.)[s]
def finish(b,seed=1,vig=.75,gamma=.92):
    H,W=b.shape[:2]; x,y=grid(W,H); v=np.hypot((x/W-.5)/.70,(y/H-.5)/.72); b=b*(1-vig*np.clip(v-.5,0,1)**1.3)[...,None]
    b=b*(1+.03*np.random.default_rng(seed).standard_normal((H,W,1)).astype(np.float32)); b=b*(1+.15*b)/(1+.30*b)*1.12
    return Image.fromarray((np.clip(b,0,1)**gamma*255).astype(np.uint8))

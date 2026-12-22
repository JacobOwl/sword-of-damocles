"""Bronze relief emblems for the seats and skills: ui/look/art/emblems/<id>.webp, 160 px, transparent. Drawn by script: invention.
Run: python3 scripts/look/make_emblems.py   (calls icons.cjs for the drawings)"""
import os,subprocess,tempfile
from kit import *
from metal import shade
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=A+'/emblems'; os.makedirs(OUT,exist_ok=True); tmp=tempfile.mkdtemp(); subprocess.run(['node',HERE+'/icons.cjs',tmp],check=True)
N=384; x,y=grid(N,N); d=np.hypot(x-N/2+.5,y-N/2+.5); R=N/2-8
for f in sorted(os.listdir(tmp)):
    m=cv2.imread(f'{tmp}/{f}',0)/255.; on=(m>.5).astype(np.uint8); t=cv2.distanceTransform(on,cv2.DIST_L2,5)
    rel=np.sqrt(np.clip(1-(1-np.clip(t/13,0,1))**2,0,1))*15                                   # a rounded relief
    disc=np.where(d<R,6*np.sqrt(np.clip(1-(d/R)**2,0,1)),0); rim=np.clip(1-((d-R+13)/12)**2,0,1)**.5*17; bead=np.zeros_like(d); th=np.arctan2(y-N/2,x-N/2); k=np.round(th/(2*np.pi)*64)/64*2*np.pi
    bead=np.clip(1-(np.hypot(x-N/2-(R-32)*np.cos(k),y-N/2-(R-32)*np.sin(k))/6)**2,0,1)**.5*6
    h=(disc+rel+rim+bead).astype(np.float32); mat=np.where(d<R,1,0).astype(np.uint8); mat[(on==1)&(d<R)]=2; mat[rim>1]=2; mat[bead>1]=2
    o=shade(h,mat,['bronze','gold'],rough=.55); pit=np.clip((G(h,9)-h)/9,0,1)[...,None]; field=((mat==1)[...,None])*1.; g=G(np.random.default_rng(5).standard_normal((N,N)),7)[...,None]*12
    o=o*(1-.45*pit); o=o*(1-field*.62)+field*C(.02,.045,.034)*np.clip(1+g,0,2); a=np.clip(R-d,0,1)
    Image.fromarray((np.dstack([np.clip(o,0,1),a])*255).astype(np.uint8),'RGBA').resize((160,160),Image.LANCZOS).save(f'{OUT}/{f[:-4]}.webp',quality=88,method=5)

"""Ships on painted seas: warship (Kensett's sunset) and grainship (Courbet's storm). ui/look/art/scenes. Run: python3 scripts/look/make_ships.py [id ...]"""
import sys
from ships import *
from make_scenes import lamp
def sea(m,cx,cy,wf,w,h):
    im=rgb(m); H,W=im.shape[:2]; cw=wf*W; ch=cw*h/w
    if ch>H*.96: ch=H*.96; cw=ch*w/h
    x0=np.clip(cx*W-cw/2,W*.02,W*.98-cw); y0=np.clip(cy*H-ch/2,H*.02,H*.98-ch); return cv2.resize(im[int(y0):int(y0+ch),int(x0):int(x0+cw)],(w,h),interpolation=cv2.INTER_AREA)
def fin(b,g,**k): return Image.fromarray((np.clip(lamp(b[...,::-1]*255,g,**k),0,1)[...,::-1]*255+.5).astype(np.uint8))
def warship_():
    W,H=960,900; b=sea(11325,.5,.52,.72,W,H)[...,:]**1.25; hz=(.55,.36,.16)
    for cx,wy,w,z,n in((770,655,190,.62,5),(150,662,240,.55,6),(610,650,110,.75,7)): b=place(b,warship(n!=5,seed=n),cx,wy,w,z,hz,refl=.35)
    b=place(b,warship(True,(.62,.40,.21),seed=2),480,752,880,.04,hz,(1.15,.95,.75),refl=.75,foam=.35); return fin(oil(b,3),1.12,cx=.5,cy=.48)
def grainship_():
    W,H=960,900; b=sea(436021,.52,.52,.66,W,H)**1.05
    b=place(b,merchant((.56,.49,.37)),470,712,800,.10,(.25,.27,.24),(.95,.95,.9),-6.,refl=.25,rip=.6,foam=.9,seed=4); b=place(b,merchant(),835,640,190,.5,(.22,.24,.22),(.8,.8,.8),5.,refl=.2,foam=.5); return fin(oil(b,3),1.5,cx=.48,cy=.45)
if __name__=='__main__':
    for n in sys.argv[1:] or('warship','grainship'): globals()[n+'_']().save(f'{A}/scenes/{n}.webp',quality=76,method=5)

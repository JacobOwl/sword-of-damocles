import sys,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
from cut_heads import *
from PIL import Image
# eye-line tweak per head: zoom, dy (fraction)
T={'aristus':(1.12,0,0),'argeius':(1.22,-.02,.02),'marsyas':(1.22,-.03,0),'menes':(1.08,0,0),'bodostor':(1.1,0,0),'philoxenus':(1.05,0,0),'damocles':(1.07,0,0),'philistus':(1.22,.0,-.03),'heloris':(1.16,0,0),'leptines':(1.12,.0,.02),'theodorus':(1.18,.06,0),'aristotle':(1.1,0,0),'biton':(1.06,0,0),
'archylus':(1.1,0,0),'damon':(1.08,0,0),'crinippus':(1.06,0,0),'telines':(1.22,.02,.0),'dexippus':(1.05,0,0),'himilcon':(1.2,0,.03),'magon':(1.1,0,0),'hanno':(1.05,0,0),'thearides':(1.0,0,0)}
FADE={'aristus':.86,'argeius':.86,'marsyas':.80,'menes':.80,'bodostor':.80,'philoxenus':.80,'damocles':.84,'philistus':.80,'heloris':.80,'theodorus':.86,'aristotle':.80,'biton':.86,'archylus':.80,'damon':.80,'crinippus':.80,'telines':.77,'dexippus':.76,'magon':.84,'himilcon':.88,'hanno':.86}
# Each man is cut from his own stone, so he can be told apart at the size of a thumbnail. All of these were worked in antiquity.
# name: colour (RGB), how much of the photo's own colour is kept, lightness, polish
STONE={'marble':((1.0,.985,.96),.18,1.10,.10),'honey':((1.0,.83,.58),.3,.98,.05),'clay':((1.0,.63,.43),.3,.92,0),'grey':((.76,.84,.95),.15,.84,.14),
'basalt':((.74,.77,.80),.1,.50,1.0),'red':((.86,.43,.34),.2,.70,.35),'ochre':((1.0,.78,.42),.25,.90,.14),'porphyry':((.72,.47,.57),.15,.64,.5),'chalk':((.98,.93,.80),.25,1.04,0),'serpentine':((.62,.70,.56),.1,.76,.4)}
MAN={'aristus':'serpentine','leptines':'marble','philistus':'grey','damon':'clay','hipparinus':'honey','archylus':'red','timocrates':'basalt','polyxenus':'basalt','heloris':'chalk','thearides':'clay','theodorus':'marble','andron':'grey','aristotle':'ochre','biton':'porphyry',
'crinippus':'red','telines':'chalk','zoippus':'basalt','dexippus':'marble','arcesilaus':'grey','argeius':'clay','exaenetus':'honey','antisthenes':'red','menes':'ochre','pharacidas':'basalt','marsyas':'porphyry','philoxenus':'honey','magius':'marble','eucles':'grey','bodostor':'clay','telesides':'ochre'}
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../ui/look/art/men')
def lum(x): return x@np.array([.114,.587,.299],np.float32)
def light(i,mood='base'):
    mid,*r=C[i]; c,af,a,fy=cut(load(mid),*r,hard=i in('thearides','himilcon','hanno','bodostor','argeius','menes','marsyas','telesides','aristomache','pharacidas','damocles'),outline=OUTLINE.get(mid))
    if i=='telines': 
        af[int(N*.79):]=0; a[int(N*.79):]=0
    if i in T:
        z,dx,dy=T[i]; M=np.float32([[z,0,N/2*(1-z)+dx*N],[0,z,N*.45*(1-z)+dy*N]])
        c=cv2.warpAffine(c,M,(N,N),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);af=cv2.warpAffine(af,M,(N,N));a=(af>.5).astype(np.uint8)
    c=np.clip(c,0,1)
    L=lum(c); s=a>0
    # normalise exposure: median L -> .5
    lo,med,hi=np.percentile(L[s],[2,50,98])
    bronze=i=='you'
    g=np.log(.46 if not bronze else .27)/np.log(max(med,.02))
    # height field: dome plus photo detail
    d=cv2.distanceTransform(np.pad(a,((0,60),(0,0)),mode='edge'),cv2.DIST_L2,5)[:N]
    R=N*.22; t=np.clip(d/R,0,1); dome=np.sqrt(np.clip(1-(1-t)**2,0,1))*R
    dome=cv2.GaussianBlur(dome.astype(np.float32),(0,0),9)
    det=cv2.GaussianBlur(L,(0,0),2.0)*12+cv2.GaussianBlur(L,(0,0),7)*26
    h=dome+det
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8
    n=np.dstack([-gx,-gy,np.full_like(h,.9)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
    def lam(v,wrap=0.): v=np.array(v,np.float32);v/=np.linalg.norm(v); return np.clip((n@v+wrap)/(1+wrap),0,1)
    key=lam([-.62,-.52,.62],.12); rim=lam([.95,-.12,-.05])**1.5; fill=lam([.3,.5,.8],.4)
    # stone: desaturate a bit toward warm marble, keep stains
    alb=np.clip(c,0,1)**g
    La=lum(alb)[...,None]
    sat=.62 if not bronze else .8
    alb=La+(alb-La)*sat
    st=STONE.get(MAN.get(i,''))
    if st:
        tint=np.array(st[0][::-1],np.float32); alb=La*(tint+(1-tint)*np.clip(La-.75,0,1)*.6)*(1-st[1])+alb*st[1]; alb*=st[2]
        # the stone's own grain: clouds in all of them, white flecks in porphyry, veins in the grey and the red
        rs=np.random.RandomState(sum(map(ord,i))); no=lambda s: (lambda q:(q-q.mean())/q.std())(cv2.resize(cv2.GaussianBlur(rs.randn(N//4,N//4).astype(np.float32),(0,0),s/4),(N,N),interpolation=cv2.INTER_CUBIC))
        kind=MAN[i]; cl=no(26)[...,None]; alb*=1+cl*np.array([-.05,.0,.03],np.float32)*(1.6 if kind in('ochre','honey','red') else 1)+cl*.03
        if kind=='porphyry': fl=np.clip(no(2.2)-1.75,0,1)[...,None]; alb=alb*(1-fl*.5)+fl*.5*np.array([.62,.60,.66],np.float32)
        if kind in('grey','red','basalt'): v=np.exp(-(np.abs(no(30)+no(9)*.35)/.05)**2)[...,None]; q=.22 if kind!='grey' else .09; alb=alb*(1-v*q)+v*q*np.array([.72,.74,.78],np.float32)*(.6 if kind!='grey' else 1.)
    # local contrast for crisp chisel marks
    bl=cv2.GaussianBlur(alb,(0,0),14); alb=np.clip(alb+(alb-bl)*.4+(alb-cv2.GaussianBlur(alb,(0,0),1.6))*.5,0,1.2)
    K=np.array([.74,.90,1.05],np.float32)*1.95    # lamp, BGR
    F=np.array([.44,.33,.27],np.float32)*.55     # cold room
    Rm=np.array([.16,.30,1.0],np.float32)*1.5     # ember from behind right
    out=alb*(key[...,None]**1.25*K+fill[...,None]*F)+ (alb*.7+.12)*rim[...,None]*Rm*.75
    if bronze:
        out=out*np.array([.95,1.06,1.0]); sp=np.clip(key-.55,0,1)**2*np.clip(L-.3,0,1)*5
        out+=sp[...,None]*np.array([.6,.85,1.])*.7
    if st and st[3]:   # a polished stone catches the lamp
        sp=np.clip(key-.62,0,1)**3*22*np.clip(.35+(L-cv2.GaussianBlur(L,(0,0),9))*4,0,1.2); out+=(cv2.GaussianBlur(sp,(0,0),1.5)*st[3])[...,None]*np.array([.62,.84,1.],np.float32)*.55
    # top light falloff
    y=np.linspace(0,1,N)[:,None]; out*=(1.06-.42*np.clip(y-.45,0,1)*1.6)[...,None]
    # film curve
    out=np.clip(out,0,None); out=out*(1+out*.10)/(1+out*.42); out=np.clip(out*1.13-.012,0,1)
    f=FADE.get(i,.93); w=.13
    fd=np.clip((f+w*.4-y)/w,0,1); fd=fd*fd*(3-2*fd)
    out*=(0.12+.88*fd)[...,None]
    al=af*np.clip((f+w*1.0-y)/w,0,1)**1
    rgba=np.dstack([out[...,::-1],al]); 
    return (np.clip(rgba,0,1)*255+.5).astype(np.uint8)
def job(i):
    o=light(i); Image.fromarray(o,'RGBA').resize((512,512),Image.LANCZOS).save(f'{OUT}/{i}.webp',quality=84,method=5); return i
if __name__=='__main__':
    ids=sys.argv[1:] or list(C)
    with ProcessPoolExecutor(4) as e: list(e.map(job,ids))
    if os.environ.get('SHEET'):
        k7=-(-len(ids)//7); S=Image.new('RGB',(7*280,k7*280),(22,18,16)); yy,xx=np.mgrid[0:280,0:280]
        B=Image.fromarray((np.exp(-(((xx-110)/120)**2+((yy-110)/120)**2))[...,None]*np.array([46,30,18])+np.array([12,10,11])).astype(np.uint8))
        for k,i in enumerate(ids):
            im=Image.open(f'{OUT}/{i}.webp').resize((280,280)); S.paste(B,(k%7*280,k//7*280)); S.paste(im,(k%7*280,k//7*280),im)
        S.save(os.environ['SHEET'],quality=90)

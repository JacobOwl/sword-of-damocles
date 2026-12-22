"""Scenes built from real objects (Met Open Access) and a few modelled ones: coins, arms, mask, palm, dice. ui/look/art/scenes, 960 x 900.
Run: python3 scripts/look/make_props.py [id ...]"""
import sys
from kit import *
W,H=960,900; x,y=grid(W,H); rng=np.random.default_rng(7)
def table(g=1.):
    w=np.asarray(Image.open(A+'/wood.webp').convert('RGB')).astype(np.float32)/255; w=np.tile(w,(4,4,1))[:H,:W]; return w*g
def spin(im,a,t):
    h,w=a.shape; s=max(h,w); M=cv2.getRotationMatrix2D((w/2,h/2),t,1.); M[:,2]+=[(s-w)/2,(s-h)/2]; f=lambda q:cv2.warpAffine(q,M,(s,s),flags=cv2.INTER_AREA); return f(im),f(a)
def coins():
    b=table(1.9)*(.10+glow(x,y,400,400,430,400)*C(1.05,.85,.58)*1.15)
    kinds=[cutlight(m,700) for m in (253072,253073,253074,247144)]; s=cutlight(255258,700,.6); silver=((s[0]@C(.3,.59,.11))[...,None]*C(1.75,1.72,1.66)+.03,s[1]); kinds+=[silver]*3
    spots=[(rng.normal(480,190),rng.normal(450,165)) for _ in range(46)]; spots.sort(key=lambda p:-np.hypot(p[0]-480,p[1]-450))
    for i,(cx,cy) in enumerate(spots):
        last=i>=len(spots)-1; k=kinds[1] if last else kinds[rng.integers(len(kinds))]; t=rng.uniform(-18,18) if last else rng.uniform(0,360); w=300 if last else 205*rng.uniform(.86,1.08); im,a=spin(*k,t)
        L=.16+1.08*np.exp(-(((cx-400)/330)**2+((cy-400)/330)**2)); im=np.clip(im,0,1)**1.45*C(1.12,.98,.80)*(L*1.25)
        b=put(b,im,a,cx,cy-w/2,w,shadow=(9,13,9,.80))
    return b
def arms():
    b=np.zeros((H,W,3),np.float32)+C(.028,.024,.024)+glow(x,y,520,330,470,400)*C(.20,.115,.06)+glow(x,y,900,250,260,420)*C(.20,.035,.015)
    for i in range(9):   # spear shafts against the wall
        x0=70+i*103+rng.uniform(-18,18); lean=rng.uniform(-.06,.06); d=np.abs(x-x0-(y-450)*lean); f=np.clip(8-d,0,1)[...,None]; b=b*(1-f)+f*C(.20,.115,.055)*np.clip(1-((x-x0-(y-450)*lean+3)/9)**2,.1,1)[...,None]*(.3+.9*glow(x,y,430,280,420,420))
        tip=30+rng.uniform(0,70); u=(y-tip+50)/120; hw=17*np.sin(np.clip(u,0,1)*np.pi)**.8; dd=x-x0-(y-450)*lean; f=np.clip(hw-np.abs(dd),0,1)[...,None]; b=b*(1-f)+f*(C(.62,.44,.26) if i%2 else C(.45,.35,.24))*np.where(dd<0,1.,.35)[...,None]*(.25+.9*glow(x,y,430,200,420,420))
    b[770:]=table(1.5)[770:]*(.12+glow(x,y,430,800,430,170)*C(1,.8,.5))[770:]
    for m,cx,top,w,g,fl in ((257638,215,330,330,1.25,False),(257635,765,250,370,1.5,True),(257637,480,330,500,1.7,False)):
        im,a=cutlight(m,1200,.42,1); rod=((im.max(2)-im.min(2))<.075)&(im.mean(2)>.42); a=a*(1-G(cv2.dilate(rod.astype(np.uint8),np.ones((5,5))),1)); im=np.clip(im,0,1)**1.25*C(1.12,.94,.74)*g; h=int(im.shape[0]*w/im.shape[1]); hh,ww=im.shape[:2]; im=im*(np.linspace(1.25,.55,ww)[None,:,None] if not fl else np.linspace(.55,1.25,ww)[None,:,None])
        b=put(b,im,a,cx,top,w,fl,shadow=(22,16,22,.85))
    return b
def mask():
    b=np.zeros((H,W,3),np.float32)+C(.022,.018,.02)+glow(x,y,560,420,430,430)*C(.30,.040,.028)
    im,a=cutlight(248389,1100,.5); im=np.clip(im,0,1)**1.5*C(1.18,.93,.66)*1.45; h,w=im.shape[:2]; im*=np.linspace(1.2,.42,w)[None,:,None]*np.linspace(.92,1.05,h)[:,None,None]
    return put(b,im,a,470,70,520,shadow=(95,40,38,.92))
def palm():
    b=np.zeros((H,W,3),np.float32)+C(.030,.016,.034)+glow(x,y,480,330,470,430)*C(.20,.055,.20)
    fold=(np.sin(x/34+np.sin(y/170)*1.4)*.5+.5)**2; b*=(.45+.85*fold)[...,None]
    for m,cx,top,w in (('hanno',235,215,560),('magon',735,205,560),('himilcon',480,250,760)):
        im,a=pic(f'{A}/men/{m}.webp'); b=put(b,im*(1.15 if m=='himilcon' else .62)*C(1,.93,1.03),np.clip(a*1.1,0,1),cx,top,w,shadow=(10,20,30,.8))
    return b
def dice():
    from itertools import product
    def rot(a,bb,c):
        ca,sa,cb,sb,cc,sc=np.cos(a),np.sin(a),np.cos(bb),np.sin(bb),np.cos(c),np.sin(c); return (np.array([[ca,-sa,0],[sa,ca,0],[0,0,1]])@np.array([[1,0,0],[0,cb,-sb],[0,sb,cb]])@np.array([[cc,0,sc],[0,1,0],[-sc,0,cc]])).astype(np.float32)
    D=[(C(-.95,.25,.62),rot(.5,0,0)),(C(.72,-.35,.62),rot(-.35,0,0)),(C(.35,1.35,.62),rot(1.0,np.pi/2,0))]; q=.28
    pips={1:[(0,0)],2:[(-q,-q),(q,q)],3:[(-q,-q),(0,0),(q,q)],4:[(-q,-q),(q,q),(-q,q),(q,-q)],5:[(-q,-q),(q,q),(-q,q),(q,-q),(0,0)],6:[(-q,-q),(q,q),(-q,q),(q,-q),(-q,0),(q,0)]}
    holes=[]
    for ax,sg,n in ((2,1,6),(2,-1,1),(0,1,4),(0,-1,3),(1,1,5),(1,-1,2)):
        for u,v in pips[n]: p=[0,0,0]; o=[i for i in range(3) if i!=ax]; p[ax]=sg*.60; p[o[0]]=u; p[o[1]]=v; holes.append(C(*p))
    def sdf(P):
        d=P[:,2].copy(); m=np.zeros(len(P),np.int8)
        for c,R in D:
            q3=(P-c)@R; e=np.abs(q3)-.46; k=np.linalg.norm(np.maximum(e,0),axis=1)+np.minimum(e.max(1),0)-.12; near=k<.12; ink=np.zeros(len(P),bool)
            if near.any():
                s=np.min([np.linalg.norm(q3[near]-h,axis=1) for h in holes],0)-.085; kn=np.maximum(k[near],-s); ink[near]=s<.012; k[near]=kn
            u=k<d; m[u]=np.where(ink[u],2,1); d=np.minimum(d,k)
        return d,m
    w,h=W,H; X,Y=grid(w,h); ro=C(-.2,-5.6,5.0); f=C(.02,.28,.45)-ro; f/=np.linalg.norm(f); r=np.cross(f,C(0,0,1)); r/=np.linalg.norm(r); u=np.cross(r,f); rd=(X.ravel()-w/2)[:,None]/h*r*1.0-(Y.ravel()-h/2)[:,None]/h*u*1.0+f*1.75; rd/=np.linalg.norm(rd,axis=1,keepdims=True); rd=rd.astype(np.float32)
    t=np.full(w*h,3.,np.float32); act=np.ones(w*h,bool)
    for _ in range(70): i=np.where(act)[0]; d,_m=sdf(ro+rd[i]*t[i,None]); t[i]+=d*.95; act[i]=d>.002
    P=ro+rd*t[:,None]; _,m=sdf(P); e=.004; n=np.stack([sdf(P+C(*v)*e)[0]-sdf(P-C(*v)*e)[0] for v in ((1,0,0),(0,1,0),(0,0,1))],1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-6
    Lp=C(-3.4,-1.6,3.6); l=Lp-P; ld=np.linalg.norm(l,axis=1,keepdims=True); l/=ld; sh=np.ones(w*h,np.float32); s=np.full(w*h,.05,np.float32)
    for _ in range(28): d,_m=sdf(P+n*.01+l*s[:,None]); sh=np.minimum(sh,np.clip(9*d/s,0,1)); s+=np.clip(d,.03,.3)
    ao=np.clip(np.mean([sdf(P+n*k)[0]/k for k in (.08,.2,.4)],0),0,1)
    wd=np.asarray(Image.open(A+'/wood.webp').convert('RGB')).astype(np.float32)/255; U=((P[:,0]*190)%wd.shape[1]).astype(int); V=((P[:,1]*190)%wd.shape[0]).astype(int); g=np.asarray(G(rng.standard_normal((h,w)),5)*6).ravel()
    col=np.where((m==1)[:,None],C(.86,.70,.47)*(1+.10*g[:,None]),np.where((m==2)[:,None],C(.06,.02,.015),wd[V%wd.shape[0],U%wd.shape[1]]*1.7))
    ndl=np.clip((n*l).sum(1),0,1)*sh; hv=l-rd; hv/=np.linalg.norm(hv,axis=1,keepdims=True); sp=np.clip((n*hv).sum(1),0,1)**50*sh*(m==1); red=np.clip(n@C(.9,.2,.25),0,1)
    o=col*(ndl[:,None]*C(1.5,1.15,.72)*(13/(ld**2+3))+ao[:,None]*C(.05,.055,.075)+(red*ao)[:,None]*C(.30,.05,.02))+sp[:,None]*C(.7,.58,.4)
    return o.reshape(h,w,3).astype(np.float32)
if __name__=='__main__':
    for n in sys.argv[1:] or ('coins','arms','mask','palm','dice'): finish(globals()[n]()).save(f'{A}/scenes/{n}.webp',quality=74,method=5)

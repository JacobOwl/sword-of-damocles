"""A struck silver coin, carved as a height field. Units: the coin's radius is 1, x right, y down. Later strokes are cut over earlier ones, as an engraver works a die."""
import numpy as np,cv2
from PIL import Image
N=1000; R=462.; G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
Y,X=np.mgrid[0:N,0:N].astype(np.float32); X=(X-N/2)/R; Y=(Y-N/2)/R
def spline(P,n=14,close=False):   # centripetal enough for our spacing
    P=np.asarray(P,np.float64); Q=np.vstack([P[-1],P,P[0],P[1]]) if close else np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]; t=np.linspace(0,1,n,endpoint=False)[:,None]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3))
    return np.vstack(o+([] if close else [P[-1:]]))
def rot(P,a,c=(0,0),s=1.,m=1.): a=np.radians(a); P=np.asarray(P,float)*[m*s,s]; return P@np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])+np.asarray(c)
class Die:   # h is in work pixels: about 45 is the highest relief
    def __init__(s): s.h=np.zeros((N,N),np.float32); s.b=np.zeros((N,N),np.float32)   # b: the ground that strokes are laid on
    def ground(s,k=1.,blur=6): s.b=G(s.h*k,blur)
    def mask(s,P): m=np.zeros((N,N),np.uint8); cv2.fillPoly(m,[np.round((np.asarray(P)*R+N/2)*16).astype(np.int32)],255,cv2.LINE_AA,4); return m
    def dome(s,P,H,r,over=True,flat=0.,lift=0.):   # a shape swelling from its edge; flat: share of the height that rises at once
        m=s.mask(P); t=cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,5)/R; q=np.clip(t/r,0,1); v=G(H*(flat*np.clip(t/.012,0,1)+(1-flat)*np.sqrt(1-(1-q)**2)),1.6); on=m>127
        if over: near=cv2.dilate(m,np.ones((7,7),np.uint8))>127; s.h=np.where(on,np.where(over,s.b+v+lift,np.maximum(s.h,v)),np.where(near,np.minimum(s.h,s.b),s.h))
        else: s.h=np.maximum(s.h,v)
        return on
    def tube(s,P,r,H=None,n=10,over=True,lift=0.,smooth=True,groove=.010,ground=None):
        P=spline(P,n) if smooth and len(P)>2 else np.asarray(P,float)
        L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; k=max(2,int(L[-1]/.006)); u=np.linspace(0,L[-1],k); px=np.interp(u,L,P[:,0]); py=np.interp(u,L,P[:,1]); rr=np.interp(u/L[-1],np.linspace(0,1,len(np.atleast_1d(r))),np.atleast_1d(r)) if np.ndim(r) else np.full(k,r)
        H=(rr.max()*R*.8 if H is None else H); g=groove; pad=rr.max()+g+.01
        x0,x1=[int(np.clip(v*R+N/2,0,N)) for v in(px.min()-pad,px.max()+pad)]; y0,y1=[int(np.clip(v*R+N/2,0,N)) for v in(py.min()-pad,py.max()+pad)]
        if x1<=x0 or y1<=y0: return
        xs,ys=X[y0:y1,x0:x1],Y[y0:y1,x0:x1]; best=np.full(xs.shape,-9.,np.float32); near=np.zeros(xs.shape,bool)
        for a,b,c in zip(px,py,rr):
            i0,i1=[int(np.clip((v)*R+N/2-x0,0,x1-x0)) for v in(a-c-g,a+c+g+.004)]; j0,j1=[int(np.clip((v)*R+N/2-y0,0,y1-y0)) for v in(b-c-g,b+c+g+.004)]
            if i1<=i0 or j1<=j0: continue
            d2=(xs[j0:j1,i0:i1]-a)**2+(ys[j0:j1,i0:i1]-b)**2; v=np.where(d2<c*c,np.sqrt(np.maximum(1-d2/(c*c+1e-9),0))*(c/rr.max())**.6,-9); best[j0:j1,i0:i1]=np.maximum(best[j0:j1,i0:i1],v); near[j0:j1,i0:i1]|=d2<(c+g)**2
        h=s.h[y0:y1,x0:x1]; b=s.b[y0:y1,x0:x1] if ground is None else ground[y0:y1,x0:x1] if np.ndim(ground) else ground; on=best>-1
        h[:]=np.where(on,(b+lift+best*H) if over else np.maximum(h,b+lift+best*H),np.where(near&over,np.minimum(h,b+lift*.4),h))
    def bump(s,x,y,rx,ry,amp,a=0.,where=None):   # a soft swelling (or, negative, a hollow)
        a=np.radians(a); u=(X-x)*np.cos(a)+(Y-y)*np.sin(a); v=-(X-x)*np.sin(a)+(Y-y)*np.cos(a); d=amp*np.exp(-(u/rx)**2-(v/ry)**2); s.h+=d if where is None else d*where
    def cut(s,P,w,d,n=10,smooth=True):   # an engraved line
        P=spline(P,n) if smooth and len(P)>2 else np.asarray(P,float); m=np.zeros((N,N),np.uint8); cv2.polylines(m,[np.round((P*R+N/2)*16).astype(np.int32)],False,255,max(1,int(w*R)),cv2.LINE_AA,4); s.h-=G(m/255.,max(.8,w*R*.28))*d
    def ball(s,x,y,r,H=None,lift=0.,over=True): s.tube([(x,y),(x+.001,y)],r,H,smooth=False,lift=lift,over=over)
    def blocks(s,P,H,bh,bw,seed=0,r=.02,gap=.010,flat=.75,wear=.35):   # squared stone in courses, inside a shape
        on=s.dome(P,H,r,flat=flat); rng=np.random.default_rng(seed); P=np.asarray(P); x0,x1,y0,y1=P[:,0].min(),P[:,0].max(),P[:,1].min(),P[:,1].max(); L=np.zeros((N,N),np.float32); n=max(1,round((y1-y0)/bh)); bh=(y1-y0)/n
        for i in range(n):
            ya=y0+i*bh; x=x0-(bw*.5 if i%2 else 0)
            while x<x1:
                w=bw*rng.uniform(.85,1.15); a=(Y>ya)&(Y<=ya+bh)&(X>x)&(X<=x+w); e=np.minimum(np.minimum(Y-ya,ya+bh-Y),np.minimum(X-x,x+w-X))/gap; L[a]=(np.clip(e,0,1)[a]-1)*H*wear+rng.uniform(-.06,.06)*H; x+=w
        s.h=np.where(on,s.h+G(L,1.2),s.h)
    def dots(s,r=.93,n=96,q=.013,H=9): [s.ball(r*np.cos(a),r*np.sin(a),q,H) for a in np.linspace(0,2*np.pi,n,endpoint=False)]
    def legend(s,text,a0,a1,rad=.80,size=.125,w=.0125,H=11):   # letters cut as strokes with drilled ends, feet inward
        for ch,a in zip(text,np.linspace(a0,a1,len(text))):
            for st in LET[ch]:
                p=np.asarray(st,float); p=(p-[.5,.5])*[size*.80,size]; q=rot(p,a+90,(rad*np.cos(np.radians(a)),rad*np.sin(np.radians(a)))); s.tube(q,w,H,smooth=len(q)>4,over=False)
                for e in(q[0],q[-1]): s.tube([e,e+1e-3],w*1.3,H*1.12,smooth=False,over=False)
def ring(a,b,r,n=30): t=np.radians(np.linspace(a,b,n)); return np.c_[np.cos(t),np.sin(t)]*r
def box(x0,y0,x1,y1): return [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
def leaf(d,c,a,L,w,H=13,lift=0): d.dome(rot(np.vstack([spline([(0,0),(L*.35,-w),(L*.75,-w*.7),(L,0)],6),spline([(L,0),(L*.75,w*.7),(L*.35,w),(0,0)],6)]),a,c),H,w*.9,lift=lift); d.cut(rot([(L*.08,0),(L*.86,0)],a,c),.006,5)
O=[(.5+.42*np.cos(t),.5+.44*np.sin(t)) for t in np.linspace(0,2*np.pi,13)]
LET={'Σ':[[(.92,.02),(.10,.04),(.58,.5),(.10,.96),(.92,.98)]][:1],'Υ':[[(.5,1),(.5,.5)],[(.05,0),(.5,.5)],[(.95,0),(.5,.5)]],'Ρ':[[(.18,1),(.18,0)],[(.18,.02),(.55,0),(.82,.12),(.82,.38),(.55,.52),(.18,.5)]],
'Α':[[(.02,1),(.5,0)],[(.5,0),(.98,1)],[(.22,.62),(.78,.62)]],'Κ':[[(.15,0),(.15,1)],[(.85,0),(.15,.5)],[(.15,.5),(.88,1)]],'Ο':[O],'Ι':[[(.5,0),(.5,1)]],'Ω':[[(.02,.97),(.32,.95)],[(.32,.95),(.10,.62),(.12,.28),(.5,.02),(.88,.28),(.90,.62),(.68,.95)],[(.68,.95),(.98,.97)]],'Ν':[[(.12,1),(.12,0)],[(.12,0),(.86,1)],[(.86,1),(.86,0)]]}
def stamp(d,o,c,s,k=1.):   # a finished design, small, laid into another
    M=np.float32([[s,0,(N/2)*(1-s)+c[0]*R],[0,s,(N/2)*(1-s)+c[1]*R]]); m=cv2.warpAffine(G(o.h,1/s*.6),M,(N,N))*k; on=G(cv2.dilate((m>1.5).astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32),1); d.h=d.h*(1-on)+m*on
def strike(d,seed=1,out=420,shift=.02):
    """Press the die into an uneven flan, wear it, let the hollows go dark, and light it from the upper left."""
    rng=np.random.default_rng(seed); th=np.arctan2(Y,X); rr=np.hypot(X,Y); edge=np.full_like(X,1.005)
    for k in range(2,9): edge+=rng.normal(0,.020/k**.75)*np.cos(k*th+rng.uniform(0,6.3))
    for _ in range(3): a=rng.uniform(-np.pi,np.pi); q=np.abs((th-a+np.pi)%(2*np.pi)-np.pi); edge-=rng.uniform(.015,.05)*np.exp(-q/rng.uniform(.012,.03))   # small splits in the edge
    edge=np.minimum(edge,1.07); t=G(np.clip(edge-rr,-.05,1),1.5); a=rng.uniform(0,6.3); M=np.float32([[1,0,np.cos(a)*shift*R],[0,1,np.sin(a)*shift*R]]); h=cv2.warpAffine(d.h,M,(N,N))
    n=lambda s,sd:(lambda v:v/(v.std()+1e-6))(G(np.random.default_rng(sd).standard_normal((N,N)),s))
    h=G(h,1.3); top=np.percentile(h[rr<.8],99.5); h=np.where(h>top*.82,top*.82+(h-top*.82)*.62,h)          # the high points are rubbed
    lip=np.sqrt(np.clip(1-(1-np.clip(t/.055,0,1))**2,0,1))*26; dish=(1-np.clip(rr,0,1)**2)*-5; flow=np.clip((rr-.72)/.28,0,1)*G(np.random.default_rng(seed).standard_normal((N,N)),2.2)*9
    f=h+lip+dish+flow*.16+n(1.4,seed+1)*.07+n(6,seed+2)*.20+n(30,seed+3)*1.3-np.clip(n(3.0,seed+4)-2.7,0,2)*2.6
    gx=cv2.Sobel(f,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(f,cv2.CV_32F,0,1,ksize=3)/8; k=1.05; nn=np.dstack([-gx*k,-gy*k,np.ones_like(gx)]); nn/=np.linalg.norm(nn,axis=2,keepdims=True); rf=np.dstack([2*nn[...,2]*nn[...,0],2*nn[...,2]*nn[...,1],2*nn[...,2]**2-1])
    def lobe(v,p): v=np.array(v,np.float32); v/=np.linalg.norm(v); return np.clip(rf@v,0,1)**p
    dif=np.clip(nn@(np.array([-.55,-.62,.56])/.999),0,1); C=lambda *c:np.array(c,np.float32)
    col=dif[...,None]*C(.60,.585,.55)*.95+(lobe([-.5,-.6,.72],9)*.55+lobe([-.35,-.45,.85],38)*.62)[...,None]*C(1,.97,.90)+(lobe([.85,.5,.35],6)*.16)[...,None]*C(1,.62,.40)+(lobe([.1,-.2,1],3)*.10)[...,None]*C(.8,.88,1)
    cav=np.clip((G(h,7)-h)/7,0,1)*.85+np.clip((G(h,20)-h)/14,0,1)*.70; ao=np.clip((G(h,40)-h)/40,0,1)*.35; tone=np.clip(cav+ao+np.clip(n(38,seed+7)*.06,-.1,.12),0,.92)[...,None]   # patina
    sh=np.zeros_like(h)
    for q in(5,11,18,27): sh=np.maximum(sh,np.clip(np.roll(np.roll(h,q,0),q,1)-h-q*.75,0,9)/9)          # a short cast shadow, away from the lamp
    col=col*(1-.5*G(sh,2)[...,None]); col=col*(1-tone)+tone*C(.050,.046,.044); field=np.clip(1-h/9,0,1)[...,None]; col*=1-.34*field*C(.96,1,1.04); col*=1+.22*np.clip((h-G(h,14))/14,0,1)[...,None]
    col=col*(1+.10*n(9,seed+8)[...,None]*.35); col=np.clip(col*1.5*C(1.03,1,.95),0,None); col=col/(1+.20*col)*1.12; L=col@C(.3,.59,.11); col*=(np.clip(L,1e-4,None)/.42)[...,None]**.28   # a firmer curve: bright silver over dark hollows
    al=np.clip(t*R/2,0,1)*(t>0); im=Image.fromarray((np.dstack([np.clip(col,0,1)**.80,al])*255).astype(np.uint8),'RGBA'); return im.resize((out,out),Image.LANCZOS)

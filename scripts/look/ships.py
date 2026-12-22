"""Ancient ships, drawn by script (invention, after the usual reconstructions: three banks of oars, bronze ram, upswept stern, one square sail), with an oil-paint filter."""
from kit import *
S=2; WW,HH=1100*S,640*S; BASE=560
def _p(pts): return [np.array([[int(px*S),int((BASE-py)*S)] for px,py in pts],np.int32)]
def curve(pts,n=60):   # Catmull-Rom through the points
    P=np.array(pts,np.float32); P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); o=[]
    for i in range(1,len(P)-2):
        t=np.linspace(0,1,max(4,n//(len(P)-3)),endpoint=False)[:,None]; a,b,c,d=P[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.vstack(o+[P[-2][None]])
class Ship:
    def __init__(s): s.c=np.zeros((HH,WW,3),np.float32); s.a=np.zeros((HH,WW),np.uint8); s.o=np.zeros((HH,WW),np.uint8)
    def poly(s,pts,col): m=np.zeros((HH,WW),np.uint8); cv2.fillPoly(m,_p(pts),255,cv2.LINE_AA); s.mask(m,col)
    def mask(s,m,col):
        q=m[...,None]/255.; s.c=s.c*(1-q)+(col if isinstance(col,np.ndarray) and col.ndim==3 else C(*col))*q; s.a=np.maximum(s.a,m)
    def lines(s,ls,col,w):
        m=np.zeros((HH,WW),np.uint8)
        for l in ls: cv2.polylines(m,_p(l),False,255,max(1,int(w*S)),cv2.LINE_AA)
        s.mask(m,col)
X,Y=grid(WW,HH); X=X/S; Y=BASE-Y/S
def sail(s,cx,y0,y1,w,col,back,rng,belly=26):
    t=np.linspace(0,1,30); top=[(cx-w/2+w*u,y1+3*np.sin(u*9)) for u in t]; r=[(cx+w/2+belly*np.sin(np.pi*u)*.35-u*w*.03,y1+(y0-y1)*u) for u in t]; bot=[(cx+w/2-w*.03-(w*.94)*u,y0+belly*np.sin(np.pi*u)) for u in t]; l=[(cx-w/2+w*.03-belly*np.sin(np.pi*u)*.35-(1-u)*0,y0+(y1-y0)*u) for u in t]
    u=(X-cx)/(w/2); v=(Y-y0)/(y1-y0); f=.62+.30*np.sqrt(np.clip(1-u*u,0,1))-.10*u+.10*np.sin(u*17)*(1-v)*.5+.10*back*v
    m=np.zeros((HH,WW),np.uint8); cv2.fillPoly(m,_p(top+r+bot+l),255,cv2.LINE_AA); tex=G(rng.standard_normal((HH//4,WW//4)),2.2)*1.2; tex=cv2.resize(tex,(WW,HH)); band=((v>.80)&(v<.86))|((v>.72)&(v<.745)); f=f*(1+.16*tex); K=C(*col)*f[...,None]; K=np.where(band[...,None],K*C(.50,.13,.10),K); s.mask(m,K.astype(np.float32))
    s.lines([[(cx-w/2+w*k/9,y1),(cx-w/2+w*(.03+.94*k/9),y0+belly*np.sin(np.pi*k/9))] for k in range(1,9)],tuple(np.array(col)*.55),1.1)
    s.lines([[(cx-w/2-14,y1+2),(cx+w/2+14,y1+2)]],(.12,.07,.04),6)
def warship(sails=True,col=(.86,.76,.58),phase=0,men=True,seed=1):
    r=np.random.default_rng(seed); s=Ship(); mx=520
    s.lines([[(mx,80),(mx,470)]],(.13,.075,.04),9)
    if sails:
        sail(s,mx,205,440,390,col,1.,r); s.lines([[(mx-195,440),(300,90)],[(mx+195,440),(790,95)],[(mx,470),(120,95)],[(mx,470),(930,130)]],(.10,.06,.035),1.6)
    else: s.lines([[(mx-190,440),(mx+190,440)]],(.13,.075,.04),7); s.lines([[(mx-190+k*20,446-8*abs(np.sin(k*1.4))),(mx-170+k*20,446)] for k in range(19)],tuple(np.array(col)*.72),13); s.lines([[(mx,470),(120,95)],[(mx,470),(930,130)],[(mx-190,440),(320,90)],[(mx+190,440),(760,95)]],(.10,.06,.035),1.6)
    if men:
        for px in [160,190,225]+list(range(300,800,38)):
            px+=r.uniform(-8,8); h=r.uniform(24,29); s.lines([[(px,84),(px,84+h)]],(.08,.045,.03),7); s.lines([[(px,84+h+4),(px+.1,84+h+5)]],(.42,.25,.11),8); s.lines([[(px-5,84),(px-9,84+h+34)]],(.10,.06,.035),1.5)
            m=np.zeros((HH,WW),np.uint8); cv2.circle(m,(int((px-4)*S),int((BASE-84-h*.52)*S)),int(8.5*S),255,-1,cv2.LINE_AA); s.mask(m,(.44,.27,.12) if r.random()<.6 else (.42,.10,.05))
    top=curve([(95,92),(120,80),(260,70),(520,66),(780,72),(870,96),(912,148),(930,212),(918,258),(884,284)]); under=curve([(884,284),(935,272),(968,212),(952,130),(912,56),(850,-8),(500,-12),(180,-10),(110,-4)])
    ram=[(110,-4),(18,6),(4,16),(18,26),(100,40)]; stem=curve([(100,40),(92,70),(78,112),(66,132),(86,128),(95,92)])
    hull=list(map(tuple,top))+list(map(tuple,under))+ram+list(map(tuple,stem)); m=np.zeros((HH,WW),np.uint8); cv2.fillPoly(m,_p(hull),255,cv2.LINE_AA)
    g=(.10+.0021*np.clip(Y,0,110)+.05*(np.sin(Y*.9+np.sin(X*.01)*3)>.86))[...,None]*C(1.25,.72,.42); s.mask(m,g.astype(np.float32))
    s.lines([[(k,y+(k-520)**2*2.0e-5) for k in range(118,880,20)] for y in (74,)],(.50,.30,.12),4); s.lines([[(k,y+(k-520)**2*2.0e-5) for k in range(118,870,20)] for y in (36,)],(.36,.09,.045),4)
    m=np.zeros((HH,WW),np.uint8); cv2.fillPoly(m,_p([(6,16),(20,25),(98,38),(98,4),(20,7)]),255,cv2.LINE_AA); s.mask(m,(C(.62,.42,.18)*(.6+.5*np.clip((Y-6)/26,0,1))[...,None]).astype(np.float32))
    for col2,rad in(((.80,.70,.52),(15,9)),((.05,.03,.02),(6,6))): m=np.zeros((HH,WW),np.uint8); cv2.ellipse(m,(int(138*S),int((BASE-56)*S)),(rad[0]*S,rad[1]*S),8,0,360,255,-1,cv2.LINE_AA); s.mask(m,col2)
    s.poly([(205,52),(860,56),(860,66),(205,63)],(.20,.115,.06))
    for tier,(y0,dx,sh) in enumerate(((30,62,.55),(44,80,.75),(58,98,1.))):
        ls=[];bl=[]
        for k in range(27):
            x0=222+k*23.6+tier*7; j=r.uniform(-3,3); e=(x0-dx+phase+j+20,-44-tier*15+r.uniform(-3,3)); ls.append([(x0,y0),e]); q=.80; bl.append([(x0+(e[0]-x0)*q,y0+(e[1]-y0)*q),e])
        
        was=s.a.copy(); s.a[:]=0; s.lines(ls,(.66*sh,.43*sh,.22*sh),2.8); s.lines(bl,(.80*sh,.56*sh,.32*sh),6.5); s.o=np.maximum(s.o,s.a); s.a=np.maximum(s.a,was)
    s.lines([[(858,70),(905,-34)],[(872,74),(925,-30)]],(.22,.13,.07),6); s.lines([curve([(945,255),(905,300),(855,296)]),curve([(935,265),(885,318),(828,300)]),curve([(950,240),(925,290),(880,308)])],(.30,.17,.08),6)
    return s
def merchant(col=(.80,.70,.52)):
    r=np.random.default_rng(3); s=Ship(); mx=520; s.lines([[(mx,80),(mx,500)]],(.13,.075,.04),12); sail(s,mx,185,470,470,col,1.,r,40); s.lines([[(mx-235,470),(300,120)],[(mx+235,470),(780,125)],[(mx,500),(215,150)],[(mx,500),(850,190)]],(.10,.06,.035),2)
    top=curve([(150,205),(200,150),(300,118),(520,104),(740,120),(835,160),(872,228),(850,280)]); under=curve([(850,280),(908,238),(880,120),(770,20),(640,-22),(420,-24),(280,20),(190,110),(150,205)]); m=np.zeros((HH,WW),np.uint8); cv2.fillPoly(m,_p(list(map(tuple,top))+list(map(tuple,under))),255,cv2.LINE_AA)
    s.mask(m,((.10+.0014*np.clip(Y,0,170)+.045*(np.sin(Y*.55-((X-520)/200)**2)>.80))[...,None]*C(1.3,.76,.44)).astype(np.float32)); s.lines([[(k,84+(k-520)**2*4.4e-4) for k in range(240,800,20)]],(.52,.32,.13),6)
    s.lines([[(780,150),(850,-40)],[(800,158),(872,-34)]],(.24,.14,.075),9)
    for k in range(9): px=380+k*34; s.lines([[(px,108),(px+3,134+r.uniform(-3,3))]],(.36,.21,.11),19)   # jars and sacks under the sail
    return s
def place(b,s,cx,wy,w,haze=0.,hc=(0,0,0),light=(1,1,1),tilt=0.,refl=.5,rip=1.,foam=0.,seed=0):
    """ship s, w wide, waterline at wy"""
    H,W=b.shape[:2]; im=s.c*C(*light); a=s.a.astype(np.float32)/255; ao=s.o.astype(np.float32)/255; k=w/(1100*S)
    if tilt: M=cv2.getRotationMatrix2D((WW/2,BASE*S),tilt,1.); im=cv2.warpAffine(im,M,(WW,HH)); a=cv2.warpAffine(a,M,(WW,HH)); ao=cv2.warpAffine(ao,M,(WW,HH))
    im=im*(1-haze)+C(*hc)*haze; M=np.float32([[k,0,cx-k*WW/2],[0,k,wy-k*BASE*S]]); f=lambda q:cv2.warpAffine(G(q,max(.01,.42/k)),M,(W,H),flags=cv2.INTER_LINEAR); im=f(im*np.maximum(a,.0)[...,None]);a=f(a);ao=f(ao)
    x,y=grid(W,H); wyi=wy
    if refl: # broken mirror image on the water
        yy=2*wyi-y; my=np.where(y>wyi,wyi-(y-wyi)*1.6,-9); mx=x+np.sin((y-wyi)*.55*rip+np.sin(x*.03))*(1.5+(y-wyi)*.05)
        ra=cv2.remap(a,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR); ri=cv2.remap(im,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR); fall=np.clip(1-(y-wyi)/(w*.30),0,1)*refl; ra=G(ra,1.5); b[:]=b*(1-(ra*fall)[...,None])+G(ri,1.5)*fall[...,None]*.55
    cut=np.clip((wy+w*.012+np.sin(x*.09)*w*.004-y)/3+.5,0,1); oar=np.clip((y-wy)/3,0,1); a2=np.maximum(a*cut,ao*(1-.75*np.clip((y-wy)/(w*.085),0,1)))[...,None]; b[:]=b*(1-a2)+np.where(a[...,None]>.004,im/np.maximum(a,.004)[...,None],0)*a2
    if foam: n=G(np.random.default_rng(seed).standard_normal((H,W)),2.2)*5; band=np.exp(-((y-wy-w*.012)/(w*.013))**2)*(np.abs(x-cx)<w*.44); b[:]=b+(np.clip(n+.4,0,1)*band*foam)[...,None]*C(.8,.75,.66)
    return b
def oil(b,r=3,mix=.65):
    """Kuwahara: flat daubs with crisp edges, so drawn things sit with painted ones"""
    k=r+1; R=6; b=np.pad(b,((R,R),(R,R),(0,0)),'edge'); L=b@C(.3,.59,.11); best=np.full(L.shape,9.,np.float32); out=b.copy(); f=cv2.blur(b,(k,k)); m=cv2.blur(L,(k,k)); v=cv2.blur(L*L,(k,k))-m*m; o=r//2+1
    for dx in(-o,o):
        for dy in(-o,o): vv=np.roll(v,(dy,dx),(0,1)); u=vv<best; best[u]=vv[u]; out[u]=np.roll(f,(dy,dx),(0,1))[u]
    return (G(out,.7)*mix+b*(1-mix))[R:-R,R:-R]

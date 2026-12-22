"""Wide backdrops for battles: ui/look/art/battle/<id>.webp, 1600 x 640. Painted skies and seas from the Met's Open Access set; walls, tents, houses and ships drawn by script (invention).
The bottom third stays dark: the armies move there. Also scenes/harvest and scenes/fire. Run: python3 scripts/look/make_battles.py [id ...]"""
import sys
from ships import *
W,H=1600,640; x,y=grid(W,H); rng=np.random.default_rng(12); OUT=A+'/battle'; os.makedirs(OUT,exist_ok=True)
def crop(m,x0,y0,x1,y1,w=W,h=H,flip=False):
    f=rgb(m); hh,ww=f.shape[:2]; f=cv2.resize(f[int(hh*y0):int(hh*y1),int(ww*x0):int(ww*x1)],(w,h),interpolation=cv2.INTER_AREA); return f[:,::-1].copy() if flip else f
def night(b,t,g=1.,s=.45): L=(b@C(.3,.59,.11))[...,None]; b=np.clip(L*(1-s)+b*s,0,1)**1.25; return b*C(*t)*g
def fbm(s,o=4,seed=0):
    r=np.random.default_rng(seed); t=np.zeros((H,W),np.float32); a=1.
    for i in range(o): t+=a*cv2.resize(r.standard_normal((max(2,int(H*2**i/s))+2,max(2,int(W*2**i/s))+2)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); a*=.5
    return t/1.6
class Ink:   # flat shapes, gathered as a mask
    def __init__(s): s.m=np.zeros((H*2,W*2),np.uint8)
    def poly(s,p): cv2.fillPoly(s.m,[np.array([(int(a*2),int(b*2)) for a,b in p],np.int32)],255,cv2.LINE_AA)
    def box(s,a,b,c,d): s.poly([(a,b),(c,b),(c,d),(a,d)])
    def a(s): return cv2.resize(s.m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)[...,None]/255
def lay(b,i,col): a=i.a(); b[:]=b*(1-a)+a*col
def fires(b,ps,s=1.):
    for px,py,k in ps:
        q=k*s; b+=glow(x,y,px,py,60*q,38*q,1.2)*C(.85,.33,.09)*.55; r=((x-px-np.sin(y/(3*q)+px)*1.2*q)/(4.2*q*np.clip((y-py+15*q)/(12*q),.05,1)))**2+((y-py+4*q)/(11*q))**2; b+=np.exp(-r**1.2)[...,None]*C(1.5,.95,.42)
    return b
def smoke(b,px,py,w,h,lean,col,seed): n=fbm(110,5,seed); t=np.clip((py-y)/h,0,1); c=px+lean*t**1.4+n*26*t; b[:]=b*(1-(np.exp(-((x-c)/(6+w*t**.8))**2)*np.clip((py-y)/14,0,1)*np.clip(1.15-t,0,1)*np.clip(.72+.45*n,0,1))[...,None]*.85)+(np.exp(-((x-c)/(6+w*t**.8))**2)*np.clip((py-y)/14,0,1)*np.clip(1.15-t,0,1)*np.clip(.72+.45*n,0,1))[...,None]*C(*col)*.85; return b
def end(b,dark=.60,f=OUT,n='',q=74):
    b=oil(np.clip(b,0,None),3,.6); b=b*(1-dark*np.clip((y-H*.60)/(H*.30),0,1)**1.1)[...,None] if b.shape[:2]==(H,W) else b; finish(b,vig=.55).save(f'{f}/{n}.webp',quality=q,method=5)
def ashlar(h0,course=13,seed=3):   # dressed stone, lit from the left
    r=np.random.default_rng(seed); row=np.floor(y/course); off=(row%2)*course*1.2; col=np.floor((x+off)/(course*2.4)); t=r.random((64,900))[(row%64).astype(int),(col%900).astype(int)]; j=(np.mod(y,course)<1.6)|(np.mod(x+off,course*2.4)<1.6); return (.62+.30*t+.10*fbm(26,3,seed))*np.where(j,.52,1.)
def battle_hill(): b=night(crop(436455,.36,.04,.985,.72),(1.12,.88,.74),1.0,.62); return fires(b,[(1010,305,.7),(1130,330,.6),(905,352,.55)])
def battle_sea():
    b=crop(11325,.02,.06,.98,.92); hor=int(H*.752*.93); L=crop(436859,.02,.10,.98,.40,W,300); b=np.vstack([b[int(H*.0):]])[:H]; b=night(b,(1.0,.66,.50),1.15,.7)
    # Etna, from Lear's sketch made at Catania
    hz=int(np.argmax(np.abs(np.diff(G(b.mean(2),2).mean(1)))[200:560])+200); m=G(L.mean(2),2); xx=np.arange(W); pk=hz-150*np.exp(-np.abs((xx-1010)/330.)**1.25)-16*np.exp(-((xx-600)/260.)**2)-5*np.sin(xx/41)-3*np.sin(xx/13); a=(np.clip(y-pk[None,:],0,1)*(y<hz))[...,None]; sn=np.clip(1-(y-pk[None,:])/26-.35*np.abs(fbm(20,3,2)),0,1)*(pk[None,:]<hz-105)
    b=b*(1-a)+a*(C(.115,.070,.085)*(1+.25*fbm(40,4,5))[...,None]+C(.35,.24,.22)*sn[...,None]+C(.20,.09,.05)*np.clip((y-hz+60)/60,0,1)[...,None]*.6); b=smoke(b,1010,hz-148,70,300,-230,(.16,.085,.085),4); b+=glow(x,y,1010,hz-150,34,22)*C(.9,.25,.06)*.8
    for cx,dy,w,z,k in((250,16,210,.5,3),(1310,15,190,.52,4),(480,22,250,.4,5),(1120,26,270,.36,6),(760,34,330,.22,7),(90,34,300,.28,8),(1480,40,330,.2,9)): b=place(b,warship(k%3!=0,(.50,.32,.17),seed=k),cx,hz+dy,w,z,(.40,.20,.12),(.8,.62,.5),refl=.3)
    return b
def battle_walls():
    b=night(crop(438950,.30,.05,.98,.62),(1.0,.62,.52),1.6,.7); b+=glow(x,y,1050,330,620,170)*C(.62,.20,.05)*.8+glow(x,y,330,340,420,130)*C(.45,.13,.04)*.7
    for k,(px,h2) in enumerate(((300,250),(820,300),(1240,280),(1460,210))): b=smoke(b,px,330,46,h2,110,(.10,.05,.045),20+k)
    st=ashlar(0); wl=Ink(); top=lambda u:372+10*np.sin(u/260.)
    wl.poly([(0,H),(0,top(0))]+[(u,top(u)) for u in range(0,W+1,20)]+[(W,H)])
    for u in range(-6,W,40): wl.box(u,top(u)-17,u+23,top(u)+4)
    tw=[(120,96,196),(560,104,226),(1010,108,238),(1430,100,206)]
    for cx,w2,h2 in tw:
        t0=top(cx)-h2+100; wl.box(cx-w2/2,t0,cx+w2/2,H)
        for k in range(5): wl.box(cx-w2/2-5+k*(w2+10-15)/4,t0-15,cx-w2/2+10+k*(w2+10-15)/4,t0+3)
    shade_=np.full((H,W),.30,np.float32)
    for cx,w2,h2 in tw: u=(x-cx)/(w2/2); inn=np.abs(u)<1; shade_=np.where(inn,.62-.34*u,shade_); shade_=np.where((u>1)&(u<1.5),shade_*.55,shade_)
    light=np.zeros((H,W,3),np.float32)+C(.10,.095,.12)
    for px,py in ((340,430),(785,430),(1220,430)): light+=glow(x,y,px,py,170,120,1.3)*C(1.25,.62,.24)
    lay(b,wl,C(.80,.68,.52)*(st*shade_)[...,None]*light*1.7)
    slit=Ink()
    for cx,w2,h2 in tw:
        for k in(-1,1): slit.box(cx+k*w2*.22-6,top(cx)-h2+128,cx+k*w2*.22+6,top(cx)-h2+152)
    lay(b,slit,C(.95,.42,.12)*.8); men=Ink()
    for u in list(range(210,500,37))+list(range(650,930,41))+list(range(1100,1370,33)): u+=rng.uniform(-9,9); t0=top(u); men.box(u-4,t0-26,u+4,t0); men.poly([(u-4,t0-28),(u,t0-36),(u+4,t0-28)]); men.box(u+6,t0-50,u+7.4,t0)
    lay(b,men,C(.035,.022,.02)); return fires(b,[(340,424,1.),(785,424,1.),(1220,424,1.)])
def battle_town():   # the hill backdrop with a small town's wall across it; towers and wall-top stand where battle_walls has them, so ladders and defenders fit either
    b=battle_hill(); r=np.random.default_rng(41); top=lambda u:372+10*np.sin(u/260.); st=ashlar(0,15,9)
    for k in range(34):   # flat roofs behind the wall
        u=r.uniform(20,W-20); w2=r.uniform(34,78); h2=r.uniform(16,64)*(1.25 if 300<u<1000 else .8); y0=top(u)-h2; q=Ink(); q.box(u-w2/2,y0,u+w2*.18,top(u)+6); lay(b,q,C(.58,.36,.21)*r.uniform(.55,.85)); q=Ink(); q.box(u+w2*.18,y0,u+w2/2,top(u)+6); lay(b,q,C(.20,.115,.075)*r.uniform(.8,1.1)); q=Ink(); q.box(u-w2/2-2,y0-3,u+w2/2+2,y0+1); lay(b,q,C(.42,.22,.12)); q=Ink(); q.box(u-w2*.22,y0+9,u-w2*.12,y0+17); lay(b,q,C(1.1,.60,.22) if r.random()<.45 else C(.06,.035,.025))
    wl=Ink(); wl.poly([(0,H),(0,top(0))]+[(u,top(u)) for u in range(0,W+20,20)]+[(W,H)])
    for u in range(-6,W,40): wl.box(u,top(u)-15,u+25,top(u)+4)
    tw=[(120,96,176),(560,104,192),(1010,108,204),(1430,100,184)]
    for cx,w2,h2 in tw:
        t0=top(cx)-h2+100; wl.box(cx-w2/2,t0,cx+w2/2,H)
        for k in range(4): wl.box(cx-w2/2+k*(w2-19)/3,t0-14,cx-w2/2+19+k*(w2-19)/3,t0+3)
    sh=.60+.16*fbm(180,3,14)
    for cx,w2,h2 in tw: u=(x-cx)/(w2/2); sh=np.where(np.abs(u)<1,1.0-.62*np.clip((u+.35)/1.35,0,1),sh); sh=np.where((u>=1)&(u<1.75),sh*(.50+.5*(u-1)/.75),sh)
    stain=np.clip(fbm(46,4,15)*.5+.5,0,1)*np.clip((y-372)/60,0,1); sh=sh*(1-.28*stain)*(1-.42*np.clip((y-430)/190,0,1))
    lay(b,wl,C(.80,.55,.35)*(st*sh)[...,None]*.92); e=Ink()   # evening light along the top edges
    for u in range(-6,W,40):
        if all(u+25<cx-w2/2 or u>cx+w2/2 for cx,w2,_ in tw): e.box(u,top(u)-15,u+25,top(u)-12.5)
    for cx,w2,h2 in tw:
        t0=top(cx)-h2+100; [e.box(cx-w2/2+k*(w2-19)/3,t0-14,cx-w2/2+19+k*(w2-19)/3,t0-11.5) for k in range(4)]; e.box(cx-w2/2-3,t0+13,cx+w2/2+3,t0+16)
    lay(b,e,C(1.15,.76,.44)*.95); d=Ink()
    for cx,w2,h2 in tw: [d.box(cx+k*w2*.24-6,top(cx)-h2+128,cx+k*w2*.24+6,top(cx)-h2+150) for k in(-1,1)]
    d.poly([(630,H),(634,474),(682,474),(686,H)]); lay(b,d,C(.045,.028,.022)); g=Ink(); g.box(622,460,694,475); lay(b,g,C(.80,.52,.32)*.8); g=Ink(); g.box(637,480,657,H); g.box(659,480,679,H); lay(b,g,C(.17,.095,.05))
    return fires(b,[(560,top(560)-112,.8),(1010,top(1010)-124,.8)])
def battle_camp():
    hz=386; b=np.vstack([crop(11324,.02,.06,.98,.725,W,hz),crop(11324,.02,.76,.70,.90,W,H-hz)]); b=night(b,(.60,.62,.84),.95,.55); b+=glow(x,y,1180,hz,560,70)*C(.40,.20,.12)*.7
    ms=Ink()
    for i in range(46):
        u=30+i*24+rng.uniform(-8,8); h2=rng.uniform(46,92); ms.box(u,hz-h2,u+1.7,hz+3); ms.box(u-16,hz-h2+9,u+17,hz-h2+10.6)
        if i%3==0: ms.poly([(u-34,hz+6),(u-28,hz-7),(u+24,hz-6),(u+34,hz-26),(u+38,hz-24),(u+31,hz+6)])
    lay(b,ms,C(.055,.050,.070))
    hill=Ink(); hy=lambda u:hz+4-92*np.exp(-((u-1330)/190.)**2)-3*np.sin(u/19.); hill.poly([(980,H)]+[(u,hy(u)) for u in range(980,W+1,10)]+[(W,H)]); by=hy(1330)+3; hill.box(1246,by-5,1414,by+8)
    for k in range(6): hill.box(1254+k*29.4,by-66,1265+k*29.4,by)
    hill.box(1246,by-80,1414,by-66); hill.poly([(1241,by-80),(1330,by-110),(1419,by-80)]); lay(b,hill,C(.036,.032,.045)); b+=glow(x,y,1330,by-22,64,40)*C(.55,.22,.06)*.7
    mud=Ink(); mud.poly([(0,H)]+[(u,hz+34+8*np.sin(u/90.)+4*np.sin(u/31.)) for u in range(0,W+1,16)]+[(W,H)]); lay(b,mud,C(.045,.040,.046)*(1+.5*fbm(60,4,9))[...,None])
    for i in range(9): u,v=rng.uniform(0,W),hz+rng.uniform(52,150); b+=glow(x,y,u,v,rng.uniform(70,170),5)*C(.13,.14,.19)
    ts=[(rng.uniform(-20,W+20),hz+rng.uniform(28,128)) for _ in range(58)]; ts.sort(key=lambda p:p[1])
    for u,v in ts:
        k=.45+(v-hz)/120.; w2,h2=36*k,33*k; lit_=rng.random()<.42; g=C(.30,.135,.055) if lit_ else C(.105,.090,.092); f1=Ink(); f1.poly([(u-w2,v),(u,v-h2),(u+w2*.35,v)]); lay(b,f1,g*(np.clip(1.25-(v-y)/h2*.75,.4,1.3))[...,None]); f2=Ink(); f2.poly([(u+w2*.35,v),(u,v-h2),(u+w2*.8,v-h2*.92),(u+w2*1.2,v-2*k)]); lay(b,f2,C(.052,.045,.052) if not lit_ else C(.12,.055,.030)); f3=Ink(); f3.poly([(u-w2*.25,v),(u-w2*.05,v-h2*.62),(u+w2*.10,v)]); lay(b,f3,C(.95,.47,.15) if lit_ else C(.02,.018,.022))
    return fires(b,[(rng.uniform(30,W-30),hz+rng.uniform(44,130),rng.uniform(.5,.95)) for _ in range(13)])
def battle_motya():
    b=crop(11325,.02,.10,.98,.94); b=night(b,(1.05,.62,.46),1.0,.75); hz=int(np.argmax(np.abs(np.diff(G(b.mean(2),2).mean(1)))[240:600])+240); b=place(b,Ship(),-900,hz,10)
    hs=[]
    for row,(yy,s0) in enumerate(((hz-26,1.),(hz-12,1.),(hz+4,1.))):
        for u in np.arange(430,1330,25.): u=u+rng.uniform(-9,9); e=1-abs((u-880)/470.)**2.4; hs.append((yy,u,rng.uniform(26,42),max(24,(rng.uniform(66,150)-row*24)*e)))
    for n,(yy,u,w2,h2) in enumerate(hs):
        row=n*3//len(hs); f=Ink(); f.box(u-w2/2,yy-h2,u+w2/2,hz+12); side=np.clip((x-u)/(w2/2),-1,1); lay(b,f,(C(.30,.165,.105)*(.62+.25*row)*(.72-.34*side)[...,None])*(1+.12*fbm(18,3,n%7))[...,None]); p=Ink(); p.box(u-w2/2-1,yy-h2-3,u+w2/2+1,yy-h2+2); lay(b,p,C(.16,.09,.065)); wn=Ink(); q=Ink()
        for fl in range(int(h2//17)):
            for c in(-.26,.22): (wn if rng.random()<.30 else q).box(u+w2*c-2.4,yy-h2+9+fl*17,u+w2*c+2.4,yy-h2+16+fl*17)
        lay(b,q,C(.055,.035,.032)); lay(b,wn,C(1.0,.56,.20))
    st=ashlar(0,8,6); wl=Ink(); wl.box(372,hz-30,1392,hz+26)
    for u in range(372,1392,19): wl.box(u,hz-38,u+11,hz-28)
    for u in range(372,1410,146): wl.box(u-19,hz-62,u+19,hz+28); [wl.box(u-21+k*14,hz-70,u-13+k*14,hz-60) for k in range(4)]
    lay(b,wl,C(.40,.25,.165)*st[...,None]*(.85+.35*np.sin((x-372)/146*2*np.pi+1.2))[...,None]); 
    cw=Ink(); cw.poly([(842,hz+26),(918,hz+26),(1240,H),(560,H)]); t=np.clip((y-hz-26)/(H-hz-26),0,1); lay(b,cw,C(.27,.175,.12)*(ashlar(0,11,8))[...,None]*(1-.35*t)[...,None]); gate=Ink(); gate.poly([(862,hz+27),(862,hz-4),(880,hz-18),(898,hz-4),(898,hz+27)]); lay(b,gate,C(.9,.42,.13)*.75)
    r=np.clip(1-(y-hz-26)/70,0,1)*(y>hz+26)*(np.abs(x-882)<520)*(np.abs(x-880)>38+(y-hz-26)*1.5); b*=(1-.55*r*(.7+.3*np.sin(y*.8+np.sin(x*.05)*2)))[...,None]; return b
def harvest():
    global W,H,x,y; w0,h0=W,H; W,H=960,900; x,y=grid(W,H); b=crop(11325,.16,.04,.84,.72,W,H); b=night(b,(1.08,.80,.52),1.3,.85); r=np.random.default_rng(4); 
    for layer,(base,n,s,d) in enumerate(((760,190,.55,.34),(850,130,.85,.62),(985,64,1.55,1.))):
        c=np.zeros((H*2,W*2),np.uint8); hl=np.zeros((H*2,W*2),np.uint8)
        for _ in range(n):
            u=r.uniform(-20,W+20); hh=r.uniform(210,330)*s; ln=r.normal(18,16)*s; P=[(int((u+ln*t**2)*2),int((base-hh*t)*2)) for t in np.linspace(0,1,14)]; cv2.polylines(c,[np.array(P,np.int32)],False,255,max(2,int(3.2*s)),cv2.LINE_AA); tx,ty=P[-1]; an=np.arctan2(P[-1][1]-P[-3][1],P[-1][0]-P[-3][0])
            for k in range(9):
                for sd in(-1,1): q=k*10*s; ex,ey=tx+np.cos(an)*q+np.cos(an+sd*1.2)*7*s,ty+np.sin(an)*q+np.sin(an+sd*1.2)*7*s; cv2.ellipse(c,(int(ex),int(ey)),(int(10*s),int(4.4*s)),np.degrees(an+sd*.45),0,360,255,-1,cv2.LINE_AA); cv2.ellipse(hl,(int(ex-2*s),int(ey-2*s)),(int(7*s),int(2*s)),np.degrees(an+sd*.45),0,360,255,-1,cv2.LINE_AA); cv2.line(c,(int(ex),int(ey)),(int(ex+np.cos(an+sd*.25)*38*s),int(ey+np.sin(an+sd*.25)*38*s)),150,1,cv2.LINE_AA)
        f=lambda m:cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)[...,None]/255; a,h2=f(c),f(hl); b=b*(1-a)+a*(C(.34,.17,.055)*(1.15-d*.75)); b=b+h2*a*C(1.,.60,.22)*(.62-.12*layer)*glow(x,y,520,520,560,460)
    finish(oil(b,3,.35)).save(A+'/scenes/harvest.webp',quality=74,method=5); W,H=w0,h0; x,y=grid(W,H)
def fire():
    f=crop(435678,.06,.03,.66,.56,960,900); g=grid(960,900); f=np.clip(f,0,1)**1.12*C(1.25,1.02,.88)*(.45+.85*glow(*g,470,400,520,420)); finish(f).save(A+'/scenes/fire.webp',quality=74,method=5)
def street():   # Wals's towers by night, one lamp lit
    f=crop(437983,.17,.12,.83,.88,960,900); g=grid(960,900); f=night(f,(.62,.72,1.02),1.25,.35); f*=(.35+.9*glow(*g,560,430,470,470)); 
    for px,py,k in((604,470,1.),): f+=glow(*g,px,py,150*k,130*k,1.2)*C(1.0,.45,.13)*.55
    finish(oil(f,3,.4)).save(A+'/scenes/street.webp',quality=74,method=5)
if __name__=='__main__':
    for n in sys.argv[1:] or('battle_hill','battle_sea','battle_walls','battle_town','battle_camp','battle_motya','harvest','fire','street'):
        r=globals()[n]()
        if r is not None: end(r,n=n.replace('_','-'))

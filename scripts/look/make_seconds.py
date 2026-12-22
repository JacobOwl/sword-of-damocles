"""Second pictures for the scenes seen most often: assembly-2 (the crowd, as the speaker sees it), walls-2 (the wall going up), coins-2 (our own struck silver). 960 x 900.
Run: python3 scripts/look/make_seconds.py [id ...]   (make_coins.py first)"""
import sys,make_battles as B
from make_battles import *
W,H=960,900; B.W,B.H=W,H; x,y=grid(W,H); B.x,B.y=x,y; rng=np.random.default_rng(31); S=A+'/scenes'
def assembly():   # stone seats rising into the dusk, every face turned to you
    b=night(crop(11324,.10,.05,.80,.62,W,H),(.40,.40,.56),.85,.5); st=np.asarray(Image.open(A+'/stone.webp').convert('RGB')).astype(np.float32)/255; st=np.tile(st,(4,4,1))[:H,:W]
    out={'you','aristomache','doris','damocles','hanno','himilcon','magon','bodostor'}; men=[f[:-5] for f in sorted(os.listdir(A+'/men')) if f[:-5] not in out]; hd={m:pic(f'{A}/men/{m}.webp') for m in men}; bag=[]; rows=[(238,62,15),(300,78,13),(378,101,10),(480,134,8),(612,182,6),(790,262,5)]
    lit=lambda cx,cy:.10+1.05*np.exp(-(((cx-430)/390)**2+((cy-560)/300)**2))
    for r,(base,w,n) in enumerate(rows):
        top=lambda u:base-w*.10-26*((u-W/2)/(W/2))**2*(1+.2*r)            # the seats curve round
        nxt=rows[r+1][0] if r<5 else H+60; t=top(x); d=np.clip(y-t,0,None); on=np.clip(y-t,0,1)[...,None]; tread=np.exp(-d/(w*.10)); L=(.05+.55*glow(x,y,430,600,470,330)); b=b*(1-on)+on*st*(1.1+2.4*tread[...,None])*L*C(1.12,.90,.66)
        xs=np.linspace(W*(.02 if r%2 else -.02),W*(1.02 if r%2 else .98),n)+rng.uniform(-w*.10,w*.10,n)
        for cx in xs[np.argsort(-np.abs(xs-W/2))]:
            if r<4 and rng.random()<.07: continue
            if not bag: bag=list(rng.permutation(men))
            im,a=hd[bag.pop()]; k=lit(cx,base); g=(im@C(.3,.59,.11))[...,None]; q=np.clip(g*.45+im*.55,0,1)**1.15*C(1.10,.88,.66)*k*1.35+.004; ww=w*1.34*rng.uniform(.94,1.06); cy=top(cx)-ww*.80+rng.uniform(-3,3)
            s=np.zeros((H,W),np.float32); cv2.ellipse(s,(int(cx),int(cy+ww*1.30)),(int(ww*.60),int(ww*.52)),0,0,360,1,-1); s=G(s,1.5)[...,None]; b=b*(1-s)+s*C(*((.40,.30,.21),(.34,.17,.11),(.24,.22,.20),(.36,.27,.15))[rng.integers(4)])*k*(.40+.9*np.clip(1-(x-cx+ww*.3)/(ww*.9),0,1))[...,None]*(.8+.3*np.sin((x-cx)/ww*26+(y-cy)/ww*5))[...,None]      # a cloak, in folds
            b=put(b,q,a,cx,cy,ww,flip=bool(rng.random()<.5),blur=1.6 if r==5 else 0,shadow=(int(w*.05),int(w*.05),w*.08,.7))
    b*=(1-.50*np.clip((y-690)/210,0,1))[...,None]; b+=glow(x,y,120,900,330,330)*C(.55,.23,.06)*.30; return finish(b,vig=.95)
def walls():   # half a tower, a crane, and the day's stone
    b=night(crop(11325,.10,.02,.80,.74,W,H),(1.08,.84,.62),1.25,.75); st=ashlar(0,21,5)
    hill=Ink(); hill.poly([(0,H),(0,690)]+[(u,690-34*np.sin(u/300.)-14*np.sin(u/71.)) for u in range(0,W+20,16)]+[(W,H)]); far=Ink(); far.poly([(0,H),(0,610)]+[(u,612-52*np.sin(u/330.+.6)-9*np.sin(u/47.)) for u in range(0,W+20,14)]+[(W,H)]); lay(b,far,C(.24,.15,.12))
    fw=Ink()
    for u in range(-10,430,14): fw.box(u,588-u*.02,u+15,640)
    for u in range(-10,430,28): fw.box(u,579-u*.02,u+15,592)
    for u in (30,170,310): fw.box(u,548,u+44,640); [fw.box(u-2+k*18,540,u+9+k*18,552) for k in range(3)]
    lay(b,fw,C(.40,.25,.17)*(ashlar(0,7,2)*.9)[...,None]); lay(b,hill,C(.10,.066,.045)*(.8+.5*fbm(60,5,8))[...,None])
    wl=Ink(); steps=[(-10,H),(-10,560),(96,560),(96,518),(215,518),(215,476),(330,476),(330,250),(372,250),(372,208),(470,208),(470,250),(520,250),(520,292),(566,292),(566,334),(610,334),(610,H)]; wl.poly(steps); sh=np.where(x<330,.52,np.clip(1.02-.95*(x-330)/280,.2,1)); sh=np.where((x<330)&(x>270),sh*(1-.5*(x-270)/60),sh)
    lay(b,wl,C(1.0,.74,.50)*(st*sh)[...,None]*.80); e=Ink()
    for a,c,h in((-10,96,560),(96,215,518),(215,330,476),(330,372,250),(372,470,208),(470,520,250),(520,566,292),(566,610,334)): e.box(a,h,c,h+4)
    lay(b,e,C(1.15,.85,.55)*.8); sl=Ink(); sl.box(395,330,407,372); sl.box(500,380,511,420); lay(b,sl,C(.03,.02,.018))
    wood=Ink(); L=lambda a,c,w:wood.poly([(a[0]-w,a[1]),(a[0]+w,a[1]),(c[0]+w*.8,c[1]),(c[0]-w*.8,c[1])]) if abs(a[1]-c[1])>abs(a[0]-c[0]) else wood.poly([(a[0],a[1]-w),(c[0],c[1]-w),(c[0],c[1]+w),(a[0],a[1]+w)])
    for u in (632,694,756): L((u,760),(u,300),4)
    for v in (340,450,560,670): L((604,v),(778,v-2),4); 
    for v in (450,560,670): L((632,v),(694,v-108),2.6); L((756,v),(694,v-108),2.6)
    L((470,250),(646,62),6); L((560,300),(646,62),5); wood.box(632,54,660,74)                                                      # the shear-legs
    lay(b,wood,C(.20,.115,.06)*(.75+.5*np.clip(1-(x-600)/300,0,1))[...,None]); rope=Ink(); rope.poly([(645,70),(647,70),(647,214),(645,214)]); rope.poly([(638,70),(640,70),(500,262),(497,262)]); rope.poly([(646,212),(612,240),(615,240),(646,216),(678,240),(681,240)]); lay(b,rope,C(.16,.10,.055))
    blk=Ink(); blk.box(606,238,688,286); lay(b,blk,C(1.05,.78,.52)*(.92-.55*(x-606)/82)[...,None]*(.85+.12*fbm(20,3,4))[...,None])
    g2=Ink(); g2.poly([(0,H),(0,800)]+[(u,802-26*np.sin(u/210.)-5*np.sin(u/37.)) for u in range(0,W+20,12)]+[(W,H)]); lay(b,g2,C(.23,.145,.09)*(.75+.35*fbm(50,5,8)+.5*np.exp(-np.clip(y-770,0,None)/40))[...,None])
    for px,py,ww,hh in((700,772,96,50),(800,792,110,56),(742,724,88,48),(160,806,120,56),(250,822,104,52),(890,760,80,44)): q=Ink(); q.box(px,py,px+ww,py+hh); lay(b,q,C(.62,.42,.27)*(.95-.6*(x-px)/ww)[...,None]*(.85+.15*fbm(20,3,6))[...,None]); q=Ink(); q.box(px,py,px+ww,py+5); lay(b,q,C(1.0,.70,.42)*.75)
    men=Ink()
    def man(u,v,k,arm=0):   # a workman: tunic, stride, a bent back; arm 1 reaches up, 0 stoops to a load
        s=1 if rng.random()<.5 else -1; k*=.86; ln=0 if arm else 9; P=lambda *q:[(u+s*a*k,v-c*k) for a,c in q]
        men.poly(P((-1,20),(-7,9),(-8,0),(-4,0),(-3.5,8),(2,17))); men.poly(P((0,20),(5,10),(4,0),(8.5,0),(8,11),(4,20)))
        men.poly(P((-5.5,15),(6,15),(5+ln*.4,27),(6.5+ln,38),(2+ln,41.5),(-3+ln*.8,40),(-5.5+ln*.4,30))); hx,hy=2.5+ln*1.25,46.5-ln*.25; cv2.ellipse(men.m,(int((u+s*hx*k)*2),int((v-hy*k)*2)),(int(3.7*k*2),int(4.7*k*2)),0,0,360,255,-1,cv2.LINE_AA)
        men.poly(P((4,38),(12,44),(19,55),(17,56.5),(9.5,47),(2,41)) if arm else P((3+ln,38),(15,28),(17,19),(14.5,18.5),(12,26),(5,33)))
        men.poly(P((-1,39),(-8,31),(-6,22),(-4,22.5),(-5,30),(1,35)))
    for u,v,k,a in((418,208,1.,1),(444,208,.95,0),(500,250,1.,1),(660,340,.9,0),(724,340,.9,1),(674,450,.9,1),(733,560,.9,0),(150,518,.95,1),(270,476,.95,0),(650,790,1.25,1),(868,786,1.25,0),(392,842,1.5,0),(92,838,1.5,1)): man(u,v,k,a)
    lay(b,men,C(.045,.028,.022)); b*=(1-.5*np.clip((y-730)/200,0,1))[...,None]; return finish(oil(np.clip(b,0,None),3,.5),vig=.8)
def coins():   # what you struck, spilled on the table
    b=np.asarray(Image.open(A+'/wood.webp').convert('RGB')).astype(np.float32)/255; b=np.tile(b,(4,4,1))[:H,:W]*1.7*(.08+glow(x,y,400,420,440,400)*C(1.05,.82,.55)*1.1)
    K=[pic(f'{A}/coins/{n}.webp') for n in('dolphins','sword','helmet','gorgon','ship','porch','grain','hands','legs','wall')]; sp=[(rng.normal(500,205),rng.normal(470,175)) for _ in range(40)]; sp.sort(key=lambda p:-np.hypot(p[0]-470,p[1]-450)); sp[-3:]=[(690,590),(300,560),(455,400)]
    for i,(cx,cy) in enumerate(sp):
        l=len(sp)-1-i; im,a=K[{0:0,1:3,2:4}.get(l,rng.integers(len(K)))]; t=rng.uniform(-14,14) if l<3 else rng.uniform(-150,150); w=(330,236,240)[l] if l<3 else 196*rng.uniform(.9,1.06); h,w0=a.shape; M=cv2.getRotationMatrix2D((w0/2,h/2),t,1.); im=cv2.warpAffine(im*a[...,None],M,(w0,h)); a=cv2.warpAffine(a,M,(w0,h)); im=im/np.maximum(a,1e-3)[...,None]
        g=.14+1.0*np.exp(-(((cx-420)/320)**2+((cy-430)/300)**2)); b=put(b,np.clip(im,0,1)**1.35*C(1.14,1.0,.82)*g*1.5,a,cx,cy-w/2,w,shadow=(9,13,9,.82))
    return finish(b,vig=.9)
if __name__=='__main__':
    for n in sys.argv[1:] or('assembly','walls','coins'): globals()[n]().save(f'{S}/{n}-2.webp',quality=74,method=5)

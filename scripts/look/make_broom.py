"""The woman with the broom: a tall veiled woman sweeping the far end of the porch at dusk (Plutarch, Dion 55). 960 x 900.
She is a photograph of a Greek bronze dancer (Met 1972.118.95); the porch and the broom are ours.
Run: python3 scripts/look/make_broom.py"""
import make_battles as B
from make_battles import *
W,H=960,900; B.W,B.H=W,H; x,y=grid(W,H); B.x,B.y=x,y
def broom():
    st=np.asarray(Image.open(A+'/stone.webp').convert('RGB')).astype(np.float32)/255; st=np.tile(st,(4,4,1))[:H,:W]; VX,VY=560,430       # everything runs to one point
    b=np.zeros((H,W,3),np.float32)+C(.05,.035,.035); d=crop(436455,.30,.02,.95,.30,360,450); d=night(d,(.98,.66,.56),.80,.75); b[:450,:360]=d; b[:450,:360]+=(glow(x,y,170,450,420,120)*C(.62,.24,.08)*.55)[:450,:360]     # a painted evening, between the columns
    sea=Ink(); sea.box(-10,436,430,H); rip=cv2.resize(np.random.default_rng(6).standard_normal((150,40)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); lay(b,sea,C(.060,.045,.060)*(1+.35*rip)[...,None]+glow(x,y,200,436,150,120)*C(.50,.20,.08)*np.clip(.55+.6*rip,0,1.4)[...,None])
    fl=Ink(); fl.poly([(-10,H),(330,590),(790,590),(W+10,760),(W+10,H)]); t=np.clip((y-590)/310,.001,1); u=(x-VX)/(t*420+60); joint=(np.abs((u*3.2)%1-.5)>.485)|(np.abs((1/(t+.16)*2.2)%1-.5)>.47)   # paving
    lay(b,fl,C(.50,.34,.24)*st*(1.5*(1-.6*joint))[...,None]*(.24+1.25*glow(x,y,480,650,330,140)+.80*glow(x,y,300,780,360,220)))
    ce=Ink(); ce.poly([(-10,-10),(W+10,-10),(W+10,60),(790,250),(330,250),(-10,40)]); lay(b,ce,C(.075,.045,.032)*(.8+.4*fbm(40,3,2))[...,None])
    for k in np.linspace(0,1,7)**1.7: v=250-240*k; bm=Ink(); bm.poly([(330-350*k,v),(790+180*k,v),(790+180*k,v-9-22*k),(330-350*k,v-9-22*k)]); lay(b,bm,C(.13,.075,.045)*(1-.5*k))
    bk=Ink(); bk.box(330,250,790,592); lay(b,bk,C(.86,.60,.42)*(ashlar(250,26,4)*.8)[...,None]*(.12+.80*glow(x,y,455,470,190,230)))       # the end wall, lit low
    rt=Ink(); rt.poly([(790,250),(W+10,60),(W+10,765),(790,592)]); lay(b,rt,C(.40,.25,.17)*st*(1.1*np.clip(1.0-(x-790)/210,.18,1))[...,None]*.75)
    dr=Ink(); dr.box(672,356,756,592); lay(b,dr,C(.50,.34,.23)*.55); dr=Ink(); dr.box(682,368,746,592); lay(b,dr,C(.018,.012,.012))                      # the door she is taller than
    for cx,w,top,base in((352,30,262,606),(262,46,215,662),(118,78,120,770)):                                                                            # columns, far to near
        c=Ink(); c.poly([(cx-w*.42,top+w*.5),(cx+w*.42,top+w*.5),(cx+w*.5,base),(cx-w*.5,base)]); s=np.clip((x-cx)/(w*.5),-1,1); fl_=.86+.14*np.cos(s*np.pi*5.5); lit=.10+.75*np.clip(-s*.75+.05,0,1)**1.2+.30*np.clip(s-.35,0,1)
        lay(b,c,C(1.0,.62,.38)*(lit*fl_)[...,None]*(.6+.5*st)); q=Ink(); q.poly([(cx-w*.45,top+w*.5),(cx+w*.45,top+w*.5),(cx+w*.72,top+w*.16),(cx-w*.72,top+w*.16)]); q.box(cx-w*.78,top-w*.12,cx+w*.78,top+w*.17); lay(b,q,C(.42,.25,.16)*(.35+.6*np.clip(.5-s*.6,0,1))[...,None])
    im,a=cutlight(255408,1200,.55); g=(im@C(.3,.59,.11))[...,None]; h,w=a.shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    e=np.clip(a-G(np.roll(a,34,1),12),0,1)[...,None]                                                                                                     # dusk along her left edge
    q=np.clip(g*2.1,0,1)**1.25*C(.56,.43,.41)*.66+e*C(1.0,.50,.24)*.55*(.4+g*2.2); q[...,:]*= (1.05-.45*np.clip(yy/h,0,1))[...,None]
    hh=352; ww=hh*w/h; X,Y=545,254
    sh=Ink(); sh.poly([(X-60,600),(X+70,598),(X+330,690),(X+250,735)]); b*=1-.55*G(sh.a()[...,0],9)[...,None]                                              # her shadow
    put(b,q,a,X,Y,ww)
    br=Ink(); hx,hy=X+ww*.44,Y+hh*.36; ex,ey=X+ww*.44+66,606
    dx,dy=ex-hx,ey-hy; L=np.hypot(dx,dy); nx,ny=-dy/L,dx/L; P=lambda t,o:(hx+dx*t+nx*o,hy+dy*t+ny*o); br.poly([P(-.30,2.6),P(-.30,-2.6),P(.80,-3),P(.80,3)]); lay(b,br,C(.42,.26,.15))
    rng=np.random.default_rng(4); tw=Ink()
    for o in np.linspace(-1,1,46): j=rng.uniform(-5,5); p,q_=P(.77,o*4),P(1.0+rng.uniform(-.03,.05),o*23+j); tw.poly([(p[0]-.9,p[1]),(p[0]+.9,p[1]),(q_[0]+.9,q_[1]),(q_[0]-.9,q_[1])])
    lay(b,tw,C(.50,.32,.17)*(.7+.3*np.sin(x*1.3))[...,None]); bd=Ink(); bd.poly([P(.78,6.5),P(.78,-6.5),P(.82,-7.5),P(.82,7.5)]); lay(b,bd,C(.22,.12,.07))
    b+=(glow(x,y,ex+34,600,90,22)*.10+glow(x,y,ex+70,585,120,40)*.05)*fbm(18,4,9)[...,None].clip(0,2)*C(1.0,.72,.5)                                       # dust
    return finish(oil(np.clip(b,0,None),3,.35),vig=.95)
if __name__=='__main__': broom().save(f'{A}/scenes/broom.webp',quality=76,method=5)

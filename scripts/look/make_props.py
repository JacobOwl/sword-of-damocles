"""Scenes built from real objects (Met Open Access) and a few modelled ones: coins, arms, mask, palm, dice. ui/look/art/scenes, 960 x 900.
Run: python3 scripts/look/make_props.py [id ...]"""
import sys
from kit import *
FONT=next(f for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf','/usr/share/fonts/truetype/freefont/FreeSans.ttf') if os.path.exists(f)); W,H=960,900; x,y=grid(W,H); rng=np.random.default_rng(7)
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
        tip=30+rng.uniform(0,70); u=(y-tip+50)/120; hw=17*np.clip(np.sin(np.clip(u,0,1)*np.pi),0,1)**.8; dd=x-x0-(y-450)*lean; f=np.clip(hw-np.abs(dd),0,1)[...,None]; b=b*(1-f)+f*(C(.62,.44,.26) if i%2 else C(.45,.35,.24))*np.where(dd<0,1.,.35)[...,None]*(.25+.9*glow(x,y,430,200,420,420))
    b[770:]=table(1.5)[770:]*(.12+glow(x,y,430,800,430,170)*C(1,.8,.5))[770:]
    for m,cx,top,w,g,fl in ((257638,215,330,330,1.25,False),(257635,765,250,370,1.5,True),(257637,480,330,500,1.7,False)):
        im,a=cutlight(m,1200,.60 if m!=257638 else .5,2); hh,ww=a.shape; fx=grid(ww,hh)[0]/ww; fy=grid(ww,hh)[1]/hh; rod=((im.max(2)-im.min(2))<.10)&(im.mean(2)>.36)&(np.abs(fx-.5)<(.05 if m!=257638 else .30))&(fy>(.62 if m!=257638 else .50)); rod=cv2.morphologyEx(rod.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5))); a=a*(1-G(cv2.dilate(rod,np.ones((9,9))),1)); im=np.clip(im,0,1)**1.25*C(1.12,.94,.74)*g; h=int(im.shape[0]*w/im.shape[1]); hh,ww=im.shape[:2]; im=im*(np.linspace(1.25,.55,ww)[None,:,None] if not fl else np.linspace(.55,1.25,ww)[None,:,None])
        b=put(b,im,a,cx,top,w,fl,shadow=(22,16,22,.85))
    return b
def mask():
    b=np.zeros((H,W,3),np.float32)+C(.022,.018,.02)+glow(x,y,560,420,430,430)*C(.30,.040,.028)
    im,a=cutlight(248389,1100,.5); im=np.clip(im,0,1)**1.5*C(1.18,.93,.66)*1.45; h,w=im.shape[:2]; im*=np.linspace(1.2,.42,w)[None,:,None]*np.linspace(.92,1.05,h)[:,None,None]
    return put(b,im,a,470,70,520,shadow=(95,40,38,.92))
def carthage():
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
def letter():   # a papyrus from Syracuse: the usual Greek opening of a letter, then filler in the same hand
    from PIL import ImageDraw,ImageFont
    pw,ph=620,800; q=np.asarray(Image.open(A+'/parchment.webp').convert('RGB')).astype(np.float32)/255; q=np.tile(q,(4,4,1))[:ph,:pw]; xx,yy=grid(pw,ph)
    f=lambda sx,sy:G(cv2.resize(rng.standard_normal((ph//sy+1,pw//sx+1)).astype(np.float32),(pw,ph)),.6)
    q=q*C(.97,.84,.60)*(1+.035*f(90,2)+.035*f(2,90))[...,None]; q[:,pw//2-2:pw//2+1]*=.93
    im=Image.new('L',(pw,ph),0); d=ImageDraw.Draw(im); fnt=ImageFont.truetype(FONT,33); L=['ΔΙΟΝΥΣΙΟΣΣΥΡΑΚΟΣΙΟΙΣ','ΧΑΙΡΕΙΝΕΙΕΡΡΩΣΘΕ','ΕΥΑΝΕΧΟΙΚΑΓΩΔΕΥΓΙΑΙΝΩ']; al='ΑΕΟΙΝΣΤΡΚΠΛΜΔΥΗΩΘΓ'
    L+=[''.join(al[int(abs(rng.normal(0,5)))%len(al)] for _ in range(21)) for _ in range(9)]
    for i,s in enumerate(L):
        X0=60+rng.uniform(-3,3)
        for ch in s:
            d.text((X0,62+i*47+rng.uniform(-1.6,1.6)),ch,font=fnt,fill=int(rng.uniform(170,250))); X0+=d.textlength(ch,font=fnt)+rng.uniform(1.0,2.6)
            if X0>pw-62: break
    ink=G(np.asarray(im)/255.,.7)[...,None]; q=q*(1-.88*ink)+C(.06,.04,.03)*.88*ink
    a=np.ones((ph,pw),np.float32); e=6+4*G(rng.standard_normal((ph,pw)),7)*8; a*=np.clip(np.minimum(xx,pw-xx)-e,0,1)*np.clip(np.minimum(yy,ph-yy)-e,0,1)
    curl=np.clip((yy-(ph-120))/110,0,1); q*=(1-.55*np.sin(curl*np.pi)*.8+.25*np.exp(-((yy-ph+60)/16)**2))[...,None]; q*=(1.05-.25*(yy/ph)**2)[...,None]
    s=cutlight(247144,700); lum=(s[0]@C(.3,.59,.11)); wax=np.clip(lum*1.5,0,1.2)[...,None]*C(.62,.055,.035)+(np.clip(lum-.72,0,1)[...,None]*C(1.2,.7,.6))
    for m,cx,cy,w in ((None,0,0,176),): 
        X,Y=xx-pw*.70,yy-ph*.74; th=np.arctan2(Y,X); R=88+7*np.sin(th*3+1)+5*np.sin(th*5)+3*np.sin(th*8+2); d2=np.hypot(X,Y); blob=np.clip(R-d2,0,1); dome=np.clip((R-d2)/16,0,1); q=q*(1-.5*np.clip(1-(d2-R)/16,0,1)*(1-blob))[...,None]
        c=C(.50,.035,.025)*(.35+.75*dome)[...,None]*(1+.35*np.clip(-(X+Y)/R/1.4,-1,1))[...,None]; q=q*(1-blob[...,None])+c*blob[...,None]; q=put(q.copy(),wax,s[1],pw*.70,ph*.74-60,122)
    b=table(1.6)*(.08+glow(x,y,430,360,430,420)*C(1.05,.84,.58)*1.1); im2,a2=spin(q,a,5.)
    return put(b,im2*(.20+1.02*np.exp(-((grid(im2.shape[1],im2.shape[0])[0]/im2.shape[1]-.42)/.42)**2-((grid(im2.shape[1],im2.shape[0])[1]/im2.shape[0]-.38)/.42)**2))[...,None]*C(1.1,.96,.76),a2,480,28,820,shadow=(18,24,18,.85))
def omen():   # the moon goes dark over the Great Harbour, as it did in 413 BC (Thucydides 7.50)
    s=rgb(11325); h,w=s.shape[:2]; s=cv2.resize(s[int(h*.03):int(h*.95),int(w*.14):int(w*.80)],(W,H),interpolation=cv2.INTER_AREA); L=(s@C(.3,.59,.11))[...,None]; b=L**1.6*C(.17,.21,.34)+(L-.35)*C(.10,.02,.0); hor=int(H*.727)
    mx,my,R=520,300,112; d=np.hypot(x-mx,y-my); t=np.sqrt(np.clip(1-(d/R)**2,0,1)); n=G(rng.standard_normal((H,W)),17)*26+G(rng.standard_normal((H,W)),5)*4; m=np.clip(R-d,0,1)[...,None]
    f=(.42+.55*np.clip((x-mx)*.55+(y-my)*.62+R*.35,0,None)/R/1.2)*(1-.20*np.clip(n,-1,1.4))*(.62+.38*t); moon=f[...,None]*C(.90,.23,.085)+np.exp(-((np.hypot(x-mx-14,y-my-16)-R-3)/7)**2)[...,None]*C(.9,.62,.42)*.35*((x-mx+y-my)>0)[...,None]
    b=b*(1-m)+moon*m; b+=glow(x,y,mx,my,190,190,1.3)*C(.30,.055,.02)*(1-m)*.9
    r=(y>hor)*np.exp(-((x-mx)/(34+(y-hor)*.42))**2)*(np.sin(y*.75+np.sin(x*.05)*2.2+n*3)>.15)*np.clip(1.1-(y-hor)/330,0,1); b+=G(r,1.1)[...,None]*C(.72,.17,.06)*.8
    # headland and temple, black against the sky
    k=np.zeros((H,W),np.uint8); land=[(0,H)]+[(i,int(hor-60*np.exp(-((i-150)/170)**2)-9*np.sin(i/37)-4*np.sin(i/11))) for i in range(0,470,6)]+[(480,hor+4),(330,hor+60),(0,H)]; cv2.fillPoly(k,[np.array(land,np.int32)],255,cv2.LINE_AA)
    by=hor-58; T=lambda *a:cv2.rectangle(k,a[:2],a[2:],255,-1); T(48,by-6,262,by+14)
    for i in range(6): T(58+i*37,by-86,74+i*37,by)
    T(48,by-104,262,by-86); cv2.fillPoly(k,[np.array([(42,by-104),(155,by-142),(268,by-104)],np.int32)],255,cv2.LINE_AA)
    a=(k/255.)[...,None]; b=b*(1-a)+a*(C(.012,.012,.018)+glow(x,y,150,by-20,70,60)*C(.35,.12,.03)); return np.clip(b,0,None)
def grapes(b,cx,cy,n,r,seed):
    g=np.random.default_rng(seed); ps=[(cx+g.normal(0,r*2.6),cy-abs(g.normal(0,r*1.5))) for _ in range(n)]; ps.sort(key=lambda p:p[1])
    for px,py in ps:
        X,Y=(x-px)/r,(y-py)/r; d=X*X+Y*Y; m=np.clip((1-d)*r*.6,0,1)[...,None]; z=np.sqrt(np.clip(1-d,0,1)); nl=np.clip(-.55*X-.5*Y+.62*z,0,1); hl=np.exp(-((X+.36)**2+(Y+.40)**2)/.022)
        b[:]=b*(1-m)+m*(C(.20,.05,.12)*(.12+1.1*nl)[...,None]+C(.35,.12,.05)*(np.clip(X*.8+.1,0,1)*(1-z))[...,None]+hl[...,None]*C(.95,.8,.6)*.75)
    return b
def feast():
    f=rgb(247010); h,w=f.shape[:2]; f=cv2.resize(f[int(h*.04):int(h*.86),int(w*.03):int(w*.97)],(W,H),interpolation=cv2.INTER_AREA); b=G(np.clip(f,0,1),2.2)**1.5*(.05+glow(x,y,440,300,430,360)*C(1.1,.72,.42)*.75)
    b[665:]=table(1.7)[665:]*(.08+glow(x,y,440,740,520,190)*C(1.1,.8,.5)*1.2)[665:]; b[655:672]=C(.22,.12,.05)*(.3+glow(x,y,440,664,420,60))[655:672]
    lit=lambda o,g:(np.clip(o[0],0,1)**1.3*C(1.18,.95,.68)*g*np.linspace(1.2,.62,o[0].shape[1])[None,:,None],o[1])
    k=lit(cutlight(251098,1100,.45,2),1.45); b=put(b,*k,470,170,450,shadow=(24,14,20,.8)); j=lit(cutlight(255298,900),1.35); b=put(b,*j,790,390,250,True,shadow=(20,12,14,.8))
    b=grapes(b,215,742,34,17,3); c=lit(cutlight(247977,900,.34,1),1.5); b=put(b,*c,205,520,330,shadow=(18,10,12,.8)) if False else put(b,*c,640,585,330,shadow=(18,10,12,.85)); c=lit(cutlight(251091,900,.24,1),1.4); b=put(b,*c,330,690,360,shadow=(16,12,14,.85)); b=grapes(b,800,800,26,18,8)
    return b
def poison():
    b=table(1.8)*(.07+glow(x,y,420,380,430,410)*C(1.05,.84,.58)*1.15); im,a=cutlight(246647,1300,.5,3); im=np.clip(im,0,1)**1.25; h,w=im.shape[:2]; X,Y=grid(w,h); m=np.where(a>.5); cx,cy=(X[m].min()+X[m].max())/2,h/2; R=h*.36; d=np.hypot(X-cx,Y-cy); wine=np.clip((R-d)/3,0,1)[...,None]
    n=G(rng.standard_normal((h,w)),40)*60; im=im*(1-wine)+wine*(im*C(.46,.085,.10)+C(.050,.006,.010)); sh=np.exp(-(((X-cx+R*.38)/(R*.30))**2+((Y-cy+R*.46)/(R*.10))**2)); im+=(sh*(1+.3*n))[...,None]*C(.9,.72,.5)*.42*wine; im+=(np.exp(-((d-R+4)/4)**2)*np.clip(.5-(X-cx+Y-cy)/R/2,0,1))[...,None]*C(.6,.28,.18)*.6
    im=im*(1.18-.55*X/w)[...,None]*C(1.1,.94,.74)
    im+=np.exp(-((d-R*.62+n*5)/(R*.03))**2)[...,None]*C(.10,.20,.06)*wine*.5
    return put(b,im,a,490,110,850,shadow=(26,34,26,.88))
def vase(m,cx,cy,zoom,g=1.45):   # one painted scene, close, on a vase standing in the dark
    b=np.zeros((H,W,3),np.float32)+C(.024,.018,.016)+glow(x,y,480,430,520,470)*C(.16,.075,.03); im,a=cutlight(m,2000,.5,3); h,w=a.shape; ww=int(W*zoom); im=np.clip(im,0,1)**1.35*C(1.16,.94,.72)*g; b=put(b,im,a,W/2-(cx-.5)*ww,H/2-cy*ww*h/w,ww); return b*(.24+1.0*glow(x,y,430,400,470,450))
def horse(): return vase(247598,.52,.38,1.42)
def palm(): return vase(248902,.50,.42,1.18)
def hearth(): return vase(253348,.50,.50,1.55,1.3)
def amphora():
    b=np.zeros((H,W,3),np.float32)+C(.030,.024,.020)+glow(x,y,420,360,430,420)*C(.17,.095,.045); st=np.asarray(Image.open(A+'/stone.webp').convert('RGB')).astype(np.float32)/255; st=np.tile(st,(4,4,1))[:H,:W]; b+=st*glow(x,y,400,380,430,430)*C(1,.75,.5)*.9; b[770:]=table(1.6)[770:]*(.10+glow(x,y,420,830,470,130)*C(1.1,.8,.5))[770:]
    A1=cutlight(239969,1200,.5,2); A2=cutlight(239942,1200,.42,2); lit=lambda o,g:(np.clip(o[0],0,1)**1.4*C(1.2,.95,.68)*g*np.linspace(1.3,.40,o[0].shape[1])[None,:,None],o[1])
    for o,cx,w,g,fl in ((A1,150,250,.55,0),(A1,840,250,.45,1),(A2,300,370,.80,0),(A2,700,370,.62,0),(A1,500,300,1.5,0)): im,a=lit(o,g); hh=im.shape[0]*w/im.shape[1]; b=put(b,im,a,cx,820-hh+(30 if g>1 else 0),w,bool(fl),shadow=(26,10,20,.85))
    return b
if __name__=='__main__':
    for n in sys.argv[1:] or ('coins','arms','mask','carthage','dice','letter','omen','feast','poison','amphora','horse','palm','hearth'): finish(globals()[n]()).save(f'{A}/scenes/{n}.webp',quality=74,method=5)

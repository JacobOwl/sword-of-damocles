"""The eight backs: what the reign did."""
from coin import *
def waves(d,y,n=9,x0=-.72,x1=.72,H=10):
    w=(x1-x0)/n
    for i in range(n): x=x0+i*w; d.tube([(x,y+.02),(x+w*.35,y-.022),(x+w*.72,y-.030),(x+w*.86,y+.004),(x+w*.66,y+.010)],[.010,.014,.014,.010,.006],H,over=False)
    d.tube([(x0,y+.035),(x1,y+.035)],.008,6,smooth=False,over=False)
def ship():   # a trireme's prow, facing right
    d=Die(); d.dots()
    K=spline([(-.70,.40),(-.20,.42),(.25,.40),(.50,.345)],10); H=np.vstack([K,[(.74,.30),(.80,.33),(.80,.27),(.70,.235)],spline([(.70,.235),(.56,.19),(.475,.08),(.47,-.10),(.52,-.28),(.545,-.42),(.50,-.52)],8),spline([(.50,-.52),(.43,-.54),(.40,-.47),(.44,-.43)],6),spline([(.44,-.43),(.42,-.30),(.36,-.17),(.29,-.10)],8),[(-.70,-.12)]])
    d.dome(H,34,.16,flat=.35); g=d.h.copy()
    d.b=G(d.h,3)
    d.dome([(-.70,-.16),(.26,-.14),(.34,-.02),(.30,.045),(-.70,.045)],22,.03,flat=.7)        # the oar box
    for i in range(6): x=-.60+i*.15; d.dome(ring(0,360,.040)+[x,-.05],1,.02,over=False); d.ball(x,-.05,.050,8,lift=20); d.h=np.where(np.hypot(X-x,Y+.05)<.030,30,d.h)
    d.b=G(g,3); [d.tube([(-.70,y),(.10,y+.004),(.46,y-.03*k),(.60,y-.05*k)],[.013,.013,.012,.007],10,over=False) for k,y in((.6,.12),(1.,.20))]; d.tube([(-.70,.30),(.20,.30),(.60,.27),(.79,.29)],[.018,.018,.022,.026],14,over=False)
    for y in(.255,.29,.325): d.tube([(.60,y),(.83,.262+(y-.29)*1.0+.02)],[.012,.013],13,smooth=False)      # the ram, three-bladed
    d.dome(rot(spline([(-.075,0),(-.02,-.040),(.075,-.004),(-.01,.036)],8,True),-8,(.385,.055)),9,.03); d.b=G(d.h,1); d.ball(.385,.052,.022,6); d.cut(rot([(-.10,-.02),(-.02,-.066),(.09,-.03)],-8,(.385,.055)),.007,6)
    # shields and men along the deck
    d.b[:]=0; d.tube([(-.70,-.20),(.24,-.185)],.016,18,smooth=False)
    for i in range(5):
        x=-.58+i*.185; d.tube([(x+.05,-.23),(x+.072,-.62)],.008,9,smooth=False); d.dome(rot([(-.018,0),(0,-.075),(.018,0)],3,(x+.073,-.60)),11,.01); d.dome(spline([(x-.055,-.36),(x-.045,-.45),(x,-.475),(x+.045,-.44),(x+.05,-.36)],6,True),19,.05); d.tube([(x-.06,-.44),(x-.015,-.515),(x+.05,-.49)],[.010,.016,.009],10,over=False); d.ball(x,-.29,.082,24); d.b=G(d.h,2); d.tube(ring(0,360,.060)+[x,-.29],.007,5,smooth=False,over=False); d.ball(x,-.29,.018,5); d.b[:]=0
    for i in range(6): x=-.60+i*.15; d.tube([(x,.0),(x-.10,.47)],[.012,.014],24,smooth=False,lift=6); d.tube([(x-.088,.41),(x-.112,.53)],[.016,.024],18,smooth=False,lift=6)
    d.b[:]=0; waves(d,.52); waves(d,.62,7,-.56,.56); dolphin2(d,(.10,.78)); return d
def dolphin2(d,c):
    from coin_heads import dolphin; dolphin(d,c,4,1.05,1)
def merlons(x0,x1,y,h,n):   # a battlement, left to right
    w=(x1-x0)/(2*n-1); o=[]
    for i in range(n): a=x0+2*i*w; o+=[(a,y+h),(a,y),(a+w,y),(a+w,y+h)]
    return o
def wall():
    d=Die(); d.dots()
    d.dome(np.vstack([spline([(-.74,.44),(-.40,.36),(-.05,.40),(.35,.33),(.74,.42)],8),spline([(.70,.52),(.40,.70),(.0,.77),(-.40,.70),(-.70,.52)],8)]),15,.12)
    d.blocks(merlons(-.70,.70,-.10,.07,12)+[(.70,.42),(-.70,.42)],20,.088,.16,2)
    for x,y0,w,s in((-.56,-.34,.135,3),(.56,-.34,.135,4),(0,-.58,.185,5)):
        b=y0+.13; d.blocks([(x-w,b),(x+w,b),(x+w*1.06,.44),(x-w*1.06,.44)],36,.088,.15,s); d.blocks(merlons(x-w*1.03,x+w*1.03,y0,.075,3 if w<.15 else 4)+[(x+w*1.03,b+.02),(x-w*1.03,b+.02)],38,.075,.13,s+9); d.tube([(x-w*1.08,b+.03),(x+w*1.08,b+.03)],.013,42,smooth=False)
        for k in(-1,1): d.h=np.where(d.mask(box(x+k*w*.42-.024,b+.09,x+k*w*.42+.024,b+.185))>127,3,d.h)
    d.h=np.where(d.mask([(-.095,.44),(-.088,.10),(.088,.10),(.095,.44)])>127,4,d.h); d.b[:]=36; d.dome(box(-.15,.045,.15,.105),14,.02,flat=.6)
    d.b[:]=4; [d.dome(box(m*.047-.043,.10,m*.047+.043,.44),14,.01,flat=.8) for m in(-1,1)]; [d.ball(m*.047+k*.022,y,.008,6,lift=14) for m in(-1,1) for k in(-1,1) for y in(.16,.24,.32,.40)]
    rng=np.random.default_rng(3); d.b=G(d.h,8)
    for _ in range(26):
        x=rng.uniform(-.5,.5); y=.50+rng.uniform(0,.18)-abs(x)*.12; d.dome(rot(np.array(box(-1,-.7,1,.7))*rng.uniform(.03,.06),rng.uniform(-30,30),(x,y)),11,.03,flat=.4)
    return d
def bolt():   # a bolt on the belly-bow, seen from above
    d=Die(); d.dots(.93)
    for m in(-1,1):
        d.tube([(m*.04,-.30),(m*.26,-.42),(m*.50,-.34),(m*.66,-.12),(m*.76,-.10)],[.050,.054,.042,.026,.012],28); d.b=G(d.h,2); [d.tube([(m*x-.004,y-.05),(m*x+.004,y+.05)],.012,7,smooth=False,over=False) for x,y in((.15,-.375),(.18,-.39),(.42,-.385),(.45,-.37))]; d.b[:]=0
        d.tube([(m*.715,-.115),(m*.30,.18),(m*.02,.36)],[.008,.009,.010],10,smooth=False)
    d.dome([(-.085,-.24),(.085,-.24),(.085,.50),(.13,.62),(-.13,.62),(-.085,.50)],26,.05,flat=.5); d.tube([(-.24,.62),(-.12,.665),(0,.655),(.12,.665),(.24,.62)],[.022,.034,.036,.034,.022],28); d.h=np.where((np.abs(X)<.030)&(Y>-.24)&(Y<.42),12,d.h)
    d.dome(box(-.115,-.33,.115,-.20),34,.03,flat=.6); [d.ball(m*.078,y,.016,8,lift=33) for m in(-1,1) for y in(-.295,-.235)]
    d.b[:]=16; d.tube([(0,.36),(0,-.52)],.026,24,smooth=False,lift=6)
    for m in(-1,1): d.dome([(m*.014,.05),(m*.115,.16),(m*.115,.335),(m*.014,.30)],20,.02,flat=.5,lift=6); [d.cut([(m*.02,.10+i*.035),(m*.11,.19+i*.035)],.006,7) for i in range(5)]
    d.tube([(0,.35),(0,.02)],.020,26,smooth=False,lift=10,over=False)
    B=[(0,-.86),(.030,-.72),(.085,-.56),(.030,-.565),(.030,-.47),(-.030,-.47),(-.030,-.565),(-.085,-.56),(-.030,-.72)]; m=d.mask(B)>127; q=cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5)/R; d.h=np.where(m,14+np.clip(q/.05,0,1)*36,d.h); d.tube([(-.034,-.475),(.034,-.475)],.012,44,smooth=False,over=False); d.tube([(-.034,-.44),(.034,-.44)],.010,40,smooth=False,over=False)
    d.b[:]=0; d.ball(0,.36,.030,20,lift=20)
    for m in(-1,1):
        P=spline([(m*.30,.74),(m*.50,.58),(m*.62,.36),(m*.66,.12)],16); d.tube(P,.009,8,smooth=False)
        for i in range(5,len(P)-1,6):
            v=P[i+1]-P[i-1]; a=np.degrees(np.arctan2(v[1],v[0])); [leaf(d,P[i],a+k*36,.125,.026) for k in(-1,1)]
    return d
def porch():
    d=Die(); d.dots()
    for i,(w,y) in enumerate(((.74,.56),(.69,.50),(.64,.44))): d.dome(box(-w,y,w,y+.062),14+6*i,.012,flat=.8)
    d.dome(box(-.55,-.24,.55,.44),7,.02,flat=.8); d.b[:]=7; d.dome(box(-.10,-.06,.10,.44),1,.01); d.h=np.where((np.abs(X)<.085)&(Y>-.04)&(Y<.44),-3,d.h); d.tube([(-.10,.44),(-.095,-.055),(.095,-.055),(.10,.44)],.013,11,smooth=False,over=False)
    d.b[:]=4
    for x in np.linspace(-.53,.53,6):
        yy=np.linspace(-.21,.44,12); r=np.interp(yy,[-.21,.10,.44],[.050,.064,.070]); d.dome(np.vstack([np.c_[x-r,yy],np.c_[x+r,yy][::-1]]),36,.066,flat=.15); [d.cut([(x+k*.050,-.20),(x+k*.069,.435)],.009,9,smooth=False) for k in(-.86,-.45,0,.45,.86)]
        d.dome([(x-.052,-.215),(x-.088,-.255),(x+.088,-.255),(x+.052,-.215)],36,.03,flat=.4); d.dome(box(x-.092,-.285,x+.092,-.25),38,.01,flat=.8)
    d.b[:]=0; d.dome(box(-.655,-.345,.655,-.285),34,.012,flat=.8); d.dome(box(-.645,-.445,.645,-.355),30,.012,flat=.8); d.b=G(d.h,2)
    for i in range(12): x=-.595+i*.1082; d.dome(box(x-.030,-.442,x+.030,-.358),8,.01,flat=.8); [d.cut([(x+k*.012,-.435),(x+k*.012,-.365)],.006,7,smooth=False) for k in(-1,1)]
    d.b[:]=0; d.dome([(-.715,-.45),(.715,-.45),(0,-.755)],36,.02,flat=.8); d.dome([(-.56,-.475),(.56,-.475),(0,-.705)],1,.02); d.h=np.where(d.mask([(-.56,-.475),(.56,-.475),(0,-.710)])>127,12,d.h); d.b[:]=12; d.ball(0,-.560,.075,22); d.b=G(d.h,1.5); d.tube(ring(0,360,.050)+[0,-.560],.007,6,smooth=False,over=False); d.ball(0,-.56,.016,5); d.b[:]=12
    for m in(-1,1): d.tube([(m*.12,-.53),(m*.20,-.555),(m*.27,-.50),(m*.35,-.52),(m*.44,-.492)],[.022,.028,.024,.018,.008],15)
    d.b[:]=0; [leaf(d,(x,y),a,L,.030,16) for x,y,a,L in((0,-.74,-90,.13),(-.02,-.74,-135,.10),(.02,-.74,-45,.10),(-.70,-.45,-105,.10),(.70,-.45,-75,.10))]
    d.tube([(-.60,.68),(.60,.68)],.010,9,smooth=False); return d
def grain():
    d=Die(); d.dots(); S=spline([(-.10,.80),(-.03,.45),(.0,.10),(.01,-.30),(.0,-.52)],16); d.tube(S,[.020,.016,.012],14,smooth=False)
    for m,P in((1,[(-.05,.55),(.12,.36),(.34,.30),(.55,.44),(.62,.60)]),(-1,[(-.075,.66),(-.22,.44),(-.42,.40),(-.58,.54)])):
        p=spline(P,12); w=.050*np.sin(np.linspace(.35,np.pi,len(p)))**.8; v=np.gradient(p,axis=0); v/=np.hypot(*v.T)[:,None]; q=np.c_[-v[:,1],v[:,0]]*w[:,None]; d.dome(np.vstack([p+q,(p-q)[::-1]]),16,.05,flat=.25); d.cut(p,.008,7,smooth=False); d.cut(p+q*.5,.005,4,smooth=False); d.cut(p-q*.5,.005,4,smooth=False)
    n=10
    for i in range(n):
        y=.12-i*.066; x=np.interp(-y,-S[::-1,1][::-1],S[:,0]) if False else .004
        for m in(-1,1): d.tube([(x+m*.10,y-.06),(x+m*(.21-.005*i),y-.30),(x+m*(.33-.017*i),y-.50+.013*i)],[.007,.006,.004],8,over=False)
    for m in(-.5,.5,0): d.tube([(m*.06,-.55),(m*.14,-.70),(m*.20,-.84)],[.007,.006,.004],8,over=False)
    for i in range(n)[::-1]:
        y=.12-i*.066; k=1-.035*i
        for m in(-1,1): a=np.radians(-90+m*30); c=np.array([.004+m*.062*k,y]); e=np.array([np.cos(a),np.sin(a)])*.066*k; d.tube([c-e,c-e*.2,c+e*.5,c+e],np.array([.016,.043,.036,.010])*k,27,groove=.007); d.cut([c-e*.7,c+e*.8],.007,7,smooth=False)
        d.tube([(.004,y+.035),(.004,y),(.004,y-.05)],np.array([.012,.030,.008])*k,31,groove=.006)
    d.tube([(.004,-.50),(.004,-.545),(.004,-.62)],[.012,.030,.008],29)
    for a in range(0,360,45): d.tube(rot([(0,0),(.075,0)],a,(-.48,.10)),[.016,.005],10,smooth=False,over=False)
    return d
def hands():   # the pledge: right hands joined
    d=Die(); d.dots()
    for m,y in((-1,.055),(1,.075)):   # sleeves and forearms
        d.b[:]=0; d.tube([(m*.80,y+.05),(m*.55,y+.02),(m*.30,y-.01)],[.150,.130,.105],38,smooth=False); d.b=G(d.h,2)
        d.dome([(m*.90,y-.17),(m*.62,y-.175),(m*.585,y+.0),(m*.61,y+.205),(m*.90,y+.27)],14,.05,flat=.4); [d.cut([(m*.62,y-.12+.07*i),(m*.76,y-.13+.085*i),(m*.90,y-.12+.10*i)],.011,9) for i in range(4)]; d.tube([(m*.60,y-.17),(m*.565,y+.01),(m*.59,y+.20)],.017,9,over=False)
    L=lambda P:np.asarray(P,float)
    d.b[:]=0; d.h=np.where(np.hypot(X/1.0,Y/1.0)<.93,d.h,d.h)
    # the far hand (from the right): its back, then the near hand (from the left) over it
    d.dome(spline([(.36,-.09),(.24,-.16),(.06,-.17),(-.10,-.13),(-.17,-.02),(-.14,.13),(.02,.20),(.20,.20),(.36,.17)],8,True),36,.15,flat=.12)
    d.dome(spline([(-.36,-.11),(-.22,-.185),(-.05,-.19),(.08,-.13),(.125,-.02),(.11,.12),(.02,.205),(-.16,.20),(-.36,.15)],8,True),44,.15,flat=.12)
    for x,y in((.065,-.10),(.10,-.03),(.10,.05),(.06,.13)): d.bump(x,y,.035,.030,6)
    for y0,y1,l in((-.105,-.075,.27),(-.035,.0,.31),(.04,.075,.30),(.115,.145,.25)):   # the near hand's fingers close on the far wrist
        d.b[:]=24; d.tube([(.06,y0),(.06+l*.42,y0-.004),(.06+l*.78,(y0+y1)/2+.012),(.06+l,y1+.022)],[.042,.041,.038,.028],26,groove=.008); e=np.array([.06+l*.93,y1+.014]); d.b=G(d.h,2)
        d.cut([(.06+l*.40,y0-.030),(.06+l*.42,y0+.026)],.007,5,smooth=False); d.cut([(.06+l*.72,y0-.020),(.06+l*.70,y0+.034)],.007,5,smooth=False)
    for y0,x in((.165,-.02),(.215,.0)): pass
    for y,x0,x1 in((.215,-.27,-.02),(.17,-.30,-.05)):   # fingertips of the far hand come round beneath
        d.b[:]=8; d.tube([(x1,y+.012),((x0+x1)/2,y+.035),(x0,y-.002)],[.034,.036,.027],27,groove=.007)
    d.b[:]=30; d.tube([(.30,-.12),(.17,-.205),(.02,-.225),(-.09,-.185)],[.055,.050,.042,.030],26); d.tube([(-.30,-.13),(-.17,-.215),(-.03,-.265),(.09,-.262)],[.060,.054,.045,.032],32); d.b=G(d.h,2); d.dome(rot(spline([(-.030,-.018),(.022,-.016),(.032,0),(.022,.016),(-.030,.018)],5,True),4,(.075,-.268)),5,.015); d.cut([(-.075,-.29),(-.062,-.225)],.007,5,smooth=False)
    # above, a herald's staff; below, a branch of olive
    d.b[:]=0; d.tube([(0,-.33),(0,-.60)],.012,14,smooth=False); d.tube(ring(90,450,.060)+[0,-.655],.013,14,smooth=False); d.tube([(-.055,-.835),(-.075,-.77),(0,-.718),(.075,-.77),(.055,-.835)],[.008,.013,.015,.013,.008],14)
    P=spline([(-.46,.44),(-.20,.555),(.10,.57),(.46,.46)],14); d.tube(P,.011,10,smooth=False)
    for i in range(3,len(P)-1,6):
        v=P[i+1]-P[i-1]; a=np.degrees(np.arctan2(v[1],v[0])); [leaf(d,P[i],a+k*40,.155,.030) for k in(-1,1)]
        if i%4==1: d.ball(*(P[i]+[.02,.055]),.024,14)
    leaf(d,P[-1],-18,.14,.028); return d
def pen():   # a clerk's tablet, open, and the stylus across it
    d=Die(); d.dots(); rng=np.random.default_rng(9)
    for m,a in((-1,-7),(1,7)):
        P=lambda q:rot(q,a,(m*.315,-.02)); d.b[:]=0; d.dome(P(box(-.29,-.44,.29,.44)),30,.03,flat=.7); inn=d.mask(P(box(-.232,-.382,.232,.382)))>127; d.h=np.where(inn,15,d.h); d.b[:]=15
        for i in range(9):
            y=-.325+i*.078; x=-.20; e=.20 if i<8 else .04
            while x<e: w=min(rng.uniform(.018,.034),e-x+.01); k=rng.integers(4); q={0:[(x,y-.020),(x,y+.020)],1:[(x,y+.020),(x+w*.5,y-.020),(x+w,y+.020)],2:[(x+w,y-.018),(x,y),(x+w,y+.018)],3:[(x,y-.018),(x+w,y-.018)]}[int(k)]; d.cut(P(q),.0075,10,smooth=False); x+=w+.018
    [d.tube(ring(0,360,.036)+[0,y],.010,30,smooth=False,lift=6) for y in(-.28,.24)]
    d.b[:]=26; A,B=np.array([-.50,.60]),np.array([.52,-.50]); d.tube([A,A+(B-A)*.12,A+(B-A)*.8,B],[.004,.022,.026,.024],30,smooth=False,lift=6); u=(B-A)/np.hypot(*(B-A)); v=np.array([-u[1],u[0]]); d.dome([B-u*.02+v*.022,B+u*.10+v*.060,B+u*.13+v*.055,B+u*.13-v*.055,B+u*.10-v*.060,B-u*.02-v*.022],26,.03,flat=.4,lift=8); [d.cut([A+(B-A)*t+v*.03,A+(B-A)*t-v*.03],.009,10,smooth=False) for t in(.80,.83,.86,.20,.23)]
    # knucklebone and seal, the small things of a desk
    d.b[:]=0; d.ball(.46,.60,.072,22); d.b=G(d.h,1.5); d.tube(ring(0,360,.050)+[.46,.60],.007,5,smooth=False,over=False); [d.tube(rot([(0,0),(.034,0)],a,(.46,.60)),.007,5,smooth=False,over=False) for a in range(18,360,72)]
    return d

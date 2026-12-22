"""The reign's own coins, struck when it ends: ui/look/art/coins/<id>.webp. Our own designs, carved by script after the manner of Syracusan silver of about 405 BC. Invention, not real coins.
Run: python3 scripts/look/make_coins.py [id ...]"""
import os,sys
from concurrent.futures import ProcessPoolExecutor
from coin import *
OUT=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'ui/look/art/coins'); FULL='ΣΥΡΑΚΟΣΙΩΝ'
def sword():
    d=Die(); d.dots(); d.legend(FULL[:5],198,252); d.legend(FULL[5:],288,342)
    d.tube([(0,-.95),(.004,-.8),(0,-.665)],.0075,7)
    d.tube(ring(0,360,.034)+[0,-.635],.012,12,smooth=False); d.ball(0,-.565,.062,26)
    d.tube([(0,-.52),(0,-.32)],[.040,.052,.040],24)
    for y in np.linspace(-.49,-.345,6): d.cut([(-.06,y+.008),(.06,y-.008)],.008,9)
    B=spline([(-.066,-.25),(-.060,-.05),(-.082,.18),(-.092,.34),(-.066,.52),(-.028,.66),(0,.745)],10); B=np.vstack([B,B[::-1]*[-1,1]])
    m=d.mask(B)>127; q=cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5)/R; d.h=np.where(m,6+np.clip(q/.085,0,1)*25,d.h); d.tube([(0,-.25),(0,.40),(0,.66)],[.015,.011,.004],9,over=False,ground=29)
    d.h=G(d.h,.8); d.dome(spline([(-.24,-.325),(-.12,-.315),(0,-.33),(.12,-.315),(.24,-.325),(.245,-.262),(.12,-.248),(0,-.222),(-.12,-.248),(-.245,-.262)],8,True),27,.035); d.ball(-.245,-.294,.040,24); d.ball(.245,-.294,.040,24); d.ball(0,-.285,.024,13,lift=20)
    # laurel sprays beneath, one each side
    for s in(-1,1):
        P=spline([(s*.10,.80),(s*.34,.66),(s*.50,.42),(s*.54,.16)],20); d.tube(P,.010,9,smooth=False)
        for i in range(8,len(P)-1,6):
            v=P[i+1]-P[i-1]; a=np.degrees(np.arctan2(v[1],v[0]))
            for k in(-1,1): leaf(d,P[i],a+k*38,.150,.030)
        leaf(d,P[-1],np.degrees(np.arctan2(*(P[-1]-P[-4])[::-1])),.13,.028)
    return d
def gate():
    d=Die(); d.dots(); d.legend(FULL,200,340)
    d.dome(box(-.66,.50,.66,.56),14,.02,flat=.6)
    d.blocks([(-.64,.02),(-.50,.02),(-.50,.10),(-.40,.10),(-.40,.02),(-.27,.02),(-.27,.50),(-.64,.50)],18,.095,.17,3); d.blocks([(.27,.12),(.36,.18),(.45,.14),(.50,.27),(.60,.30),(.64,.50),(.27,.50)],18,.095,.17,4)
    T=[(-.31,.50),(-.28,-.36),(-.335,-.36),(-.335,-.56),(-.20,-.56),(-.20,-.44),(-.09,-.44),(-.09,-.56),(-.01,-.52),(.035,-.40),(.01,-.30),(.10,-.22),(.07,-.10),(.17,-.03),(.155,.08),(.27,.14),(.31,.50)]
    d.blocks(T,34,.096,.19,1); d.b[:]=0; d.dome([(-.345,-.36),(-.02,-.36),(.0,-.315),(-.345,-.315)],40,.02,flat=.7)
    d.h=np.where(d.mask([(-.145,.50),(-.128,.125),(.128,.125),(.145,.50)])>127,2,d.h); d.b[:]=30
    d.dome([(-.20,.045),(-.005,.052),(.018,.09),(-.012,.137),(-.20,.125)],20,.02,flat=.6); d.dome([(.022,.075),(.205,.115),(.195,.195),(.0,.158),(.032,.11)],18,.02,flat=.6)   # the lintel, broken in two
    # one leaf of the gate still hangs, the other is down
    d.b[:]=2; d.dome([(-.128,.22),(-.02,.275),(-.035,.515),(-.128,.495)],17,.02,flat=.7); [d.cut([(-.128,y),(-.02,y+.02)],.008,7) for y in(.31,.40)]; [d.ball(x,y,.010,6,lift=16) for x,y in((-.10,.27),(-.05,.29),(-.10,.36),(-.05,.375),(-.10,.45),(-.05,.465))]
    d.b[:]=0; d.dome([(.02,.545),(.30,.60),(.27,.685),(-.01,.63)],20,.02,flat=.7); [d.cut([(x,.54+(x)*.22),(x-.03,.65+x*.2)],.008,7) for x in(.08,.16,.24)]
    for x,y,s,a in((-.42,.63,.085,12),(-.22,.67,.07,-20),(.45,.64,.08,25),(-.08,.74,.06,40),(.15,.77,.055,-10),(.38,-.02,.055,30),(.30,-.22,.04,-15)): d.dome(rot(np.array(box(-1,-.65,1,.65))*s,a,(x,y)),20,.03,flat=.6)
    d.cut([(-.03,-.38),(-.07,-.27),(-.02,-.18),(-.06,-.06),(-.01,.03)],.013,20,2)
    for x in(-.21,):d.h=np.where(d.mask(box(x-.022,-.22,x+.022,-.06))>127,4,d.h)
    return d
def helmet():
    d=Die(); d.dots(); d.legend(FULL,208,332)
    # crest: a horsehair comb riding high, in strands
    C=[(.40,.16),(.56,-.06),(.50,-.40),(.20,-.62),(-.16,-.60),(-.40,-.40)]; o=np.array([.03,-.10])
    top=spline([(-.36,-.42),(-.18,-.62),(.12,-.665),(.40,-.52),(.565,-.24),(.60,.08),(.66,.36),(.72,.52)],12); low=spline([(-.26,-.36),(-.12,-.49),(.08,-.525),(.28,-.42),(.42,-.20),(.45,.05),(.47,.28),(.50,.46)],12)
    d.dome(np.vstack([top,low[::-1]]),20,.05,flat=.3)
    for i in range(2,len(top)-1,1): d.cut([low[i],(low[i]+top[i])/2+(top[min(i+1,len(top)-1)]-top[i])*.6,top[min(i+1,len(top)-1)]],.008,8)
    d.tube(low,.018,24,smooth=False)
    S=spline([(-.30,-.26),(-.22,-.40),(-.02,-.49),(.20,-.43),(.37,-.24),(.42,.02),(.40,.20),(.45,.36),(.52,.46)],10); S=np.vstack([S,spline([(.52,.46),(.38,.50),(.22,.46),(.12,.42)],8),spline([(.12,.42),(.02,.56),(-.16,.66),(-.29,.66)],8),spline([(-.29,.66),(-.262,.46),(-.248,.27),(-.232,.135)],8),spline([(-.232,.135),(-.150,.118),(-.075,.062),(-.055,.030),(-.12,.012),(-.215,.004),(-.262,.040)],8),spline([(-.262,.040),(-.282,.14),(-.300,.29)],6),spline([(-.300,.29),(-.352,.20),(-.366,.02),(-.345,-.13),(-.30,-.26)],8)])
    d.dome(S,46,.30,flat=.16); d.bump(.08,-.22,.26,.20,12,where=d.mask(S)/255.); d.bump(.25,.18,.14,.16,-6,where=d.mask(S)/255.)
    d.ground(1,2); d.tube(S[70:],.010,5,smooth=False,over=False,ground=None); d.tube([(-.35,-.10),(-.24,-.085),(-.10,-.075),(.02,-.03),(.06,.06)],[.012,.016,.006],8,over=False)   # brow
    d.cut([(.12,.42),(.20,.28),(.34,.22),(.42,.20)],.012,10); [d.ball(*p,.011,6) for p in spline([(.09,.40),(.0,.52),(-.14,.60),(-.23,.61)],5)]
    # the wreath, laid over the bowl
    P=spline([(-.315,-.20),(-.16,-.25),(.02,-.24),(.20,-.15),(.35,.0),(.42,.14)],16); d.tube(P,.012,10,smooth=False)
    for i in range(3,len(P)-2,8):
        v=P[i+1]-P[i-1]; a=np.degrees(np.arctan2(v[1],v[0]))+180
        for k in(-1,1): leaf(d,P[i],a+k*34,.155,.034,15,4)
        d.ball(*(P[i]+[.01,.0]),.017,12,lift=6)
    d.tube([(.42,.14),(.50,.22),(.52,.34),(.60,.40)],[.018,.014,.008],12); d.tube([(.42,.14),(.47,.28),(.45,.40),(.50,.52)],[.018,.014,.008],12)
    return d
from coin_heads import dolphins,gorgon,legs
from coin_backs import ship,wall,bolt,porch,grain,hands,pen
def job(k): i,n=k; strike(globals()[n](),11+i*17).save(f'{OUT}/{n}.webp',quality=88,method=5)
ALL=('sword','gate','helmet','dolphins','legs','ship','wall','bolt','porch','grain','gorgon','hands','pen')
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); ids=sys.argv[1:] or [n for n in ALL if n not in('dolphins','helmet','gorgon','grain')]   # those four are photographs of real coins now: coin_photos.py
    with ProcessPoolExecutor(4) as e: list(e.map(job,[(ALL.index(n),n) for n in ids]))

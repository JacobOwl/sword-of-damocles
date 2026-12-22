import sys,json,numpy as np,cv2,os
from scipy import ndimage as ndi
# id: (met id, cx, top, chin [sheet px], fade-start (sheet px, where the stand begins))
C={
'you':('248892',94,39,176,212),'leptines':('251493',98,28,172,216),'philistus':('248475',91,32,205,215),
'heloris':('252887',92,45,218,214),'hipparinus':('248722',100,42,148,208),'thearides':('255435',101,21,178,205),
'polyxenus':('253386',95,26,176,206),'theodorus':('248783',101,38,216,216),'andron':('248118',85,31,104,208),
'aristotle':('255420',108,37,212,212),'biton':('251520',91,43,206,214),'archylus':('248476',103,34,206,206),
'damon':('257882',96,52,208,205),'crinippus':('255693',97,54,206,204),'telines':('248106',107,26,216,218),
'timocrates':('249050',94,44,171,208),'zoippus':('253592',95,34,164,206),'dexippus':('249051',97,42,195,190),
'himilcon':('242401',89,27,224,222),'magon':('242393',110,25,210,210),'arcesilaus':('252470',91,33,141,216),'argeius':('250709',105,25,195,212),'exaenetus':('248144',94,43,180,206),'antisthenes':('248117',93,31,111,190),
'menes':('252536',89,37,207,206),'pharacidas':('252932',90,24,171,220),'marsyas':('250678',115,15,198,205),'philoxenus':('256530',94,51,186,188),
'magius':('251040',94,36,161,216),'eucles':('248800',94,46,191,218),'bodostor':('242387',107,34,224,226),'telesides':('251037',105,23,131,190),'doris':('257433',88,46,186,228),'aristomache':('254498',111,19,147,205),'damocles':('252953',111,28,176,188),
'aristus':('248804',112,25,209,212),
'hanno':('242388',94,44,201,215),
}
N=640
# heads whose background is too close to the stone to find by itself: outline traced by hand, in photo pixels
P=[(485,62),(560,65),(625,57),(700,75),(780,103),(845,145),(885,188),(925,240),(940,295),(975,345),(1000,410),(1000,510),(985,575),(955,612),(960,675),(973,735),(962,800),(918,855),(915,1050),(893,1155),(800,1208),(755,1237),(700,1232),(655,1272),(605,1290),(560,1310),(500,1325),(440,1308),(395,1328),(335,1326),(300,1278),(258,1262),(238,1205),(215,1110),(196,1075),(190,990),(182,930),(184,800),(192,770),(180,700),(150,698),(128,655),(104,615),(98,560),(72,505),(74,440),(80,395),(125,335),(150,270),(180,215),(240,155),(350,115),(420,85)]
OUTLINE={'248804':[(600+2.5*x,300+2.5*y) for x,y in P]}
GAMMA={'248804':.62}   # a dark photograph, opened up
SRC=os.environ.get('LOOK_SRC','.cache/met')
def load(mid,k=0):
    f=f'{SRC}/{mid}_{k}.jpg'
    if not os.path.exists(f):
        os.makedirs(SRC,exist_ok=True); import urllib.request; open(f,'wb').write(urllib.request.urlopen(f'https://storage.googleapis.com/gcs-public-data--met/{mid}/{k}.jpg',timeout=90).read())
    im=cv2.imread(f)
    return cv2.LUT(im,(255*(np.arange(256)/255)**GAMMA[mid]).astype(np.uint8)) if mid in GAMMA else im
def cut(im,cx,top,chin,fade,hard=False,outline=None):
    """returns bgr float crop NxN, soft mask"""
    H,W=im.shape[:2]
    s=min(230/W,260/H)/1.044  # image px -> sheet px
    cx,top,chin,fade=[v/s for v in(cx,top,chin,fade)]
    hh=chin-top; side=hh/0.66
    x0=cx-side/2;y0=top-side*0.13
    M=np.float32([[N/side,0,-x0*N/side],[0,N/side,-y0*N/side]])
    pre=max(1,side/N/1.2)
    src=cv2.GaussianBlur(im,(0,0),pre*0.45) if pre>1.3 else im
    c=cv2.warpAffine(src,M,(N,N),flags=cv2.INTER_AREA if side>N else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    inside=cv2.warpAffine(np.full((H,W),255,np.uint8),M,(N,N))
    if outline is not None:
        q=cv2.transform(np.float32([outline]),M)[0]; a=np.zeros((N,N),np.uint8); cv2.fillPoly(a,[np.round(q).astype(np.int32)],1); a=cv2.erode(a,np.ones((3,3)))
        return c.astype(np.float32)/255,cv2.GaussianBlur(a.astype(np.float32),(0,0),1.3),a,min(int((fade-y0)*N/side),N)
    # background: fit smooth model from borders, then grabcut
    m=np.full((N,N),cv2.GC_PR_BGD,np.uint8)
    q=int(N*0.66)
    cv2.ellipse(m,(N//2,int(N*0.13+q/2)),(int(q*0.40),int(q*0.52)),0,0,360,int(cv2.GC_PR_FGD),-1)
    cv2.ellipse(m,(N//2,int(N*0.13+q/2)),(int(q*0.24),int(q*0.36)),0,0,360,int(cv2.GC_FGD),-1)
    ty=int((top-y0)*N/side)
    m[:max(4,ty-14)]=cv2.GC_BGD
    b=10; m[:,:b]=np.where(m[:,:b]==3,3,cv2.GC_BGD) if True else 0
    fy=int((fade-y0)*N/side)
    if fy<N: m[min(N-1,fy+6):]=cv2.GC_BGD
    if hard:
        f=c.astype(np.float32); g=f.mean(2); ch=(f.max(2)-f.min(2))
        sd=np.sqrt(np.maximum(cv2.blur(g*g,(9,9))-cv2.blur(g,(9,9))**2,0)); chs=cv2.blur(ch,(9,9))
        B=(((sd<3.2)&(chs<13))).astype(np.uint8); B=cv2.morphologyEx(B,cv2.MORPH_OPEN,np.ones((9,9)))
        l,n=ndi.label(B); ed=set(np.unique(np.r_[l[:,0],l[:,-1],l[0]]))-{0}
        B=np.isin(l,list(ed)); core=np.zeros((N,N),np.uint8); cv2.ellipse(core,(N//2,int(N*0.13+q/2)),(int(q*0.2),int(q*0.34)),0,0,360,1,-1)
        m[B&(core==0)]=cv2.GC_BGD
    lab=c.copy()
    bg=np.zeros((1,65));fg=np.zeros((1,65))
    cv2.grabCut(lab,m,None,bg,fg,7,cv2.GC_INIT_WITH_MASK)
    a=((m==1)|(m==3)).astype(np.uint8)
    # biggest piece, fill holes
    l,n=ndi.label(a); 
    if n>1:
        sz=ndi.sum(a,l,range(1,n+1)); a=(l==1+int(np.argmax(sz))).astype(np.uint8)
    a=ndi.binary_fill_holes(a).astype(np.uint8)
    a=cv2.morphologyEx(a,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(7,7)))
    a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(9,9)))
    a=cv2.erode(a,np.ones((3,3)))
    af=cv2.GaussianBlur(a.astype(np.float32),(0,0),1.3)
    return c.astype(np.float32)/255,af,a,min(fy,N)
if __name__=='__main__':
    from PIL import Image
    ids=sys.argv[1:] or list(C)
    rows=[]
    for i in ids:
        mid,*r=C[i]; c,af,a,fy=cut(load(mid),*r,outline=OUTLINE.get(mid))
        v=(c*af[...,None]+np.array([.55,.1,.55])*(1-af[...,None]))
        v=(v*255).astype(np.uint8); v=cv2.resize(v,(280,280)); cv2.putText(v,i,(4,14),0,.5,(0,255,255),1); rows.append(v)
    while len(rows)%7: rows.append(np.zeros((280,280,3),np.uint8))
    cv2.imwrite('cuts.jpg',np.vstack([np.hstack(rows[k:k+7]) for k in range(0,len(rows),7)]))

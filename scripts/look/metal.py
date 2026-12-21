"""Shared lamp-lit metal: turns a height field and a material map into colour. Used for the sword and the bond links."""
import numpy as np, cv2
C=np.array
G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
MET={'gold':(C([1.0,.70,.30]),C([.12,.065,.018])),'silver':(C([.86,.88,.90]),C([.06,.062,.07])),'bronze':(C([.86,.50,.24]),C([.075,.038,.015])),
 'iron':(C([.62,.62,.68]),C([.045,.044,.05])),'verdigris':(C([.42,.62,.42]),C([.03,.06,.04]))}
def shade(h,mat,names,seed=3,rough=.35):
    H,W=h.shape; rng=np.random.default_rng(seed); fine=rng.standard_normal((H,W)).astype(np.float32)
    hs=G(h,1.1)+G(fine,3)*3*rough
    gx=cv2.Sobel(hs,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(hs,cv2.CV_32F,0,1,ksize=3)/8
    n=np.dstack([-gx,-gy,np.ones_like(hs)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    R=np.dstack([2*n[...,2]*n[...,0],2*n[...,2]*n[...,1],2*n[...,2]**2-1])
    def lobe(d,p): d=C(d,np.float32);d/=np.linalg.norm(d);return np.clip(R@d,0,1)**p
    env=(lobe([-.25,-.35,.90],2.2)*.62)[...,None]*C([.62,.52,.40])+(lobe([-.75,-.35,.56],7)*1.5+lobe([-.55,-.25,.8],40)*2+lobe([-.95,.1,.2],9)*.6)[...,None]*C([1,.86,.64])+(lobe([.9,.05,.35],8)*.75)[...,None]*C([1,.27,.13])+(lobe([.15,.5,.85],5)*.5)[...,None]*C([.5,.62,.78])
    ndl=np.clip(n@C([-.6,-.45,.66]),0,1)[...,None]; hi=lobe([-.55,-.25,.8],60)[...,None]
    st=np.clip(G(fine,9)*9*.5+.5,0,1)[...,None]; out=np.zeros((H,W,3))
    for k,nm in enumerate(names,1):
        m=(mat==k)[...,None]
        if isinstance(nm,str): f,a=MET[nm]; v=env*f*1.12*(1-.25*st)+a
        else: v=nm*(ndl*1.2+.25)+hi*C([1,.85,.75])*1.2+env*.10      # stone, enamel, leaf: a plain colour
        out=np.where(m,v,out)
    out=out*(1+.1*out)/(1+.32*out)*1.12
    return np.clip(out,0,1)**.94

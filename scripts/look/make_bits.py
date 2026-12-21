"""Bond links and surfaces for the new game: ui/look/art/links/*.webp (192 px), stone.webp, parchment.webp, wood.webp. Drawn by script: invention."""
import os,json,numpy as np,cv2
from PIL import Image
from metal import *
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); A=os.path.join(ROOT,'ui/look/art'); os.makedirs(A+'/links',exist_ok=True)
N=576; y,x=np.mgrid[0:N,0:N].astype(np.float32); X=x-N/2; Y=y-N/2
class L:
    def __init__(s): s.h=np.zeros((N,N),np.float32); s.m=np.zeros((N,N),np.uint8)
    def add(s,d,r,k,base=0,sq=1.):   # tube: distance field d to its centre line, radius r
        t=np.clip(1-(d/r)**2,0,1)**(.5*sq); v=t*r*.9+base; q=(d<r)&(v>s.h); s.h[q]=v[q]; s.m[q]=k
def stad(X,Y,a,r):  # distance to a stadium outline: half-length a, radius r
    return np.abs(np.hypot(np.maximum(np.abs(X)-a,0),Y)-r)
def seg(ax,ay,bx,by):
    dx,dy=bx-ax,by-ay; t=np.clip(((X-ax)*dx+(Y-ay)*dy)/(dx*dx+dy*dy),0,1); return np.hypot(X-ax-t*dx,Y-ay-t*dy)
def save(l,names,name,rough=.35):
    o=shade(l.h,l.m,names,rough=rough); a=G(l.m>0,1.2)
    occ=G(np.maximum(cv2.dilate(l.h,np.ones((31,31)))-l.h-12,0),7)/60; o=o*(1-np.clip(occ,0,.55))[...,None]
    Image.fromarray((np.dstack([o,np.clip(a,0,1)])*255).astype(np.uint8),'RGBA').resize((192,192),Image.LANCZOS).save(f'{A}/links/{name}.webp',quality=88,method=5)
red=C([.42,.02,.03]); purple=C([.30,.03,.26]); leaf=C([.42,.46,.16]); ivory=C([.86,.74,.55])
# debt: a silver link closed by a coin
l=L(); l.add(stad(X,Y,95,120),38,1); d=np.hypot(X,Y); l.add(np.maximum(d-92,0),18,2,30); q=d<92; l.h[q]=np.maximum(l.h[q],46); l.m[q]=2; l.add(np.abs(d-80),8,2,44)
# an owl's stare, near enough: two eyes and a beak
for s in(-1,1): l.add(np.abs(np.hypot(X-s*30,Y+16)-20),7,2,46); l.add(np.hypot(X-s*30,Y+16),9,2,48)
l.add(seg(0,-6,0,34),9,2,46); save(l,['silver','silver'],'debt')
# marriage: two gold rings through each other
l=L(); a=np.hypot(X+72,Y); b=np.hypot(X-72,Y); l.add(np.abs(a-128),34,1); l.add(np.abs(b-128),34,1,6*1.0)
ov=(np.abs(a-128)<34)&(Y<0)&(np.abs(X)<90); l.h[ov]=np.maximum(np.clip(1-((np.abs(a-128))/34)**2,0,1)**.5*30+22,0)[ov]; l.m[ov]=1
g=np.hypot(X+72,Y+128); l.add(g,30,2,24); save(l,['gold',red],'marriage',.15)
# oath: bronze link bound in the goddess's purple, with her torch
l=L(); l.add(stad(X,Y,95,120),38,1); 
for s in(-1,1):
    for k in range(-1,2): l.add(np.abs((X-s*0)-k*46+ (Y-s*120)*.35)+np.maximum(np.abs(Y-s*120)-40,0)*9,17,2,24)
l.add(seg(0,-10,0,96),15,3,8); l.add(np.abs(seg(0,-14,0,-10))*1.0,30,3,8); fl=np.hypot(X/ (1-.35*np.clip((-Y-30)/70,0,1)),(Y+52)/1.7); l.add(fl,30,4,14)
save(l,['bronze',purple,'gold',C([1.0,.42,.08])],'oath')
# hostage: a thin gold child's bracelet, two snake heads that do not quite meet, on an iron ring
l=L(); d=np.hypot(X,Y); ang=np.arctan2(Y,X); tw=np.abs(d-128-7*np.sin(ang*14)*.55); op=(np.abs(ang+np.pi/2)>.24); l.add(np.where(op,tw,999),27,1)
for s in(-1,1): px,py=128*np.cos(-np.pi/2+s*.30),128*np.sin(-np.pi/2+s*.30); l.add(np.hypot((X-px),(Y-py)*1.25),40,1,6); l.add(np.hypot(X-px-s*4,Y-py+8),9,2,40)
l.add(np.abs(np.hypot(X-0,Y-128)-62),19,3,20); save(l,['gold',red,'iron'],'hostage',.15)
# seat: a heavy square bronze link
l=L(); sd=np.maximum(np.abs(X)/1.38,np.abs(Y)); rd=(np.abs(X/1.38)**7+np.abs(Y)**7)**(1/7); l.add(np.abs(rd-128),42,1,0,.6); 
for sx in(-1,1):
    for sy in(-1,1): l.add(np.hypot(X-sx*172,Y-sy*122),20,2,38)
l.add(np.abs(np.abs(Y)-26)+np.maximum(np.abs(X)-74,0),12,2,6); l.add(np.abs(np.abs(X)-60)+np.maximum(np.abs(Y)-52,0),12,2,8); save(l,['bronze','gold'],'seat')
# fear: black iron with thorns
l=L(); l.add(stad(X,Y,95,120),40,1)
for t in np.linspace(0,2*np.pi,11)[:-1]:
    cx,cy=np.cos(t)*205,np.sin(t)*120; k=np.hypot(cx/205,cy/120); ox,oy=cx*1.36,cy*1.75; dd=seg(cx*.98,cy*.98,ox,oy)
    tt=np.clip(((X-cx)*(ox-cx)+(Y-cy)*(oy-cy))/((ox-cx)**2+(oy-cy)**2),0,1); l.add(dd/(1.02-tt*.93),30,1,16)
save(l,['iron'],'fear',.9)
# goodwill: an olive branch bent into a ring
l=L(); d=np.hypot(X,Y); l.add(np.abs(d-132)+2.5*np.sin(ang*9),13,1)
for k in range(26):
    t=k/26*2*np.pi; s=1 if k%2 else -1; rr=132+s*34; px,py=np.cos(t)*rr,np.sin(t)*rr; th=t+np.pi/2+s*-.55; u=(X-px)*np.cos(th)+(Y-py)*np.sin(th); v=-(X-px)*np.sin(th)+(Y-py)*np.cos(th); l.add(np.hypot(u/3.1,v)+np.abs(v)*.12,17,2,10)
save(l,['bronze',leaf],'goodwill',.2)
# plain iron link, link on edge, and a snapped one
l=L(); l.add(stad(X,Y,95,120),38,1); save(l,['silver'],'plain')
l=L(); l.add(seg(-190,0,190,0),42,1); save(l,['silver'],'edge')
rng=np.random.default_rng(4); jag=G(rng.standard_normal((N,N)),6)*160
l=L(); gap=(np.abs(X-40+Y*.3+jag)<46)&(Y<0); bent=stad(X,Y+np.where(Y<0,np.clip(60-np.abs(X-40),0,60)*.55*np.sign(X-40+1e-3),0),95,120); l.add(np.where(gap,999,bent),38,1); save(l,['silver'],'snapped',.8)
# surfaces (tile at the edges by wrapping noise)
def tile(n,s,seed):
    r=np.random.default_rng(seed).standard_normal((n,n)); f=np.fft.fft2(r); k=np.fft.fftfreq(n)*n; kk=np.hypot(*np.meshgrid(k,k)); o=np.fft.ifft2(f*np.exp(-(kk*s/n)**2*2)*(kk>0)).real; return (o/o.std()).astype(np.float32)
n=512
v=np.abs(tile(n,60,1)+.5*tile(n,20,2)+.22*tile(n,8,3)); vein=np.exp(-(v/.045)**2)*np.clip(tile(n,70,4)*.6+.1,0,1); v2=np.abs(tile(n,90,7)+.4*tile(n,24,8)); vein+=.5*np.exp(-(v2/.03)**2)
b=C([.088,.072,.062])*(1+.16*tile(n,40,5)+.07*tile(n,3,6))[...,None]+vein[...,None]*C([.20,.145,.085])*.55
Image.fromarray((np.clip(b,0,1)*255).astype(np.uint8)).save(A+'/stone.webp',quality=70,method=5)
p=C([.915,.850,.715])*(1+.030*tile(n,90,11)+.018*tile(n,22,12)+.014*tile(n,2.2,13))[...,None]; fib=np.exp(-(np.abs(tile(n,14,14)+.0)/.03)**2)*.05; p-=fib[...,None]*C([.6,.8,1.])
Image.fromarray((np.clip(p,0,1)*255).astype(np.uint8)).save(A+'/parchment.webp',quality=72,method=5)
r=np.random.default_rng(21); w=np.zeros((256,1024),np.float32); g=r.standard_normal((256,1024)); F=np.fft.fft2(g); ky=np.fft.fftfreq(256)*256; kx=np.fft.fftfreq(1024)*1024; KX,KY=np.meshgrid(kx,ky); w=np.fft.ifft2(F*np.exp(-(KX/5)**2-(KY/70)**2)).real; w/=w.std(); w2=np.fft.ifft2(F*np.exp(-(KX/14)**2-(KY/120)**2)*(np.abs(KY)>30)).real; w2/=w2.std()
b=C([.155,.088,.050])*(1+.22*w+.13*w2)[...,None]; Image.fromarray((np.clip(b,0,1)*255).astype(np.uint8)).save(A+'/wood.webp',quality=72,method=5)

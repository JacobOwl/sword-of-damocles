import numpy as np, math
from PIL import Image, ImageFilter
z=9; xs=range(273,279); ys=range(196,201)
H=np.zeros((len(ys)*256,len(xs)*256),np.float32)
for i,x in enumerate(xs):
  for j,y in enumerate(ys):
    a=np.asarray(Image.open(f"tiles/{z}_{x}_{y}.png").convert("RGB")).astype(np.float32)
    H[j*256:(j+1)*256,i*256:(i+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
# crop to Sicily window
def px(lon): return ((lon+180)/360*2**z-273)*256
def py(lat):
  r=math.radians(lat); return ((1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*2**z-196)*256
X0,X1,Y0,Y1=int(px(12.25)),int(px(15.75)),int(py(38.45)),int(py(36.55))
H=H[Y0:Y1,X0:X1]
land=H>0
# hillshade
gy,gx=np.gradient(H, 160.0)  # ~160 m per px at z9 lat 37
ex=2.2
slope=np.arctan(ex*np.hypot(gx,gy)); asp=np.arctan2(-gx,gy)
az,alt=math.radians(315),math.radians(40)
hs=np.sin(alt)*np.cos(slope)+np.cos(alt)*np.sin(slope)*np.cos(az-asp)
hs=np.clip(hs,0,1)
# palette
parch=np.array([236,222,188],np.float32); ink=np.array([92,64,40],np.float32)
sea=np.array([198,211,203],np.float32); deep=np.array([170,190,186],np.float32)
h,w=H.shape
img=np.zeros((h,w,3),np.float32)
d=np.clip(-H/2500,0,1)[...,None]
img[:]=sea*(1-d)+deep*d
# elevation tint on land: low parchment, high warm ochre
e=np.clip(H/1500,0,1)[...,None]
landc=parch*(1-e)+np.array([214,186,140],np.float32)*e
shade=(0.55+0.6*hs)[...,None]
landc=landc*shade
img[land]=landc[land]
# coast line: ink edge + water-lines (contours of distance)
from scipy import ndimage
dist=ndimage.distance_transform_edt(~land)
for k,(r,a) in enumerate([(1.5,0.9),(7,0.25),(13,0.16),(20,0.1)]):
  m=(np.abs(dist-r)<0.9)&(~land)
  img[m]=img[m]*(1-a)+ink*a
edge=land & ~ndimage.binary_erosion(land)
img[edge]=img[edge]*0.2+ink*0.8
# paper grain
rng=np.random.default_rng(1)
g=ndimage.gaussian_filter(rng.normal(0,1,(h,w)),1.2)*6
img+=g[...,None]
out=Image.fromarray(np.clip(img,0,255).astype(np.uint8))
out.save("relief.png")
print(out.size)
import json; json.dump({"x0":12.25,"x1":15.75,"y0":38.45,"y1":36.55,"w":w,"h":h},open("relief.json","w"))

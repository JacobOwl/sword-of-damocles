import math, os, subprocess
z=9
def tx(lon): return int((lon+180)/360*2**z)
def ty(lat):
    r=math.radians(lat); return int((1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*2**z)
x0,x1=tx(12.2),tx(15.9); y0,y1=ty(38.45),ty(36.5)
print(x0,x1,y0,y1)
for x in range(x0,x1+1):
  for y in range(y0,y1+1):
    f=f"tiles/{z}_{x}_{y}.png"
    if not os.path.exists(f):
      subprocess.run(["curl","-s","-o",f,f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"])

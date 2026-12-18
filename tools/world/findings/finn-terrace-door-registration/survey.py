from pyproj import Transformer
import numpy as np
T=Transformer.from_crs('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs','EPSG:4326',always_xy=True)
c,s=np.cos(.140637),np.sin(.140637)
def uv(e,n):
 a,b=T.transform(e,n)
 x,z=(a+80.542)*80920+320,(43.47-b)*111110-72
 return c*x+s*z,c*z-s*x
def en(u,v):
 return T.transform(-80.542+(-320+c*u-s*v)/80920,43.47-(72+s*u+c*v)/111110,direction='INVERSE')
if __name__=='__main__':print(en(34,14),en(61,16))
import laspy
q=[]
for name in ['4813','4812']:
 with laspy.open(name+'.laz') as ff:
  for p in ff.chunk_iterator(500000):
   a,b=np.asarray(p.x),np.asarray(p.y)
   r=p[(a>536710)&(a<536830)&(b>4812970)&(b<4813080)]
   if not len(r):continue
   u,v=uv(np.asarray(r.x),np.asarray(r.y))
   q.append(np.array([u,v,np.asarray(r.z)-330,r.intensity,r.point_source_id,r.classification]).T)
u,v,y,i,strip,k=np.vstack(q).T

# Windows are open. Keep all returns below 3 metres, including furniture.
def window(a,b,c,d,du=0,dv=0):
    return (u>a+du)&(u<b+du)&(v>c+dv)&(v<d+dv)

for box in [(33,35,15.5,17),(59.8,62.1,16.2,17.8),(34,34.55,13,15.6),(59.8,62.1,15.9,16.5)]:
    m=window(*box)
    below=m&(y<3)
    print(box,'all',m.sum(),'min',y[m].min(),'low',below.sum())
    if not below.any():continue
    print('all quantiles',np.percentile(y[below],[0,10,50,90,100]))
    for sid in np.unique(strip[m]):
        f=below&(strip==sid)
        print(sid,f.sum(),np.median(y[f]))
    bounds=[]
    for theta in np.arange(0,360,5):
        f=window(*box,.52*np.cos(np.deg2rad(theta)),.52*np.sin(np.deg2rad(theta)))&(y<3)
        if f.any(): bounds.append((np.median(y[f]),f.sum()))
    print('shift median and n',len(bounds),np.min(bounds,axis=0),np.max(bounds,axis=0))

for box in [(34.5,36.7,15.75,16.4),(38.6,39.6,16.8,21.4)]:
    m=window(*box)&(y>1.6)&(y<2)
    print('bench proxy',m.sum(),u[m].min(),u[m].mean(),v[m].mean())

# Optional City exports. Preserve native flight displacement for the checks.
import cv2
from pathlib import Path
for layer in [44,43,8]:
    if not Path(f'{layer}.png').exists():continue
    im=cv2.imread(f'{layer}.png')
    assert im.shape[:2]==(1600,2000)
    rows,cols=np.mgrid[-8:42:.05,8:86:.05]
    e,n=en(cols,rows)
    a=cv2.remap(im,((e-536720)*20-.5).astype('f'),((4813060-n)*20-.5).astype('f'),cv2.INTER_LINEAR)
    cv2.imwrite(f'local-{layer}.png',a)

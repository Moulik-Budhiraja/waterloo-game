"""Local SJU metres. All observations and assumptions are described in README.md."""
from itertools import product
import numpy as np

# Pixel centres read from the embedded site plan on page 9. Use one similarity
# rather than warping the gap between the buildings to fit.
px = np.array([803+653j,1083+281j,1275+653j,1009+653j,1277+579j,1166+685j])
roof = np.array([7.46+17.25j,52.3-47.4j,83.23+16.98j,39.32+16.92j,83.23+1.86j,65.17+20.82j])
k,b = np.linalg.lstsq(np.c_[px[:3],np.ones(3)],roof[:3],rcond=None)[0]
error = abs(k*px+b-roof)
print('2017 scale and intercept', k,b)
print('2017 RMS m', np.sqrt(np.mean(error[:3]**2)), 'held m', error[3:], 'held pixels', error[3:]/abs(k))
print('2017 signed / game Finn pixels', (34.271+14.291j-b)/k,(60.969+16.19j-b)/k)
assert 1 < error[3] < 1.5

# Rectified at 20 px/m from (8,-8). First three low-roof intersections
# estimate a translation. The outer terrace rim and high eave are checks.
controls=np.array([[24.25,12.05],[28.4,15.97],[39.31,15.94],[40.25,22.96],[39.32,16.92]])
for layer,pix in {
    44:[[322,389],[389,453],[620,451],[628,604],[622,464]],
    43:[[328,379],[391,445],[624,444]],  # shade and foliage obscure rim
    8:[[338,417],[407,480],[640,478],[637,613],[641,522]]
}.items():
    raw=np.array(pix)/20+[8,-8]
    shift=(controls[:3]-raw[:3]).mean(0)
    err=np.linalg.norm(raw+shift-controls[:len(raw)],axis=1)
    print(layer, 'shift',shift,'RMS m',np.sqrt(np.mean(err[:3]**2)),
          'held m',err[3:],'held px',20*err[3:])
    if layer==44:
        assert .4 < err[3] < .6
        print('spring bench gap proxy',np.array([613,529])/20+[8,-8]+shift)

# Glass courses and base (x1,y1,x2,y2), plus both edges of the right beam.
lines=np.array([[0,34,380,205],[0,130,380,270],[0,228,380,332],[0,327,380,398],
                [0,423,380,461],[0,519,380,525],[0,615,380,593],[0,715,380,656],
                [0,812,380,723],[95,1075,386,907],[1532,144,1690,0],[1430,142,1557,0]])
x1,y1,x2,y2=lines.T
m=(y2-y1)/(x2-x1)
vx,vy=np.linalg.lstsq(np.c_[m,-np.ones(len(m))],x1*m-y1,rcond=None)[0]
blocks=np.array([[33,94,94],[94,151,90],[151,200,84],[200,241,80],
                 [241,280,76],[280,315,72],[315,349,69],[349,379,67]])
left,right,height=blocks.T
print('VP',vx,vy,'square-block focal proxies',(vx-(left+right)/2)*height/(right-left))

anchor=np.array([34.271,14.291])
def ground(f=1600,vx=1088,vy=534,h=2.06):
    # First order pinhole with small pitch represented by horizon offset.
    def ray(x,y):
        a=(vx-960)/f
        return np.array([1+a*(x-960)/f,(x-vx)/f])*f/np.hypot(1,a)/(y-vy)
    eye=h*(910-vy)/(910-245)
    start=anchor-ray(990,910)*eye
    def to(x,y): return start+ray(x,y)*eye
    def plane(x):
        u,v=ray(x,910)
        return np.array([anchor[0],start[1]+(anchor[0]-start[0])*v/u])
    return np.array([start,plane(390),plane(560),plane(1420),to(1524,941),to(1685,885),to(1848,748)])

p=ground()
sweep=np.array([ground(*a) for a in product([1450,1750],[1040,1140],[514,554],[2,2.13])])
print('camera, glass, frame L/R, pier, near and far bench feet')
print(p,'\nparameter extrema\n',sweep.min(0),sweep.max(0))
# Compare front feet to seat clusters. They need not coincide.
bench=np.array([[35.16,16.095],[39.127,19.501]])
offset=p[-2:]-anchor
south=anchor+np.c_[offset[:,1],-offset[:,0]]
norm=lambda a: np.linalg.norm(a,axis=-1)
print('bench proxy miss east / facing south',norm(p[-2:]-bench),norm(south-bench))
print('worst east and best south far miss including 0.52 m')
d=sweep[:,-1]-anchor
good=norm(sweep[:,-1]-bench[-1]).max()+.52
bad=norm(anchor+np.c_[d[:,1],-d[:,0]]-bench[-1]).min()-.52
print(good,bad)
assert bad-good>4
for door in [[33.731,14.958],[60.969,16.19]]:
    r=norm(anchor-door)
    print('distance including 0.52 m', r-.52,r+.52)
assert anchor[1]+.52<14.958
assert p[2,1]<14.958<p[3,1]
# Remove the prior by solving for the common translation against each bench.
# These are approximate (different years, feet versus seats), not survey ties.
estimates=bench-offset
print('independent anchor proxies and mean',estimates,estimates.mean(0))
print('far held out after near translation',norm(estimates[1]-estimates[0]))
print('rotated equivalent', norm((bench[1]-south[1])-(bench[0]-south[0])))
assert norm(estimates[1]-estimates[0])<2
assert norm((bench[1]-south[1])-(bench[0]-south[0]))>6

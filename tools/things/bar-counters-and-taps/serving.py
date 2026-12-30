"""Blender recipe for the articulated serving. Reuse the kit serializer."""
from pathlib import Path
exec(Path(__file__).with_name('build.py').read_text().split('for molly in [False,True]:')[0])
# Narrow mullions leave the rising level readable in the opaque room batch.
for y,r in [(.002,.032),(.1635,.045)]:
    rod('vessel',0,y,0,r,.003,'e1eef0',n=20,k=3)
for j in range(10):
    a=j*math.pi/5
    for i in range(8):
        r=.032+.013*(i+.5)/8
        rod('vessel',r*math.cos(a),.012+.020*i,r*math.sin(a),.00135,.021,'a1babb',n=5,k=3)
rod('liquid',0,.082,0,.030,.156,'d88726',n=20,r2=.043,k=17)
rod('flow',0,.198,0,.004,.079,'ffbe43',n=8,k=17)
export('serving',320,0,dict(vessel='glass',liquid='glass',flow='glass'))

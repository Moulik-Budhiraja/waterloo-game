import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'fix-model-campus-rack-1/survey'))
from cam import fit,hit,proj,np
feet=[(405,710),(512,690),(600,673),(677,659),(440,747),(561,719),(659,698),(736,681)]
tops=[(424,580),(539,573),(635,565),(712,558)]
P=[((i-1.5)*.8145,.0324,z) for z in [.2997,-.2997] for i in range(4)]+[((i-1.5)*.8145,.91,0) for i in range(4)]
q=fit(P,feet+tops,[1]*8+[.6]*4,[(f,-3,1.6,-3,1,-.3,0) for f in [500,800,1100]])
print(q, (proj(q,P)-np.array(feet+tops)).round(2))
for p in [(225,630),(350,619),(5,656),(571,620),(890,710),(740,670)]:
 print(p,hit(q,p).round(3))
print("RMS distance in pixels, feet then all")
err=proj(q,P)-np.array(feet+tops)
print(*[np.sqrt(np.mean(np.sum(e*e,axis=1))) for e in (err[:8],err)])
def plan(x,z):
    a,b=x-103.1810566,z+30.3036775
    c,s=np.cos(.45914),np.sin(.45914)
    return np.round([a*c-b*s,a*s+b*c],3)
for layer,k,pts in [(42,36,[(416,22),(519,255),(231,397),(268,481)]),(44,40,[(480,59),(560,245),(251,449),(291,533)]),(8,36,[(235,368),(270,450)])]:
    print(layer,[plan(82+x/k,-58+y/k) for x,y in pts])
print('rack',plan(92.44,-48.33))

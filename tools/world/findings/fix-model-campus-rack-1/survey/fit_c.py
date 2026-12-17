# Proportions of the bolted C hoops outside PSE, inventory 192 photo 452 (iPhone 24 mm equivalent).
import numpy as np, itertools, os
exec(open(os.path.join(os.path.dirname(__file__),'fit.py')).read().split('best=None\nfor s,n')[0].replace('def res','def _old'))
H=[[(170,646),(121,725),(275,825),(250,740),(167.5,882),(250,937),(137.5,825)],[(340,611),(291,700),(446,780),(334,816),(420,856),(415,675)],
 [(477.5,586.5),(418.5,665),(575,725),(457.5,769),(542.5,799)],[(580,566.5),(514,635),(671,685),(552.5,732.5),(637.5,755)]]
def res(V,s):
 h,S,g,k=V[6:10];o=[];a0=np.arcsin(np.clip(g,.02,.98));a=np.linspace(a0,2*np.pi-a0,73)
 for i,ps in enumerate(H):
  P=cam(V[:6],887,np.stack([i*k-np.sin(a),0*a+i*S,h-np.cos(a)],1));o+=[near(np.array(q),P) for q in ps]
  ft=sorted(ps,key=lambda q:-q[1])[:2]
  for q,x in ((ft[0],g),(ft[1],-g)):o.append(cam(V[:6],887,np.array([[x+i*k,i*S,0.]]))[0]-q)
 return np.concatenate(o)
best=None
for yaw,ex,ey,ez in itertools.product((-.9,-.4,.2,.6,1,1.4),(-4,-1.5,1.5),(-5,-2.5),(3,)):
 V,e=solve(np.array([ex,ey,ez,yaw,.45,0,.9,1.8,.4,0]),None,list(range(10)),150)
 if np.isfinite(e@e) and V[2]>0 and V[6]>0 and (best is None or e@e<best[1]@best[1]):best=(V,e)
V,e=best;h=V[6]
print('skew per hoop/R %.3f'%V[9]);print('rms px %.2f  R=1: centre height %.3f, half gap at ground %.3f, spacing %.3f, overall/R %.3f, eye %s'%(np.sqrt(e@e/(len(e)/2)),h,V[8],V[7],1+h,V[:3].round(2)))
for D in (.76,.813,.864,.914):print('  centreline diameter %.3f -> overall %.3f gap %.3f spacing %.3f eye %.2f'%(D,(1+h)*D/2+.024,V[8]*D/2,V[7]*D/2,V[2]*D/2))

# Fit rack dimensions from two dated inventory photographs (single view metrology).
# Every hoop centreline is projected through a pinhole camera. Points were picked by eye, +-1.5 px.
import numpy as np, itertools
CX,CY=480,640
A={'f':887,'posts':[ # 70-544, 2026-11-19, iPhone 15 Pro Max 24 mm equivalent
 [(593.5,700),(593.5,600),(630,512.7),(683,502),(750,493),(817,487),(880,503),(894.7,560),(881.7,660),(868.7,760)],
 [(494.7,560),(499.7,660),(566.7,442.7),(633,436.3),(667,433),(703,560),(698,660)]],
 'base':[[(598,921),(857,874)],[(505,748),None],[(453,653),(609,628)],[(420,588),(545,574)]],'wheel':None}
B={'f':None,'posts':[ # 72-61
 [(249.6,720),(267.6,840),(280,606),(340,607),(400,613),(456,638),(485,720),(495.6,840)],
 [(460,537),(540,536),(611,720),(429,720)]],
 'base':[[(282,948),(507,1008)],[(437,800),(615,827)]],'wheel':[(296,680),(340,618),(408,787),(368,778),(310,732),(472,720)]}
def rot(w):
 t=np.linalg.norm(w)+1e-12;k=w/t;K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def cam(p,f,X):
 eye=p[:3];d=X-eye
 yaw,pitch,roll=p[3:6]
 F=np.array([np.cos(pitch)*np.sin(yaw),np.cos(pitch)*np.cos(yaw),-np.sin(pitch)]);R=np.array([np.cos(yaw),-np.sin(yaw),0]);U=np.cross(R,F)
 R,U=R*np.cos(roll)+U*np.sin(roll),-R*np.sin(roll)+U*np.cos(roll)
 z=d@F;return np.stack([CX+f*(d@R)/z,CY-f*(d@U)/z],-1)
def hoop(y,W,H,r):
 a=np.linspace(0,np.pi/2,12);p=[(-W/2,h) for h in np.linspace(0,H-r,15)]
 p+=[(-W/2+r-r*np.cos(t),H-r+r*np.sin(t)) for t in a]+[(x,H) for x in np.linspace(-W/2+r,W/2-r,15)]
 p+=[(W/2-r+r*np.sin(t),H-r+r*np.cos(t)) for t in a]+[(W/2,h) for h in np.linspace(H-r,0,15)]
 return np.array([(x,y,h) for x,h in p])
def near(q,P):
 a,b=P[:-1],P[1:];d=b-a;t=np.clip(((q-a)*d).sum(1)/((d*d).sum(1)+1e-9),0,1);v=q-a-d*t[:,None];i=(v*v).sum(1).argmin();return v[i]
def res(V,s,raw=False):
 p=V[:6];f=s['f'] or V[10];W=1;S,H,r=V[6:9];o=[]
 for i,ps in enumerate(s['posts']):
  P=cam(p,f,hoop(i*S,W,H,r));o+=[near(np.array(q),P) for q in ps]
 for i,b in enumerate(s['base']):
  for q,x in zip(b,(-.5,.5)):
   if q:o.append(cam(p,f,np.array([[x*W,i*S,0.]]))[0]-q)
 if s['wheel']:
  R,x0,y0,tilt=V[9],V[11],V[12],V[13];a=np.linspace(0,2*np.pi,73)
  h0=R-V[14]
  C=np.array([(x0+R*np.cos(t)*np.cos(tilt),y0+R*np.cos(t)*np.sin(tilt),h0+R*np.sin(t)) for t in a]);P=cam(p,f,C);o+=[near(np.array(q),P) for q in s['wheel']]
 return np.concatenate(o+[np.array([1e-3*(V[8]-.2)])])
def solve(V,s,free,it=400):
 lam=1e-2;e=res(V,s)
 for _ in range(it):
  J=np.stack([(res(V+h,s)-e)/1e-5 for h in np.eye(len(V))[free]*1e-5],1);G=J.T@J
  while lam<1e12:
   d=np.linalg.solve(G+lam*np.diag(np.diag(G)+1e-9),-J.T@e);N=V.copy();N[free]+=d;n=res(N,s)
   if n@n<e@e:V,e,lam=N,n,lam/4;break
   lam*=4
  else:break
 return V,e
best=None
for s,n,free in ((A,'70-544',list(range(9))),(B,'72-61',[0,1,2,3,4,5,6,7,8,9,10,11,12,13])):
 best=None
 for yaw,ex,ey in itertools.product((-.6,-.3,0,.3,.6),(-1.5,-.5,.5,1.5),(-2,-1.4)):
  V=np.array([ex,ey,1.9,yaw,.45,0,1.0,1.15,.2,.45,887,-.3,.8,0,.06]);
  try:V,e=solve(V,s,free,120)
  except Exception:continue
  if np.isfinite(e@e) and V[2]>0 and (best is None or e@e<best[1]@best[1]):best=(V,e)
 V,e=best;m=len(e)//2
 print(n,'rms px %.2f'%np.sqrt(e@e/m),'W=1 spacing %.3f height(above rail, centreline) %.3f radius %.3f f %.0f'%(V[6],V[7],V[8],s['f'] or V[10]),'eye',V[:3].round(2))
 if s['wheel']:
  k=.686/(2*V[9]);print('  wheel R/W %.3f -> W %.3f m, spacing %.3f, height %.3f, radius %.3f, eye height %.2f'%(V[9],k,V[6]*k,V[7]*k,V[8]*k,V[2]*k))
 else:
  # tube width at the front left post, y=700 px
  t=np.linspace(0,V[7]-V[8],200);P=cam(V,s['f'],np.stack([0*t-.5,0*t,t],1));i=abs(P[:,1]-700).argmin();X=np.array([-.5,0,t[i]])
  d=np.linalg.norm(X-V[:3]);g=cam(V,s['f'],np.stack([X,X+[.01,0,0]]));ppu=np.linalg.norm(g[1]-g[0])/.01
  v=X-V[:3];ppu/=abs(v[1])/np.hypot(v[0],v[1]);print('  tube OD / W %.4f ; OD 42.2 -> W %.3f ; OD 48.3 -> W %.3f'%(20.8/ppu,.0422/(20.8/ppu),.0483/(20.8/ppu)))

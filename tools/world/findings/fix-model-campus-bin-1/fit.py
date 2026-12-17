# Run with any Python that has numpy (Blender's works). Prints the result in README.md.
# Camera fit for inventory 43, attachment 32 (960 x 1280). Frame: s along the
# east arm from the outer corner of the concrete, t toward the lawn, y up.
# Scale comes from the published station size and the aerial strip width.
import numpy as np
W,D,F,B=1.5748,.4826,1.2129,1.0605
A=np.array([.8926,-.4510]);N=np.array([-.4510,-.8926]);O=np.array([88.27,126.22])
nw=np.array([-.5955,-.8033]);mw=np.array([.8033,-.5955]) # north arm, and toward its lawn
to=lambda v:np.array([v@A,v@N])
a2,m2=to(nw),to(mw)
rings=[ # feet (2), top, left, right, leg tops or None
 [(172.2,478.5),(190.6,476.4),(172.8,383.6),(131.5,417.8),(216,426)],
 [(243,511.6),(263.5,507.8),(245,399.3),(198,445),(291.8,445)],
 [(342,557),(365,551),(345,428),(292,490),(398,488)],
 [(491,625.4),(515.9,619.3),(506.3,459.1),(438.8,537.5),(560.7,522.3)],
 [(757.9,749.5),(785.8,736.9),(808.8,524.4),(712.2,652.9),(853.3,570.2)]]
back=[(261.8,432.4),(269.8,433.5),(259.7,360.8),(244.7,394.7),(281.3,392.6)]
def R(r):
    a=np.linalg.norm(r)+1e-12;k=r/a;K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]])
    return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
# base camera looks along -s: right = +t, down = -y, forward = -s
base=np.array([[0,0,1],[0,-1,0],[-1,0,0]],float) # columns s,y,t
def proj(p,c):
    q=R(c[3:6])@base@(np.asarray(p,float)-c[:3]);return np.array([480+c[6]*q[0]/q[2],640+c[6]*q[1]/q[2]])
names=['cs','cy','ct','r0','r1','r2','f','bs','bt','tc','OD','gap','leg']+['s%d'%i for i in range(5)]+['j3','j4','j5','nu','nm','w']
x0=np.array([9,1.6,.9,.2,.3,0,900, .98,.8,1.0,.8,.12,.12, 1.9,3.2,4.6,5.9,7.3, 4.5,5.9,7.2, 2.6,.95,1.73])
def circle(c,u,x):
    # ring of outer diameter OD whose lowest open ends meet the legs
    r=x[10]/2;g=x[11]/2;cy=x[12]+np.sqrt(max(r*r-g*g,1e-6))
    a=np.linspace(0,2*np.pi,181)
    return [(c[0]+u[0]*r*np.sin(q),cy+r*np.cos(q),c[1]+u[1]*r*np.sin(q)) for q in a]
def ring(c,u,obs,x,cam):
    g=x[11]/2;o=[]
    f=[proj((c[0]+s*u[0]*g,0,c[1]+s*u[1]*g),cam) for s in(-1,1)];f.sort(key=lambda p:p[0])
    o+=[f[0]-obs[0],f[1]-obs[1]]
    P=np.array([proj(p,cam) for p in circle(c,u,x)])
    o+=[[P[:,1].min()-obs[2][1]],[P[:,0].min()-obs[3][0]],[P[:,0].max()-obs[4][0]]]
    return np.concatenate([np.ravel(q) for q in o])
def res(x):
    cam=x[:7];o=[]
    L=lambda s,t,y,px,w=1:o.append(w*(proj((s,y,t),cam)-px))
    bs,bt=x[7:9]
    L(bs+W/2,bt-D/2,0,(99.5,474));L(bs+W/2,bt+D/2,0,(156,467));L(bs-W/2,bt-D/2,0,(49.2,450.2))
    L(bs+W/2,bt-D/2,F,(68,312.6));L(bs+W/2,bt+D/2,B,(131.5,329.8));L(bs-W/2,bt-D/2,F,(23.7,312))
    w=x[23];L(0,0,0,(1,455.5));L(*(to(np.array([88.84,124.0])-O)),0,(254.5,450.9),.6)
    for j,a,b in((18,(175,578),(456,520)),(19,(310,672),(636.9,581)),(20,(574.5,865),(940,683))):
        L(x[j],0,0,a);L(x[j],w,0,b)
    for i in range(5):o.append(ring((x[13+i],x[9]),(0,1),rings[i],x,cam))
    c=a2*x[21]+m2*x[22];o.append(.7*ring(c,m2,back,x,cam))
    o.append([30*(w-1.73),.02*(x[6]-887)]) # aerial width, 24 mm lens
    return np.concatenate([np.ravel(q) for q in o])
best=None
for r1 in(-.1,.2,.5):
  for cs in(8,9.5,11):
    x=x0.copy();x[0]=cs;x[4]=r1;lam=1e-1;r=res(x);e=r@r
    for k in range(300):
        J=np.array([(res(x+np.eye(len(x))[i]*1e-5*max(1,abs(x[i])))-r)/(1e-5*max(1,abs(x[i]))) for i in range(len(x))]).T
        H=J.T@J;d=np.linalg.solve(H+lam*np.diag(np.diag(H)+1e-9),-J.T@r)
        n=x+d;q=res(n);E=q@q
        if np.isfinite(E) and E<e:
            done=e-E<1e-7*e;x,r,e=n,q,E;lam=max(lam/5,1e-9)
            if done:break
        else:
            lam*=4
            if lam>1e12:break
    if best is None or e<best[0]:best=(e,x,r,np.linalg.pinv(H))
e,x,r,C=best;sd=np.sqrt(np.diag(C)*e/(len(r)-len(x)))
print('rms px',np.sqrt(e/len(r)),'max',abs(r).max())
for n,v,s in zip(names,x,sd):print(n,round(v,3),'+-',round(s,3))
w=lambda s,t:(O+A*s+N*t).round(2)
print('station',w(x[7],x[8]));print('camera',w(x[0],x[2]),x[1]);print('rings',[tuple(w(x[13+i],x[9])) for i in range(5)]);print('back',(O+nw*x[21]+mw*x[22]).round(2))

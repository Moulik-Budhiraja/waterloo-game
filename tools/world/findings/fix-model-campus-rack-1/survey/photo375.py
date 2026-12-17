from cam import *;from lm import lm
D=lambda x,y:(x/2.4+150,y/2.4+450)
F=961
# rack frame. unknown joint gap g. tops read at the middle of each hoop's bar
pts=[((0,.036,0),D(937,533),1),((0,.036,W),D(1096,483),1),((S,.036,W),D(893,441),1),((2*S,.036,W),D(725,404),1)]
pts+=[((i*S,.75,b),D(*p),.7) for i,b,p in [(0,0,(933,270)),(0,W,(1095,235)),(1,0,(733,250)),(1,W,(893,220)),(2,W,(718,200))]]
tops=[((0,0),(1012,172)),((1,0),(815,155)),((2,0),(643,143)),((3,0),(497,132)),((3,1),(490,127)),((4,1),(380,131)),((5,1),(280,124)),((6,1),(188,115))]
M=np.array([1,1,-1]);P=np.array([a for a,_,_ in pts])*M;p=np.array([b for _,b,_ in pts]);w=np.array([c for _,_,c in pts])
best=None
def f(q):
    c=np.r_[F,q[:6]]
    r=((proj(c,P)-p)*w[:,None]).ravel()
    t=proj(c,[(i*S+k*q[6],1.023,-W/2) for (i,k),_ in tops])-np.array([D(*a) for _,a in tops])
    return np.r_[r,(t*[.15,.7]).ravel(),(q[1]-1.5)*4]
for x in(-5,-3,-2):
  for z in(-1.5,0,1.5,3):
    for y in(1.2,1.5,1.9):
      q,e=lm(f,[x,1.5,z,y,-.15,0,-.6],150)
      if best is None or e<best[1]:best=(q,e)
q,e=best;c=np.r_[F,q[:6]];print('cost',e,'cam',q.round(3));print((proj(c,P)-p).round(1).tolist())
print((proj(c,[(i*S+k*q[6],1.023,-W/2) for (i,k),_ in tops])-np.array([D(*a) for _,a in tops])).round(1).tolist())
g=lambda p,y=0:hit(c,p,y)[[0,2]].round(2)
print('inner rail at wall edge',g(D(803,497),.036))
for y in (575,590,605):print('corner foot',y,g(D(803,y)),'h',up(c,D(803,437),hit(c,D(803,y))))
for h in (.5,.54,.6):print('from top',h,'corner',g(D(803,437),h),'joint',g(D(640,462),h),'east arm far outer',g(D(470,358),h),'walk face',g(D(0,545),h))
print('lamp',g(D(1188,348)),'gap',q[6]-0)

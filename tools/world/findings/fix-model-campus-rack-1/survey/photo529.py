from cam import *;from lm import lm
C=lambda x,y:(x/1.8,250+y/1.8)
r=[(466.3,726),(559.7,739),(664,751.7),(789,767.3),(510.7,713.7),(601.7,724),(700,736.7),(818.3,748.3)]
t=[(491.7,604.3),(581.7,609.3),(686.7,611.7),(805,616.7)]
# piers: centre u = k*3.668, face z=.155 out from the glass line; x=u, z toward the viewer negative
piers=[(-1,-1,C(300,742)),(0,-1,C(793,798)),(0,1,C(832,800)),(1,-1,(849.5,735))]
def model(q):
    c=np.r_[q[0],q[1:7]];u,v=q[7:9];S=.905*q[9];W=.666*q[9];K=q[9]
    R8=[(u+(i-1.5)*S,.036*K,v-W/2) for i in range(4)]+[(u+(i-1.5)*S,.036*K,v+W/2) for i in range(4)]
    T=[(u+(i-1.5)*S,1.023*K,v) for i in range(4)]
    X=[(k*3.668+s*.1625,0,-.155) for k,s,_ in piers]
    return c,R8+T,X
def f(q):
    c,A,X=model(q);return np.r_[((proj(c,A)-np.array(r+t))*np.array([1]*8+[.4]*4)[:,None]).ravel(),((proj(c,X)-np.array([p for *_,p in piers]))*.6).ravel(),(q[0]-961)/10]
best=None
for x in(2,4,6):
  for z in(-5,-7):
    for y in(-.8,-.5,-.2):
      q,e=lm(f,[961,x,1.6,z,y,.1,0,1.7,-.75,1],250)
      if best is None or e<best[1]:best=(q,e)
q,e=best;c,A,X=model(q);print('cost',e,'q',q.round(3));print((proj(c,A)-np.array(r+t)).round(1).tolist());print((proj(c,X)-np.array([p for *_,p in piers])).round(1).tolist())
# game: u = -47.797 + x, v = 203.21 - z
G=lambda h:(round(-47.797+h[0],2),round(203.21-h[2],2))
print('rack65 centre',G((q[7],0,q[8])))
L,Rr,fr=[hit(c,C(*k)) for k in ((233,930),(379,928),(305,942))];d=fr-c[1:4];d[1]=0;d/=np.linalg.norm(d);D=np.hypot(*(Rr-L)[[0,2]]);b=fr+d*D/2
print('base',G(b),'dia',D.round(3))
for n,y in [('base top',786),('post foot',775),('post top',264),('beam low at post',322),('beam top',250)]:print(n,up(c,C(305,y),b))
po=hit(c,C(790,798))
for n,y in [('beam end top',311),('beam end low',358),('door head',395),('pier head',105),('transom',232)]:print(n,up(c,C(790,y),np.array([-.1625,0,-.155])))
for n,p in [('pipe foot',C(375,778))]:print(n,G(hit(c,p,.45)))
for n,(a,h) in {'post w':((273,328),.6)}.items():print(n,hit(c,C(a[0],775),.6)-hit(c,C(a[1],775),.6))

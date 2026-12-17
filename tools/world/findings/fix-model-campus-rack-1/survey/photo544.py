from cam import *
F=[(421.8,587.3),(454.1,649.5),(504.1,745.5),(598.2,921.4)];B=[(548.2,573.6),(608.6,629.5),(695,712.3),(855.9,871.4)];T=[(491.4,386.4),(520.9,404.5),(611.8,439.5),(743.6,491.8)]
P=[(i*S,.036,0) for i in range(4)]+[(i*S,.036,W) for i in range(4)]+[(i*S,1.023,W/2) for i in range(4)]
st=[(f,x,1.6,z,y,-.3,0) for f in(800,1000,1300) for x in(4,5) for z in(-1.5,-.5,.5) for y in(-1.57,-1.2,-1.9)]
q=fit(P,F+B+T,[1]*8+[.25]*4,st);print('cam',q.round(3));print((proj(q,P)-np.array(F+B+T)).round(1).tolist())
G=lambda h:(round(-42.73+h[0]-1.3575,2),round(204.293-h[2],2));g=lambda p,y=0:G(hit(q,p,y))
C=lambda x,y:(x/2.6,130+y/2.6)
for n,(l,r,f,t,bt) in {'base1':((262,895),(418,890),(340,905),722,97),'base2':((395,765),(490,762),(445,771),633,230)}.items():
    L,Rr,fr=[hit(q,C(*k)) for k in (l,r,f)];D=np.hypot(*(Rr-L)[[0,2]]);d=fr-q[1:4];d[1]=0;d/=np.linalg.norm(d);c=fr+d*D/2
    print(n,'centre',G(c),'dia',round(D,2),'top',up(q,C(0,t),c),'post top',up(q,C(0,bt),c))
for n,p in [('rack65 near outer foot',C(1022,1092)),('lawn edge',(30,800)),('glass foot',(930,740))]:print(n,g(p))

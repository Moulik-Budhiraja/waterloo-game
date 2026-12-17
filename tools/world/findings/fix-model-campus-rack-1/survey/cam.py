import numpy as np
def R(y,p,r):
    cy,sy,cp,sp,cr,sr=np.cos(y),np.sin(y),np.cos(p),np.sin(p),np.cos(r),np.sin(r)
    return np.array([[cr,sr,0],[-sr,cr,0],[0,0,1]])@np.array([[1,0,0],[0,cp,sp],[0,-sp,cp]])@np.array([[cy,0,-sy],[0,1,0],[sy,0,cy]])
def proj(q,P):
    c=(np.asarray(P,float)-q[1:4])@R(*q[4:7]).T
    return np.stack([480+q[0]*c[:,0]/c[:,2],640-q[0]*c[:,1]/c[:,2]],1)
def fit(P,p,w,starts):
    P=np.array(P,float);p=np.array(p,float);w=np.array(w,float);best=None
    for q in starts:
        q=np.array(q,float);lam=1e-2
        f=lambda q:((proj(q,P)-p)*w[:,None]).ravel()
        r=f(q)
        for _ in range(400):
            J=np.stack([(f(q+np.eye(7)[i]*(1e-4*(1 if i else 1000)))-r)/(1e-4*(1 if i else 1000)) for i in range(7)],1)
            A=J.T@J;d=np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-9),-J.T@r);n=f(q+d)
            if n@n<r@r:q=q+d;r=n;lam=max(lam/4,1e-9)
            else:lam*=4
            if lam>1e12:break
        if best is None or r@r<best[1]:best=(q,r@r)
    return best[0]
def ray(q,p):
    d=np.array([(p[0]-480)/q[0],(640-p[1])/q[0],1.])@R(*q[4:7]);return q[1:4],d/np.linalg.norm(d)
def hit(q,p,y=0):
    o,d=ray(q,p);return (o+d*(y-o[1])/d[1])
def up(q,p,base):
    "height at ground point base seen at pixel row p[1]"
    ys=np.linspace(0,8,8001);P=np.stack([np.full(8001,base[0]),ys,np.full(8001,base[2])],1);v=proj(q,P);return ys[np.argmin(abs(v[:,1]-p[1]))]
S=.905;W=.666

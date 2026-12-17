import numpy as np
from cam import proj,R
def lm(f,q,n=600):
    q=np.array(q,float);lam=1e-2;r=f(q);h=np.maximum(1e-5,abs(q)*1e-6)
    for _ in range(n):
        J=np.stack([(f(q+np.eye(len(q))[i]*h[i])-r)/h[i] for i in range(len(q))],1);A=J.T@J
        d=np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-9),-J.T@r);m=f(q+d)
        if m@m<r@r:q=q+d;r=m;lam=max(lam/4,1e-10)
        else:lam*=4
        if lam>1e12:break
    return q,r@r

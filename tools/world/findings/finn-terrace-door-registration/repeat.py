import cv2 as cv, numpy as np
cv.setNumThreads(1)
a,b=[cv.imread(str(t)+'.jpg',0) for t in (17,96)]
mask=np.zeros_like(a)
for x,y,w,h in [(0,0,515,1080),(520,0,65,310),(590,0,530,110),(813,157,300,91),(1498,90,33,610),(1540,575,350,335)]:
 mask[y:y+h,x:x+w]=255
s=cv.SIFT_create(contrastThreshold=.022)
ka,da=s.detectAndCompute(a,mask);kb,db=s.detectAndCompute(b,None)
m=[i for i,j in cv.BFMatcher().knnMatch(da,db,k=2) if i.distance<.68*j.distance]
x,y=np.float32([[ka[i.queryIdx].pt,kb[i.trainIdx].pt] for i in m]).transpose(1,0,2)
keep=x[:,0]<1450
cv.setRNGSeed(3)
H,_=cv.findHomography(x[keep],y[keep],cv.RANSAC,2)
z=cv.perspectiveTransform(x[:,None],H)[:,0]
r=np.linalg.norm(z-y,axis=1)
print(H)
for t,m in [('near',keep),('pier',(x[:,0]>=1450)&(x[:,0]<1540)),('far',x[:,0]>=1540)]:
 print(t,m.sum(),np.percentile(r[m],[25,50,75]),(r[m]<3).sum())
 print(np.round(np.column_stack([x,y,r])[m&(r<3)][::max(1,int(m.sum()/8))],2))
assert keep.sum()>50 and np.median(r[keep])<2
assert (x[:,0]>=1540).sum()>=10 and np.median(r[x[:,0]>=1540])<3

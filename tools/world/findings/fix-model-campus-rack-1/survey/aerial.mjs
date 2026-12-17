// SRC=<source folder> node aerial.mjs x z half px layer out.jpg [overlay json] : a city aerial resampled into game x and z
import {createRequire} from 'node:module';import {writeFileSync,existsSync} from 'node:fs'
const req=createRequire(process.env.SRC+'/package.json');const proj4=req('proj4'),{createCanvas,loadImage}=req('@napi-rs/canvas')
const [x,z,half,px,layer,out,overlay]=process.argv.slice(2);const X=+x,Z=+z,H=+half,N=+px
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs'),P=(a,b)=>utm.forward([-80.542+a/80920,43.47-b/111110])
const c=P(X,Z),e=P(X+1,Z),s=P(X,Z+1),m=H*1.15
const ax=[e[0]-c[0],e[1]-c[1]],az=[s[0]-c[0],s[1]-c[1]]
const q=new URLSearchParams({bbox:[c[0]-m,c[1]-m,c[0]+m,c[1]+m].join(','),bboxSR:'26917',imageSR:'26917',size:'2000,2000',format:'png',layers:'show:'+layer,f:'image'})
const r=await fetch('https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?'+q);const im=await loadImage(Buffer.from(await r.arrayBuffer()))
const cv=createCanvas(N,N),g=cv.getContext('2d'),k=1000/m,S=N/(2*H)
// screen = S*(w - (X,Z)) + N/2 ; image px = 1000 + k*(E-c0), 1000 - k*(N-c1)
// image->world->screen: solve inverse of [ax az]
const D=ax[0]*az[1]-az[0]*ax[1],iv=[[az[1]/D,-az[0]/D],[-ax[1]/D,ax[0]/D]]
// dE=(u-1000)/k, dN=-(v-1000)/k
const a=S*iv[0][0]/k,cc=-S*iv[0][1]/k,b=S*iv[1][0]/k,d=-S*iv[1][1]/k
g.setTransform(a,b,cc,d,N/2-1000*a-1000*cc,N/2-1000*b-1000*d);g.imageSmoothingQuality='high';g.drawImage(im,0,0)
g.setTransform(1,0,0,1,0,0);const p=(u,v)=>[(u-X)*S+N/2,(v-Z)*S+N/2]
g.strokeStyle='rgba(255,255,0,.55)';g.fillStyle='yellow';g.font='13px sans-serif';g.lineWidth=.6
const st=H>25?10:H>9?2:1
for(let i=Math.ceil((X-H)/st)*st;i<X+H;i+=st){const [u]=p(i,0);g.beginPath();g.moveTo(u,0);g.lineTo(u,8);g.stroke();g.fillText(i,u,20)}
for(let i=Math.ceil((Z-H)/st)*st;i<Z+H;i+=st){const [,v]=p(0,i);g.beginPath();g.moveTo(0,v);g.lineTo(8,v);g.stroke();g.fillText(i,10,v+4)}
if(overlay)for(const {p:pts,c,close,dot} of JSON.parse(overlay)){g.strokeStyle=g.fillStyle=c||'red';g.lineWidth=1.2;g.beginPath();pts.forEach((q,i)=>{const [u,v]=p(...q);if(dot)g.fillRect(u-2,v-2,4,4);else i?g.lineTo(u,v):g.moveTo(u,v)});if(close)g.closePath();g.stroke()}
writeFileSync(out,cv.toBuffer('image/jpeg',92))

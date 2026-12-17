// registered crop in the patio frame: u right, v down
import {createRequire} from 'node:module';import {writeFileSync} from 'node:fs'
const req=createRequire(process.env.SRC+'/package.json');const proj4=req('proj4'),{createCanvas,loadImage}=req('@napi-rs/canvas')
const {mlPoint:ML}=await import(process.env.SRC+'/src/languages-plan.ts'),{earthWorld}=await import(process.env.SRC+'/src/eng-east-plan.ts');const mlPoint=process.env.E?earthWorld:ML
const [u0,u1,v0,v1,S,layer,out,ov]=process.argv.slice(2).map((a,i)=>i<5?+a:a)
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs'),P=(u,v)=>{const [a,b]=mlPoint(u,v);return utm.forward([-80.542+a/80920,43.47-b/111110])}
const mu=(u0+u1)/2,mv=(v0+v1)/2,c=P(mu,mv),e=P(mu+1,mv),s=P(mu,mv+1),m=Math.hypot(u1-u0,v1-v0)/2+1
const q=new URLSearchParams({bbox:[c[0]-m,c[1]-m,c[0]+m,c[1]+m].join(','),bboxSR:'26917',imageSR:'26917',size:'2000,2000',format:'png',layers:'show:'+layer,f:'image'})
const im=await loadImage(Buffer.from(await (await fetch('https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?'+q)).arrayBuffer()))
const W=(u1-u0)*S,H=(v1-v0)*S,cv=createCanvas(W,H),g=cv.getContext('2d'),k=1000/m
const ax=[e[0]-c[0],e[1]-c[1]],az=[s[0]-c[0],s[1]-c[1]],D=ax[0]*az[1]-az[0]*ax[1],iv=[[az[1]/D,-az[0]/D],[-ax[1]/D,ax[0]/D]]
const a=S*iv[0][0]/k,cc=-S*iv[0][1]/k,b=S*iv[1][0]/k,d=-S*iv[1][1]/k
g.setTransform(a,b,cc,d,W/2-1000*a-1000*cc,H/2-1000*b-1000*d);g.drawImage(im,0,0);g.setTransform(1,0,0,1,0,0)
g.fillStyle='yellow';g.font='12px sans-serif'
for(let i=Math.ceil(u0);i<u1;i++){g.fillRect((i-u0)*S,0,1,8);g.fillText(i,(i-u0)*S+2,18)}
for(let i=Math.ceil(v0);i<v1;i++){g.fillRect(0,(i-v0)*S,8,1);g.fillText(i,10,(i-v0)*S+4)}
if(ov)for(const [c,...p] of JSON.parse(ov)){g.strokeStyle=c;g.lineWidth=1;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo']((q[0]-u0)*S,(q[1]-v0)*S));g.stroke()}
writeFileSync(out,cv.toBuffer('image/jpeg',94))

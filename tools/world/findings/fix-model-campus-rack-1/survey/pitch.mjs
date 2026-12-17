// SRC=<source> node pitch.mjs flat.jpg '[[x,y,w,h],...]' 260 : course and unit length in a flattened image
import {createRequire} from 'node:module'
const {createCanvas,loadImage}=createRequire(process.env.SRC+'/package.json')('@napi-rs/canvas')
const im=await loadImage(process.argv[2]),c=createCanvas(im.width,im.height).getContext('2d');c.drawImage(im,0,0)
const box=(x,y,w,h)=>{const d=c.getImageData(x,y,w,h).data;return (i,j)=>d[(j*w+i)*4+1]}
const boxes=JSON.parse(process.argv[3]),S=+process.argv[4]
for(const [x,y,w,h] of boxes){const g=box(x,y,w,h)
 const row=[...Array(h)].map((_,j)=>[...Array(w)].reduce((s,_,i)=>s+g(i,j),0)/w)
 const ac=(f,n)=>{const m=f.reduce((a,b)=>a+b)/f.length,q=f.map(v=>v-m);return (k)=>{let s=0;for(let i=0;i+k<n;i++)s+=q[i]*q[i+k];return s/(n-k)}}
 const R=ac(row,h);let o=[];for(let k=25;k<60&&k<h-5;k++)o.push([k,R(k)]);o.sort((a,b)=>b[1]-a[1]);
 // along courses: average of per-scanline autocorrelation
 const A=new Float64Array(70);for(let j=0;j<h;j++){const f=[...Array(w)].map((_,i)=>g(i,j)),r=ac(f,w);for(let k=15;k<70;k++)A[k]+=r(k)}
 const b=[...A.keys()].slice(25,60).sort((p,q)=>A[q]-A[p])
 console.log([x,y,w,h],'course',(o[0][0]/S).toFixed(3),'unit',(b[0]/S).toFixed(3))}

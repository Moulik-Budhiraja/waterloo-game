// SRC=<source> node rectify.mjs photo.jpg out.jpg : flattens photo 544, or a 960 by 1280 game frame from its camera,
// onto the ground, 260 px to the metre (x along the rack, z to the glass). Camera from photo544.py.
import {createRequire} from 'node:module';import fs from 'node:fs'
const {createCanvas,loadImage}=createRequire(process.env.SRC+'/package.json')('@napi-rs/canvas')
const q=[881.776,4.318,1.4,-.538,-1.384,.368,-.064],[f,cx,cy,cz,y,p,r]=q,c=Math.cos,s=Math.sin
const mul=(A,B)=>A.map(a=>B[0].map((_,j)=>a.reduce((t,v,k)=>t+v*B[k][j],0)))
const M=mul(mul([[c(r),s(r),0],[-s(r),c(r),0],[0,0,1]],[[1,0,0],[0,c(p),s(p)],[0,-s(p),c(p)]]),[[c(y),0,-s(y)],[0,1,0],[s(y),0,c(y)]])
const im=await loadImage(process.argv[2]),W=im.width,H=im.height,a=createCanvas(W,H),g=a.getContext('2d');g.drawImage(im,0,0);const D=g.getImageData(0,0,W,H).data;
const [x0,x1,z0,z1,S]=[-1.5,3.6,-1.9,.95,260],w=Math.round((x1-x0)*S),h=Math.round((z1-z0)*S),o=createCanvas(w,h),k=o.getContext('2d'),I=k.createImageData(w,h)
for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=(x0+i/S)/.9,Z=(z0+j/S)/.9,d=[X-cx,-cy,Z-cz],v=M.map(m=>m[0]*d[0]+m[1]*d[1]+m[2]*d[2]);const u=(480+f*v[0]/v[2])*W/960|0,t=(640-f*v[1]/v[2])*H/1280|0;if(v[2]<0||u<0||t<0||u>=W||t>=H)continue;const A=(j*w+i)*4,B=(t*W+u)*4;I.data.set([D[B],D[B+1],D[B+2],255],A)}
k.putImageData(I,0,0);k.fillStyle='red';k.font='16px sans-serif';for(let i=Math.ceil(x0*2);i<x1*2;i++){k.fillRect((i/2-x0)*S,0,2,14);k.fillText(i/2,(i/2-x0)*S+4,16)}for(let i=Math.ceil(z0*2);i<z1*2;i++){k.fillRect(0,(i/2-z0)*S,14,2);k.fillText(i/2,18,(i/2-z0)*S+5)}
fs.writeFileSync(process.argv[3],o.toBuffer('image/jpeg',92))

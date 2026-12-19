// Both edges of the Two Row Path by the letters on a dated city aerial, beside
// the land map and the edge the ground shader draws. Stations run from
// (21.34, 9.60) toward (43.16, 38.32), the line of the review, and offsets are
// normal to it. An aerial edge is the steepest fall in brightness, averaged
// over 1 m of walk. Seats, lamps and their shadows give outliers: read the run.
//   node tools/world/findings/fix-model-campus-lamp-1/transects.mjs CACHE_DIR [layer] [tile.png]
// Layers of Public_Imagery_Archive: 44 spring 2026, 43 summer 2025, 8 August 2023.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import proj4 from 'proj4'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {eastInset,half,pathAt} from '../../../../src/two-row-path.ts'

const [dir,layer=44,file='public/assets/land/0_0.png']=process.argv.slice(2)
if(!dir)throw Error('give a folder to keep the aerial in')
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const P=(x,z)=>utm.forward([-80.542+x/80920,43.47-z/111110])
const l=Math.hypot(21.82,28.72),u=[21.82/l,28.72/l]
export const point=(t,d)=>[21.34+u[0]*t+u[1]*d,9.6+u[1]*t-u[0]*d]
const pixels=async(bytes,w,h)=>{
  const g=createCanvas(w,h).getContext('2d');g.drawImage(await loadImage(bytes),0,0)
  return g.getImageData(0,0,w,h).data
}
const mix=(d,w,a0,b0)=>{
  const a=Math.floor(a0),b=Math.floor(b0),s=a0-a,t=b0-b,q=(i,j,k)=>d[(j*w+i)*4+k]
  return [0,1,2].map(k=>(q(a,b,k)*(1-s)+q(a+1,b,k)*s)*(1-t)+(q(a,b+1,k)*(1-s)+q(a+1,b+1,k)*s)*t)
}
const res=.05,c=[P(0,-10),P(90,-10),P(0,85),P(90,85)]
const E0=Math.min(...c.map(p=>p[0]))-2,N0=Math.min(...c.map(p=>p[1]))-2
const w=Math.round((Math.max(...c.map(p=>p[0]))+2-E0)/res),h=Math.round((Math.max(...c.map(p=>p[1]))+2-N0)/res)
const kept=`${dir}/layer${layer}_0_-10_90_85.png`
if(!existsSync(kept)){
  const q=new URLSearchParams({bbox:[E0,N0,E0+w*res,N0+h*res].join(','),bboxSR:'26917',imageSR:'26917',size:w+','+h,format:'png24',layers:'show:'+layer,f:'image'})
  const r=await fetch('https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?'+q)
  if(!r.ok)throw Error(r.status)
  writeFileSync(kept,Buffer.from(await r.arrayBuffer()))
}
const air=await pixels(readFileSync(kept),w,h),map=await pixels(readFileSync(file),1540,1540)
const lum=(x,z)=>{const [E,N]=P(x,z),v=mix(air,w,(E-E0)/res-.5,(N0+h*res-N)/res-.5);return .3*v[0]+.59*v[1]+.11*v[2]}
const paved=(x,z)=>mix(map,1540,x*6+1.5,z*6+1.5)[1]/255
// What the shader in src/two-row-path.ts leaves of the map: pavers inside the
// laid width, the map only where it is solid for 0.4 m more, then the map.
export const drawn=(x,z)=>{
  const q=pathAt(x,z,half+1),g=paved(x,z),out=q&&(q.t<0?eastInset(q.s)-q.t:q.t)
  return q&&out<half+.4?out<=half||g>=.9:g>=.5
}
const mean=(t,d)=>{let s=0;for(let k=-.5;k<=.5;k+=.1)s+=lum(...point(t+k,d));return s/11}
const f=v=>v==null?' open':v.toFixed(2).padStart(5)
console.log('station | aerial east west | map east west | drawn east west')
for(let t=-6;t<=72;t+=2){
  const row=[]
  for(const s of [1,-1]){
    let best=0,at=null
    for(let d=2.2;d<=4.4;d+=.02){const fall=mean(t,s*(d-.15))-mean(t,s*(d+.15));if(fall>best){best=fall;at=d}}
    row.push(at)
  }
  for(const on of [(x,z)=>paved(x,z)>=.5,drawn])for(const s of [1,-1]){
    let e=null
    for(let d=1.5;d<7;d+=.01)if(!on(...point(t,s*d))){e=d;break}
    row.push(e)
  }
  console.log(String(t).padStart(4),'|',f(row[0]),f(row[1]),'|',f(row[2]),f(row[3]),'|',f(row[4]),f(row[5]))
}

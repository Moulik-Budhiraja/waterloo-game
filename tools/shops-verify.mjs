// node tools/shops-verify.mjs CLOUD_DIR public/assets/campus.json
// Compare classified returns to the same triangles the game renders.
// Keep vents and parapets in the distribution, including large discrepancies.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {Cloud,quantile} from './survey/cloud.mjs'
import {renderedTop} from './city-geometry.mjs'
import {Batch} from '../src/mesh.ts'
import {inRing,segments,distSq} from '../src/geo.ts'
import {northRoof,plazaRoofPlates} from '../src/plaza-roof.ts'
import {eastRoof,eastPlates} from '../src/plaza-east-roof.ts'
import {lowerRoof,lowerPlates} from '../src/plaza-lower-roof.ts'
import {plaza,plazaYaw,east,eastYaw} from '../src/plaza.ts'

export function northHeight(base,near){
  const m=new Batch()
  m.frame(0,base,0,0,()=>northRoof(m,near))
  return renderedTop(m)
}

export function eastHeight(near=true){
  const m=new Batch()
  eastRoof(m,near)
  return renderedTop(m)
}
export function lowerHeight(near=true){
  const m=new Batch()
  lowerRoof(m,near)
  return renderedTop(m)
}
export function lowerScan(cloud,near=true){
  const labels=lowerPlates.map((p,i)=>i===lowerPlates.length-1?'Court':i%2?'Rear':'Front')
  return scan(cloud,lowerHeight(near),lowerPlates,labels,east,eastYaw,35,37,25,41)
}

export function eastScan(cloud,near=true){
  const labels=eastPlates.map((ring,i)=>{
    const [a,b]=ring
    if(a[0]<-35)return a[2]<-7.8?'Rear':'Front'
    if(b[0]>60)return 'Street'
    return a[2]<-4.62?'High':'Low'
  })
  return scan(cloud,eastHeight(near),eastPlates,labels,east,eastYaw,12,-4,100,32)
}
export function northScan(cloud,base,near=true){
  const top=northHeight(base,near)
  const labels=['Front','Rear','West','East','Café west','Café east']
  return scan(cloud,top,plazaRoofPlates,labels,plaza,plazaYaw,0,-8,48,26)
}

function scan(cloud,top,plates,labels,transform,yaw,u,v,w,d){
  const facets=plates.map(plate=>plate.map(([x,,z])=>[x,z]))
  const groups=new Map(labels.concat('Total').map(k=>[k,[]]))
  const edges=facets.map(r=>[...segments(r,true)])
  cloud.strip(...transform(u,v),w,d,yaw,(x,z,y,t)=>{
    x+=u;z+=v
    if(t!==6)return
    const i=facets.findIndex(p=>inRing(x,z,p))
    // Ignore the first 16 cm along a facet where the laser footprint
    // can straddle two faces or intersect the crest flashing.
    if(i<0||edges[i].some(([a,b])=>distSq(x,z,a,b)<.16**2))return
    const err=Math.abs(top(x,z)-y)
    groups.get(labels[i]).push(err)
    groups.get('Total').push(err)
  })
  return Object.fromEntries([...groups].map(([name,e])=>[name,{
    n:e.length,median:quantile(e,.5),p90:quantile(e,.9),p95:quantile(e,.95),max:Math.max(...e)
  }]))
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const cloud=new Cloud(process.argv[2])
  const {blocks}=JSON.parse(readFileSync(process.argv[3]))
  const base=blocks.find(b=>b.id===39606058).base
  const scan=northScan(cloud,base)
  console.table(scan)
  const other=eastScan(cloud)
  console.table(other)
  const lower=lowerScan(cloud)
  console.table(lower)
  if(lower.Total.n<6100||lower.Total.median>.024||lower.Total.p90>.062||!Number.isFinite(lower.Total.max))throw Error('Unexpected south arcade roof error')
  const t=scan.Total,e=other.Total
  if(e.n<19500||e.median>.031||e.p90>.072||!Number.isFinite(e.max))throw Error('Unexpected east arcade roof error')
  if(t.n<7300||t.median>.033||t.p90>.084||!Number.isFinite(t.max))throw Error('Unexpected University Shops roof error')
}

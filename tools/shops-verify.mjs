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
import {plaza,plazaYaw} from '../src/plaza.ts'

export function northHeight(base,near){
  const m=new Batch()
  m.frame(0,base,0,0,()=>northRoof(m,near))
  return renderedTop(m)
}

export function northScan(cloud,base,near=true){
  const top=northHeight(base,near)
  const facets=plazaRoofPlates.map(plate=>plate.map(([x,,z])=>[x,z]))
  const labels=['Front','Rear','West','East','Café west','Café east']
  const groups=new Map(labels.concat('Total').map(k=>[k,[]]))
  const edges=facets.map(r=>[...segments(r,true)])
  cloud.strip(...plaza(0,-8),48,26,plazaYaw,(x,z,y,t)=>{
    z-=8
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
  const t=scan.Total
  if(t.n<7300||t.median>.033||t.p90>.084||!Number.isFinite(t.max))throw Error('Unexpected University Shops roof error')
}

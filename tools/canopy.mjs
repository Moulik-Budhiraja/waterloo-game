import {bounds,clamp,insideWorld,distSq,along,inRing,segments,Grid,lerp} from '../src/geo.ts'
import {factor,spread} from '../src/canopy.ts'
import {loadCity} from './streets-source.mjs'
import {existsSync} from 'node:fs'
import {join} from 'node:path'

const nearest=(x,z,a,b)=>{
  const t=along(x,z,a,b)
  return [x-lerp(a[0],b[0],t),z-lerp(a[1],b[1],t)]
}
export function inventory(dir,height,dist){
  const positions=[],grid=new Grid(14),pads=new Grid(18)
  if(!existsSync(join(dir,'Street_Tree_Inventory.geojson')))return {positions,grid,pads}
  for(const {p:[p],LATIN_NAME:name,COM_NAME:common,STATUS:state,DBH_CM:cm} of loadCity(dir,'Street_Tree_Inventory')){
    const [x,z]=p
    if(dist(x,z)>1306&&!insideWorld(x,z,-105))continue
    if(state!=='Existing'){
      if(/Stump|Removed/.test(state))pads.add(p,x,z,2.55)
      continue
    }
    const type=/^(Pinus|Thuja|Picea|Pseudotsuga|Larix|Juniperus|Abies|Tsuga)\b/i.test(name)||/pine|cedar|spruce|fir,|larch/i.test(common)?2:
      /^(Betula|Malus|Pyrus|Prunus|Amelanchier|Populus|Gleditsia|Syringa|Aesculus|Crataegus|Carpinus)\b/i.test(name)?1:0
    // A 1 m surface grid has sparse returns on saplings. Use trunk
    // diameter for those and for returns mixed with a taller neighbour.
    const samples=[]
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)samples.push(height(x+a,z+b))
    const d=samples.sort((a,b)=>a-b)[7]
    const estimate=cm>0?clamp(2.36+.332*cm,3.65,22):7
    const h=d>2.8&&d<29?clamp(d,Math.min(estimate*.73,6.3),estimate*1.66+1):estimate
    const rec=[x,z,h,type]
    grid.add(rec,x,z,5)
    positions.push(rec)
  }
  return {positions,grid,pads}
}
export function canopyFit(trees,blocks,streets,areas){
  const skin=new Grid(32),buildings=new Grid(32),recreation=new Grid(32)
  for(const b of blocks){
    buildings.addBox(b,bounds(b.p))
    for(const poly of [b.p,...b.holes||[]])for(const [a,c] of segments(poly,true))skin.addBox({a,b:c,r:0},bounds([a,c]),21)
  }
  for(const s of streets)if(s.sky)for(const [a,b] of segments(s.p))skin.addBox({a,b,r:s.w*.5+.31},bounds([a,b]),24)
  for(const a of areas)if(a.type==='pitch'&&['recreation','skateboard'].includes(a.sport))recreation.addBox(a,bounds(a.p),2.59)
  let pruned=0,rejected=0
  for(let idx=trees.length-1;idx>=0;idx--){
    const t=trees[idx],[x,z,h,type]=t,defaultScale=factor(h,type),radius=spread(type)
    const remove=()=>{trees.splice(idx,1);rejected++}
    if(buildings.at(x,z)?.some(b=>inRing(x,z,b.p)&&!b.holes?.some(p=>inRing(x,z,p)))){remove();continue}
    if(recreation.at(x,z)?.some(a=>Math.hypot(x-703.02,z-509.37)>1.17&&
      (inRing(x,z,a.p)||[...segments(a.p,true)].some(([p,q])=>distSq(x,z,p,q)<6.25)))){remove();continue}
    // Every facade contributes a separating plane between the actual
    // trunk and its nearest boundary point. Fit a horizontal ellipse
    // to these dimensions, preserving growth parallel to the facade.
    const limits=[]
    for(const {a,b,r} of skin.at(x,z)||[]){
      const [u,v]=nearest(x,z,a,b)
      const gap=Math.hypot(u,v)-r-.161
      if(gap<radius*defaultScale)limits.push([gap,Math.atan2(-v,u)])
    }
    if(!limits.length)continue
    limits.sort((a,b)=>a[0]-b[0])
    const [gap,angle]=limits[0]
    if(gap<.88||gap<h*(type===2?.132:.224)){remove();continue}
    const sx=gap/radius
    let sz=defaultScale
    for(const [d,yaw] of limits){
      const c=Math.cos(yaw-angle),s=Math.abs(Math.sin(yaw-angle))
      if(s<.005)continue
      sz=Math.min(sz,Math.sqrt(Math.max(0,(d/radius)**2-(sx*c)**2))/s)
    }
    t.push(Math.floor(sx*1e3)*.001,Math.floor(sz*1e3)*.001,Math.round(angle*1e5)*1e-5)
    pruned++
  }
  return {pruned,rejected}
}

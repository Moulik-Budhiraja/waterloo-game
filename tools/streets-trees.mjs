import {bounds,distSq,Grid,inRing,local,segments} from '../src/geo.ts'
import {busway} from '../src/rail-line.ts'
import {factor,trunkRadius} from '../src/canopy.ts'

// Canopy maxima are not always trunks. On asphalt they may be branches,
// a lamp, or the side of a transit canopy. Test the actual lane ribbons
// and curb outlines as well as OSM way widths, which vary along a turn.
export function treeCorridors(streets,{drives,streetPlan}){
  const parts=new Grid(20),paving=new Grid(22)
  const line=(p,half,type)=>{
    for(const [a,b] of segments(p)){
      const width=half+2.65
      parts.addBox({a,b,half,type},bounds([a,b]),width)
    }
  }
  const patch=(p,type)=>{
    paving.addBox({p,type},bounds(p))
    line([...p,p[0]],0,type)
  }
  for(const t of streets){
    if(t.sky)continue
    if(t.outline)patch(t.outline,'road')
    if(t.cross)line(t.p,t.w/2,'crossing')
    else if(['road','service','driveway','aisle','bike','rail','foot','approach','steps'].includes(t.type))line(t.p,t.w/2,t.type)
  }
  for(const lane of drives)line(lane.p,1.32,'traffic')
  for(const {p,w,kind} of streetPlan.paint)line(p,w/2,kind==='cross'||kind.startsWith('pride')?'crossing':'stripe')
  for(const {p,surface} of streetPlan.patches)if(surface==='paved')patch(p,'crossing')
  return (x,z,h,k)=>{
    const [u,v]=busway.uv(x,z)
    if(u>=-25&&u<=199&&v>=-4.51&&v<=27.34&&(u>=-1.8||v<11))return 'terminal'
    const poly=paving.at(x,z)?.find(t=>inRing(x,z,t.p))
    if(poly)return poly.type
    // Keep the stem and its flared base out of through paths. Lower
    // evergreen branches extend close to the ground. Include them in
    // the clearance around moving cars.
    const base=trunkRadius([x,z,h,k])+.036
    const vehicle=k===2?Math.min(2.57,factor(h,k)*2.24):base
    for(const {a,b,half,type} of parts.at(x,z)||[]){
      const clearance=type==='traffic'?vehicle:base
      if(distSq(x,z,a,b)<(half+clearance)**2)return type
    }
  }
}

// A small lateral correction preserves real tree rows along the curb.
// Keep corrections local, clear of entrances, structures and other stems.
// Reject isolated height returns with no plausible verge nearby.
export function clearLaneTrees(trees,blocks,areas,streets,network){
  const conflicts=treeCorridors(streets,network),fixed=new Grid(16),other=new Grid(12)
  for(const b of [...blocks,...areas.filter(a=>a.type==='water'||a.type==='pitch')])fixed.addBox(b,bounds(b.p),2.4)
  const poles=[...network.streetPlan.posts,...network.streetPlan.signals.map(o=>o.p)]
  for(const p of poles)other.add(p,p[0],p[1],4)
  for(const t of trees)other.add(t,t[0],t[1],4)
  let moved=0,removed=0
  const before={}
  for(let j=trees.length-1;j>=0;j--){
    const tree=trees[j],[x,z,h,k]=tree,reason=conflicts(...tree)
    if(!reason)continue
    before[reason]=(before[reason]||0)+1
    let found=false
    if(reason!=='terminal')for(const r of [.113,.254,.429,.625,.922,1.243,1.581]){
      for(let i=0;i<16;i++){
        const p=local(x,z,i*Math.PI/8,r,0),u=Math.round(p[0]*100)/100,v=Math.round(p[1]*100)/100
        if(conflicts(u,v,h,k))continue
        if(other.at(u,v)?.some(t=>t!==tree&&Math.hypot(u-t[0],v-t[1])<1.183))continue
        if(fixed.at(u,v)?.some(o=>inRing(u,v,o.p)||[...segments(o.p,true)].some(([a,b])=>distSq(u,v,a,b)<2.25)))continue
        tree[0]=u;tree[1]=v
        moved++;found=true
        break
      }
      if(found)break
    }
    if(!found){trees.splice(j,1);removed++}
  }
  return {before,moved,removed}
}

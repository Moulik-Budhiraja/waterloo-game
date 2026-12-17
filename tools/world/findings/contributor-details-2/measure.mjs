// Run from the repository root with Node 24. No browser or downloads required.
import {where,plan,labels,phys} from '../../../../tests/world.mjs'
import {actions,approaches} from '../../../../tests/activity.mjs'
import {Room} from '../../../../src/room.ts'
import {buildInterior} from '../../../../src/interiors.ts'
import {front} from '../../../../src/plaza.ts'

const r=new Room(where(39606058),plan,labels)
const boxes=[],box=r.m.box
// Batch.onSolid skips small details. Record the actual boxes without changing them.
r.m.box=function(x,y,z,w,h,d,...args){
  boxes.push({p:this.world(x,y,z),w,h,d})
  return box.call(this,x,y,z,w,h,d,...args)
}
buildInterior(r)
const round=x=>+x.toFixed(4)
const pad=boxes.filter(b=>b.w===.418&&b.d===.421)
const tops=boxes.filter(b=>b.w===.434&&b.h===.07)
console.log('Back rails',tops.length,'seat surface heights and counts',
  Object.entries(Object.groupBy(pad,b=>round(b.p[1]+b.h/2))).map(([key,a])=>[key,a.length]))
console.log('Door centres in world x,z, nominal openings in metres')
for(const id of [39606058,39606056]){
  const {x,z,w}=where(id).doors[0]
  console.log(where(id).b.shop,round(x),round(z),w)
}
const seats=actions(r).filter(a=>a.seat!==undefined)
const positions=approaches(r,seats,.134).map(a=>a.positions.length)
console.log('Seat targets, reachable, fewest approach samples',seats.length,positions.filter(Boolean).length,Math.min(...positions))
// Static barrier cross-sections through a known open point. Measure only the
// connected interval. This is not a swept path or an accessibility standard.
function section(label,point,seed,grid,y){
  for(const radius of [.001,.299,.45]){
    const clear=t=>{const [x,z]=point(t);return !grid.blocked(x,y+.11,z,radius,1.64)}
    if(!clear(seed)){console.log(label,radius,'seed blocked');continue}
    const [lo,hi]=[-1,1].map(k=>{
      let n=0
      while(n<5000&&clear(seed+k*(n+1)/1000))n++
      return n===5000?NaN:seed+k*n/1000
    })
    console.log(label,radius,[Number.isFinite(lo)?round(lo):'open',Number.isFinite(hi)?round(hi):'open'],'span',Number.isFinite(hi-lo)?round(hi-lo):'open beyond sample')
  }
}
section('bin aisle at z=7.75',x=>r.world(x,7.75),-3.60,r.barriers,r.y)
section('between window ledges z=9.3',x=>r.world(x,9.3),2.63,r.barriers,r.y)
section('Lazeez wall',u=>front(u,0),5.1,phys,7.73)
section('iPotato wall',u=>front(u,0),-8.675,phys,7.73)
section('exterior walk at u=-3.669',v=>front(-3.669,v),1.58,phys,7.73)
for(const [name,a,b] of [['eave',[265,668],[717,432]],['chair slot',[172,114],[386,85]],['crest',[118,76],[423,33]]]){
  const px=Math.hypot(b[0]-a[0],b[1]-a[1])
  console.log(name,round(px),'px',name==='eave'?round(.08*px)+' m':'')
}

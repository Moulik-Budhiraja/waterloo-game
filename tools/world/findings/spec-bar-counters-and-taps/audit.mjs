// From the source root, Node 24. Measure published candidates separately from live rooms.
import {readFileSync} from 'node:fs'
import {data,plan,where,interior,phys,site,labels} from '../../../../tests/world.mjs'
import {actions,approaches} from '../../../../tests/activity.mjs'
import {Walker} from '../../../../src/physics.ts'
import {Chase} from '../../../../src/camera.ts'
import {Life} from '../../../../src/life.ts'
import {Interiors} from '../../../../src/interiors.ts'
import {MOLLY} from '../../../../src/shops-east-plan.ts'
import {load} from '../../wishlist.mjs'
const base='public/assets/things/landmark-register/'
const read=file=>JSON.parse(readFileSync(base+file))
const {revision}=read('placements/sites/manifest.json')
const {records}=read(revision+'.json')
const bars=records.filter(b=>['bar','pub','nightclub'].includes(b.category))
const count=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,v.length]))
const shops=plan.layouts.filter(l=>l.b.shop&&l.b.visit)
const l=where(MOLLY),r=interior(l),points=actions(r)
const seats=points.filter(q=>q.seat!==undefined)
const stools=seats.filter(q=>Math.abs(r.toRoom([q.x,q.z])[0]-2.991)<.001)
const reachable=qs=>approaches(r,qs).filter(a=>a.positions.length)
const blocked=(u,v)=>r.barriers.blocked(...xyz(u,v),.29,1.74)
function xyz(u,v){const [x,z]=r.world(u,v);return [x,r.y+.11,z]}
// Follow the shops-seats harness with a fixed bearing instead of an aim search.
function offers(){
  const rooms=new Interiors(phys,labels),p=new Walker(),cam=new Chase(),life=new Life()
  const crowd={selected:r.patrons.map(s=>({x:s.p[0],z:s.p[1],y:s.base}))}
  const previous=phys.furniture,height=phys.walkY
  rooms.active=r
  phys.furniture=r.barriers
  phys.walkY=r.y
  try{
    return [[2.2,1.179],[1.95,-1.329],[2.22,3.867]].map(([u,v])=>{
      const [x,z]=r.world(u,v)
      p.teleport(x,r.y,z,-1.074096)
      cam.place(-1.074096,.14)
      const q=life.offer(p,cam,rooms,site,crowd)?.point
      return {u,v,what:q?.label,at:q&&r.toRoom([q.x,q.z])}
    })
  }finally{phys.furniture=previous;phys.walkY=height}
}
console.log(JSON.stringify({
  snapshot:data.date,blocks:data.blocks.length,visitableShops:shops.length,revision,records:records.length,
  candidates:bars.length,byType:count(bars,b=>[b.city,b.category,b.phase].join('/')),
  shopJoin:bars.filter(b=>b.parts.some(p=>shops.some(s=>s.b.id===p.block))).map(b=>b.id),
  other:records.filter(b=>/Graduate House|Duke of Wellington/.test(b.name)).map(b=>[b.id,b.category]),
  consumers:load().filter(i=>i.deps.includes('bar-counters-and-taps')).map(i=>i.id),
  room:{id:MOLLY,name:l.b.name,bounds:r.bounds,origin:r.origin,yaw:r.yaw,level:r.level,y:r.y,doors:l.doors.map(d=>d.w),
    seats:seats.length,reachable:reachable(seats).length,stools:stools.length,
    stoolPositions:reachable(stools).map(a=>[a.centre,a.positions[0]]),
    patrons:r.patrons.map(q=>[q.type,...r.toRoom(q.p)]),
    service:reachable(points.filter(q=>q.product||q.run)).map(a=>[a.point.product??a.point.label,a.centre]),
    offers:offers(),probes:[[1.95,-1.329],[2.2,1.179],[3.861,.103],[3.4675,.103],[4.91,1.734],[4.91,-2.69],[-2.3,1]].map(([u,v])=>[u,v,...r.world(u,v),blocked(u,v)])}
},null,2))

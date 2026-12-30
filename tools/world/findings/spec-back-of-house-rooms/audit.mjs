// Run from the source root. These are map candidates and authored affordances only.
import {data,plan,where,interior} from '../../../../tests/world.mjs'
import {actions,approaches} from '../../../../tests/activity.mjs'
import {load} from '../../wishlist.mjs'
import {currentTenant} from '../../../../src/shops-plan.ts'
import {HOOLAND} from '../../../../src/city-square-plan.ts'
const group=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const candidates=plan.layouts.filter(l=>l.b.shop||['retail','commercial','office'].includes(l.b.kind))
const shops=candidates.filter(l=>l.b.shop),visit=shops.filter(l=>l.b.visit)
const l=where(HOOLAND),r=interior(l)
const seats=actions(r).filter(a=>a.seat!==undefined)
const blocked=(u,v)=>{const [x,z]=r.world(u,v);return r.barriers.blocked(x,r.y+.11,z,.29,1.74)}
console.log(JSON.stringify({
  snapshot:data.date,blocks:data.blocks.length,candidates:new Set(candidates.map(l=>l.b.id)).size,
  byKind:group(candidates,l=>l.b.kind),markers:shops.length,visitable:visit.length,
  excluded:shops.filter(l=>!l.b.visit).map(l=>l.b.shop),
  doorCounts:group(visit,l=>l.doors.length),styles:group(visit,l=>currentTenant(l.b)?.style??'other'),
  directConsumers:load().filter(i=>i.deps.includes('back-of-house-rooms')).map(i=>i.id),
  cafe:{id:l.b.id,name:l.b.name,level:r.level,feet:r.y,doorWidths:l.doors.map(d=>d.w),
    player:r.world(2.65,-3),wide:r.world(1,1),panel:r.world(2.684,-6.747),
    blocked:[-3,-6.864].map(v=>blocked(2.65,v)),seats:seats.length,
    reachable:approaches(r,seats,.134).filter(a=>a.positions.length).length,
    service:approaches(r).filter(a=>a.positions.length).map(a=>a.point.product).sort()}
},null,2))

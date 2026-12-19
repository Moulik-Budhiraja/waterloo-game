// Run from source. A map block is only a screening candidate for a tenancy join.
import {data,plan,where,interior} from '../../../../tests/world.mjs'
import {load} from '../../wishlist.mjs'
import {actions,approaches} from '../../../../tests/activity.mjs'

const rows=plan.layouts.filter(({b})=>['retail','commercial','office'].includes(b.kind)||b.shop)
const byKind=Object.fromEntries(Object.entries(Object.groupBy(rows,l=>l.b.kind)).map(([k,v])=>[k,v.length]))
const shops=rows.filter(l=>l.b.shop)
const ids=new Set(shops.map(l=>l.b.id))
const mapped=new Set(data.shops.map(s=>s.id))
const consumers=load().filter(i=>i.deps.includes('shop-layout-generator')).map(i=>i.id).sort()
const l=where(39606058), r=interior(l)
const seats=actions(r).filter(a=>a.seat!==undefined)
const counters=approaches(r)
console.log(JSON.stringify({
  date:data.date,blocks:data.blocks.length,screen:rows.length,unique:new Set(rows.map(l=>l.b.id)).size,byKind,
  shopRows:data.shops.length,shopIds:mapped.size,marked:shops.length,markedIds:ids.size,
  onlyMarked:[...ids].filter(id=>!mapped.has(id)),onlyMapped:[...mapped].filter(id=>!ids.has(id)),
  visit:shops.filter(l=>l.b.visit).length,closedToVisits:shops.filter(l=>!l.b.visit).map(l=>l.b.shop),
  witness:{name:l.b.shop,level:r.level,feet:r.y,doors:l.doors.length,width:l.doors[0].w,
    seats:seats.length,approachableSeats:approaches(r,seats,.134).filter(s=>s.positions.length).length,
    products:counters.map(c=>c.point.product).sort(),player:r.world(2.55,6),wide:r.world(4.5,8.9)},
  direct:consumers.length,consumers
},null,2))

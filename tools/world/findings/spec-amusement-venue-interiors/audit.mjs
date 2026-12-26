// Run from the private source root. This is a candidate screen, not a tenancy list.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {data, where, interior} from '../../../../tests/world.mjs'
import {actions, approaches} from '../../../../tests/activity.mjs'
import {arcade} from '../../../../src/city-university-plan.ts'

const pattern=/arcade|claw|bowling|bingemans|mini.?golf|putting edge|axe.?throw|laser.?tag|escape|reasoning cave|trapped|golfplay/i
const city=JSON.parse(readFileSync('tools/things/landmark-register/city.json'))
const candidates=city.rows.filter(row=>pattern.test([row.name,row.tags?.leisure,row.tags?.sport].join(' ')))
const shops=data.shops.filter(s=>pattern.test(s.name))
const layout=where(arcade), room=interior(layout)
const targets=actions(room).filter(p=>p.text?.key==='city-arcade.action.start-the-claw')
const rows=approaches(room,targets)
const here=room.world(-4.15,.465)
const nearest=rows.sort((a,b)=>Math.hypot(a.point.x-here[0],a.point.z-here[1])-Math.hypot(b.point.x-here[0],b.point.z-here[1]))[0]
// Exercise expiry and re-entry on the nearest authored control in this isolated room.
const point=nearest.point
const actor={x:here[0],z:here[1]}
const state=()=>point.text.key
const press=()=>point.run(()=>{})
press()
room.activity.tick(17.999,actor)
const before=state()
assert.match(before,/drop-/)
room.activity.tick(.001,actor)
const expired=state()
assert.equal(expired,'city-arcade.action.start-the-claw')
press()
room.activity.tick(.01,actor)
const restarted=state()
assert.match(restarted,/drop-/)
room.activity.tick(.01,{x:point.x+4,z:point.z})
assert.equal(state(),expired)
const direct=load().filter(i=>i.deps.includes('amusement-venue-interiors')).map(i=>i.id).sort()
console.log(JSON.stringify({
 date:data.date, blocks:data.blocks.length, shopCount:data.shops.length, shops:shops.map(s=>[s.id,s.name]),
 landmarkCount:city.rows.length, matches:candidates.length,
 byCity:Object.fromEntries(Object.entries(Object.groupBy(candidates,r=>r.city)).map(([k,v])=>[k,v.length])),
 expiry:{before,expired,restarted,away:state()},
 sites:candidates.map(r=>[r.city,r.name,r.id,r.host,r.tags?.['addr:unit'],r.tags?.level]),
 room:{id:layout.b.id,level:room.level,feet:room.y,origin:room.origin,yaw:room.yaw,bounds:room.bounds,
   doors:layout.doors.map(d=>[d.x,d.z,d.w]),rails:room.group.getObjectByName('Crane rail').count,
   targets:targets.length,approachable:rows.filter(q=>q.positions.length).length,
   near:here,nearest:nearest.centre,thresholdView:room.world(-2.9,5.9),street:room.world(-1.65,12)},
 direct:direct.length,consumers:direct
},null,2))

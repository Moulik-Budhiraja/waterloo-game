// Re-run from the source root. This reads the existing scene and tour traces.
import {where,plan} from '../../../../tests/world.mjs'
import {floor} from '../../../../tests/routes.mjs'
import {wrightAudit} from '../../../survey/desk-rows.mjs'
import {sightlines} from '../../../survey/sight.mjs'
import {load} from '../../wishlist.mjs'
import {wrightStairs} from '../../../../src/eng-south-interior.ts'

const l=where('DWE'),r=floor(l,1)
const round=n=>Number(n.toFixed(5))
const local=p=>r.toRoom([p.x,p.z]).map(round)
const halls=wrightAudit(),sights=sightlines('DWE')
console.log('Surveyed DWE blocks',plan.layouts.filter(x=>x.b.ref==='DWE'&&x.b.survey).map(x=>x.b.id))
console.log('Frame',l.origin.map(round),l.yaw)
console.log('Stairs',wrightStairs.map(c=>c.name))
for(const d of [...l.doors,...l.outlets])console.log('Entrance',d.level??1,local(d),round(d.w))
for(const j of l.joints)console.log('Joint',j.level,j.peer.b.ref,j.to,local(j),[j.x,j.y,j.z,j.w,j.yaw].map(round))
for(const n of [1,2,3]){
  const room=floor(l,n)
  console.log('Floor',n,round(room.y),round(room.h))
  for(const t of room.plan.data.assembly['DWE-'+n][4]){
    const h=halls.find(q=>String(q.id)===t.id)
    console.log(t.id,'bands',h.drawn.length,'of',h.observed.length,'worst px',round(h.worst),'capacity',t.capacity,'leaves',JSON.stringify(t.doors))
  }
}
console.log('Sight counts',sights.map(q=>q.seats).join(','))
console.log('Totals',halls.length,'rooms',halls.reduce((n,q)=>n+q.drawn.length,0),'bands',
  sights.reduce((n,q)=>n+q.seats,0),'seats',sights.reduce((n,q)=>n+q.obscured,0),'obscured')
console.log('Direct dependants',load().filter(q=>q.deps.includes('douglas-wright-engineering')).map(q=>q.id))

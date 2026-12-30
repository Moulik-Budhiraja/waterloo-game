// Run with Node 24 from the source root. Follow the authors of poolTable,
// foosball, pingPong and quadTennis. Count live ends once per room grid.
import {site,where,interior} from '../../../../tests/world.mjs'
import {village,westLevels} from '../../../../src/west-plan.ts'
import {united} from '../../../../src/west-united-plan.ts'
import {renison} from '../../../../src/west-renison-plan.ts'
import {sjSurvey} from '../../../../src/west-jerome-plan.ts'
import {load} from '../../wishlist.mjs'

const totals=[0,0,0,0]
function count(name,activity){
  const points=[...new Set([...activity.points.cells.values()].flat())]
  const labels=['Break the rack','Sink the yellow','Shoot at foosball','Serve at table tennis']
  const counts=labels.map(label=>points.filter(p=>p.label===label).length)
  if(process.argv.includes('--points')){
    for(const p of points)if(labels.includes(p.label))
      console.log(JSON.stringify([name,p.x,p.y,p.z,p.yaw,p.motion]))
  }
  if(counts.some(Boolean))console.log(name,...counts)
  counts.forEach((n,i)=>totals[i]+=n)
}
console.log('place, rack, yellow, foosball ends, tennis ends')
count('site',site)
for(const key of [village,united,renison,'CGR',...Object.values(sjSurvey).map(q=>q.ref),'PSE','MKV','REV','WPAV']){
  const l=where(key)
  const levels=westLevels(l.b.id)??({PSE:[2],MKV:[1],REV:[1,2],WPAV:[1,2]})[key]
  for(const n of levels){
    const r=interior(l,n)
    count(l.b.ref+'-'+n,r.activity)
    for(const release of r.cleanup)release()
  }
}
console.log('totals',...totals)
console.log('dependants',load().filter(i=>i.deps.includes('tabletop-minigames')).map(i=>i.id).sort())

// Sweep every action in every open room, not just sampled landmarks.
// A miss is a review candidate. Split levels, reached from a linked
// floor, need a real route trace instead of the single-storey flood fill.
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {venues,interior} from '../../tests/world.mjs'
import {storeys} from '../../src/levels.ts'
import {actions,rowRoutes} from '../../tests/activity.mjs'

const round=n=>+n.toFixed(3)
export function publicUse(r,step=.18,limit=Infinity){
  const points=actions(r)
  const detail=q=>{
    const {x,y,z,seat,label}=q.point
    return {kind:seat!==undefined?'Seat':label,at:r.toRoom([x,z]).map(round),height:round(y-r.y)}
  }
  let routes=points.length?rowRoutes(r,points,step,limit):[]
  // Lateral moves start from the middle position, which a limit changes.
  // Confirm any miss with the full search.
  if(limit<Infinity&&routes.some(q=>!q.positions.length))routes=rowRoutes(r,points,step)
  // An oblique doorway can be wider than the player but fall between
  // samples. Retry the full connected route, including adjacent seats.
  let refined=0
  if(step>.105&&routes.some(q=>!q.positions.length)){
    const byPoint=new Map(rowRoutes(r,points,.105).map(q=>[q.point,q]))
    for(const [i,q] of routes.entries()){
      if(q.positions.length)continue
      const next=byPoint.get(q.point)
      if(next?.positions.length){routes[i]=next;refined++}
    }
  }
  const seats=points.filter(t=>t.seat!==undefined).length
  const via=routes.filter(q=>q.via.length).length
  const misses=routes.filter(q=>!q.positions.length).map(detail)
  return {id:r.l.b.id,name:r.l.b.shop||r.l.b.ref||r.l.b.name,floor:r.level,
    actions:points.length-seats,seats,via,refined,misses}
}
export function survey(keys=[],step=.18){
  const results=[]
  for(const l of venues){
    const {id,name,ref,shop}=l.b
    if(keys.length&&!keys.some(k=>[String(id),name,ref,shop].includes(k)))continue
    for(const n of storeys(l))results.push(publicUse(interior(l,n),step))
  }
  return results
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [, ,output,...keys]=process.argv
  const results=survey(keys,Number(process.env.GRID)||.18)
  writeFileSync(output,JSON.stringify(results)+'\n')
  const count=k=>results.reduce((s,q)=>s+q[k],0)
  const review=results.filter(q=>q.misses.length).sort((a,b)=>b.misses.length-a.misses.length)
  console.log({floors:results.length,seats:count('seats'),via:count('via'),refined:count('refined'),actions:count('actions'),
    candidates:review.reduce((s,q)=>s+q.misses.length,0),floorsToCheck:review.length})
  for(const {name,floor,misses} of review)console.log(name,floor,misses.length,misses[0].kind,misses[0].at.join(','))
}

// Exercise room transitions with the same capsule, collision resolution,
// map switch and camera as the browser. Tests include the landing outside
// both ends. A staircase may look perfect but have a slab across one end.
import {fileURLToPath} from 'node:url'
import {walk,floor} from '../../tests/routes.mjs'
import {where} from '../../tests/world.mjs'
import {storeys} from '../../src/levels.ts'
import {local} from '../../src/geo.ts'

export function through(room,flight,extra=.541,deviation=0){
  const {bottom,top,lower,level}=flight
  const yaw=Math.atan2(bottom[1]-top[1],top[0]-bottom[0])
  const at=(pt,dir,n)=>[...room.toRoom(local(...pt,yaw,dir*extra,deviation)),room.l.b.ref,level??n]
  return [at(bottom,-1,lower),at(top,1,lower+1)]
}
export function walkFlights(ref,extra=.541,deviation=0){
  const l=where(ref),report=[]
  const fmt=([x,z])=>x.toFixed(2)+','+z.toFixed(2)
  for(const n of storeys(l)){
    const r=floor(l,n)
    for(const [i,t] of r.stairs.entries()){
      if(n!==t.lower||t.level!==undefined||t.rise<.064)continue
      const route=through(r,t,extra,deviation)
      for(let k=0;k<2;k++){
        if(k)route.reverse()
        const row={name:ref+' '+n+'.'+i,up:!k,from:fmt(route[0]),to:fmt(route[1])}
        try{walk(route)}
        catch(e){row.error=e.message.split('\n')[0]}
        report.push(row)
      }
    }
  }
  return report
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const all=[]
  for(const ref of process.argv.slice(2))all.push(...walkFlights(ref,+process.env.EXTRA||.541,+process.env.OFFSET||0))
  for(const q of all)if(q.error||process.env.ALL)console.log(q.name,q.from,'→',q.to,q.error||'ok')
  console.log(all.filter(q=>!q.error).length,'/',all.length,'pass')
  process.exitCode=+all.some(q=>q.error)
}

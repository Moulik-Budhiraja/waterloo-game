// Exercise room transitions with the same capsule, collision resolution,
// map switch and camera as the browser. Tests include the landing outside
// both ends. A staircase may look perfect but have a slab across one end.
import {fileURLToPath} from 'node:url'
import {walk,floor} from '../../tests/routes.mjs'
import {where} from '../../tests/world.mjs'
import {storeys} from '../../src/levels.ts'
import {onStair,stairLength} from '../../src/physics.ts'

export function through(room,flight,extra=.541,deviation=0){
  const {lower,level}=flight,length=stairLength(flight)
  const at=(d,n)=>[...room.toRoom(onStair(flight,d,deviation)),room.l.b.ref,level??n]
  const points=[]
  if(flight.arc){
    const n=2*Math.ceil(length/1.775)+1
    for(let j=0;j<=n;j++)points.push(at(j*length/n,lower+(j*2>n?1:0)))
  }
  return [at(-extra,lower),...points,at(length+extra,lower+1)]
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
        const row={name:ref+' '+n+'.'+i,up:!k,from:fmt(route[0]),to:fmt(route.at(-1))}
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

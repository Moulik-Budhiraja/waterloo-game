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
// Follow both flights of a folded stair in a single walk. Crossing the
// intermediate landing alone must not switch the active floor.
export function walkReturns(ref,extra=.541,deviation=0){
  const l=where(ref),report=[]
  for(const n of storeys(l)){
    const r=floor(l,n)
    for(const [index,a] of r.stairs.entries()){
      if(a.level!==n||a.lower!==n||a.rise<.4||a.arc)continue
      const landing=r.stairs.find(t=>t.level===n&&t.lower===n&&t.rise===0&&
        Math.abs(t.y-a.y-a.rise)<.04&&Math.hypot(t.bottom[0]-a.top[0],t.bottom[1]-a.top[1])<t.width*.5)
      if(!landing)continue
      const b=r.stairs.find(t=>t.lower===n&&t.level===n+1&&t.rise>.4&&
        Math.abs(a.y+a.rise-t.y)<.04&&Math.hypot(t.bottom[0]-landing.bottom[0],t.bottom[1]-landing.bottom[1])<landing.width*.5)
      const at=(s,d,level)=>[...r.toRoom(onStair(s,d,deviation)),ref,level]
      const len=stairLength(a),turn=Math.min(.616,stairLength(landing)*.5)
      for(const up of [true,false]){
        const row={name:ref+' '+n+'.'+index+' return',up}
        if(!b)row.error='Unpaired stair on landing'
        else {
          const level=up?n:n+1
          const line=[at(a,-extra,n),at(a,len+turn,level),at(b,-turn,level),at(b,stairLength(b)+extra,n+1)]
          if(!up)line.reverse()
          row.from=line[0].slice(0,2).map(x=>x.toFixed(2)).join(',')
          row.to=line.at(-1).slice(0,2).map(x=>x.toFixed(2)).join(',')
          try{walk(line)}
          catch(e){row.error=e.message.split('\n')[0]}
        }
        report.push(row)
      }
    }
  }
  return report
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
  for(const ref of process.argv.slice(2)){
    const args=[ref,+process.env.EXTRA||.541,+process.env.OFFSET||0]
    all.push(...walkFlights(...args),...walkReturns(...args))
  }
  for(const q of all)if(q.error||process.env.ALL)console.log(q.name,q.from,'→',q.to,q.error||'ok')
  console.log(all.filter(q=>!q.error).length,'/',all.length,'pass')
  process.exitCode=+all.some(q=>q.error)
}

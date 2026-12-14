// Exercise room transitions with the same capsule, collision resolution,
// map switch and camera as the browser. Tests include the landing outside
// both ends. A staircase may look perfect but have a slab across one end.
import {fileURLToPath} from 'node:url'
import {walk,floor} from '../../tests/routes.mjs'
import {where} from '../../tests/world.mjs'
import {storeys} from '../../src/levels.ts'
import {onStair,stairLength,stairProgress} from '../../src/physics.ts'

export function through(room,flight,extra=.541,deviation=0){
  const {lower,level,upper=lower+1}=flight,length=stairLength(flight)
  const at=(d,n)=>[...room.toRoom(onStair(flight,d,deviation)),room.l.b.ref,level??n]
  const points=[]
  if(flight.arc){
    const n=2*Math.ceil(length/1.775)+1
    for(let j=0;j<=n;j++)points.push(at(j*length/n,j*2>n?upper:lower))
  }
  return [at(-extra,lower),...points,at(length+extra,upper)]
}
// Intersect consecutive walking lines inside a square landing. A stair
// around an open well may turn several times before the next level.
function quarterTurns(room,start,extra,offset){
  const n=room.level
  if(Math.abs(start.y-room.y)>.12)return
  const point=(p,level)=>[...room.toRoom(p),room.l.b.ref,level]
  const line=[point(onStair(start,-extra,offset),n)],flights=new Set([start])
  let run=start
  for(;;){
    const y=run.y+run.rise
    const landings=room.stairs.filter(t=>t.lower===n&&!t.rise&&Math.abs(t.y-y)<.04)
    if(!landings.length)break
    const length=stairLength(run),[x,z]=onStair(run,length,offset)
    const [u,v]=onStair(run,length+1,offset),dx=u-x,dz=v-z
    let found=false
    for(const other of room.stairs){
      if(other.arc||other.lower!==n||other.rise<.4||Math.abs(other.y-y)>.04||flights.has(other))continue
      const [a,b]=onStair(other,0,offset),[c,d]=onStair(other,1,offset)
      const direction=dx*(c-a)+dz*(d-b)
      // Some service stairs begin with a quarter turn and then return
      // across a full-width landing. Preserve both turning points.
      if(direction<-.998&&(flights.size>1||other.level===undefined||other.level===n)){
        const p=[x+dx*.554,z+dz*.554],q=[a+dx*.554,b+dz*.554]
        const platform=landings.find(t=>stairProgress(t,...p)!==undefined&&stairProgress(t,...q)!==undefined)
        if(!platform)continue
        line.push(point(p,platform.level??n),point(q,platform.level??n))
        flights.add(other)
        run=other;found=true
        break
      }
      if(Math.abs(direction)>.025)continue
      const t=dx*(a-x)+dz*(b-z)
      if(t<0||t>2.4)continue
      const corner=[x+dx*t,z+dz*t]
      const landing=landings.find(s=>stairProgress(s,...corner)!==undefined)
      if(!landing||Math.hypot(corner[0]-a,corner[1]-b)>2.4)continue
      line.push(point(corner,landing.level??n));flights.add(other)
      run=other;found=true
      break
    }
    if(!found)break
  }
  const upper=start.upper??n+1
  if(flights.size<2||run.level!==upper)return
  line.push(point(onStair(run,stairLength(run)+extra,offset),upper))
  return {line,flights}
}
// Follow both flights of a folded stair in a single walk. Crossing the
// intermediate landing alone must not switch the active floor.
export function walkReturns(ref,extra=.541,deviation=0){
  const l=where(ref),report=[]
  for(const n of storeys(l)){
    const r=floor(l,n),used=new Set()
    for(const [index,a] of r.stairs.entries()){
      if(a.level!==n||a.lower!==n||a.rise<.4||a.arc||used.has(a))continue
      const turnPath=quarterTurns(r,a,extra,deviation)
      if(turnPath){
        for(const stair of turnPath.flights)used.add(stair)
        for(const up of [true,false]){
          const path=up?turnPath.line:turnPath.line.slice().reverse()
          const row={name:ref+' '+n+'.'+index+' turns',up,from:path[0].slice(0,2),to:path.at(-1).slice(0,2)}
          try{walk(path)}
          catch(e){row.error=e.message.split('\n')[0]}
          report.push(row)
        }
        continue
      }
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
    const returns=new Set()
    for(const a of r.stairs){
      if(a.level!==n||a.lower!==n||a.rise<.4||a.arc)continue
      const path=quarterTurns(r,a,extra,deviation)
      if(path)for(const run of path.flights)returns.add(run)
    }
    for(const [i,t] of r.stairs.entries()){
      if(n!==t.lower||t.level!==undefined||t.rise<.064||returns.has(t))continue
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

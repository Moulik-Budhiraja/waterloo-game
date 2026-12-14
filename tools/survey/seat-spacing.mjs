// Compare the positions actually used by the seated avatar and the
// students. Include row endpoints, fixed occupants and raised seats. A
// close pair is a review candidate, especially across adjoining banks.
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'
import {venues,interior} from '../../tests/world.mjs'
import {storeys} from '../../src/levels.ts'
import {actions} from '../../tests/activity.mjs'

const tidy=p=>p.map(x=>+x.toFixed(3))
export function neighbouringSeats(room,limit=.485){
  const human=room.patrons.filter(t=>['study','dining','seated'].includes(t.type))
  const seats=actions(room).filter(t=>t.seat!==undefined)
  const close=[],spots=[]
  for(const p of seats)spots.push({x:p.x,z:p.z,y:p.y})
  for(const {p:[x,z],base:y} of human)spots.push({x,z,y,npc:true})
  spots.sort((a,b)=>a.x-b.x)
  for(let i=0;i<spots.length;i++){
    const s=spots[i]
    for(let j=i+1;j<spots.length;j++){
      const t=spots[j]
      if(t.x-s.x>=limit)break
      if(Math.abs(s.y-t.y)>.42||Math.abs(s.z-t.z)>=limit)continue
      const d=Math.hypot(t.x-s.x,t.z-s.z)
      if(d>=limit)continue
      const point=q=>tidy([...room.toRoom([q.x,q.z]),q.y-room.y])
      close.push({a:point(s),b:point(t),gap:+d.toFixed(3),occupants:Number(!!s.npc)+Number(!!t.npc)})
    }
  }
  close.sort((a,b)=>a.gap-b.gap)
  return {count:spots.length,close}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [out,...keys]=process.argv.slice(2)
  const data=[]
  for(const l of venues){
    const key=l.b.ref||l.b.shop||l.b.name||l.b.id
    if(keys.length&&!keys.includes(key))continue
    for(const floor of storeys(l))data.push({key,floor,...neighbouringSeats(interior(l,floor),Number(process.env.GAP||.485))})
  }
  writeFileSync(out,JSON.stringify(data)+'\n')
  const count=data.reduce((n,d)=>n+d.count,0),pairs=data.flatMap(d=>d.close)
  console.log(count+' positions, '+pairs.length+' close pairs, '+pairs.filter(q=>q.gap<.38).length+' under 38 cm')
  for(const {key,floor,close} of data.filter(q=>q.close.length).sort((a,b)=>b.close.length-a.close.length)){
    const {a,b,gap}=close[0]
    console.log(key,floor,close.length,gap,a.join(','),b.join(','))
  }
}

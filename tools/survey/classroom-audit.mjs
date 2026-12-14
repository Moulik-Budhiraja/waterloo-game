// Reconcile the historical classroom inventory with playable seats. This
// operates even if a room is entirely missing, so a clean reachability test
// doesn't hide a missing lecture hall. A capacity change is a review item.
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {where,interior} from '../../tests/world.mjs'
import {actions} from '../../tests/activity.mjs'
import {storeys} from '../../src/levels.ts'
import {local} from '../../src/geo.ts'
import inventory from './inventory.json' with {type:'json'}

const alias={STP:'UTD'}
function matching(name,capacity){
  if(/stair|exit|landing|lobby|foyer/i.test(name))return
  return (name.match(/\b\d{3,4}[A-Z]?\b/g)||[]).find(id=>Object.hasOwn(capacity,id))
}
export function locate(l,capacity,rooms){
  const info=Object.fromEntries(Object.keys(capacity).map(id=>[id,{zones:[],positions:new Set(),vacant:0,students:0,projectors:0,heights:new Set()}]))
  for(const r of rooms){
    const zones=[],chairs=new Map()
    const position=(x,z)=>[Math.round(x*100),Math.round(z*100)].join()
    for(const [,items] of r.items.entries)for(const matrix of items){
      const owner=r.chairOwners.get(matrix)
      const id=owner&&matching(owner,capacity)
      if(id)chairs.set(position(matrix.elements[12],matrix.elements[14]),id)
    }
    for(const z of r.zones){
      const id=matching(z.name,capacity)
      if(!id)continue
      zones.push({...z,id})
      info[id].zones.push({name:z.name,level:r.level})
    }
    // An auditorium may be split into several irregular zones. Count a
    // chair once even if the back landing overlaps a named seating bank.
    const identify=(x,z,margin=.027)=>{
      let score=Infinity,key
      for(const {p:[a,b],a:angle,w,d,id} of zones){
        const [u,v]=local(0,0,-angle,x-a,z-b)
        if(Math.abs(u)>w/2+margin||Math.abs(v)>d/2+margin)continue
        const weight=Math.hypot(u/w,v/d)
        if(weight<score){key=id;score=weight}
      }
      return info[key]
    }
    function add(p,y,kind){
      const [x,z]=r.toRoom(p)
      const room=info[chairs.get(position(x,z))]??identify(x,z)
      if(!room)return
      // A theatre may be active from either storey. Selectors and
      // collision can be present on both, but count each place once.
      const key=(kind==='projectors'?'p':'s')+p.concat(y).map(v=>Math.round(v*100)).join()
      if(room.positions.has(key))return
      room.positions.add(key)
      room[kind]++
      if(kind!=='projectors')room.heights.add(Math.round(y*100))
    }
    for(const q of actions(r)){
      if(q.seat!==undefined)add([q.x,q.z],q.y,'vacant')
      else if(q.label==='Start presentation')add([q.x,q.z],q.y,'projectors')
    }
    for(const q of r.patrons)if(['study','dining','seated'].includes(q.type))add(q.p,q.base,'students')
  }
  return Object.entries(info).map(([id,{zones,vacant,students,projectors,heights}])=>{
    const [expected,type]=capacity[id],actual=vacant+students
    const levels=[...new Set(zones.map(t=>t.level))]
    const label=actual?'present':zones.length?'empty':'unmatched'
    return {id,expected,type,levels,actual,vacant,students,projectors,
      terraces:heights.size,loss:Math.abs(expected-actual),status:!l?'outside':label}
  })
}
export function review(keys=[]){
  const data=[]
  for(const [ref,capacity] of Object.entries(inventory)){
    if(keys.length&&!keys.includes(ref))continue
    const l=where(alias[ref]||ref)
    const rooms=l?storeys(l).map(n=>interior(l,n)):[]
    for(const row of locate(l,capacity,rooms))data.push({ref,...row})
  }
  return data
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [file,...keys]=process.argv.slice(2)
  const data=review(keys)
  if(file)writeFileSync(file,JSON.stringify(data,null,1)+'\n')
  const gaps=data.filter(row=>row.loss)
  console.log(data.length+' classrooms, '+(data.length-gaps.length)+' match capacity, '+gaps.filter(q=>!q.actual).length+' missing or unmatched')
  for(const {ref,id,actual,expected,status} of gaps.sort((a,b)=>b.loss-a.loss))console.log(ref,id,status,actual,expected)
}

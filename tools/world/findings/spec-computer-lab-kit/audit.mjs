// Count room-local placements before Room.render consumes Furnishings.
import {interior,where} from '../../../../tests/world.mjs'
import {load} from '../../wishlist.mjs'
const floors=new Map()
for(const [code,l] of [['MC',3],['M3',2],['RCH',1],['CPH',1],['E2',1],['PSE',1]]){
 const r=interior(where(code),l)
 floors.set(code,r)
 const items=(k,f)=> (r.items.entries.get(k)??[]).filter(m=>f(m.elements[12],m.elements[14])).length
 for(const name of ['3004','3008','3010','3011','2102','2119','108','1346','1792','1302']){
  const zone=r.zones.find(t=>t.name.split(/\D+/).includes(name))
  if(!zone)continue
  const inZone=(x,z)=>Math.abs(x-zone.p[0])<=zone.w/2&&Math.abs(z-zone.p[1])<=zone.d/2
  console.log(code,name,'workstation, display, laptop, screen',...['workstation','display','laptop'].map(k=>items(k,inZone)),r.screens.filter(s=>s.owner?.includes(name)).length)
 }
}
console.log('Unmatched zones', ['E2 1762','E2 1779','E2 1783','CPH 1325'].filter(key=>{
 const [code,num]=key.split(' ')
 return !floors.get(code).zones.some(z=>z.name.includes(num))
}))
console.log('Consumers',load().filter(i=>i.deps.includes('computer-lab-kit')).map(i=>i.id))
for(const [id,counts] of Object.entries({math:[26,32,15,22,16],engineering:[12,7,42,120,11,48,140,16]})){
 console.log(id,counts.reduce((a,b)=>a+b,0))
}
for(const [code,u,v,a] of [['MC',-22.9,-5.85,Math.PI/2],['MC',-16.31,14,Math.PI/2],['RCH',-17.33,-3.8,Math.PI/2]]){
 const r=floors.get(code)
 const clear=(x,z,radius)=>{
  const [east,south]=r.world(x,z)
  return r.inside(x,z)&&!r.barriers.blocked(east,r.y+.1,south,radius,1.55)
 }
 console.log(code,u,v,'body, approach',clear(u,v,.39),clear(u+Math.sin(a)*.9,v+Math.cos(a)*.9,.3))
}

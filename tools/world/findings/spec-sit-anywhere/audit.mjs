// Run from the submitted source root with Node 24.
import {venues,interior,site,phys,ground} from '../../../../tests/world.mjs'
import {seatRows,cars} from '../../../../src/light-rail.ts'
import {storeys} from '../../../../src/levels.ts'
import {stepTop,across} from '../../../../src/arts-steps.ts'
import {lawnAt} from '../../../../src/grass.ts'
import {readdirSync,readFileSync} from 'node:fs'

function seats(a){
 return [...new Set([...a.points.cells.values()].flat())].filter(q=>q.seat!==undefined)
}
const outside=seats(site)
console.log('Site',outside.length,'nonnegative radius',outside.filter(q=>q.radius>=0).length)
console.log('Site linked',outside.filter(q=>q.left||q.right).length,'radius 1.122',outside.filter(q=>q.radius===1.122).length)
console.log('Tracks',phys.tracks.length,'Lrv rows',seatRows.length,'slots by section',cars.map((_,i)=>2*seatRows.filter(r=>r.i===i).length))
console.log('Tatham',outside.filter(q=>Math.hypot(q.x-37.20973230972723,q.z-42.02292282666313)<1.77).map(q=>[q.x,q.y,q.z,q.seat,q.radius]))
for(const x of [-13.2,-12.2,-11.7,-11.2]){
 console.log('Arts',x,105,across(x,105),stepTop(x,105),phys.height(x,105))
}
for(const z of [-694,-695]){
 const samples=[]
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  const x=-705+i/10,s=z+j/10
  if(lawnAt(phys,x,s))samples.push(phys.height(x,s))
 }
 console.log('Lawn',-705,z,ground.surface(-705,z),samples.length,Math.min(...samples),Math.max(...samples))
}
const consumers=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f))).filter(i=>i.deps.includes('sit-anywhere'))
console.log(consumers.map(i=>i.id))
let floors=0,inside=0,linked=0,maximum=0,negative=0
for(const layout of venues)for(const level of storeys(layout)){
 const places=seats(interior(layout,level).activity)
 floors++
 inside+=places.length
 linked+=places.filter(q=>q.left||q.right).length
 negative+=places.filter(q=>q.radius<0).length
 maximum=Math.max(maximum,places.length)
}
console.log({floors,inside,linked,maximum,negative})

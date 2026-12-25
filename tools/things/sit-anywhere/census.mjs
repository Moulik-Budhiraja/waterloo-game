import {descriptions} from '../../../src/things/smart-object-actions/city.ts'
import {picnicPlaces} from '../../../src/things/sit-anywhere/site.ts'
// Node 24, from source. Redirect stdout to an external JSON file.
import assert from 'node:assert/strict'
import {site,phys,venues,interior} from '../../../tests/world.mjs'
import {storeys} from '../../../src/levels.ts'
import {Lrv} from '../../../src/transit.ts'
import {Activity} from '../../../src/actions.ts'
import {boards} from '../../../src/things/sit-anywhere/bench.ts'
const rows=[]
function count(owner,activity,room){
 const grid=activity.points
 const mapped=descriptions(activity,room)
 const exceptions=[]
 const points=new Set([...grid.cells.values()].flat().filter(q=>q.seat!==undefined))
 const reasons={},keys=new Set()
 let linked=0
 for(const q of points){
  assert(grid.at(q.x,q.z).includes(q),owner)
  assert([q.x,q.y,q.z,q.seat,q.radius].every(Number.isFinite),owner)
  if(q.left||q.right)linked++
  const key=[q.x,q.y,q.z,q.seat].join('/')
  const reason=q.radius<0?'disabled':keys.has(key)?'shared coordinates':q.aisle?'ION aisle':q.radius===1.122?'bus':
   boards.has(q)?'fitted board':picnicPlaces.has(q)?'picnic':q.motion||q.run?'special action':owner==='site'?'site point':'room furniture'
  if(!q.aisle&&!q.slide)assert(mapped.has(q),owner+' unmatched '+key)
  assert(!keys.has(key),owner+' duplicate '+key)
  const occupied=room?.patrons.some(n=>Math.abs(n.base-q.y)<.76&&Math.hypot(n.p[0]-q.x,n.p[1]-q.z)<.494)
  if(occupied||q.radius<0)exceptions.push({key,reason:occupied?'patron':'disabled'})
  keys.add(key)
  reasons[reason]=(reasons[reason]??0)+1
 }
 assert.equal(Object.values(reasons).reduce((a,b)=>a+b,0),points.size)
 rows.push({owner,registered:points.size,linked,reasons,exceptions})
}
count('site',site)
for(const v of venues)for(const level of storeys(v)){
 const room=interior(v,level)
 count(v.b.id+'@'+level,room.activity,room)
}
const rooms=rows.slice(1)
for(const [i,t] of phys.tracks.entries()){
 const train=new Lrv(t,0),activity=new Activity()
 train.offerSeats(activity)
 assert.deepEqual([0,1,2,3,4].map(i=>train.chairs.filter(q=>q.i===i).length),[4,0,8,0,4])
 for(const {point,v} of train.chairs){
  assert.equal(Math.abs(v),.527)
  assert(Number.isFinite(point.aisle().y))
 }
 count('train/'+i,activity)
}
console.log(JSON.stringify({site:rows[0],floors:rooms.length,inside:rooms.reduce((a,b)=>a+b.registered,0),
 linked:rooms.reduce((a,b)=>a+b.linked,0),maximum:Math.max(...rooms.map(r=>r.registered)),rows},null,2))

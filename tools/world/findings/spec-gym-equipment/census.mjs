// Run with Node 24 from the root. Observe unmodified builders in this process only.
import {venues,interior,data} from '../../../../tests/world.mjs'
import {Room} from '../../../../src/room.ts'
import {equipment} from '../../../../src/fitness.ts'
import {storeys} from '../../../../src/levels.ts'
import {load} from '../../wishlist.mjs'
const keys=Object.keys(equipment), old=Room.prototype.prop, placements=[]
Room.prototype.prop=function(name,x,z,a=0,...rest){
  if(keys.includes(name))placements.push({site:this.l.b.ref||this.l.b.id,level:this.level,name,x,z,a})
  return old.call(this,name,x,z,a,...rest)
}
const counts=rows=>keys.map(k=>rows.filter(p=>p.name===k).length)
let floors=0
console.log(keys.join(' '))
try{
  for(const l of venues)for(const n of storeys(l)){
    const start=placements.length
    const r=interior(l,n)
    floors++
    const group=placements.slice(start)
    if(group.length)console.log(group[0].site,n,counts(group).join(' '),group.length)
    if(l.b.ref==='CIF'&&n===1)console.log('CIF',r.origin,r.y,r.yaw,r.world(60.19,25.16))
  }
}finally{Room.prototype.prop=old}
console.log({floors,counts:counts(placements),total:placements.length})
console.log(load().filter(i=>i.deps.includes('gym-equipment')).map(i=>i.id))
const screen=/fitness|gym|martial|boxing|yoga/i
console.log('shop screen',data.date,data.shops.length,data.shops.filter(x=>screen.test(JSON.stringify(x))).length)
const cif=placements.filter(p=>p.site==='CIF')
const pac=placements.filter(p=>['SLC','PAC'].includes(p.site))
console.log('campus belts',cif.concat(pac).filter(p=>p.name==='treadmill').length,
  'CIF cardio',cif.filter(p=>['treadmill','cycle'].includes(p.name)).length)

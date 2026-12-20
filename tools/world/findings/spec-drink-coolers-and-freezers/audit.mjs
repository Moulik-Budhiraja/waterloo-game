// Run with Node 24 from the source root. These are legacy blockers, not stock.
import {globSync,readFileSync} from 'node:fs'
import {venues,interior,data,navigation,phys} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {Room} from '../../../../src/room.ts'
import {storeys} from '../../../../src/levels.ts'
import {load} from '../../wishlist.mjs'

const block=Room.prototype.block, floors=[]
let records
Room.prototype.block=function(u,v,w,d,a=0,h=1.06,...tail){
  if([.77,.926,.871,1.653,.881,5.755,.523,.874,1.087].includes(d)){
    const line=new Error().stack.split('\n')[2]
    const source=file=>line.includes('/'+file+'.ts:')
    let type,bays=1
    if(d===.77&&source('takeout')&&h===2.08){type='beverage';bays=Math.round(w/.763)}
    if(d===.926&&source('shops-market')){type='market';bays=Math.ceil(w/1.194)}
    if(d===.871&&source('shopgoods')){type='shelving';bays=Math.max(1,Math.round((w-.01)/1.025))}
    if(d===1.653&&source('shops-market'))type='island'
    if(d===.881&&source('vietnam')&&w===2.473){type='low';bays=2}
    if(d===5.755&&source('life-entrance')&&w===.942){type='flock';bays=6}
    if(d===.523&&source('city-retail-rooms')&&w===.524)type='cylinder'
    if(d===.874&&source('shops-east')&&h===2.145)type='ingredients'
    if(d===1.087&&source('nuri')&&w===.892)type='pastry'
    if(type)records.push({type,u,v,w,d,a,h,bays})
  }
  return block.call(this,u,v,w,d,a,h,...tail)
}
try{
  for(const l of venues)for(const level of storeys(l)){
    records=[]
    const r=interior(l,level),id=l.b.id
    const drinks=actions(r).filter(p=>p.product==='drink').map(p=>r.toRoom([p.x,p.z]))
    const row={id,level,name:l.b.shop||l.b.name||l.b.ref,records,drinks}
    if([39606058,39606068,225058918].includes(id)&&level===1){
      const nav=navigation(r,.1)
      // Every centre on the segment is within 5 mm of a sample. If every
      // inflated cylinder clears static obstacles, so does the whole sweep.
      const trial=(u,v,du,dv)=>{
        const n=Math.ceil(Math.hypot(du,dv)*100)
        const samples=Array.from({length:n+1},(_,i)=>{
          const point=[u+du*i/n,v+dv*i/n], [x,z]=r.world(...point)
          const free=![r.barriers,phys.walls,phys.outdoor].some(o=>o.blocked(x,r.y+.01,z,.355,2))
          return {free,connected:nav.component(point)===nav.main}
        })
        return {u,v,du,dv,samples:n+1,free:samples.filter(q=>q.free).length,
          connected:samples.filter(q=>q.connected).length}
      }
      row.routes=id===39606058?[trial(4.25,7.74,-.4,0),trial(3.9,7.911,-.4,0),trial(3.9,7.911,.35,-.171)]
        :id===39606068?[trial(.041,-5.7385,0,.4),trial(-1.373,4.388,0,.4),trial(-1.033,4.388,.45,0)]
        :[trial(-18.388,-21.5415,0,.4),trial(-19.486,-14.6445,0,.4),trial(-20.136,-14.6445,.7,0)]
      row.doors=nav.doors.map(p=>nav.component(p,.28)===nav.main)
    }
    floors.push(row)
  }
}finally{Room.prototype.block=block}
const groups=Object.groupBy(floors.flatMap(f=>f.records),r=>r.type)
const relevant=floors.filter(f=>f.records.length)
const fronts=f=>f.records.filter(r=>['beverage','market','shelving'].includes(r.type)).reduce((s,r)=>s+r.bays,0)
const callers=[]
for(const path of globSync(['src/**/*.ts','tests/**/*.mjs','tools/**/*.mjs','tools/**/*.py']).sort()){
  if(path.includes('/spec-drink-coolers-and-freezers/'))continue
  if(/\b(beverage|ingredients|stock|shelving|island|displayCase)\(r,|\b(takeout|shopgoods|shops-market|life-entrance|vietnam|nuri|shops-east|city-retail-rooms|shop-art)\b|\b(buildInterior|releaseRoom|servicePoint|approaches|selectChoice)\(|\.life\.(offer|act|candidates)\(|waterloo\.city\.1|#act\b|#phonePanel/.test(readFileSync(path,'utf8')))callers.push(path)
}
console.log(JSON.stringify({date:data.date,floors:floors.length,matched:relevant.length,
  withFronts:floors.filter(fronts).length,maxFronts:Math.max(...floors.map(fronts)),
  drinks:floors.flatMap(f=>f.drinks).length,drinksWithFronts:floors.filter(fronts).flatMap(f=>f.drinks).length,
  counts:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,[v.length,v.reduce((s,r)=>s+r.bays,0)]])),
  consumers:load().filter(i=>i.deps.includes('drink-coolers-and-freezers')).map(i=>i.id),
  callers,rows:relevant},null,2))

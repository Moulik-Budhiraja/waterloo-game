// Run from the game source. These are authored shapes and inferred categories.
import {readFileSync} from 'node:fs'
import {data,where,interior,navigation} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {Batch} from '../../../../src/mesh.ts'
import {load} from '../../wishlist.mjs'
const category=readFileSync('src/things/map-icon-set/campus.ts','utf8')
const rows=Array.from(category.matchAll(/^\s*\[(\d+),"(clothing|shoes|footwear)",/gm),m=>[Number(m[1]),m[2]])
const consumers=load().filter(x=>x.deps.includes('clothing-and-shoe-store-interiors')).map(x=>x.id)
console.log({date:data.date,shops:data.shops.length,rows,consumers})
for(const [id,kind] of rows){
  const l=where(id)
  if(!l){console.log({id,kind,missing:true});continue}
  const box=Batch.prototype.box
  let rails=0,hangers=0,folds=0
  try{
    Batch.prototype.box=function(...args){
      const [,,,w,h,d]=args
      if((w===2.513||w===3.379)&&h===.042&&d===.042)rails++
      if(w===.082&&h===.134&&d===.456)hangers++
      if(w===.597&&h===.061&&d===.37)folds++
      return box.apply(this,args)
    }
    const room=interior(l,1),nav=navigation(room)
    const points=id===8034219415?[[-.85,1.304]]:id===1654542145?[[-6.7,4.724],[-6.85,7]]:[]
    console.log({id,kind,name:l.b.name,level:room.level,rails,hangers,folds,
      products:actions(room).filter(a=>a.product).map(a=>a.product),
      entry:nav.main,components:points.map(p=>nav.component(p))})
  }finally{Batch.prototype.box=box}
}

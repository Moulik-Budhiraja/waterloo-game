// Count candidate routes before PetWalk reservations, availability and view culling.
import {phys} from '../../../../tests/world.mjs'
import {pathways} from '../../../../src/paths.ts'
import {inRing} from '../../../../src/geo.ts'
import {DogWalks,walkingDog} from '../../../../src/dog-walk.ts'
import {load} from '../../wishlist.mjs'
const paths=pathways(phys).paths
const pairs=[...new DogWalks(phys,paths).routes]
const park=phys.plan.data.areas.find(a=>a.name==='Waterloo Park').p
console.log(JSON.stringify({
  paths:paths.length,pairs:pairs.length,
  park:pairs.filter(([m])=>m.path.every(p=>inRing(...p,park))).length,
  hours:Object.fromEntries([1,8,12,18].map(h=>[h,pairs.filter(([,c])=>walkingDog(c,h)).length])),
  consumers:load().filter(i=>i.deps.includes('dog-breeds')).map(i=>i.id)
}))

// Optional private view catalogue. Verify the proposed seed against real stable keys.
// This checks ticket coverage only. No appearance or gameplay asset is generated.
if(process.argv[2]){
  const {readFileSync}=await import('node:fs')
  const {dogKey}=await import('../../../../src/things/damage-model/population.ts')
  const {routes}=JSON.parse(readFileSync(process.argv[2],'utf8'))
  const ids=routes.filter(r=>r.dog).map(r=>dogKey(r.path))
  const groups=[0,0,0,0],ages=[0,0,0]
  for(const id of ids){
    for(const [key,n] of [['age',100],['type',1000]]){
      let h=2166136261
      for(const byte of Buffer.from(JSON.stringify([1,138,id,key,0])))h=Math.imul(h^byte,16777619)>>>0
      if(h>=Math.floor(4294967296/n)*n)throw Error('First draw rejected on this survey')
      const t=h%n
      if(key==='age')ages[t<10?0:t<85?1:2]++
      else groups[t<500?0:t<710?1:t<800?2:3]++
    }
  }
  console.log(JSON.stringify({routes:routes.length,pairs:ids.length,keys:new Set(ids).size,groups,ages}))
}

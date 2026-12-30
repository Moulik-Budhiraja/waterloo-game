// Run from the source root. Optional argument replaces the dated name pairs with a fresh inventory.mjs survey.
import {readFileSync} from 'node:fs'
import {declarations} from '../../../../src/things/seasonal-phenology/catalogue.ts'
import {resolveRecords} from '../../../../src/things/seasonal-phenology/profiles.ts'
import {identities} from '../../../../src/things/seasonal-phenology/identify.ts'
import {site,plan,data} from '../../../../tests/world.mjs'
import {Woods} from '../../../../src/trees.ts'
import {MeshLambertMaterial} from 'three'
const records=resolveRecords('',declarations(),new Map())
const identify=identities(records)
const input=process.argv[2]??'tools/world/findings/spec-seasonal-phenology/groups.ndjson'
const rows=readFileSync(input,'utf8').trim().split('\n').map(line=>JSON.parse(line))
for(const city of ['Waterloo','Kitchener']){
  const totals={},names={},review=[]
  let count=0,matched=0
  for(const [town,latin,common,n] of rows){
    if(town!==city)continue
    count+=n
    const {key,conflict}=identify({city,latin,common})
    const profile=records.get(key)
    const peak=profile.flowers[0]?.[1].join('-')
    if(!profile.showy||!['4-29','5-5','5-9','5-15','5-18','5-26','6-25','7-4'].includes(peak))continue
    if(conflict)review.push({latin,common,n,key})
    matched+=n
    totals[peak]=(totals[peak]??0)+n
    names[key]=(names[key]??0)+n
  }
  console.log({city,count,matched,totals,names,review})
}
const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial()})
const live=[...woods.grid.cells.values()].flat()
console.log({rows:data.trees.length,live:live.length,kinds:[0,1,2].map(k=>live.filter(t=>t.type===k).length)})
for(const row of [63,64]){
  const [x,z]=data.trees[row]
  const dist=c=>Math.hypot(c.x-x,c.z-z)
  const nearest=site.cars.filter(c=>c.parking).sort((a,b)=>dist(a)-dist(b))[0]
  console.log({row,tree:data.trees[row],nearest:nearest.parking.key,distance:dist(nearest),y:nearest.y,a:nearest.a})
}

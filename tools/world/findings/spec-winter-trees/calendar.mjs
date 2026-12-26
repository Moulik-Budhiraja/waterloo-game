// Project the 438 stored name pairs, without guessing which street stem they match.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createClock} from '../../../../src/things/game-clock/index.ts'
import {install} from '../../../../src/things/seasonal-phenology/index.ts'

const rows=readFileSync(new URL('../spec-seasonal-phenology/groups.ndjson',import.meta.url),'utf8')
 .trim().split('\n').map(line=>JSON.parse(line))
const clock=createClock(Date.UTC(2026,0,16,17))
const calendar=install(clock)
try{
 calendar.setDepartures(0,0)
 const service=calendar.service
 for(const city of ['Waterloo','Kitchener']){
  const sums={pairs:0,records:0,bare:0,dry:0,evergreen:0,conflicts:0,inferred:0,blank:0}
  const genera={Quercus:0,Fagus:0,Larix:0,Metasequoia:0,Picea:0}
  for(const [source,latin,common,count] of rows){
   if(source!==city)continue
   const genus=latin?.split(' ')[0]
   if(Object.hasOwn(genera,genus))genera[genus]+=count
   const {key,inferred,conflict}=service.identify({city,latin,common})
   const {cover,dry,evergreen}=service.plant(key)
   sums.pairs++
   sums.records+=count
   if(inferred)sums.inferred+=count
   if(conflict)sums.conflicts+=count
   if(!latin&&!common)sums.blank+=count
   if(evergreen)sums.evergreen+=count
   else if(dry>0)sums.dry+=count
   else{
    assert.equal(cover,0,key)
    sums.bare+=count
   }
  }
  assert.equal(sums.records,sums.bare+sums.dry+sums.evergreen)
  console.log(city,JSON.stringify({sums,genera}))
 }
 for(const date of ['2026-01-16','2026-05-15','2026-07-16','2026-11-10']){
  const snapshot=service.at(clock.resolve(date,720)[0])
  for(const key of ['sugar-maple','red-oak','beech','tamarack','white-spruce']){
   const {green,coloured,dry,cover}=service.plant(key,snapshot)
   assert.ok(Math.abs(cover-green-coloured-dry)<1e-6)
   assert.equal(service.plant(key,snapshot,{dead:true}).cover,0)
   console.log(date,key,green,coloured,dry,cover)
  }
 }
}finally{
 calendar.stop()
 clock.stop()
}

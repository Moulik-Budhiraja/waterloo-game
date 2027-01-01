// Run with Node 24 in shared source. Proposal counts, never a placement survey.
import {existsSync,readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {available} from '../../../../src/things/furniture-interactions/water.ts'
import {initial} from '../../../../src/things/furniture-interactions/fronts.ts'
import assert from 'node:assert/strict'
import {parse} from '../../../things/building-classification/pages.mjs'

const id='home-utilities-and-hvac'
console.log('consumers',load().filter(i=>i.deps.includes(id)).map(i=>i.id))
for(const name of [id,'building-classification','furniture-asset-contract','furniture-interactions',
  'room-furnishing-generator','basements-generator','house-exterior-services','home-lighting-fixtures',
  'home-electronics','plumbing-fixtures','power-outages','utilities-accounts-and-bills','water-main-breaks',
  'weather-system','home-interior-sounds']){
  console.log(name,existsSync('src/things/'+name+'/thing.ts'))
}
const s={state:initial()}
for(const [power,drain,refill,disposed,ok] of [[true,true,0,false,true],[false,true,0,false,false],
  [true,false,0,false,false],[true,true,1,false,false],[true,true,0,true,false],[true,true,0,false,true]]){
  Object.assign(s.state,{power,drain,refill})
  s.disposed=disposed
  assert.equal(available(s),ok)
}
console.log('sanitary gate passed')
const root='public/assets/things/building-classification/placements/footprints/'
const read=file=>parse(readFileSync(root+file))
const {revision,cells}=read('manifest.json'),map=new Map()
for(const c of cells)for(const row of read(c.file).rows)map.set(row.id,row)
console.log(revision,map.size)
const homes=[...map.values()].filter(r=>r.attributes.unitCount>0&&r.attributes.condition==='standing')
const draw=key=>{
  let h=2166136261
  for(const b of Buffer.from(key))h=Math.imul(h^b,16777619)>>>0
  return h%100
}
for(const [city,rows] of Object.entries(Object.groupBy(homes,r=>r.city))){
  const totals={hosts:rows.length,units:0,air:0,boiler:0,baseboard:0,window:0,pit:0}
  for(const {attributes:a,id} of rows){
    const apt=a.type==='apartment',year=a.year??parseInt(a.era)
    const early=year<=1945,late=year>=1981
    if(!apt&&draw(id+'/pit')<40)totals.pit++
    for(let i=1;i<=a.unitCount;i++){
      const h=draw(id+'/'+i+'/heat')
      totals.units++
      if(apt&&h<70)totals.baseboard++
      else if(h<(apt?90:early?45:late?3:15))totals.boiler++
      else totals.air++
      if(draw(id+'/'+i+'/window')<(apt?35:20))totals.window++
    }
  }
  assert.equal(totals.units,totals.air+totals.boiler+totals.baseboard)
  console.log(city,totals)
}

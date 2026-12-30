// Recount the calendar groups and survey controls from the source root with Node 24.
import {readFileSync,readdirSync} from 'node:fs'
import {declarations} from '../../../../src/things/seasonal-phenology/catalogue.ts'
import {identities} from '../../../../src/things/seasonal-phenology/identify.ts'
import {resolveRecords} from '../../../../src/things/seasonal-phenology/profiles.ts'

const profiles=resolveRecords('',declarations(),new Map())
const identify=identities(profiles)
const groups=readFileSync('tools/world/findings/spec-seasonal-phenology/groups.ndjson','utf8').trim().split('\n').map(s=>JSON.parse(s))
const items=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('dependents',items.filter(i=>i.deps.includes('fall-colour')).map(i=>i.id))
const {trees,tiles}=JSON.parse(readFileSync('public/assets/campus.json'))
console.log('map',new Set(tiles).size,trees.length,trees.flatMap((t,i)=>Math.hypot(t[0]-203,t[1]-503)<14?[[i,...t]]:[]))
for(const [city,rows] of Object.entries(Object.groupBy(groups,r=>r[0]))){
  const dates={},keys=new Set(),taxa={}
  let conflicts=0,inferred=0
  for(const [,latin,common,n] of rows){
    const id=identify({city,latin,common})
    const {form,C,P,E,h}=profiles.get(id.key)
    const date=form==='evergreen'?form:[C.join('/'),P.join('/'),E.join('/'),h].join(' ')
    dates[date]=(dates[date]??0)+n
    keys.add(id.key)
    if(id.conflict)conflicts+=n
    if(id.inferred)inferred+=n
    const taxon=latin?.toLowerCase().match(/^(acer (?:platanoides|rubrum|saccharum)|ginkgo biloba|gingko biloba|gleditsia triacanthos|quercus)\b/)?.[1].replace('gingko','ginkgo')??'other'
    taxa[taxon]=(taxa[taxon]??0)+n
  }
  console.log(city,rows.length,keys.size,{dates,taxa,conflicts,inferred})
}

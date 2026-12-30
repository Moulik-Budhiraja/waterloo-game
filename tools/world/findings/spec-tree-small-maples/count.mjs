// From the source root, pass a new sibling cache directory or reuse it with --offline.
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
import {readFileSync,readdirSync} from 'node:fs'

const survey=JSON.parse(readFileSync('public/assets/campus.json')).trees
const old=new Map(survey.map(([x,z],i)=>[[x,z].map(t=>Math.round(t*100)).join(),i]))
const matches=r=>/^Acer (campestre|ginnala|tataricum|griseum|palmatum|miyabei|negundo)\b/i.test(r.latin)
const counts=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,v.length]).sort())
const key=r=>r.GLOBALID_1?'k-'+r.GLOBALID_1.replace(/[{}]/g,'').toLowerCase():'w-'+r.id
const id=r=>old.get(r.p.join())
for(const city of ['w','k']){
  const w=city==='w'
  const raw=read(city).filter(matches)
  const live=raw.filter(r=>r.STATUS===(w?'Existing':'ACTIVE'))
  const good=live.filter(r=>!w||r.latin!=='Acer campestre'||r.common==='Maple, hedge')
  console.log('status',counts(raw,r=>r.STATUS),'standing pairs',counts(live,r=>[r.latin,r.common].join('|')))
  for(const [name,set] of Object.entries(Object.groupBy(good,r=>r.latin))){
    const d=set.map(r=>r.d).filter(x=>x>0).sort((a,b)=>a-b)
    const A=set.filter(r=>hash(key(r),'variant')<2**31).length
    console.log(name,JSON.stringify({n:set.length,A,B:set.length-A,positive:d.length,
      min:d[0],lowerMedian:d[Math.floor((d.length-1)/2)],max:d.at(-1),ge30:d.filter(x=>x>=30).length}))
  }
  for(const group of ['small','box']){
    const set=good.filter(r=>(r.latin==='Acer negundo')===(group==='box'))
    const local=set.filter(r=>insideWorld(...r.p.map(x=>x/100)))
    console.log(group,set.length,'locations',counts(set,r=>w?r.TREE_TYPE:r.LOCATION),
      'hydro',w?'unavailable':counts(set,r=>r.OVERHEAD_HYDRO),'inside',local.length)
    for(const r of local.filter(r=>id(r)!=null))console.log('anchor',key(r),r.latin,r.d,r.TREE_TYPE,id(r),survey[id(r)])
    if(!w)for(const s of Object.values(Object.groupBy(set,r=>r.latin))){
      const r=s.find(t=>t.OVERHEAD_HYDRO==='Single phase'&&t.d>0)??s[0]
      console.log('control',key(r),r.id,r.p,r.latin,r.d,r.LOCATION,r.OVERHEAD_HYDRO,r.PARK)
    }
  }
}
const consumers=readdirSync('design/wishlist').filter(f=>f.endsWith('.json'))
  .flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f))).filter(i=>i.deps.includes('tree-small-maples'))
console.log('direct dependents',consumers.map(i=>i.id))

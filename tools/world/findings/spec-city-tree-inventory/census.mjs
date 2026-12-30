// Run with a new sibling cache for a live count, then add --offline for a replay.
import {read} from './survey.mjs'
import {readFileSync,readdirSync} from 'node:fs'
import {insideWorld} from '../../../../src/geo.ts'
const legacy=JSON.parse(readFileSync('public/assets/campus.json')).trees
const key=p=>p?.join(',')
const old=new Map(legacy.map(([x,z],i)=>[key([x,z].map(n=>Math.round(100*n))),i]))
const counts=(rows,f)=>Object.fromEntries(Object.entries(Object.groupBy(rows,f)).map(([k,v])=>[k,v.length]).sort(([a],[b])=>a<b?-1:a>b?1:0))
const cell=r=>key(r.p.map(n=>Math.floor(n/25600)))
const distinct=(rows,f)=>new Set(rows.map(f)).size
const live=[]
const names=r=>JSON.stringify([r.latin,r.common])
const duplicates=(rows,f)=>Object.values(Object.groupBy(rows,f)).filter(group=>group.length>1)
const loc=r=>r.TREE_TYPE??r.LOCATION??null
for(const city of ['w','k']){
 const rows=read(city),waterloo=city==='w'
 const active=rows.filter(r=>r.STATUS===(waterloo?'Existing':'ACTIVE'))
 const placed=active.filter(r=>r.p)
 const positive=active.filter(r=>r.d>0)
 const cells=counts(placed,cell),at=waterloo?'0,1':'6,6'
 const groups=counts(rows.filter(r=>r.p),r=>key(r.p.map(n=>Math.floor(n/204800))))
 const local=placed.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 const pairs=placed.filter(r=>old.has(key(r.p)))
 console.log('first assignment groups',Object.keys(groups).length,'peak records',Math.max(...Object.values(groups)))
 console.log('status',counts(rows,r=>r.STATUS))
 console.log('all locations',counts(rows,loc),'active locations',counts(active,loc))
 console.log('duplicate group sizes',counts(duplicates(placed,r=>key(r.p)),a=>a.length))
 console.log('all and active repeated keys',duplicates(rows,r=>r.id).length,duplicates(active,r=>r.id).length)
 if(!waterloo)console.log('distinct GUIDs',distinct(rows,r=>r.GLOBALID_1?.toLowerCase()),'absent',rows.filter(r=>!r.GLOBALID_1).length)
 console.log('ownership',counts(active,r=>waterloo?r.OWNER:r.OWNERSHIP))
 if(waterloo)console.log('existing with removal date',active.filter(r=>r.REMOVED_DATE!=null).length)
 else console.log('hydro',counts(active,r=>r.OVERHEAD_HYDRO),'Victoria Park',active.filter(r=>r.PARK==='VICTORIA PARK').length)
 console.log('identity, geometry, species',{
  unique:distinct(rows,r=>r.id),missingID:rows.filter(r=>!r.id).length,noPoint:rows.filter(r=>!r.p).length,
  active:active.length,placed:placed.length,sites:distinct(placed,r=>key(r.p)),
  allPairs:distinct(rows,names),activePairs:distinct(active,names),missingLatin:active.filter(r=>!r.latin?.trim()).length,
  missingBoth:active.filter(r=>!r.latin?.trim()&&!r.common?.trim()).length
 })
 console.log('active DBH in cm',{
  positive:positive.length,min:Math.min(...positive.map(r=>r.d)),max:Math.max(...positive.map(r=>r.d)),
  below3:positive.filter(r=>r.d<3).length,above90:positive.filter(r=>r.d>90).length,
  above250:positive.filter(r=>r.d>250).length,maxThrough250:Math.max(...positive.filter(r=>r.d<=250).map(r=>r.d)),
  nonpositive:counts(active.filter(r=>!(r.d>0)),r=>r.d)
 })
 console.log('range cm',...[0,1].map(i=>[Math.min(...placed.map(r=>r.p[i])),Math.max(...placed.map(r=>r.p[i]))]))
 console.log('cells',Object.keys(cells).length,'peak',Math.max(...Object.values(cells)),'control',at,cells[at])
 const control=rows.filter(r=>r.p&&cell(r)===at)
 console.log('all statuses at control',counts(control,r=>r.STATUS))
 if(waterloo)console.log('park IDs and positions',control.map(r=>[r.id,r.STATUS,r.p]))
 console.log('insideWorld',local.length,'exact campus pairs',pairs.length,'paired anchors',distinct(pairs,r=>key(r.p)))
 console.log('insideWorld paired rows',local.filter(r=>old.has(key(r.p))).length)
 console.log('sample status IDs',Object.values(Object.groupBy(rows,r=>r.STATUS)).map(g=>[g[0].STATUS,g[0].id,g[0].OBJECTID]))
 const ids=waterloo?[10305528,10305476,10304839,10162509,10183235]:
  [197199,138516,156986,136869,10107628,127658,118166,10107569,10063498,10063499,10063500]
 for(const r of active.filter(r=>r.d>250||ids.includes(r.id))){
  console.log('control',JSON.stringify([r.id,r.GLOBALID_1,r.OBJECTID,r.p,r.latin,r.common,r.d,
   r.OVERHEAD_HYDRO,r.PARK,r.PRUNING_BLOCK,old.get(key(r.p))]))
 }
 live.push(...placed)
}
console.log('combined active',live.length,'anchors',distinct(live,r=>key(r.p)),'cells',distinct(live,cell))
const deps=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f))).filter(i=>i.deps.includes('city-tree-inventory'))
console.log('direct consumers',deps.length)

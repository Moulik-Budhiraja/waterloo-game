// Run from source with a new sibling cache, then repeat with --offline.
// These are audit candidates only. The inventory owns the crosswalk and placements.
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {readFileSync,readdirSync} from 'node:fs'
import {insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const pairs=new Map(trees.map(([x,z],i)=>[[x,z].map(n=>Math.round(n*100)).join(','),i]))
const counts=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key))
 .map(([k,v])=>[k,v.length]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])))
const readers=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('direct consumers',readers.filter(r=>r.deps.includes('tree-hackberry')).map(r=>r.id))
for (const city of ['w','k']){
 const rows=read(city),w=city==='w'
 const found=rows.filter(r=>/hackberry|celtis/i.test([r.latin,r.common,r.SPECIES_GENUS].join(' ')))
 console.log('tuples',counts(found,r=>[r.STATUS,r.latin,r.common,r.SPECIES_GENUS].join('|')))
 const accepted=w?['Celtis occidentalis|Hackberry','Celtis occidentalis Columnar|Hackberry, Columnar']:['Celtis occidentalis|Northern Hackberry']
 const live=found.filter(r=>r.STATUS===(w?'Existing':'ACTIVE')&&accepted.includes(r.latin+'|'+r.common)&&(w||r.SPECIES_GENUS==='Celtis'))
 const local=live.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 const matched=local.filter(r=>pairs.has(r.p.join(',')))
 const id=r=>w?'w-'+r.id:'k-'+r.GLOBALID_1.replace(/[{}]/g,'').toLowerCase()
 const kind=r=>r.latin.endsWith('Columnar')?'columnar':'ordinary'
 console.log('live',live.length,'locations',counts(live,r=>w?r.TREE_TYPE:r.LOCATION))
 console.log('DBH bands',counts(live,r=>r.d==null?'null':r.d===0?'zero':r.d<3?'1-2':r.d<=10?'3-10':r.d<=90?'11-90':'over90'))
 console.log('unbound variant forecast',counts(live,r=>kind(r)+(hash(id(r),'variant')<2**31?' A':' B')))
 console.log('local',local.length,'campus',matched.length,counts(matched,kind))
 for(const r of live.filter(r=>r.d>90||[10358096,10358219,10358075,10358099,10352356].includes(r.id))){
  const i=pairs.get(r.p.join(','))
  console.log('control',id(r),r.id,r.p,i,r.d,r.latin,trees[i])
 }
 const plans=rows.filter(r=>r.STATUS===(w?'Proposed':'PLANNED PLANTING'))
 console.log('planting',plans.length,Object.entries(counts(plans,r=>r.latin)).slice(0,6))
 const ash=rows.filter(r=>/^Fraxinus\b/i.test(r.latin)&&r.STATUS===(w?'Stumped':'REMOVED'))
 const past=new Set(ash.map(r=>r.p.join(',')))
 console.log('same centimetre as a former ash',live.filter(r=>past.has(r.p.join(','))).length)
}

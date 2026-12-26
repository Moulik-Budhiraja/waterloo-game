// Run from the private source with a new sibling cache path, then repeat with --offline.
// This counts candidates before the inventory owner's site, crosswalk and fit decisions.
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {readFileSync,readdirSync} from 'node:fs'
import {insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'

const legacy=JSON.parse(readFileSync('public/assets/campus.json')).trees
const old=new Map(legacy.map(([x,z],i)=>[[x,z].map(n=>Math.round(n*100)).join(','),i]))
const counts=(rows,f)=>Object.fromEntries(Object.entries(Object.groupBy(rows,f)).sort(([a],[b])=>a.localeCompare(b,'en')).map(([k,v])=>[k,v.length]))
const wanted=/^Quercus (rubra|palustris|ellipsoidalis|coccinea|velutina|shumardii)$/
const key=r=>r.p.join(',')
const loc=r=>r.TREE_TYPE??r.LOCATION
const items=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('direct readers',items.filter(r=>r.deps.includes('tree-red-oak')).map(r=>r.id))
for(const city of ['w','k']){
 const rows=read(city),w=city==='w'
 const id=r=>w?'w-'+r.id:'k-'+r.GLOBALID_1.replace(/[{}]/g,'').toLowerCase()
 const standing=rows.filter(r=>r.STATUS===(w?'Existing':'ACTIVE'))
 const live=standing.filter(r=>wanted.test(r.latin))
 const local=live.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 const matched=local.filter(r=>old.has(key(r)))
 const sizes=live.map(r=>r.d).filter(d=>d>0).sort((a,b)=>a-b)
 const control=r=>[id(r),r.id,r.p,r.d,r.latin,r.common,loc(r),old.get(key(r)),legacy[old.get(key(r))]]
 console.log('raw',counts(standing.filter(r=>/^Quercus /.test(r.latin)),r=>[r.latin,r.common].join('|')))
 console.log('all',counts(rows.filter(r=>wanted.test(r.latin)),r=>r.STATUS))
 console.log('standing',live.length,'locations',counts(live,loc),'local',local.length,'matches',matched.length)
 console.log('sizes',sizes.length,sizes[0],sizes.at(-1),counts(live,r=>r.d==null?'null':r.d===0?'zero':r.d<3?'under3':r.d<=90?'3to90':'above90'))
 for(const [name,list] of Object.entries(Object.groupBy(live,r=>r.latin)).sort(([a],[b])=>a.localeCompare(b,'en'))){
  console.log(name,list.length,'new ID forecast',counts(list,r=>hash(id(r),'variant')<2**31?'A':'B'),'locations',counts(list,loc))
  console.log('example',JSON.stringify(control(list[0])))
 }
 for(const r of matched)console.log('match',JSON.stringify(control(r)))
 for(const r of standing.filter(r=>r.id===10107569||r.common==='Oak, red'&&!wanted.test(r.latin)))console.log('conflict',JSON.stringify(control(r)))
}

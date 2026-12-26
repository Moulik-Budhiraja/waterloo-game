// From source use Node 24 with a fresh absolute sibling directory, then repeat with --offline.
// Use the inventory owner's complete page and ID checks, including the edit stamps.
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {readFileSync} from 'node:fs'
import {insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
import {trunkRadius} from '../../../../src/canopy.ts'

const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const old=new Map(trees.map(([x,z],i)=>[[x,z].map(n=>Math.round(n*100)).join(),i]))
const count=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const id=r=>r.ASSET_ID?'w-'+r.ASSET_ID:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
const anchor=r=>r.p.join()
const local=r=>insideWorld(...r.p.map(n=>n/100))
const cell=r=>r.p.map(n=>Math.floor(n/25600)).join()
const matches=r=>r.common==='Silver Maple'&&['Acer saccharinum','SPECIES NOT FOUND'].includes(r.latin)||
 r.common==='Maple, silver'&&r.latin==='Acer saccharinum'
const w=read('w'),k=read('k')
const active=[...w.filter(r=>r.STATUS==='Existing'),...k.filter(r=>r.STATUS==='ACTIVE')]
const all=active.filter(matches)
const park=all.filter(r=>r.PARK==='VICTORIA PARK')
const detail=r=>[id(r),r.id,r.p,r.d,r.PARK,r.latin]
console.log('status',count(w.filter(matches),r=>r.STATUS),count(k.filter(matches),r=>r.STATUS))
console.log('raw',count(active.filter(r=>/saccharinum|silver maple|maple, silver/i.test(r.latin+' '+r.common)),r=>[r.latin,r.common]))
for(const [name,rows] of Object.entries({waterloo:all.filter(r=>r.ASSET_ID),kitchener:all.filter(r=>r.GLOBALID_1),park,all})){
 const positive=rows.filter(r=>r.d>0&&r.d<=250).sort((a,b)=>a.d-b.d)
 const sum=positive.reduce((n,r)=>n+r.d,0)
 const cells=count(rows,cell)
 console.log(name,JSON.stringify({n:rows.length,positive:positive.length,sum,mean:sum/positive.length,
  missing:count(rows.filter(r=>!positive.includes(r)),r=>r.d),min:detail(positive[0]),max:detail(positive.at(-1)),
  sizes:count(positive,r=>r.d<3?'under3':r.d<41?'3-40':r.d<67?'41-66':r.d<=90?'67-90':'over90'),
  locations:count(rows,r=>r.TREE_TYPE??r.LOCATION),pairs:count(rows,r=>r.latin),cells:Object.keys(cells).length,
  peak:Math.max(...Object.values(cells)),inside:rows.filter(local).length,
  legacy:rows.filter(r=>old.has(anchor(r))).length,insideMatched:rows.filter(r=>local(r)&&old.has(anchor(r))).length,
  beforeLegacy:count(rows,r=>hash(id(r),'variant')<2**31?'A':'B')}))
}
const at=Object.groupBy(active,anchor)
for(const r of all){
 if(at[anchor(r)].length>1)console.log('coincident',at[anchor(r)].map(detail))
 const i=old.get(anchor(r))
 if(i!==undefined)console.log('lead',...detail(r),i,trees[i],trunkRadius(trees[i]))
}
for(const r of [park.find(r=>r.d===67),...k.filter(r=>[10107628,136869].includes(r.id))].filter(Boolean))console.log('control',detail(r))

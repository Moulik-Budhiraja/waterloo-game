// From source, use a fresh sibling for the municipal survey, then replay with --offline.
// These are candidate rows. A shared coordinate cannot establish a replacement.
import {readFileSync} from 'node:fs'
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
import {load} from '../../wishlist.mjs'

const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const anchors=new Map(trees.map(([x,z],i)=>[[x,z].map(n=>Math.round(n*100)).join(','),i]))
const counts=(rows,f)=>Object.fromEntries(Object.entries(Object.groupBy(rows,f)).map(([k,g])=>[k,g.length]))
const named=r=>/^Gymno[cd]ladus dioicus(?: 'Espresso')?$/i.test(r.latin)
const known=r=>/Espresso/.test(r.latin)
const pos=r=>r.p?.join(',')
const local=r=>r.p&&insideWorld(...r.p.map(x=>x/100))
const size=r=>r.d>0&&r.d<=250?r.d:null
for(const city of ['w','k']){
  const rows=read(city),w=city==='w'
  const standing=rows.filter(r=>r.STATUS===(w?'Existing':'ACTIVE'))
  const related=standing.filter(r=>/gymno|coffee/i.test([r.latin,r.common,r.SPECIES_GENUS].join(' ')))
  const live=standing.filter(named)
  const alias=r=>w?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
  const habit=r=>known(r)?'named':w&&(!size(r)||size(r)<=15)&&
    hash(alias(r),'espresso')*700<482*4294967296?'inferred upright':'species'
  const matched=r=>anchors.has(pos(r))
  const inside=live.filter(local)
  const sites=counts(standing,pos)
  console.log(city,'by status',counts(rows.filter(named),r=>r.STATUS))
  console.log('standing names',counts(related,r=>[r.latin,r.common].join(' / ')))
  console.log('standing',live.length,'locations',counts(live,r=>r.TREE_TYPE??r.LOCATION))
  console.log('habit',counts(live,habit),'shared anchors',live.filter(r=>sites[pos(r)]>1).length)
  console.log('inside',inside.length,'coincident inside',inside.filter(matched).length,'coincident total',live.filter(matched).length)
  for(const group of Object.values(Object.groupBy(live,r=>r.latin))){
    const ds=group.map(size).filter(Boolean).sort((a,b)=>a-b)
    console.log(group[0].latin,JSON.stringify({n:group.length,positive:ds.length,range:[ds.at(0),ds.at(-1)],
      zero:group.filter(r=>r.d===0).length,missing:group.filter(r=>r.d==null).length,
      small:ds.filter(d=>d<=15).length,larger:ds.filter(d=>d>15).length,habit:counts(group,habit)}))
  }
  for(const r of live.filter(r=>sites[pos(r)]>1))
    console.log('review',r.p,standing.filter(q=>pos(q)===pos(r)).map(q=>[alias(q),q.latin]))
  const sample=w?inside:[live.find(known),live.find(r=>!known(r)&&size(r)>15)]
  for(const r of sample.filter(Boolean)){
    const i=anchors.get(pos(r))
    console.log('control',alias(r),r.id,r.latin,r.d,habit(r),r.p,i,JSON.stringify(trees[i]))
  }
  for(const r of [related.find(r=>!named(r)),rows.find(r=>named(r)&&!live.includes(r))].filter(Boolean))
    console.log('exclude',alias(r),r.STATUS,r.latin,r.common)
}
console.log('direct dependents',load().filter(t=>t.deps.includes('tree-kentucky-coffeetree')).map(t=>t.id))

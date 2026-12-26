// Run beside a fresh sibling cache, then repeat with --offline as in the inventory audit.
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {readFileSync,readdirSync} from 'node:fs'
import {insideWorld} from '../../../../src/geo.ts'

const legacy=JSON.parse(readFileSync('public/assets/campus.json')).trees
const key=r=>r.p.join(',')
const old=new Map(legacy.map(([x,z],i)=>[[x,z].map(n=>Math.round(n*100)).join(','),i]))
const counts=(rows,f)=>Object.fromEntries(Object.entries(Object.groupBy(rows,f)).sort().map(([k,v])=>[k,v.length]))
const pair=r=>[r.latin,r.common].join(' | ')
const site=r=>[r.id,r.GLOBALID_1,r.p,r.d,r.common,old.get(key(r))]
const wanted=/^Acer (rubrum|x freemanii|cf\. saccharinum)\b/i
for(const city of ['w','k']){
  const rows=read(city).filter(r=>r.STATUS===(city==='w'?'Existing':'ACTIVE'))
  const candidates=rows.filter(r=>wanted.test(r.latin)||r.common==='Maple, red')
  console.log('pairs',counts(candidates,pair))
  const conflict=r=>r.common==='Maple, norway columnar'||!wanted.test(r.latin)
  console.log('conflicts',candidates.filter(conflict).map(site))
  const group=candidates.filter(r=>!conflict(r))
  const local=group.filter(r=>insideWorld(...r.p.map(x=>x/100)))
  const matching=local.filter(r=>old.has(key(r)))
  const diameters=group.map(r=>r.d).filter(d=>d>0).sort((a,b)=>a-b)
  console.log('records',group.length,'local',local.length,'local coincidences',matching.length,
    'positive',diameters.length,'min/max',diameters[0],diameters.at(-1),'missing',group.length-diameters.length)
  console.log('location',counts(group,r=>r.TREE_TYPE??r.LOCATION))
  if(city==='w'){
    console.log('local coincidences by name',counts(matching,r=>r.common))
    for(const r of matching)console.log('legacy',JSON.stringify([site(r),legacy[old.get(key(r))]]))
  }else{
    const blaze=group.filter(r=>r.common==='Autumn Blaze Maple'&&r.LOCATION==='BOULEVARD')
    console.log('Blaze boulevards',blaze.length)
    console.log('communities',Object.entries(counts(blaze,r=>r.PLANNING_COMMUNITY)).sort((a,b)=>b[1]-a[1]).slice(0,12))
    console.log('Huron streets',counts(blaze.filter(r=>/HURON/i.test(r.PLANNING_COMMUNITY)),r=>r.STREET))
    console.log('streets',Object.entries(counts(blaze,r=>r.STREET)).sort((a,b)=>b[1]-a[1]).slice(0,15))
    for(const r of group.filter(r=>[156986,136869].includes(r.id)))console.log('controls',site(r))
  }
}
const readers=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('direct readers',readers.filter(r=>r.deps.includes('tree-red-and-freeman-maple')).map(r=>r.id))

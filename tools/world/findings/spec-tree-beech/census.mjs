// Node 24, from source. Supply a fresh sibling cache or an existing one with --offline.
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {load} from '../../wishlist.mjs'
import {data,plan} from '../../../../tests/world.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {trunkRadius} from '../../../../src/canopy.ts'
import {Woods} from '../../../../src/trees.ts'
import {MeshLambertMaterial} from 'three'
import {hash} from '../../../../src/things/material-library/catalog.ts'

const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial()})
const at=new Map()
for(const t of [...woods.grid.cells.values()].flat()){
 const key=[t.x,t.z].map(n=>Math.round(n*100)).join()
 if(!at.has(key))at.set(key,[])
 at.get(key).push(t)
}
const count=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).sort(([a],[b])=>a.localeCompare(b,'en')).map(([k,v])=>[k,v.length]))
const point=r=>r.p.join()
const label=r=>[r.latin,r.common,r.SPECIES_GENUS].join('|')
const profile=r=>r.latin==='Fagus grandifolia'&&r.common!=='Beech, european'?'american':
 r.latin==="Fagus sylvatica 'Pendula'"?'weeping':r.latin==='Fagus sylvatica'?'european':'genus'
console.log('direct dependents',load().filter(x=>x.deps.includes('tree-beech')).map(x=>x.id))
for(const city of ['w','k']){
 const all=read(city),active=all.filter(r=>r.STATUS===(city==='w'?'Existing':'ACTIVE'))
 const family=r=>/^Fagus\b/i.test(r.latin)
 const rows=active.filter(family),anchors=count(active,point)
 const key=r=>city==='w'?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
 const variant=r=>hash(key(r),'variant')<2**31?'A':'B'
 const local=rows.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 const matches=r=>at.get(point(r))??[]
 console.log('all statuses',count(all.filter(family),r=>r.STATUS))
 console.log('other names',count(active.filter(r=>/beech|fagus/i.test(label(r))&&!family(r)),label))
 console.log('standing',rows.length,'distinct',new Set(rows.map(point)).size,'shared',rows.filter(r=>anchors[point(r)]>1).length)
 const sized=rows.filter(r=>r.d>=30&&r.d<=250)
 console.log('size eligible, scar draw before site checks',sized.length,sized.filter(r=>hash(key(r),'initials')/2**32<1/3).length)
 console.log('new ID draw',count(rows,r=>profile(r)+' '+variant(r)))
 console.log('inside',count(local,profile),'one match',count(local.filter(r=>matches(r).length===1),profile))
 console.log('location',count(rows,r=>profile(r)+' '+(r.TREE_TYPE??r.LOCATION)))
 for(const [name,group] of Object.entries(Object.groupBy(rows,label)).sort()){
  const d=group.map(r=>r.d).filter(n=>n>0).sort((a,b)=>a-b)
  console.log(name,group.length,'positive/min/max',d.length,d[0],d.at(-1),'missing',count(group.filter(r=>!(r.d>0)),r=>r.d))
  if(group.length<=6)for(const r of group)console.log(key(r),r.id,r.p,r.d,r.LOCATION,r.PARK)
 }
 for(const r of local){
  const t=matches(r)[0],tree=t&&data.trees[t.row]
  console.log(key(r),profile(r),r.p,r.d,matches(r).length,t?.row,tree,t?.y,t?.variant,t&&trunkRadius(tree))
 }
}

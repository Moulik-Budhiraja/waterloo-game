import assert from 'node:assert/strict'
import {MeshBasicMaterial,Mesh} from 'three'
import {data,plan} from '../../../tests/world.mjs'
import {Architecture} from '../../../src/buildings.ts'
import {exterior} from '../../../src/things/audio-system/panes.ts'
import {inventory,surfaces,reconcile,paneMask} from '../../../src/things/storefront-kit/coverage.ts'
import {packing} from '../../../src/things/storefront-kit/detail.ts'
import {key} from '../../../src/things/world-streaming/index.ts'
import {load} from '../../world/wishlist.mjs'

const layouts=plan.layouts.filter(l=>l.b.shop)
const consumers=load().filter(i=>i.deps.includes('storefront-kit')).map(i=>i.id).sort()
function scan(list){
  const arch=new Architecture(plan,{walls:new MeshBasicMaterial(),air:{},poster:{sign(){}}})
  const spans=inventory(list),rows=[]
  let removed=0
  for(const l of list){
    const m=arch.make(l,true),far=arch.make(l,false)
    const faces=exterior.get(m.group),cell=key(...l.origin)
    const mesh=m.group.children.find(o=>o instanceof Mesh&&[arch.displayGlass,arch.shopGlass.material].includes(o.material))
    const pack=mesh&&packing(mesh.geometry)
    if(pack){
      const original=Array.from(mesh.geometry.index.array)
      pack.apply(1);assert.deepEqual(Array.from(mesh.geometry.index.array),original);pack.apply(0)
    }
    assert.equal(m.panels.length,l.doors.length)
    assert.equal(far.panels.length,l.doors.length)
    const mask=mesh&&paneMask(mesh,m.group,l.b.id,faces,(g,f)=>exterior.set(g,f))
    for(const span of spans.filter(s=>s.building===l.b.id)){
      const panes=surfaces(span,faces)
      for(const pane of panes){
        const original=mesh.geometry
        assert(mask.update(id=>id===pane.support),pane.id)
        assert.equal(mesh.geometry.index.count,original.index.count-6)
        assert(!exterior.get(m.group).some(p=>p.of===pane.of))
        mask.release();assert.equal(mesh.geometry,original);removed++
      }
      assert.equal(span.disposition==='adopted',!!(span.opening||panes.length),span.key)
      const farPanes=surfaces(span,exterior.get(far.group))
      assert.deepEqual(panes.map(p=>p.support),farPanes.map(p=>p.support))
      rows.push({...span,cell,disposition:panes.length?'adopted':span.disposition,panes:panes.map(p=>p.support),
        far:farPanes.length,finish:panes.length?'host glass':'host',occupancy:'unknown'})
    }
  }
  return {rows:rows.sort((a,b)=>a.key.localeCompare(b.key,'en')),removed}
}
const cells=layouts.toSorted((a,b)=>key(...a.origin).localeCompare(key(...b.origin)))
const a=scan(cells)
assert.deepEqual(a,scan(cells.toReversed()))
const rows=inventory(layouts)
reconcile(rows.toReversed(),rows)
assert.throws(()=>reconcile(rows.slice(1),rows),/Missing/)
assert.throws(()=>reconcile([...rows,rows[0]],rows),/Duplicate/)
assert.throws(()=>reconcile([{...rows[0],level:2},...rows.slice(1)],rows),/Level/)
const count=values=>Object.fromEntries(Object.entries(Object.groupBy(values,v=>v)).map(([k,v])=>[k,v.length]))
const doors=rows.filter(r=>r.opening)
const totals={layouts:layouts.length,edges:rows.length,doors:doors.length,leaves:doors.reduce((n,r)=>n+r.opening.leaves,0),
  family:count(doors.map(r=>r.family)),disposition:count(a.rows.map(r=>r.disposition)),testedLights:a.removed,
  shell:[...new Set(rows.filter(r=>!r.room).map(r=>r.building))],cells:count(a.rows.map(r=>r.cell))}
assert.deepEqual([totals.layouts,totals.edges,totals.doors,totals.leaves],[126,577,130,151])
assert.deepEqual(totals.family,{'main-street':68,plaza:61,'big-box':1})
assert.deepEqual(totals.shell,[109829649,150152313,150152317])
console.log(JSON.stringify({date:data.date,totals,consumers,Waterloo:a.rows,Kitchener:[]},null,2))

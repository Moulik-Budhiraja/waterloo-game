import {test} from 'node:test'
import assert from 'node:assert/strict'
import {toolpath} from './router.ts'
import {bores,design,jig,options,woodshop,vent,offset,square,birchRoute,dwe,problem} from './stencil.ts'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b)
const jigTrack=toolpath(design(woodshop,options[5],[]))
const panelTrack=toolpath(design(woodshop,options[4],vent))
test('Four lifted circular bores and through-window tangent radii',()=>{
  assert.equal(options[5].id,jig)
  for(const [i,[u,v]] of bores.entries()){
    const start=jigTrack(3*i+.6,true)
    near(start.x,(u-100)/1000);near(start.z,.16+(v-75-3)/1000)
    near(start.y,.976)
    assert.equal(jigTrack(3*i+3,true).opened,i+1)
    near(jigTrack(3*i+3,true).y,.994)
    for(const p of jigTrack(12,true).holes[i])near(Math.hypot(p.x-(u-100)/1000,p.z-(v-75)/1000),.008)
  }
  assert.equal(panelTrack(11.9,true).plugs.length,1)
  const vented=panelTrack(12,true)
  assert.equal(vented.opened,1)
  assert.equal(vented.plugs.length,0)
  for(const p of vented.holes[0])near(Math.hypot(Math.abs(p.x)-.045,Math.abs(p.z)-.045),.005)
  near(offset([[20,20],[20,40],[40,40],[40,20]],5).total,40)
  assert.equal(problem([[10,20],[10,40],[40,40],[40,20]],true,true,true).reason,'border')
})
test('Travel, contact gain, chip timing, stopped spindle and two depth passes',()=>{
  for(const run of [jigTrack,panelTrack]){
    const mid=run(15,true)
    assert.equal(mid.chips.length,4)
    near(mid.chips[2].y,.996);near(mid.gain,.34)
    near(run(29.5,true).gain,.17)
    near(run(30,true).z,.16)
    near(run(30,true).x,0)
    assert.equal(run(15,false).chips.length,0)
    near(run(15,false).gain,0)
  }
  const plain=toolpath(design(woodshop,options[4],[]))
  near(plain(1,true).y,.982);near(plain(15,true).y,.976)
  const compact=toolpath(design(dwe+'router-1',birchRoute,square))
  near(compact(0,true).y,.985);near(compact(1,true).y,.976)
  near(compact(30,true).z,0)
})

import {Group,Vector3} from 'three'
import {readFile} from 'node:fs/promises'
import {profiles,surface} from './surface.ts'
import {permission,workshops} from './venues.ts'

test('Actual clipped faces, holes, stock and chip budget at the bed, shelf and hand',async()=>{
  const previous=globalThis.fetch
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  try{
    const scene=new Group(),model=surface(scene,await profiles(new AbortController().signal))
    const [stock,chips]=scene.children
    for(const shape of [design(woodshop,options[5],[]),design(woodshop,options[4],vent),
      design(woodshop,options[4],[]),design(dwe+'router-1',birchRoute,square)]){
      const run=toolpath(shape)
      function area(t,shelf=false,held=false){
        const path=run(t,true)
        model.routed(path,shape,!shelf,false,shelf,held)
        const g=stock.geometry,p=g.attributes.position
        const total=(g.drawRange.count+chips.geometry.drawRange.count)/3
        assert.ok(total>0&&total<=2000)
        if(t===15)assert.equal(chips.geometry.drawRange.count,4*2*6)
        const top=shelf?(held?0:.385)+(shape.product===jig?.006:path.top-.976):path.top
        let area=0
        for(let i=0;i<g.drawRange.count;i+=3){
          const [a,b,c]=[0,1,2].map(j=>new Vector3().fromBufferAttribute(p,i+j))
          if([a,b,c].every(v=>Math.abs(v.y-top)<1e-6))area+=Math.abs(b.sub(a).cross(c.sub(a)).y)/2
        }
        return area
      }
      for(const t of [0,.61,1.2,4,6,11.8,12,15,27,28.7,29,30])area(t)
      const kept=area(30,true)
      near(kept,area(30,true,true))
      const outer=shape.width*shape.depth/1e6
      const removed=shape.product===jig?4*8*.008**2*Math.sin(Math.PI/8):!shape.opening.length?0:
        (shape.width===500?.01:.0016)-.005**2*(4-8*Math.sin(Math.PI/8))
      assert.ok(Math.abs(kept-(outer-removed))<1e-7,JSON.stringify({shape,kept,outer,removed}))
    }
    model.dispose()
    assert.equal(scene.children.length,0)
  }finally{globalThis.fetch=previous}
})

test('Host restrictions intersect the equipment calendar and service windows',()=>{
  const time={year:2026,month:10,day:6,minute:720}
  const credentials={staff:true,member:true,trained:true,academic:true,assigned:true,approved:true,
    booking:true,course:true,mme:true,venture:true,open:true}
  for(const row of workshops){
    const check=(minute,patch={})=>permission(row,{...time,minute},{...credentials,...patch})
    assert.equal(check(720).permitted,row.site!=='cph'&&!row.id.endsWith('/rpc/2/2002/laser-2'),row.id)
    assert.equal(check(780,{service:true}).permitted,true)
    assert.equal(check(780,{open:false}).permitted,false)
    assert.equal(check(780,{run:false}).run,false)
    assert.equal(check(780,{pickup:false}).collect,false)
    if(row.site==='ech'||row.site==='dwe'){
      for(const minute of [539,1020])assert.equal(check(minute).permitted,false)
      for(const minute of [540,1019])assert.equal(check(minute).permitted,true)
      assert.equal(check(720,{booking:false}).permitted,false)
    }
    if(row.site==='kwartzlab')assert.equal(check(720,{trained:false}).permitted,false)
    if(row.site==='innovation')assert.equal(check(720,{assigned:false}).permitted,false)
  }
})

test('All workshop shells fit the per-pass and fourteen-machine budgets at every level',async()=>{
  const {machine}=await import('../makerspace-equipment/machines.ts')
  const {placement}=await import('../makerspace-equipment/sites.ts')
  const {workshops,approvedStock}=await import('./venues.ts')
  const full=workshops.find(w=>w.id===woodshop)
  assert.ok(approvedStock(full,{},'plywood-sheet'))
  assert.equal(approvedStock(full,{},'thin-birch-ply'),false)
  assert.ok(approvedStock(full,{approved:true},'thin-birch-ply'))
  assert.equal(approvedStock(full,{approved:true,materials:[]},'plywood-sheet'),false)
  const {insert}=await import('./insert.ts')
  const {readAsset,costFor}=await import('../asset-pipeline/index.ts')
  const totals=[0,0,0].map(()=>({triangles:0,colourDraws:0,shadowDraws:0}))
  for(const {type,id} of workshops){
    const spec=machine(type,placement(id)?.variant)
    insert(spec,id)
    const manifest=readAsset(spec.asset)
    for(const [level,total] of totals.entries()){
      const cost=costFor(manifest,spec.data.variant,level,{instance:id},1)
      assert.equal(manifest.levels[level].eligible,level===0)
      assert.ok(cost.triangles<=[8000,2000,500][level],id)
      assert.ok(cost.colourDraws<=[8,4,2][level]&&cost.shadowDraws<=[8,4,2][level],id)
      for(const key of Object.keys(total))total[key]+=cost[key]
    }
  }
  for(const [level,total] of totals.entries()){
    assert.ok(total.triangles<=[112000,28000,7000][level])
    for(const draws of [total.colourDraws,total.shadowDraws])assert.ok(draws<=[112,56,28][level])
  }
  console.log('Workshop levels including stock and product',totals)
})

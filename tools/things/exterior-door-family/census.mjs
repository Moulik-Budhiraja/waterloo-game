// Run from the game root. The output is regenerable and includes cold cells.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBasicMaterial} from 'three'
import {plan,data} from '../../../tests/world.mjs'
import {Architecture} from '../../../src/buildings.ts'
import {shop as repairs} from '../../../src/repairs.ts'
import {homeEntries,homes} from '../../../src/city-homes.ts'
import {lobbyDoor} from '../../../src/city-entries.ts'
import {edgeFrame} from '../../../src/layout.ts'
import {local} from '../../../src/geo.ts'
import {shell} from '../../../src/things/door-handling/mounts.ts'
import {storefrontCuts} from '../../../src/things/exterior-door-family/storefront.ts'
import {fit,select,matrix} from '../../../src/things/exterior-door-family/fit.ts'
import {Mechanism} from '../../../src/things/exterior-door-family/mechanism.ts'
import {load} from '../../world/wishlist.mjs'
import {home,catalogue} from './audit.mjs'

const rows=[],keys=new Set(),arch=new Architecture(plan,{walls:new MeshBasicMaterial(),air:{},poster:{sign(){}}})
function record(city,building,role,variant,status,owner,key,confidence='authored'){
  assert(!keys.has(key),key)
  keys.add(key)
  rows.push({city,building,role,variant,status,owner,key,confidence})
}
const path='public/assets/things/building-classification/placements/footprints/'
const read=name=>JSON.parse(readFileSync(path+name,'utf8'))
const cells=read('manifest.json').cells.flatMap(c=>read(c.file).rows)
const footprints=new Map(cells.map(r=>[r.id,r]))
for(const [id,r] of footprints){
  const points=r.attributes.entrances??[]
  if(!points.length&&r.city==='Kitchener')record(r.city,id,'footprint','apartment','waiting','layout',id,'classification')
  for(const point of points)record(r.city,id,'point','survey','excluded','no verified cut',JSON.stringify([id,point]),'classification')
}
const empty=[],narrow=[],shops=[]
for(const l of plan.layouts){
  const {b}=l,city='Waterloo',id=b.id
  if(b.shop&&!l.doors.length){
    empty.push(id);record(city,id,'shop','shell','excluded','no entry','shop/'+id)
  }
  if(l.doors.length){
    const model=arch.make(l,true)
    arch.live.set(l,model);arch.doors({x:0,y:999,z:0},0,()=>true)
    const matches=(p,d)=>Math.hypot(p.center[0]-d.x,p.center[1]-d.z)<.001&&p.width===d.w
    for(const d of l.doors)assert.equal(model.panels.filter(p=>matches(p,d)).length,1)
    for(const o of l.outlets??[])if(!model.panels.some(p=>matches(p,o))){
      assert.equal(b.ref,'EIT')
      record(city,id,'outlet','roof','waiting','Architecture',[id,o.edge,o.level].join('/'))
    }
    for(const p of model.panels){
      const m=shell(l,model,p),adopt=b.shop&&id!==repairs
      if(adopt){
        const cuts=storefrontCuts(l,model,p,{source:'layout',ready:true,confidence:'authored',route:m.gate,floor:'ground'})
        assert.equal(cuts.length,m.leaves.length)
        for(const [i,c] of cuts.entries()){
          const a=fit(c,new Map()),bank=new Mechanism(a,1),leaf=bank.named('main')
          assert.equal(leaf.m.key,m.leaves[i].key)
          for(const q of [0,.5,1,0]){
            c.legacy.setFraction(q)
            const obj=p.parts[i],pose=matrix(c.frame,leaf.m,q)
            assert(Math.hypot(...obj.position.toArray().map((n,j)=>n-pose.elements[j+12]))<1e-6)
            assert(Math.abs(obj.rotation.y-c.frame.yaw-leaf.m.arc*q)<1e-6)
          }
          c.legacy.maskParts(new Set(['pane']));assert.equal(p.parts[i].children[1].visible,false)
          c.legacy.restore();assert(p.parts[i].children[1].visible);bank.dispose()
        }
        shops.push({id,leaves:cuts.length,center:p.center})
      }
      for(const leaf of p.telescoping?p.parts.map((_,i)=>({key:'AL/north/'+i})):m.leaves)record(city,id,m.role,p.telescoping?'telescope':m.variant,adopt?'adopted':'retained',
        adopt?'exterior-door-family':id===repairs?'Repairs':'door-handling',leaf.key)
    }
    arch.live.delete(l)
  }
  if(!b.city)continue
  const wing=b.city.wing
  const candidates=new Map()
  function scan(edges,part){
    for(const e of edges){
      const home=homes.has(b.city.style)
      for(const d of (home?homeEntries(b,e):[lobbyDoor(b,e)]).filter(Boolean)){
        const role=home?d.garage?'garage':'house':'lobby'
        const at=local(e.x,e.z,e.yaw,d.x,0).map(x=>Math.round(x*1000))
        const key=JSON.stringify([city,id,role,...at,Math.round(e.yaw*1000)])
        const short=d.garage&&d.w<1.72
        if(short&&!part)narrow.push(key)
        const canonical=candidates.get(key)
        record(city,id,role,part||'edge',short?'excluded':canonical?'duplicate':wing&&!part?'excluded':'waiting',
          short?'below 1.72':canonical??(wing&&!part?'split roof':'connected room'),key+'/'+part,'inferred')
        candidates.set(key,key+'/'+part)
      }
    }
  }
  if(wing){scan(edgeFrame(wing.main),'main');scan(edgeFrame(wing.p),'wing')}
  scan(l.edges,'')
}
assert.deepEqual(empty.sort(),[109829649,150152313,150152317])
assert.equal(narrow.length,4)
const assets=catalogue(),consumers=load().filter(t=>t.deps.includes('exterior-door-family')).map(t=>t.id).sort()
let synthetic=0
for(const city of ['Waterloo','Kitchener'])for(const unit of consumers){
  for(const n of [0,19,20,29,30,39,40,59,60,69,70,74,75,79,80,84,85,99]){
    for(const year of [1960,1961]){
      const c=home({city,unit,year,stock:undefined,storm:undefined}),o=select(c,n)
      assert.equal(o.stock,n<(year===1960?70:30)?'wood':'steel')
      assert.equal(o.paint,Math.floor(n/20));assert.equal(o.storm,n<40)
      assert.equal(o.panels,n<30?2:n<70?4:6)
      assert.equal(o.wear,n<20?'clean':n<85?'used':'worn')
      synthetic++
    }
  }
  const a=fit(home({city,unit}),assets),b=new Mechanism(a,1),key=b.named('main').m.key
  assert.equal(b.read(key).portal,a.options.key);assert(b.parts(key).length);b.dispose()
}
rows.sort((a,b)=>a.key.localeCompare(b.key))
// Maximise the number of shop banks within a common streaming radius.
// A translated disk can always reach two boundary points (or a singleton).
function density(radius){
  const centres=shops.map(s=>s.center)
  for(const [i,[x,z]] of centres.slice().entries())for(const [u,v] of shops.slice(i+1).map(s=>s.center)){
    const d=Math.hypot(x-u,z-v)
    if(!d||d>2*radius)continue
    const h=Math.sqrt(radius**2-d*d/4)/d
    for(const sign of [-1,1])centres.push([(x+u)/2+sign*h*(z-v),(z+v)/2-sign*h*(x-u)])
  }
  let banks=0,leaves=0
  for(const [x,z] of centres){
    const inRange=shops.filter(({center:[u,v]})=>Math.hypot(x-u,z-v)<=radius+1e-7)
    banks=Math.max(banks,inRange.length)
    leaves=Math.max(leaves,inRange.reduce((n,r)=>n+r.leaves,0))
  }
  return {radius,banks,leaves}
}
const summary={}
for(const [city,list] of Object.entries(Object.groupBy(rows,r=>r.city))){
  summary[city]={total:list.length}
  for(const field of ['role','variant','status','owner','confidence']){
    summary[city][field]=Object.fromEntries(Object.entries(Object.groupBy(list,r=>r[field])).map(([name,a])=>[name,[a.length,a.length/list.length]]))
  }
}
console.log(JSON.stringify({source:data.date,credit:'© OpenStreetMap contributors https://www.openstreetmap.org/copyright',
  density:[density(74),density(87)],cells:cells.length,footprints:footprints.size,shops:shops.length,leaves:shops.reduce((n,s)=>n+s.leaves,0),empty,narrow,consumers,synthetic,summary,rows}))

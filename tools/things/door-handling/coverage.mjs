// Run from the assigned source. Emit the per-key crosswalk outside it.
import {strict as assert} from 'node:assert'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {MeshBasicMaterial} from 'three'
import {plan,phys,venues,interior,data} from '../../../tests/world.mjs'
import {Architecture} from '../../../src/buildings.ts'
import {storeys} from '../../../src/room.ts'
import {domtarPairs} from '../../../src/eng-earth-door.ts'
import {pacLamps} from '../../../src/life-desk.ts'
import {key,bindPhysics} from '../../../src/things/door-handling/hinge.ts'
import {laneKey} from '../../../src/things/door-handling/lane.ts'
import {mounts,shell,identity} from '../../../src/things/door-handling/mounts.ts'
import {slideKey} from '../../../src/things/door-handling/telescope.ts'
import {PhysicsService} from '../../../src/things/physics-and-ragdoll/service.ts'
const out=resolve(process.argv[2]??'')
assert(!out.startsWith(process.cwd()+'/')&&out!==process.cwd())
const rows=[],ids=new Set(),solver=new PhysicsService()
const counts=list=>Object.fromEntries(Object.entries(Object.groupBy(list,x=>x)).map(([k,v])=>[k,v.length]))
function add(key,role,variant,level,evidence,status='bound',extra={}){
  if(ids.has(key))status='duplicate'
  ids.add(key)
  rows.push({city:'Waterloo',key,role,variant,level,evidence,status,...extra})
}
function bank(m){
  const {at,width,role,variant,mode,level}=m
  assert(width>0&&m.height>0&&Number.isInteger(level)&&Object.values(at).every(Number.isFinite))
  for(const [i,l] of m.leaves.entries()){
    assert.equal(l.key,identity(m,i))
    const hardware=l.track?undefined:[l.hardware(1),l.hardware(-1)]
    if(mode!=='fixed'){
      bindPhysics(solver,l)
      assert(solver.read(l.handle))
      for(const q of [0,.5,1,0]){
        l.q=q;m.draw(l,i)
        assert(l.pose().position.every(Number.isFinite))
        const obj=m.panel?.parts[i]
        if(obj){
          assert(Math.abs(l.yaw()-obj.rotation.y)<1e-8)
          const [x,z]=l.point(l.width/2)
          assert(Math.hypot(obj.position.x-x,obj.position.z-z)<1e-8)
        }
      }
    }
    add(l.key,role,variant,level,'authored '+role+', inferred '+mode,mode==='fixed'?'retained':'bound',
      {at,mode,width:l.width,turn:l.arc*l.sign,track:l.track,hardware,gate:m.gate,notice:!!m.panel?.notice})
  }
  for(const l of m.leaves)l.dispose()
  assert.equal(solver.states().length,0)
}
const gfx={walls:new MeshBasicMaterial(),air:{},poster:{sign(){}}}
const arch=new Architecture(plan,gfx)
let panels=0,levels=0
for(const l of plan.layouts){
  if(!l.doors.length&&!l.outlets?.length&&!l.b.city)continue
  const model=arch.make(l,true)
  for(const m of mounts(model.group))bank(m)
  if(!model.panels.length)continue
  arch.live.set(l,model)
  arch.doors({x:0,y:0,z:0},0,()=>true)
  for(const d of model.panels){
    panels++
    if(d.telescoping)for(let i=0;i<4;i++)add(slideKey+'/'+i,'exterior','telescope',1,'Arts northTrack')
    else bank(shell(l,model,d))
  }
  for(const d of [...l.doors,...l.outlets??[]]){
    if(model.panels.some(p=>Math.hypot(p.center[0]-d.x,p.center[1]-d.z)<.001))continue
    add(JSON.stringify([l.b.id,d.edge,d.t]),'outlet','unmatched',d.level??1,d.label??'layout','missing')
  }
  arch.live.clear()
}
for(const l of venues)for(const level of storeys(l)){
  levels++
  const r=interior(l,level)
  for(const m of mounts(r))bank(m)
  if(domtarPairs.has(r))for(const sign of [1,-1])add(key(sign),'inner','EIT',level,'Domtar pair and plate')
  if(pacLamps.has(r))for(let i=0;i<3;i++)add(i?laneKey(i):'SLC/PAC/spare','reader',i?'strap':'unassigned',level,'PAC East, function inferred',i?'bound':'retained')
  for(const stop of r.cleanup)stop()
}
for(const m of mounts(phys))bank(m)
solver.dispose()
const root='public/assets/things/building-classification/placements/footprints/'
const load=name=>JSON.parse(readFileSync(root+name))
const kit=new Set(load('manifest.json').cells.flatMap(c=>load(c.file).rows).filter(r=>r.city==='Kitchener').map(r=>r.id))
const summary={date:data.date,layouts:plan.layouts.length,venues:venues.length,levels,panels,
  keys:rows.length,byStatus:counts(rows.map(r=>r.status)),byRole:counts(rows.map(r=>r.role)),
  byVariant:counts(rows.map(r=>r.variant)),byLevel:counts(rows.map(r=>r.level)),Kitchener:{cuts:0,missingHosts:[...kit]}}
summary.shares=Object.fromEntries(Object.entries(summary.byStatus).map(([k,n])=>[k,n/rows.length]))
console.log(JSON.stringify(summary))
writeFileSync(resolve(out,'coverage.json'),JSON.stringify({summary,rows:rows.sort((a,b)=>a.key.localeCompare(b.key))},null,2))
assert.equal(summary.byStatus.duplicate,undefined)
assert.equal(panels,404)
assert.equal(rows.filter(r=>r.mode==='manual'||r.mode==='slide'||r.mode==='swing'||r.variant==='EIT'||r.variant==='telescope').length,733)
assert.equal(rows.filter(r=>r.role==='reader').length,3)

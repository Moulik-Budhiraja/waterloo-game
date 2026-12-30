import {test} from 'node:test'
import assert from 'node:assert/strict'
import {segments} from '../../../src/geo.ts'
import {compile,installed,revision} from '../../../src/things/junction-control-and-signal-timing/plan.ts'
import {Controller} from '../../../src/things/junction-control-and-signal-timing/index.ts'
import {network} from '../../../src/things/junction-control-and-signal-timing/network.ts'
import {accepts} from '../../../src/things/junction-control-and-signal-timing/storage.ts'
import campus from '../../../public/assets/campus.json' with {type:'json'}
import inventory from './inventory.json' with {type:'json'}
import {coverage} from './pack.mjs'

const plans=installed.map(id=>compile(campus,id)),audit=coverage(campus,plans)
const all=plans.map((p,i)=>new Controller(p,0,0,undefined,i+1))
test('8. source counts, stable ownership, all aliases, conflicts and reverse page order',()=>{
 const pages=[...new Set(plans.flatMap(p=>p.pages))].sort()
 function publish(keys){
  const seen=new Set(),live=[]
  for(const key of keys){
   seen.add(key)
   for(const p of plans)if(!live.includes(p)&&p.pages.every(k=>seen.has(k)))live.push(p)
  }
  assert.equal(live.length,plans.length)
  return coverage(campus,live)
 }
 assert.deepEqual(publish(pages),publish(pages.reverse()))
 assert.deepEqual([audit.region.length,audit.lights.length,audit.nodes.length,audit.poles.length,audit.stages.length,audit.bars.length],
  [378,241,610,71,447,167])
 assert.deepEqual(['W','K'].map(city=>['fixed','semi','full'].map(m=>audit.region.filter(r=>r.city===city&&r.mode===m).length)),[[39,78,8],[89,156,8]])
 assert.equal(audit.region.filter(r=>r.inside).length,20)
 assert.equal(audit.lights.filter(r=>r.outcome==='outside').length,241)
 assert.deepEqual(audit.region.filter(r=>!r.name).map(r=>r.id),['CTR21090'])
 assert.equal(audit.poles.filter(p=>p.inside).length,58)
 assert.equal(audit.bars.filter(b=>b.alias).length,5)
 assert.equal(new Set(plans.flatMap(p=>p.heads.map(h=>h.slot))).size,198)
 assert.equal(audit.stages.filter(r=>r.site).length,93)
 assert.equal(audit.bars.filter(r=>r.site).length,125)
 const controls=network(...all)
 for(const c of all){
  const p=c.plan
  assert.equal(controls.controllerAt(p.site).site,p.site)
  // Screen every approach against every stage in the fitted layout. A
  // same-group centre-line hit must be an explicit yielding conflict.
  const det=(a,b)=>a[0]*b[1]-a[1]*b[0],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
  for(const [i,t] of p.times.entries())for(const [k,[lane]] of p.stops.entries()){
   const conflicts=c.conflicts(p.walks[i]).ids
   for(const [a,b] of segments(t.points))for(const [u,v] of segments(campus.drives[lane].p)){
    const x=sub(b,a),y=sub(v,u),z=sub(u,a),d=det(x,y)
    if(!d)continue
    const m=det(z,y)/d,n=det(z,x)/d
    if(m>=0&&m<=1&&n>=0&&n<=1)assert(conflicts.includes(p.roads[k]),p.site+'/'+lane+'/'+t.row)
   }
  }
  for(const m of [...p.roads,...p.walks]){
   const role=p.roads.includes(m)?'drive':'walk'
   assert.equal(controls.aspect(m,role).site,p.site)
   assert.equal(controls.aspect(m,role==='walk'?'drive':'walk').allowed,false)
   for(const n of c.conflicts(m).ids)assert(c.conflicts(n).ids.includes(m))
  }
  for(const group of [0,1]){
   c.reset(0,group)
   for(const m of p.walks){
    const ride=c.aspect(m,'ride')
    if(ride.allowed)assert(c.plan.times[c.plan.walks.indexOf(m)].bike&&ride.bicycle==='green')
   }
   assert(!(c.controllerAt().A==='green'&&c.controllerAt().B==='green'))
  }
 }
 const save={version:1,transaction:0,cursor:0,sites:all.map(c=>c.save())}
 assert(accepts(save))
 save.sites[2].phase.rail.lock={key:'missing'}
 assert(!accepts(save))
})
test('8. Dec 17 feed and detached direction-specific grants, with no off-map movement',()=>{
 assert.deepEqual([inventory.day,inventory.trips,inventory.matched],['20261217',196,173])
 const [a,b]=[115,206].map(k=>inventory.examples[k])
 assert.deepEqual(a.calls.slice(4,6).map(r=>r.slice(1)),[['6005',28885,28905],['6006',29075,29100]])
 assert.equal(b.to,'301 Conestoga')
 for(const [site,distances,directions] of [
  ['CTR44688',[2.43,264.32],[1]],['CTR11888',[263.15,3.97],[-1]],['CTR44289',[26.44,111.35],[1]],
  ['CTR44294',[23.46,4.71],[1,-1]],['CTR41088',[27.84,13.9],[1,-1]]
 ]){
  const row=audit.region.find(q=>q.id===site)
  assert.equal(row.outcome,'outside')
  assert.deepEqual(row.distances,distances)
  assert.deepEqual([a.closest[site][0],b.closest[site][0]],distances)
  assert.deepEqual(row.path.directions,directions)
  assert(!installed.includes(site))
 }
 for(const row of audit.region.filter(r=>r.path&&!installed.includes(r.id))){
  for(const direction of [1,-1]){
   const plan=row.proposal
   assert(!plan.installed&&plan.stops.length===0&&plan.heads.length===0)
   const c=new Controller(plan,0,0)
   c.reset(0,0,false,{mode:row.mode,speed:null})
   assert(!c.controllerAt().rail.proceed)
   const allowed=row.path.directions.includes(direction)
   for(let second=1;second<=15;second++){
    c.step(1)
    const t={kind:'ION',day:20804,owner:'detached',run:direction===1?'115':'206',visit:1,direction,
     crossing:plan.rail,support:'track:'+direction,generation:c.generation,revision,sequence:second,
     at:second*1000,nose:10,rear:100,braking:2,eta:15000,released:true,clear:true,alarm:true}
    assert.equal(c.requestRail(t),allowed)
   }
   assert.equal(c.controllerAt().rail.proceed,allowed)
   c.stop()
  }
 }
})
test('an exclusive WLU pedestrian stage returns to the main approach after the final red',()=>{
 const plan=plans.find(p=>p.site==='CTR13091'),c=new Controller(plan,0,0)
 const stage=plan.walks[0]
 const t={owner:'walk',actor:'1',role:'walk',direction:1,support:'ground',generation:1,revision}
 c.call(stage,t);c.step(14)
 assert.equal(c.aspect(stage,'walk').walk,'walk')
 assert.equal(c.controllerAt().B,'red')
 c.step(10+c.phase.walkTimes[stage]/1000)
 assert.equal(c.controllerAt().A,'red')
 c.step(2)
 assert.equal(c.controllerAt().A,'green')
})

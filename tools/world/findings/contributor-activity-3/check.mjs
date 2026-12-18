// Offline game baseline. Optional City trail query response as argument.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import proj4 from 'proj4'
import {phys,site} from '../../../../tests/world.mjs'
import {pathways,sample} from '../../../../src/paths.ts'
import {dogRoutes,walkingDog} from '../../../../src/dog-walk.ts'
import {walkFoot,walkCycle,barn} from '../../../../src/park-plan.ts'
import {spinner} from '../../../../src/park-play.ts'
import {distSq,local} from '../../../../src/geo.ts'

const distance=([x,z],path)=>Math.sqrt(Math.min(...path.slice(1).map((b,i)=>distSq(x,z,path[i],b))))
const pin=[840,336],turn=[846.278,336.153],link=[850.96,330.24]
const utm=([x,z])=>proj4('+proj=utm +zone=17 +ellps=GRS80',[x/80920-80.542,43.47-z/111110])
console.log('UTM',utm(pin),'cycle and foot distances',distance(pin,walkCycle),distance(pin,walkFoot))
assert.ok(distance(pin,walkCycle)<1 && distance(pin,walkFoot)>4)
if(process.argv[2]){
  const {features}=JSON.parse(readFileSync(process.argv[2],'utf8'))
  for(const [p,id,priority] of [[pin,10137408,'Yes'],[turn,10351385,'Yes'],[link,10137602,'No'],[[861.8,330.24],10134685,'No']]){
    const paths=features.map(({attributes:a,geometry:g})=>({
      id:a.ASSET_ID,crew:a.CLEARED_BY,priority:a.HIGH_PRIORITY_NETWORK,
      offset:Math.min(...g.paths.map(path=>distance(utm(p),path)))
    })).sort((a,b)=>a.offset-b.offset)
    console.log(p,paths[0])
    assert.equal(paths[0].id,id)
    assert.equal(paths[0].crew,'City Crews')
    assert.equal(paths[0].priority,priority)
    assert.ok(paths[0].offset<1)
  }
}
const points=[...new Set([...site.points.cells.values()].flat())]
for(const [p,r,count] of [[pin,10,0],[[barn.x,barn.z],12,0],[spinner,5,1]]){
  const near=points.filter(q=>Math.hypot(q.x-p[0],q.z-p[1])<=r)
  console.log('site controls',p,r,near.map(q=>q.label))
  assert.equal(near.length,count)
  if(count)assert.equal(near[0].label,'Spin the roundabout')
}
const {paths}=pathways(phys)
const dogs=dogRoutes(phys,paths)
const route=paths.find(m=>m.companionSeed===95)
const dog=dogs.get(route)
assert.ok(dog && walkingDog(dog,12) && walkingDog(dog,18))
console.log('within 7 m of pin',paths.filter(m=>distance(pin,m.path)<7).map(m=>m.companionSeed))
const cycle=2*(route.span/route.speed+2.7)
console.log('pair route metres, speed, seconds',route.span,route.speed,cycle)
// Proposed conflict detector only. Sample the existing free trajectory,
// including the dog's nominal offset, without simulating any staff.
function windows(p,r){
  const probe={...route},runs=[]
  let inside=false
  for(let i=0;i<cycle*60;i++){
    sample(probe,i/60)
    const {x,z,a}=probe
    const [u,v]=local(x,z,a,-.76,-dog.lead)
    const hit=Math.min(Math.hypot(p[0]-x,p[1]-z),Math.hypot(p[0]-u,p[1]-v))<=r
    if(hit&&!inside)runs.push([i/60])
    if(!hit&&inside)runs.at(-1).push(i/60)
    inside=hit
  }
  return runs
}
for(const r of [1.5,2,2.5]){
  const runs=windows(turn,r)
  console.log('proposed radius, turn occupancy seconds',r,runs)
  assert.equal(runs.length,2)
  assert.ok(runs.every(([enter,exit])=>exit>enter))
  assert.deepEqual(windows(pin,r),[])
}

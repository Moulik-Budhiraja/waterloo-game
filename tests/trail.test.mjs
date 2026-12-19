import test from 'node:test'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Ride,schedule} from '../src/trail.ts'
import {TrailHost} from '../src/trail-host.ts'
import {Bounds} from '../src/physics.ts'
import {sample} from '../src/paths.ts'
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}

import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Group,Vector3 as V} from 'three'
const load=async path=>(await new GLTFLoader().parseAsync(new Uint8Array(readFileSync(path)).buffer,'')).scene
const asset=await load('public/assets/trail.glb'),model=await load('public/assets/pedestrian.glb')
let tris=0,calls=0
for(const o of [asset,model])o.traverse(m=>{if(m.isMesh){
  const g=m.geometry;tris+=(g.index?.count||g.attributes.position.count)/3;calls++
}})
assert.ok(tris*2<=24000&&calls*2<=14)
const map=JSON.parse(readFileSync('public/assets/campus.json'))
assert.ok(map.streets.some(a=>a.type==='bike'&&a.w===3.892&&a.name.startsWith('Laurel Trail')&&a.p.some(([x,z],i)=>Math.hypot(x-779.761,z-264.319)<.002&&Math.hypot(a.p[i+1]?.[0]-806.48,a.p[i+1]?.[1]-296.556)<.002)))
assert.deepEqual(schedule(5),schedule(5));assert.equal(schedule(5).filter(e=>e.pair).length,12)
const scene=new Group()
for(const mode of ['pass','blocked','alone','reverse','yield','cancel','unload','closed','denied','late']){
 test('Laurel Trail '+mode,()=>{
 let rings=0,locks=0,stops=0,min=Infinity,left=false,paused=0
 const ride=new Ride(scene,model,asset,!['alone','reverse'].includes(mode),mode==='reverse'?-1:1)
 const c={openDryDaylight:mode!=='closed',floor:(x,z)=>.01*x+.02*z,clearOpposing:mode!=='blocked',clearReturn:true,yieldBoth:false,reserve:()=>{if(mode==='denied')return null;locks++;return ()=>locks--},ring:()=>{rings++;return ()=>stops++}}
 for(let i=0;i<1200&&ride.riders.length;i++){
 if(mode==='cancel'&&ride.age>.2)c.clearOpposing=false
 if(mode==='yield'&&ride.age>4&&paused++<90)c.yieldBoth=true
 else c.yieldBoth=false
 if(mode==='late'&&ride.age>6.35&&paused++<90)c.clearReturn=false
 else c.clearReturn=true
 if(mode==='unload'&&ride.age>2){ride.dispose();break}
 ride.update(1/30,c)
 if(!c.clearReturn)assert.ok(ride.lane<-.949)
 if(!ride.riders.length)break
 const [r,l]=ride.riders
 if(l)min=Math.min(min,Math.hypot(ride.s-ride.lead,.95-ride.lane))
 if(ride.lane<0)left=true
 if(mode==='pass'){
 for(const side of [-1,1]){
 const k=side<0?'L':'R',b=r.person.bones
 const foot=b['Foot'+k].localToWorld(new V(0,-.129,-.064))
 const hand=b['Hand'+k].localToWorld(new V(0,-.073,0))
 assert.ok(foot.distanceTo(r.part('Crank').localToWorld(new V(.12*side,.16*side,0)))<.001)
 assert.ok(hand.distanceTo(r.part('Bars').localToWorld(new V(.241*side,.724,.07)))<.001)
 }
 for(const wheel of ['Front','Rear']){
 const p=r.part(wheel).getWorldPosition(new V())
 assert.ok(Math.abs(p.y-.34-c.floor(p.x,p.z))<.001)
 }
 }
 }

 assert.equal(ride.phase,'done');assert.equal(locks,0);assert.equal(stops,rings);assert.equal(scene.children.length,0)
 assert.equal(rings,+['pass','yield','late','unload'].includes(mode))
 assert.ok(min>1.8)
 if(mode!=='unload'){assert.equal(left,!!rings);assert.ok(Math.abs(ride.lane-.95)<.001)}
 })
}

test('four metres ahead mid-pass stops both riders without losing the reservation',()=>{
 const vehicles=new Bounds()
 const phys={vehicles,plan:{terrain:{at:()=>0}},blocked:()=>false,wet:()=>false}
 const path=[[790,268],[790,285]]
 const m={path,times:[0,17],span:17,speed:1,time:0,points:2}
 const crowd={models:[model],walks:{paths:[m]},selected:[],dogs:{pool:[]}}
 const host=new TrailHost(scene,crowd,phys,{})
 host.asset=asset
 const day=20260708,e=schedule(day).find(e=>e.pair)
 const c={year:2026,month:7,day:8,minute:(e.second-1)/60,altitude:35,celsius:20}
 const free={x:797,z:277,vx:0,vz:0,elapsed:0}
 const step=(p=free)=>{
   vehicles.grid.cells.clear()
   host.protect(1/30,free.elapsed)
   host.tick(1/30,false,p,c,null,true)
   free.elapsed+=1/30
 }
 step()
 c.minute=e.second/60
 for(let i=0;i<235;i++)step()
 const ride=host.ride
 assert.equal(ride.phase,'pass')
 const roots=ride.riders.map(r=>r.root)
 const {x,z}=roots[0].position
 const blocker={...free,x:x+.6382*4,z:z+.7699*4}
 for(let i=0;i<121;i++)step(blocker)
 assert.equal(ride.speed,0)
 assert.equal(ride.leadSpeed,0)
 assert.ok(host.reserved&&roots.every(r=>r.visible&&r.parent===scene))
 for(const r of roots){
   const {x,z}=r.position
   assert.ok(Math.hypot(x-blocker.x,z-blocker.z)>1.2)
   assert.ok(vehicles.blocked(x,.2,z,.3,1.5))
 }
 assert.ok(m.time<0)
 sample(m,free.elapsed-1/30)
 assert.ok(Math.abs(.7699*(m.x-779.761)-.6382*(m.z-264.319))>=2.65)
 for(let i=0;i<700;i++)step()
 assert.ok(!host.ride&&!host.reserved&&roots.every(r=>!r.parent))
 assert.equal(vehicles.grid.cells.size,0)
 const time=m.time
 step()
 assert.equal(m.time,time)
 // A new departure at an occupied entry is skipped, never queued.
 const next=schedule(day).find(a=>a.second>e.second)
 c.minute=(next.second-1)/60
 step()
 c.minute=next.second/60
 step({...free,x:761.38,z:242.1})
 assert.equal(host.ride,undefined)
 step()
 assert.equal(host.ride,undefined)
})

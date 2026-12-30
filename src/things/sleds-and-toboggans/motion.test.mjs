import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene} from 'three'
import {forms,describe} from './model.ts'
import {readAsset} from '../asset-pipeline/index.ts'
import {fixture} from './fixture.ts'
import {connect,Packing,origin,gain} from './motion.ts'
function run(f,grade,packed,wall){
 const info=describe(readAsset(JSON.parse(readFileSync('public/assets/things/sleds-and-toboggans/'+f+'/manifest.json'))),f)
 const fix=fixture(new Scene(),grade,packed,wall),events=[]
 const {sim,start,snow}=fix
 const sled=connect(sim,f,f,info,start,new Packing(),()=>snow,()=>{},()=>{},(k,d)=>events.push([k,d]))
 if(wall){
   const rider={actor:'a',kg:35,clear:true}
   assert.equal(sled.load([rider,rider]).ok,false)
   assert.equal(sled.load([rider,{...rider,actor:'b',clear:false}]).ok,false)
   assert.equal(sled.read().availableSeats,2)
   assert.ok(sled.load(['a','b'].map(actor=>({actor,kg:35,clear:true}))).ok)
   assert.equal(sled.state().mass,71.9)
 }
 const s=sled.state()
 if(!grade)sim.impulseAt(sled.h,s.position,[0,0,-4*s.mass])
 sim.advance(1)
 const end=sled.state(),travel=Math.abs(origin(end)[2]-start.position[2]),speed=Math.hypot(...end.velocity)
 console.log(f,grade,packed,travel,speed,sled.read().frame.gain,fix.wall()?.position,events.filter(([k])=>k==='impact').length)
 if(grade){fix.remove();sim.advance(.42);assert.ok(sled.state().velocity[1]<-3)}
 if(wall){
   const hits=events.filter(([k,e])=>k==='impact'&&[e.a.id,e.b.id].includes('barrier')&&[e.a.id,e.b.id].includes(f))
   assert.ok(hits.length)
   for(const [,hit] of hits)assert.deepEqual(hit.reaction[0],hit.reaction[1].map(x=>-x))
   if(wall==='fixed'){
     assert.equal(hits.length,1)
     assert.equal(fix.wall().position[2],168.665)
     assert.ok(origin(end)[2]-.585>168.615)
   }else assert.ok(fix.wall().position[2]<168.665&&end.velocity[2]>-4)
   assert.ok(sled.detach('body'))
   assert.ok(!sled.detach('body'))
   assert.equal(sled.read().availableSeats,0)
   assert.ok(origin(end).every((x,i)=>Math.abs(origin(sled.state())[i]-x)<.002))
   const lost=events.filter(([k])=>k==='supportLost')
   assert.equal(lost.length,1)
   assert.equal(lost[0][1].release.length,2)
 }
 sled.dispose();fix.dispose()
 return {travel,speed}
}
for(const [i,f] of forms.entries())for(const p of [0,1])test(f+' packing '+p,()=>{
 const mu=[[.18,.15,.2,.24],[.065,.055,.08,.045]][p][i]
 const {travel,speed}=run(f,0,p)
 assert.ok(Math.abs(travel-4+4.905*mu)<.05&&Math.abs(speed-4+9.81*mu)<.05)
})
for(const p of [0,1])test('grade '+p,()=>assert.ok(Math.abs(run('toboggan',.1,p).travel-p*.22)<.05))
for(const wall of ['fixed','free'])test(wall,()=>run('toboggan',0,1,wall))
test('stamps persist by level, including negative coordinates and rounded burial thresholds',()=>{
 const {snow,dispose}=fixture(new Scene(),0)
 let packing=new Packing()
 const read=(data={})=>packing.sample('wood',{...snow,...data},[-.1,0,-.6])
 assert.equal(read().key,'["field",-1,-2]')
 read().commit()
 packing=new Packing(JSON.parse(JSON.stringify([...packing.cells.values()])))
 assert.equal(read().packed,.5)
 read().commit()
 assert.equal(read({level:'upper'}).packed,0)
 assert.equal(read({snowDepthM:.069}).packed,1)
 assert.equal(read({snowDepthM:.070}).packed,0)
 assert.equal(read({cover:.499}).snow,false)
 assert.equal(read({cover:.5}).snow,true)
 assert.equal(read({ice:.5}).snow,false)
 assert.equal(read({packed:-1}).packed,0)
 assert.equal(read({packed:2}).packed,1)
 dispose()
})
test('trail ramp, gain, contact end, sustained crossing and cleanup',()=>{
 const f='saucer',info=describe(readAsset(JSON.parse(readFileSync('public/assets/things/sleds-and-toboggans/'+f+'/manifest.json'))),f)
 const {sim,start,snow,remove,dispose}=fixture(new Scene(),0,1)
 let passes=0
 snow.pass=()=>passes++
 start.velocity=[0,0,-1]
 const sled=connect(sim,f,f,info,start,new Packing(),()=>snow,()=>{},()=>{},()=>{})
 sim.advance(22/120)
 assert.equal(sled.read().frame.strength,1)
 assert.equal(passes,0)
 remove();sim.advance(1/120)
 assert.equal(passes,1)
 assert.equal(sled.read().frame.gain,0)
 sim.advance(.42)
 assert.equal(sled.read().frame.strength,0)
 assert.equal(gain(.5),0)
 assert.equal(gain(4),3.5/30)
 assert.equal(gain(10),.25)
 sled.dispose()
 assert.equal(passes,1)
 assert.equal(sim.states().length,0)
 dispose()
})
import {effects} from './effects.ts'
test('one snow voice, two 12 mm runners, dry ground leaves no mark',()=>{
 const scene=new Scene()
 let playing=false,level=0,disposed=false,source
 const audio={register(owner,key,options){
   source=options
   return {move(){},setGain(g){level=g},start(){playing=true},stop(){playing=false},dispose(){disposed=true}}
 }}
 const fx=effects(scene,audio,'test','wood')
 const frame={gain:gain(4),slip:4,speed:4,q:[0,0,0,1],snow:true,support:{},strength:1}
 fx.update({...frame,position:[0,0,0]})
 fx.update({...frame,position:[0,0,-.1]})
 assert.ok(playing)
 assert.equal(level,gain(4))
 const pos=scene.children[0].geometry.attributes.position
 assert.ok(Math.abs(pos.getX(0)+.166)<1e-6&&Math.abs(pos.getX(2)+.154)<1e-6)
 assert.ok(Math.abs(pos.getX(6)-.154)<1e-6&&Math.abs(pos.getX(8)-.166)<1e-6)
 const samples=new Float32Array(96000)
 const node={start(){},connect(){},stop(){},disconnect(){}}
 const ctx={sampleRate:48000,createBuffer:()=>({getChannelData:()=>samples}),createBufferSource:()=>node}
 const voice=source.asset.instrument(ctx,{},0)
 assert.ok(samples.every(Number.isFinite)&&samples.some(x=>Math.abs(x)>.001))
 voice.stop()
 fx.scrape('pair',true)
 fx.update({...frame,position:[0,0,-.2]})
 assert.ok(!playing)
 fx.scrape('pair',false)
 fx.update({...frame,position:[0,0,-.3]})
 assert.ok(playing)
 fx.update({...frame,position:[0,0,-.4],gain:0,snow:false,strength:0})
 assert.equal(scene.children.length,0)
 assert.ok(!playing)
 fx.dispose()
 assert.ok(disposed)
})
test('settling does not move the initial pickup target, an impulse does',()=>{
 const form='toboggan'
 const info=describe(readAsset(JSON.parse(readFileSync('public/assets/things/sleds-and-toboggans/'+form+'/manifest.json'))),form)
 const fix=fixture(new Scene(),0,0)
 const {sim,start,snow}=fix
 start.position[1]+=.003
 start.sleep=true
 let draws=0
 const sled=connect(sim,form,form,info,start,new Packing(),()=>snow,()=>draws++,()=>{},()=>{})
 sim.wake(sled.h)
 sim.advance(.1)
 assert.ok(sled.canLift())
 assert.equal(draws,0)
 sim.impulseAt(sled.h,sled.state().position,[0,0,-5])
 sim.advance(.1)
 assert.ok(!sled.canLift())
 assert.ok(draws>0)
 sled.dispose();fix.dispose()
})
test('at the sticking threshold the tray holds, a slow level launch stops without reversing',()=>{
 const form='toboggan'
 const info=describe(readAsset(JSON.parse(readFileSync('public/assets/things/sleds-and-toboggans/'+form+'/manifest.json'))),form)
 for(const grade of [.10,0]){
   const fix=fixture(new Scene(),grade,(.15-.10)/(.15-.055))
   const {sim,start,snow}=fix
   if(!grade)start.velocity=[0,0,-.5]
   const sled=connect(sim,form,form,info,start,new Packing(),()=>snow,()=>{},()=>{},()=>{})
   sim.advance(1)
   const p=origin(sled.state())[2]
   assert.ok(Math.abs(start.position[2]-p-(grade?0:.125))<.02)
   sim.advance(1)
   assert.ok(Math.abs(p-origin(sled.state())[2])<.01)
   sled.dispose();fix.dispose()
 }
})

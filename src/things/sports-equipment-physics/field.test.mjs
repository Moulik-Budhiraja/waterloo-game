import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {SportsEquipment} from './service.ts'
import {kinds,profile,parts,surfaces,pair} from './profiles.ts'
import {compound} from '../physics-and-ragdoll/shapes.ts'
const near=(a,b,t=.0001)=>assert.ok(Math.abs(a-b)<=t,a+' vs '+b)
function setup(surface='hard',env={}){
 const s=new PhysicsService(),sport=new SportsEquipment(s),events=[],forces=[]
 s.material(surface,{friction:.6,restitution:.2})
 const floor=s.registerBody({owner:'field',id:'floor',mode:'static',material:surface,position:[0,-.025,-4],parts:[{id:'top',shape:{kind:'box',half:[5,.025,6]}}]})
 sport.supplySurface(()=>({surface,...env}))
 s.on('*',e=>events.push(e))
 sport.trace=f=>forces.push(f)
 const add=(kind,y,velocity=[0,0,-10],spin=[0,0,0],z=-3,gravity=true)=>{
  const r=sport.register({owner:'test',id:kind+z,kind,position:[1,y,z],velocity,spin,gravity})
  assert.ok(r.ok,r.reason)
  return r.handle
 }
 return {s,sport,events,forces,add,floor:floor.handle}
}
for(const kind of kinds)test(kind+' launch',()=>{
 const {s,add}=setup(),h=add(kind,2)
 s.advance(1/120)
 const b=s.read(h)
 assert.equal(b.parts.length,parts(profile(kind)).length)
 assert.ok(b.velocity[2]>-10)
 if(kind==='tennis')near(b.velocity[2],-9.98299)
 if(kind==='shuttle')near(b.velocity[2],-9.726304)
 if(kind==='disc')near(b.velocity[1],-.05648)
})
test('drop',()=>{
 const {s,add,events}=setup(),h=add('tennis',2.5735,[0,0,0])
 let peak=0
 for(let i=0;i<165;i++){
  s.advance(1/120)
  if(events.some(e=>e.kind==='impact'))peak=Math.max(peak,s.read(h).position[1]-.0335)
 }
 near(peak,1.396,.005)
})
for(const kind of kinds)test(kind+' material matrix',()=>{
 const p=profile(kind),g=compound(parts(p),'hard')
 const y=Math.max(...g.lobes.flatMap(l=>l.vertices.map(v=>l.radius-v.y)))
 for(const material of [...surfaces,'wet wood']){
  const wet=+(material==='wet wood'),surface=wet?'wood':material
  const {s,add,events,floor}=setup(surface,{air:false,wet})
  add(kind,y,[0,-4,0],[0,0,0],-3,false)
  s.advance(1/120)
  const hit=events.find(e=>e.kind==='impact')
  assert.ok(hit?.reaction&&hit.contacts.length,kind+' '+material)
  near(s.read(floor).position[1],-.025)
  if(g.lobes[0].radius&&kind!=='shuttle')near(hit.outgoing[1][1],4*pair(p,surface,wet).restitution)
 }
})
test('ice',()=>{
 const {s,add}=setup('ice',{air:false}),h=add('puck',.0127,[0,0,-4])
 s.advance(1/120)
 near(s.read(h).velocity[2],-3.997956,.0003)
})
test('signed curl, brush removal and sweep travel',()=>{
 const paths=[]
 for(const sweep of [0,1])for(const spin of [1,0,-1]){
  const env={air:false}
  const {s,sport,forces,add,floor}=setup('ice',env)
  env.support={body:floor,normal:[0,1,0],velocity:[0,0,0],point:[1,0,-2]}
  const h=add('stone',.058445,[0,0,-2.5],[0,spin,0],-2)
  sport.brush(h,'a',1)
  sport.brush(h,'b',sweep)
  sport.brush(h,'a',0)
  s.advance(1)
  near(forces[0].curl[0],-.025*spin*(1-.5*sweep))
  paths.push(s.read(h).position)
 }
 for(let i=0;i<3;i++)assert.ok(paths[i][2]>paths[i+3][2],JSON.stringify(paths))
})
test('stone transfer',()=>{
 const {s,events,add}=setup('ice',{air:false})
 const a=add('stone',.058445,[0,0,-2],[0,0,0],-2),b=add('stone',.058445,[0,0,0],[0,0,0],-2.29)
 s.advance(1/120)
 near(s.read(a).velocity[2],-.1,.03)
 near(s.read(b).velocity[2],-1.9,.03)
 near(events.find(e=>e.kind==='impact').impulse,37.05,19.5*.03)
})
test('golf speed boundary and thin glass at 30 Hz',()=>{
 const {s,sport,events,add}=setup('hard',{air:false})
 s.material('glass',{friction:.6,restitution:.2})
 s.registerBody({id:'pane',owner:'field',position:[0,1.5,-4.005],mode:'static',material:'glass',parts:[{id:'glass',shape:{kind:'box',half:[5,1.5,.005]}}]})
 for(const v of [100.01,NaN,Infinity])assert.equal(sport.register({kind:'golf',owner:'test',id:'invalid',position:[1,1,-2],velocity:[0,0,-v]}).ok,false)
 const h=add('golf',1,[0,0,-100],[0,0,0],-2)
 s.advance(1/30)
 const hits=events.filter(e=>e.kind==='impact')
 assert.equal(hits.length,1)
 near(hits[0].time,.019787,.000002)
 near(s.read(h).velocity[2],79,.01)
})
test('air at matching and opposing speed, lift cap, drift and exclusion',()=>{
 for(const [wind,spin,loss,lift,submerged,closed] of [
   [[0,0,-10],0,0,0],[[0,0,10],0,.06804,0],[[5,0,0],0,.019018,0],
   [[0,0,0],100,.01701,.009278],[[0,0,0],-200,.01701,-.009278],
   [[0,0,10],100,0,0,1],[[0,0,10],0,.01701,0,0,true]
 ]){
  const {s,add}=setup('hard',{wind,submerged,closed})
  const h=add('tennis',2,[0,0,-10],[spin,0,0])
  s.advance(1/120)
  const [x,y,z]=s.read(h).velocity
  near(z,-10+loss);near(y,-.08175+lift)
  if(wind[0])assert.ok(x>0)
 }
})
test('bank and cork realignment',()=>{
 for(const sign of [1,-1]){
  const {s,sport}=setup()
  const r=sport.register({owner:'test',id:'bank',kind:'disc',position:[1,2,-3],velocity:[0,0,-10],
    orientation:[0,0,sign*Math.sin(Math.PI/12),Math.cos(Math.PI/12)]})
  s.advance(1/120)
  assert.ok(s.read(r.handle).velocity[0]*sign<0)
  r.dispose();r.dispose()
  assert.equal(sport.read(r.handle),null)
  const q=sport.register({owner:'test',id:'cork',kind:'shuttle',position:[1,2,-3],velocity:[0,0,-10],
    orientation:[0,sign*Math.SQRT1_2,0,Math.SQRT1_2]})
  s.advance(.1)
  assert.ok(Math.abs(s.read(q.handle).orientation[1])<.7)
 }
})
test('suppression boundary',()=>{
 for(const v of [.49,.50,1]){
  const {s,add}=setup('hard',{air:false})
  const h=add('tennis',.0335,[0,-v,0],[0,0,0],-3,false)
  s.advance(1/120)
  near(s.read(h).velocity[1],v<.5?0:.77*v)
 }
})
test('supported sleep, shelter, gust and recovery',()=>{
 const env={wind:[0,0,0]}, {s,add,sport,events}=setup('hard',env)
 const h=add('pickleball',.2,[0,0,0])
 s.advance(3)
 assert.equal(s.read(h).mode,'sleeping')
 env.closed=true;env.wind=[40,0,0]
 s.advance(.1)
 assert.equal(s.read(h).mode,'sleeping')
 env.closed=false
 s.advance(.1)
 assert.ok(s.read(h).velocity[0]>0)
 assert.equal(events.filter(e=>e.kind==='wake'&&e.a===h).length,1)
 sport.dispose()
 assert.equal(s.read(h),null)
})

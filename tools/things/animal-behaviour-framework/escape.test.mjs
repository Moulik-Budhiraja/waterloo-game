import test from 'node:test'
import assert from 'node:assert/strict'
import {Escape,Memory,rank,heading,distance} from '../../../src/things/animal-behaviour-framework/escape.ts'
import {catalogue} from '../../../src/things/animal-behaviour-framework/species.ts'
const {species}=catalogue()
const trees=[[70.29,19.71],[60,18],[81.1,39.37]].map(([x,z],i)=>({x,z,id:String(i),kind:'trunk',radius:.2}))
test('the three closest sites, direction penalty and stable tie',()=>{
 const a={x:70,z:28}
 assert.equal(rank(a,trees,-Math.PI/2)[0].site.id,'0')
 assert.equal(rank(a,trees,heading({x:74,z:8},a))[0].site.id,'2')
 assert.equal(rank(a,[{...trees[0],id:'b'},{...trees[0],id:'a'}],0)[0].site.id,'a')
})
test('memory is class-specific, bounded and recovers on both schedules',()=>{
 const m=new Memory(),s={id:'p',kind:'adult',A:8,F:6,d:7}
 for(let i=0;i<5;i++){m.see([s],0);m.see([],0)}
 assert.equal(m.read('adult',0),.6)
 assert.equal(m.read('adult',600),.8)
 assert.equal(m.read('dog',0),1)
 for(let i=0;i<5;i++)m.change('dog',0,1.25)
 assert.equal(m.read('dog',0),1.6)
 assert.equal(m.read('dog',43200),1.3)
 assert.equal(m.read('dog',86400),1)
})
function run(kind,sites,clear=()=>true){
 const a={r:species(kind),x:70,z:28,y:0,yaw:Math.PI,state:'feed'},events=[]
 const t={id:'p',kind:'adult',x:70,z:31,F:6,A:8,d:3,speed:3,canFlee:true}
 const e=new Escape(a,{floor:()=>0,sites:()=>sites,taken:()=>false,clear,feel:()=>({response:1,snowDepthM:0}),random:()=>0,event:type=>events.push(type)})
 let tick=0
 return {a,e,t,events,step(n){
  for(let i=0;i<n;i++,tick++){
   if(tick%6===0)e.observe(tick<60?[t]:[],tick<60?t:undefined,-Math.PI/2,tick/60,.15)
   e.tick(tick/60,1/60)
  }
 }}
}
test('committed load, trunk ascent, hiding, peeking and descent',()=>{
 const {a,e,events,step}=run('squirrel',trees)
 step(25);assert.equal(e.phase,'load')
 step(5);assert.equal(e.phase,'flee')
 step(250);assert.equal(e.phase,'hide');assert.equal(a.y,3);assert.ok(a.z<trees[0].z)
 step(1200);assert.equal(a.state,'feed');assert.equal(a.y,0)
 assert.ok(events.includes('peek'))
})
test('hole entry, flight and ground steering',()=>{
 const h=run('chipmunk',[{x:70,z:26,id:'hole',kind:'burrow'}])
 h.step(130);assert.equal(h.a.hidden,true)
 const bird=run('goose',[]);bird.step(70);assert.ok(bird.a.y>1)
 const deer=run('deer',[],(a,b)=>b.x>a.x);deer.step(50);assert.ok(deer.a.x>70)
 const rabbit=run('rabbit',[]);rabbit.step(55);assert.ok(distance(rabbit.a,{x:70,z:28})>0)
})
test('a blocked exit triggers a stand only inside two metres',()=>{
 const {step,e,t,a,events}=run('groundhog',[],()=>false)
 step(40)
 assert.equal(e.phase,'flee')
 t.z=30;t.d=2
 step(5)
 assert.equal(e.phase,'cornered')
 assert.equal(events.filter(v=>v==='cornered').length,1)
 assert.equal(a.z,28)
})
test('occupied tree changes the course while the animal keeps running',()=>{
 const {step,e}=run('squirrel',trees)
 step(38)
 assert.equal(e.site.id,'0')
 const speed=e.speed
 e.env.taken=s=>s.id==='0'
 step(1)
 assert.equal(e.site.id,'1')
 assert.ok(e.speed>=speed)
})
test('a stationary observer can wait out an alert without a bolt',()=>{
 const {step,t,e,a}=run('squirrel',trees)
 t.d=7;t.z=35;t.speed=0
 step(50);assert.equal(e.phase,'alert')
 for(let i=50;i<=300;i++){
  if(i%6===0)e.observe([t],t,-Math.PI/2,i/60,.15)
  e.tick(i/60,1/60)
 }
 assert.equal(a.state,'feed')
 assert.equal(e.phase,'idle')
})

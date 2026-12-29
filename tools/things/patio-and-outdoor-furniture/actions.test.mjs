import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalogue,item,models} from '../../../src/things/patio-and-outdoor-furniture/catalogue.ts'
import {trial} from '../../../src/things/patio-and-outdoor-furniture/trial.ts'
import {heat} from '../../../src/things/patio-and-outdoor-furniture/heat.ts'
const defs=[...catalogue(models.map(n=>JSON.parse(readFileSync(`public/assets/things/${item}/${n}-0/manifest.json`)))).values()]
function run(model,point,options,fn){
 const t=trial(defs.find(d=>d.asset.model===model+'-0'),{point,...options})
 const at=ms=>{t.advanceTo(ms);return t.read()}
 const press=(ms=100,win=true)=>{
   at(ms);const w=t.key(options.resident?'resident':options.touch?'touch':'KeyE');assert.equal(!!w,win,JSON.stringify({model,point,options,w}))
   if(!options.resident&&!options.touch&&!options.hold){at(ms+50);t.key('KeyE',false)}
 }
 try{fn(t,at,press)}finally{t.dispose()}
}
for(const [m,k] of [['shell','seat'],['sling','seat'],['muskoka','seat'],...['seat-1','seat-2','seat-3'].map(k=>['wicker',k])]){
 test('3 '+m+' '+k,()=>{
   for(const options of [{hold:true},{touch:true},{resident:true}])run(m,k,options,(t,at,press)=>{
     press();at(200);if(options.hold){t.key('KeyE',true,true);assert.equal(t.key('resident'),false)}
     assert.deepEqual(at(650).occupants,[k]);const r=at(850),s=r.traversal.find(p=>p.id===k)
     assert.ok(s.busy);if(m==='wicker')assert.equal(s.y,.375)
     assert.deepEqual(r.trace.filter(e=>e.event==='contact'||e.event==='finish').map(e=>e.at),[650,850])
     at(1000);if(options.hold)t.key('KeyE',false);at(1200);t.key('Space');at(1250);t.key('Space',false)
     assert.deepEqual(at(1550).occupants,[]);assert.equal(t.read().activity,'idle')
   })
   for(const cause of ['glass','walk','break'])run(m,k,{},(t,at,press)=>{
     press();at(500);if(cause==='glass')t.obstacle('glass',true);else if(cause==='walk')t.key('KeyW');else t.advanceTo(650,()=>t.force('break'))
     const r=at(850);assert.deepEqual(r.jobs,[]);assert.ok(!r.trace.some(e=>e.event==='commit'))
     if(cause==='break'){assert.equal(r.grade,0);t.force('repair')}else t.obstacle('glass',false)
     press(1200);assert.deepEqual(at(1750).occupants,[k])
   })
   run(m,k,{},(t,at,press)=>{press();at(1100);t.obstacle('returns',true);at(1200);t.key('Space');assert.deepEqual(at(1700).occupants,[k]);t.obstacle('returns',false);at(1800);t.key('Space');assert.deepEqual(at(2150).occupants,[])})
 })
}
for(const m of ['gas','kettle','shade'])test('4 '+m,()=>{
 const k=m==='shade'?'button':'handle'
 run(m,k,{wind:9.99},(t,at,press)=>{press();assert.equal(at(550).fraction,0);assert.equal(at(750).fraction,.5);assert.equal(at(950).fraction,1);assert.equal(at(1250).trace.at(-1).event,'finish')})
 run(m,k,{},(t,at,press)=>{press();at(750);t.obstacle('stop',true);assert.equal(at(1400).fraction,.5);t.obstacle('stop',false);press(1500);assert.equal(at(2150).fraction,1)})
 run(m,k,JSON.parse(JSON.stringify({open:.5,target:1})),(t,at)=>{assert.equal(at(100).fraction,.5);assert.deepEqual(t.trace,[])})
 if(m==='shade')run(m,k,{wind:10},(t,at,press)=>press(100,false))
})
for(const m of ['gas','tower'])test('5 '+m,()=>{
 const tower=m==='tower',k=tower?'knob':'knob-0',grams=tower?4:2
 run(m,k,{open:1,grams,clearance:1},(t,at,press)=>{press();assert.deepEqual(at(550).active,[k]);assert.deepEqual(at(700).jobs,[]);assert.equal(at(10549).grams,grams);assert.equal(at(10550).grams,grams/2);assert.equal(at(20550).grams,0);assert.deepEqual(t.read().active,[]);assert.equal(at(80550).glow[k],.5);assert.equal(at(140550).hot,false);assert.equal(t.read().meals,0)})
 for(const options of [{open:1},tower?{grams,clearance:.999}:{grams}])run(m,k,options,(t,at,press)=>{press(100,false);assert.equal(at(700).hot,false)})
})
test('5 kettle',()=>{for(const lit of [false,true])run('kettle','vent',{grams:3,lit},(t,at,press)=>{press();assert.equal(at(550).vent,true);assert.equal(t.read().hot,lit)})})
for(const cause of ['ok','cancel','loss','resident'])test('6 '+cause,()=>run('gas','cook-0',{open:1,grams:10,pan:true,resident:cause==='resident'},(t,at,press)=>{
 press();at(4869);if(cause==='cancel')t.key('KeyW');if(cause==='loss')t.advanceTo(4870,()=>t.force('loss'))
 const r=at(4870),ok=['ok','resident'].includes(cause);assert.equal(r.meals,+ok);assert.equal(r.portions.length,+!ok)
 if(ok){const serial=r.trace.find(e=>e.event==='commit').serial;assert.ok(t.unit.burner.exchange('cook-0',t.actor,serial,1));assert.equal(at(5020).trace.at(-1).event,'finish');at(5100);t.force('tip');assert.deepEqual(t.read().active,[]);assert.equal(t.read().meals,1);assert.equal(t.read().upright,false)}
}))
test('resident waits behind the occupied seat; player cannot wait',()=>run('shell','seat',{},(t,at,press)=>{
 t.site.waitClear=()=>true;press();at(850)
 assert.equal(t.unit.queue('player','seat'),false);assert.ok(t.unit.queue('resident','seat'))
 at(1200);t.key('Space');assert.deepEqual(at(1550).jobs.map(j=>j.actor),['resident']);assert.deepEqual(at(2100).occupants,['seat'])
}))
test('measured miss returns in 100 ms without occupancy',()=>run('shell','seat',{},(t,at,press)=>{
 const original=t.site.proof;t.site.proof=(...args)=>({...original(...args),gap:.006});press()
 assert.equal(at(650).trace.at(-1).event,'miss');assert.equal(at(749).jobs.length,1);assert.equal(at(750).trace.at(-1).event,'finish');assert.deepEqual(t.read().occupants,[])
}))
test('partial dose survives interruption; conflicting fuel receipts refused',()=>{
 const b=heat('gas',{approved:true,authorised:true,levelPad:true,noncombustible:true,openSky:true,combustible:3,openings:3},0)
 const d={serial:'one',kind:'gas',container:'A',grams:3};assert.ok(b.supply(d));assert.ok(!b.supply({...d,grams:6}));b.toggle('knob-0',1);b.advance(9999);b.cutoff();b.advance(30000);b.toggle('knob-0',1);b.advance(30001);assert.equal(b.read().grams,2);assert.ok(b.supply(d));assert.equal(b.read().grams,2)
})

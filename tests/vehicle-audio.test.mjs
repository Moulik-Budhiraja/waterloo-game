import test from 'node:test'
import assert from 'node:assert/strict'
import {contact,targets,inferred,programme,advance} from '../src/things/vehicle-audio/model.ts'
import {createAudio} from '../src/things/vehicle-audio/index.ts'
import {AudioService} from '../src/things/audio-system/index.ts'
const wheels=Array.from({length:4},()=>({down:true,skidding:false,slip:0,feel:null}))
const s={id:'test',serial:1,generation:1,ready:true,speed:0,rpm:3000,profile:'four',load:0,gear:'drive',point:{x:2,y:0,z:0},time:0,halfLength:2,yaw:0,wheels}
const get=v=>targets({...s,...v},contact(wheels,v.speed??0))
const close=(a,b)=>assert(Math.abs(a-b)<1e-8)
test('shaft order, independent load, shift, power loss and Doppler',()=>{
  for(const [profile,hz,idle] of [['four',100,.045],['v6',150,.05],['v8',200,.06],['diesel',150,.075]]){
    const q=get({profile,load:1,rpm:-3000})
    close(q.engine,idle*4);close(q.firing,hz);close(q.harmonics.reduce((a,b)=>a+b),q.engine)
    close(get({profile,shifting:true,load:1}).engine,idle)
  }
  close(get({profile:'diesel',cylinders:8,rpm:12000}).firing,640)
  close(get({closing:120}).firing,34300/273);close(get({closing:-120}).firing,34300/413)
  close(get({speed:-14,ready:false}).motor,.198)
  close(get({load:.5,turbo:true}).turbo,.00875)
  for(const [v,r] of [[0,750],[10,2250],[20,2750],[-21,6000],[52.5,6000]])close(inferred(v,0),r)
  close(inferred(2,0,true),650)
})
test('regeneration, hybrid and warning interlocks',()=>{
  const ev={electric:true,warning:true,rpm:0,regen:-1}
  close(get({...ev,speed:20}).whine,.06)
  close(get({...ev,speed:-6.5}).hum,.04)
  for(const patch of [{gear:'neutral'},{gear:'park'},{rpm:750},{warning:false},{ready:false},{speed:8}])close(get({...ev,...patch}).hum,0)
})
test('slush, ice and unloaded wheels never contribute twice',()=>{
  const wet=wheels.map(w=>({...w,feel:{kind:'asphalt',cover:1,wetness:1,ice:0,slush:1,soft:0}}))
  close(contact(wet,-7).hiss,.3)
  wet[0].down=wet[1].down=false
  wet[2].feel.ice=wet[3].feel.ice=.5
  close(contact(wet,14).hiss,.15)
  close(contact(wet.map(w=>({...w,down:false})),14).gain,0)
})
test('virtual clocks advance independently and preserve half orders',()=>{
  const p=programme('a',true)
  advance(p,get({}),.01);close(p.shaft,1)
  advance(p,get({}),.01);close(p.shaft,0)
  assert.deepEqual(programme('á'),programme('á'));assert.notEqual(programme('á').shaft,programme('a').shaft)
})
test('gated requests do not create a device, and stale serials and generations have no effect',()=>{
  const a=new AudioService(),service=createAudio(a),p=service.register('test',1)
  assert.equal(p.sample(s),'accepted')
  assert.equal(p.sample(s),'stale')
  const copy=service.read(s.id);copy.point.y=99
  assert.equal(service.read(s.id).point.y,0)
  const next=service.register('test',2)
  assert.equal(p.sample({...s,serial:2}),'stale')
  assert.equal(next.sample({...s,load:NaN}),'invalid')
  assert.equal(next.sample({...s,generation:2}),'accepted')
  next.dispose();next.dispose();assert.equal(service.read(s.id),null)
  service.dispose();service.dispose();a.dispose()
})
test('handling-only samples use the ground detector once per wheel, release on lift, and isolate observers',()=>{
  const a=new AudioService(),service=createAudio(a),port=service.register('handling',1),events=[]
  service.observe(()=>{throw Error('observer')})
  service.observe(e=>events.push(e))
  for(let serial=1;serial<=16;serial++){
    const slip=serial<=12?1.2:3
    assert.equal(port.sample({...s,serial,time:serial/120,wheels:[{slip,down:serial!==16,feel:null}]}),'accepted')
    assert.equal(service.trace()[0].q.skid>0,serial===15)
  }
  assert.equal(events.length,16)
  service.register('handling',2)
  assert.equal(service.read(s.id),null)
  service.dispose();a.dispose()
})

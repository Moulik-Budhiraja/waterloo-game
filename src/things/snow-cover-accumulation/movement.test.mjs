import test from 'node:test'
import assert from 'node:assert/strict'
import thing from './thing.ts'
import {hour} from './index.ts'
import {Air} from '../../horizon.ts'
import {Waterloo} from '../../weather.ts'
import {createClock} from '../game-clock/index.ts'
import {boundary,iso,key} from '../game-clock/calendar.ts'
import {install as forecast} from '../weather-system/world.ts'
import {createEnvironment} from '../environment-state/service.ts'
import {install} from '../surface-weather-layer/service.ts'
import {SurfaceStage} from '../surface-weather-layer/shader.ts'
import {install as comfort} from '../temperature-and-comfort/index.ts'
import {createResolver,weatherAt} from '../ground-material-behaviour/resolve.ts'
import {friction} from '../vehicle-handling-physics/model.ts'

const normal={x:0,y:1,z:0},slope={x:0,y:.96,z:.28}
const face=(part,code,more)=>({part,code,y:0,level:'ground',revision:1,normal,...more})
const faces={0:face('road',5),10:face('walk',4),20:face('lawn',1,{normal:slope}),30:face('garage',5),
  40:face('bank',1,{y:-4})}
const plank=face('deck-0',3,{level:'deck-0',material:'wood'})
const places={road:{x:0,y:0,z:0},walk:{x:10,y:0,z:0},lawn:{x:20,y:0,z:0},garage:{x:30,y:0,z:0},
  raised:{x:40,y:0,z:0},deck:{x:50,y:0,z:0},bridge:{x:60,y:0,z:0},
  room:{x:0,y:0,z:0,room:{level:1,l:{b:{id:3,ref:'DC'}}}}}
const campus={areas:[],streetPlan:{patches:[]},streets:[{p:[[55,0],[65,0]],w:2,type:'foot',surface:'metal',bridge:true}]}
const index={revision:1,groundAt:(x,z,level='ground')=>level==='ground'?faces[x]??null:x===50&&level==='deck-0'?plank:null,
  deck:x=>x===50?plank:null,contactAt:(x,z,y)=>[faces[x],x===50&&plank].find(f=>f&&f.y===y)??null,
  supportsAt:()=>[1],groundChanged:()=>()=>{},groundReady:async()=>{}}

// The real clock, planner, air and layer. One world has lying snow. The other
// is the game before it, which neither keeps an account of snow nor replays
// the weather of a skip.
function world(when,seed,lying,late){
  const ctrl=new AbortController(),off=[],clock=createClock(when),sky=new Waterloo(true)
  sky.projection=()=>clock.now().instant
  sky.report=null;sky.choice={}
  const real=createEnvironment(clock,()=>sky.value,sky,
    {site:({x,enclosure})=>enclosure??{exposure:x===30?'covered':'open'}})
  const env=lying?real:{...real,replay:()=>null}
  // The forecast may join the same setup after the layer.
  const join=()=>forecast(clock,env,{seed,model:1},fn=>off.push(fn),()=>{},{manual:()=>undefined}).service
  const early=late?undefined:join()
  const layer=install(env,index,()=>[],ctrl.signal,()=>clock.now().instant,async()=>{})
  const weather=early??join(),air=comfort(env)
  off.push(air.stop)
  let update=()=>{}
  if(lying){
    const services={'game-clock':clock,'environment-state':env,'weather-system':weather,'surface-weather-layer':layer.service,
      'temperature-and-comfort':air.service,'ground-surfaces':index,
      'snowfall-rendering':{current:()=>null,at:()=>({reach:1})}}
    update=thing.setup({city:{},signal:ctrl.signal,gfx:{air:new Air(),surfaceStage:new SurfaceStage()},ground:{},
      get:id=>services[id],onCleanup:f=>off.push(f)}).update
    layer.recall?.()
  }
  const at=read=>{
    const r=createResolver({index,surface:()=>3,floor:()=>0,data:()=>campus,weather:read,report:assert.fail})
    return name=>r.at(places[name])
  }
  let n=0
  return {env,clock,layer,replays:!!env.replay?.(when-hour,when),at,feel:at(weatherAt(layer.service)),
    seen:at(weatherAt({traction:layer.service.sample})),
    tick(seconds){clock.step(seconds);env.refresh();update()},
    skip(untilMs){clock.skip({owner:'bed',id:String(++n),reason:'rest',untilMs});env.refresh();update()},
    stop(){for(const f of off.reverse())f();ctrl.abort();layer.stop();env.stop();clock.stop()}}
}
const moves=({kind,tyre,drag,foot,response,cap,loudness,snowDepthM,cover,slush,throws})=>
  ({kind,tyre,drag,foot,response,cap,loudness,snowDepthM,cover,slush,throws})
// Returns the lying and the falling snow on the road.
function compare(now,before,label){
  for(const name of Object.keys(places)){
    const own=now.seen(name),old=before.seen(name)
    // A skip may leave its own rain and ice behind, but never its snow.
    const same=now.replays?{...own,snowDepthM:old.snowDepthM}:old
    const expected=now.at(()=>same)(name),actual=now.feel(name)
    assert.deepEqual(moves(actual),moves(expected),label+' '+name)
    assert.equal(friction(actual),friction(expected),label+' '+name)
  }
  return [now.seen('road').snowDepthM,before.seen('road').snowDepthM]
}

test('grip, pace and drag follow the snow falling now on every ground, loaded or after a skipped night',()=>{
  const roads=[]
  for(const seed of [17,5])for(let d=key('2027-01-02');d<key('2027-03-01');d+=5){
    const noon=boundary(iso(d),780),night=boundary(iso(d-1),1320)
    for(const when of [noon,night]){
      const [now,before]=[true,false].map(lying=>world(when,seed,lying,seed===5)),label=seed+' '+iso(d)
      try{
        if(when===noon)roads.push(compare(now,before,label))
        else for(const to of [boundary(iso(d),480),noon]){
          for(const w of [now,before])w.skip(to)
          roads.push(compare(now,before,label+' after a skip'))
        }
      }finally{now.stop();before.stop()}
    }
  }
  const thick=i=>roads.filter(r=>r[i]>=.03).length
  assert.ok(thick(0)>.9*roads.length&&thick(1)<.1*roads.length,thick(0)+' and '+thick(1)+' of '+roads.length)
  assert.ok(roads.some(r=>r[1]>0),'Snow was falling in some of them')
})
test('a chosen storm, a pin and a saved edit still reach feet and tyres at once',()=>{
  const when=boundary('2027-01-15',780),now=world(when,17,true),before=world(when,17,false)
  const both=fn=>{fn(now);fn(before)}
  try{
    both(w=>w.env.replacePins('test',{precipitation:'snow',rateMmH:6,celsius:-6}))
    both(w=>w.tick(240))
    const falling=compare(now,before,'storm')[1]
    assert.ok(falling>.01&&falling<.03)
    // Cold ground keeps what fell while this world ran, as it always has.
    both(w=>w.env.replacePins('test',{precipitation:'none',celsius:-6}))
    both(w=>w.tick(600))
    assert.equal(compare(now,before,'cold')[1],falling)
    both(w=>w.env.replacePins('test',{precipitation:'none',celsius:8}))
    both(w=>w.tick(3600))
    assert.equal(compare(now,before,'thaw')[1],0)
    both(w=>w.env.replacePins('test',{snowDepthM:.012}))
    compare(now,before,'pin')
    assert.equal(now.feel('road').snowDepthM,.012)
    both(w=>w.env.clearPins('test'))
    both(w=>w.layer.service.correct([{surface:'ground/0/0',values:{snowDepthM:.021}}]))
    compare(now,before,'edit')
    assert.equal(now.feel('road').snowDepthM,.021)
  }finally{both(w=>w.stop())}
})

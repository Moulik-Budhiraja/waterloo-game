import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'
import {createResolver} from '../src/things/interaction-arbitration/index.ts'

const inputURL=new URL('../src/input.ts',import.meta.url).href
const hooks=registerHooks({resolve(specifier,context,next){
  if(context.parentURL===inputURL&&specifier==='./hud.ts')return {shortCircuit:true,url:'data:text/javascript,export const el=id=>document.getElementById(id)'}
  return next(specifier,context)
}})
const {Controls}=await import(inputURL).finally(()=>hooks.deregister())

function fixture(t){
  const scene=new EventTarget()
  const browser={innerWidth:800,innerHeight:600,window:new EventTarget(),
    document:Object.assign(new EventTarget(),{body:{classList:{toggle(){}}},
      getElementById:id=>id==='scene'?scene:{after(){}},createElement:()=>({})})}
  Object.assign(globalThis,browser)
  t.after(()=>{for(const key of Object.keys(browser))delete globalThis[key]})
  const controls=new Controls({views:{active:false},camera:{aspect:1}},()=>false,()=>{},()=>{})
  const activity=controls.activity=createActivity()
  registerOwners(activity)
  const service=createResolver(activity),log=[]
  controls.arbitration={service,edge:(slot,down,control,device)=>service.input({slot,down,control,device}),cancel:service.cancel}
  const offer={id:'strike',generation:1,revision:1,verb:'strike',label:'Strike',kind:'combat',priority:0,
    slot:'primary',self:'fists',item:'fists',intent:'fight',context:{owner:'combat'},policy:{duration:.4,on:'release',tap:true}}
  service.register({id:'hand',query:()=>[offer],begin(){log.push('down');return true},
    cancel(){log.push('cancel')},release(h){if(h.report('commit'))log.push('commit')}})
  const zero={x:0,y:0,z:0}
  service.present({actor:'player',item:'fists',lens:zero,feet:zero,width:800,height:600,fov:55,yaw:0,
    matrix:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],clear:()=>true})
  const send=(target,type,pointerType='mouse')=>target.dispatchEvent(Object.assign(new Event(type),{pointerType,pointerId:pointerType==='mouse'?1:2,button:0}))
  return {log,down(){send(window,'pointerdown');send(scene,'mousedown')},up:()=>send(window,'mouseup'),cancel:type=>send(document,'pointercancel',type),lost:()=>send(document,'lostpointercapture')}
}

for(const type of ['mouse','touch'])test(`${type} pointer cancellation during a mouse primary press`,t=>{
  const f=fixture(t)
  f.down();f.cancel(type);f.up()
  assert.deepEqual(f.log,['down',type==='mouse'?'cancel':'commit'])
})

test('repeated mouse cancellation ends the press once and a late mouseup is inert',t=>{
  const f=fixture(t)
  f.down();f.cancel('mouse');f.cancel('mouse');f.up()
  assert.deepEqual(f.log,['down','cancel'])
})

test('losing mouse capture does not cancel a normal release',t=>{
  const f=fixture(t)
  f.down();f.lost();f.up()
  assert.deepEqual(f.log,['down','commit'])
})

test('a cancelled mouse press needs no mouseup before the next click',t=>{
  const f=fixture(t)
  f.down();f.cancel('mouse');f.down();f.up()
  assert.deepEqual(f.log,['down','cancel','down','commit'])
})

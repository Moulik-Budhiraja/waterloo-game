import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'

const inputURL=new URL('../src/input.ts',import.meta.url).href
const hooks=registerHooks({resolve(specifier,context,next){
  if(context.parentURL===inputURL&&specifier==='./hud.ts')return {shortCircuit:true,url:'data:text/javascript,export const el=id=>document.getElementById(id)'}
  return next(specifier,context)
}})
const {Controls}=await import(inputURL).finally(()=>hooks.deregister())

function setup(t){
  const node=()=>Object.assign(new EventTarget(),{after(){},firstElementChild:{style:{}},classList:{toggle(){}},
    setPointerCapture(id){this.capture=id},hasPointerCapture(id){return this.capture===id},releasePointerCapture(){this.capture=undefined}})
  const stick=Object.assign(node(),{getBoundingClientRect:()=>({x:0,y:0,width:100,height:100})})
  const browser={window:new EventTarget(),document:Object.assign(new EventTarget(),{createElement:node,getElementById:id=>id==='stick'?stick:node()})}
  Object.assign(globalThis,browser)
  t.after(()=>{for(const key of Object.keys(browser))delete globalThis[key]})
  const cam={arrows(){},interrupt(){}}
  const controls=new Controls(cam,()=>controls.blocked||!controls.permits('look'),()=>{},()=>{})
  const activity=controls.activity=createActivity(()=>controls.clear())
  registerOwners(activity)
  const sprint=node(),unbind=controls.bindSprint(sprint)
  return {controls,cam,activity,stick,sprint,unbind}
}

for(const code of ['Enter','NumpadEnter'])test(`bound Sprint suppresses only repeated Enter activation: ${code}`,t=>{
  const {controls,sprint,stick,unbind}=setup(t)
  const allowed=(node,code,repeat)=>node.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{code,repeat}))
  // EventTarget has no native button default. Model a click only for uncancelled Enter.
  function press(repeat){
    const activate=allowed(sprint,code,repeat)
    if(activate)sprint.onclick({detail:0})
    return activate
  }
  assert.equal(press(false),true)
  assert.equal(controls.sprint,true)
  assert.equal(press(true),false)
  assert.equal(press(true),false)
  assert.equal(controls.sprint,true)
  assert.equal(press(false),true)
  assert.equal(controls.sprint,false)
  sprint.onclick({detail:0})
  assert.equal(controls.sprint,true)
  assert.equal(allowed(sprint,'Space',true),true)
  assert.equal(allowed(stick,code,true),true)
  unbind()
  assert.equal(allowed(sprint,code,true),true)
})

test('cancelling toggle Sprint leaves the other finger steering until stick capture is lost',t=>{
  const {controls,cam,stick,sprint}=setup(t)
  controls.sprintToggle=true
  const down=(node,pointerId)=>node.onpointerdown({button:0,pointerType:'touch',pointerId,clientX:50,clientY:34,preventDefault(){}})
  const check=(speed,running)=>{
    const {forward,right,explicit,run}=controls.tick(1/60,cam)
    assert.deepEqual([forward,right,explicit,run],[speed,0,running,running])
  }
  down(stick,1)
  check(.5,false) // Below the automatic sprint threshold.
  down(sprint,2)
  check(.5,true)
  sprint.onpointercancel({type:'pointercancel',pointerId:2})
  check(.5,false)
  stick.releasePointerCapture(1)
  stick.onlostpointercapture({type:'lostpointercapture',pointerId:1})
  check(0,false)
  down(stick,3)
  check(.5,false)
  down(sprint,4)
  sprint.onpointerup({type:'pointerup',pointerId:4})
  check(.5,true) // Ordinary release retains the toggle.
})

for(const mode of ['assistive','hold','toggle'])test(`after run denial only a physical hold resumes sprint: ${mode}`,t=>{
  const {controls,cam,activity,sprint,unbind}=setup(t)
  controls.pad=()=>[0,.5]
  const run=()=>controls.tick(1/60,cam).run
  const down=()=>sprint.onpointerdown({button:0,pointerId:1,pointerType:'touch',preventDefault(){}})
  const up=()=>sprint.onpointerup({type:'pointerup',pointerId:1})
  if(mode==='toggle')controls.sprintToggle=true
  if(mode==='assistive')sprint.onclick({detail:0})
  else down()
  assert.equal(run(),true)
  const token=activity.begin('use',{owner:'household',subtype:'books',movement:'anchored'})
  assert.ok(token&&!controls.permits('run')&&controls.permits('look'))
  assert.equal(run(),false)
  assert.ok(activity.finish(token))
  assert.equal(run(),mode==='hold')
  if(mode!=='assistive')up()
  assert.equal(run(),false)
  if(mode==='assistive')sprint.onclick({detail:0})
  else {down();if(mode==='toggle')up()}
  assert.equal(run(),true)
  unbind()
  controls.bindSprint(sprint)
  assert.equal(run(),false)
  down()
  assert.equal(run(),true)
  controls.clear()
  assert.equal(run(),false)
})

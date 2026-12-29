import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'

const inputURL=new URL('../src/input.ts',import.meta.url).href
const hooks=registerHooks({resolve(specifier,context,next){
  if(context.parentURL===inputURL&&specifier==='./hud.ts')return {shortCircuit:true,url:'data:text/javascript,export const el=()=>document.createElement()'}
  return next(specifier,context)
}})
const {Controls}=await import(inputURL).finally(()=>hooks.deregister())

for(const mode of ['assistive','hold','toggle'])test(`after run denial only a physical hold resumes sprint: ${mode}`,t=>{
  const node=()=>Object.assign(new EventTarget(),{after(){},firstElementChild:{style:{}},classList:{toggle(){}}})
  const browser={window:new EventTarget(),document:Object.assign(new EventTarget(),{createElement:node})}
  Object.assign(globalThis,browser)
  t.after(()=>{for(const key of Object.keys(browser))delete globalThis[key]})
  const cam={arrows(){},interrupt(){}}
  const controls=new Controls(cam,()=>controls.blocked||!controls.permits('look'),()=>{},()=>{})
  const activity=controls.activity=createActivity(()=>controls.clear())
  registerOwners(activity)
  controls.pad=()=>[0,.5]
  let capture
  const sprint=Object.assign(node(),{setPointerCapture:id=>capture=id,hasPointerCapture:id=>capture===id,releasePointerCapture:()=>capture=undefined})
  const unbind=controls.bindSprint(sprint)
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

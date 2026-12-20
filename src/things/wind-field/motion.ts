import type {Camera} from 'three'
import type {Graphics} from '../../graphics.ts'
import type {WindField} from './index.ts'

export type Binding={
  name:string
  buffers?:()=>number
  view?:(camera:Camera)=>void
  reset?:()=>void
  update:(elapsed:number,revision:number,recording:boolean)=>void
  receipts:()=>unknown[]
  release:()=>void
}
export type Connect=(service:WindField,revision:()=>number,camera?:Camera)=>Binding
function clouds(gfx:Graphics,field:WindField):Binding{
  const {uniforms}=(gfx.sky.material as import('three').ShaderMaterial)
  const {wind,time}=uniforms
  const phase={value:time.value}
  let revision=0
  uniforms.time=phase
  return {
    name:'clouds',
    update(elapsed,next){
      // Preserve the uniform identity. Only a recording may substitute
      // a free input. No street shelter, gust or dawn adjustment here.
      wind.value.set(...field.current().sky)
      phase.value=elapsed
      revision=next
    },
    receipts(){
      return [{owner:'clouds',revision,wind:wind.value.toArray(),phase:phase.value%480}]
    },
    release(){
      uniforms.time=time
      wind.value.set(...field.current().city)
    }
  }
}
type World={readers:Set<Connect>,active?:ReturnType<typeof bind>}
const worlds=new WeakMap<Graphics,World>()
function world(gfx:Graphics){
  let state=worlds.get(gfx)
  if(!state)worlds.set(gfx,state={readers:new Set()})
  return state
}
// Readers belong to the original site or lawn, which outlive a feature
// restart. Only the active generation owns buffers and material hooks.
export function reader(gfx:Graphics,connect:Connect){
  if(!gfx)return
  const state=world(gfx)
  state.readers.add(connect)
  state.active?.connect(connect)
}
export function bind(gfx:Graphics,service:WindField,revision:()=>number,camera?:Camera){
  const state=world(gfx),bindings=new Set<Binding>()
  if(state.active)throw Error('Wind already bound')
  function release(){
    if(state.active===active)delete state.active
    for(const b of bindings)b.release()
    bindings.clear()
  }
  function update(elapsed:number,recording=false){
    const r=revision()
    // In play site.tick poses visible cloth after its existing proximity test.
    for(const b of bindings)if(recording||b.name!=='flagpoles')b.update(elapsed,r,recording)
  }
  const active={update,release,connect(fn:Connect){bindings.add(fn(service,revision,camera))},
    view(camera:Camera){for(const b of bindings)b.view?.(camera)},
    reset(){for(const b of bindings)b.reset?.()},
    receipts:()=>[...bindings].flatMap(b=>b.receipts()),
    resources:()=>({bindings:bindings.size,buffers:[...bindings].reduce((n,b)=>n+(b.buffers?.()??Number(b.name==='lawn-grass-system')),0)})}
  state.active=active
  try{
    if(gfx.sky)bindings.add(clouds(gfx,service))
    for(const fn of state.readers)active.connect(fn)
  }
  catch(e){release();throw e}
  return active
}
// Both the chase and the capture harness call Atmosphere.view after
// selecting (or restoring) their own instance matrices.
export function viewWind(gfx:Graphics,camera:Camera){
  worlds.get(gfx)?.active?.view(camera)
}
export function advanceWind(gfx:Graphics,elapsed:number){
  worlds.get(gfx)?.active?.update(elapsed)
}

import type {Graphics} from '../../graphics.ts'
import type {WindField} from './index.ts'

type Binding={
  name:'lawn-grass-system'|'flagpoles'
  update:(elapsed:number,revision:number,recording:boolean)=>void
  receipts:()=>unknown[]
  release:()=>void
}
type Connect=(service:WindField,revision:()=>number)=>Binding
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
export function bind(gfx:Graphics,service:WindField,revision:()=>number){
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
    for(const b of bindings)if(recording||b.name==='lawn-grass-system')b.update(elapsed,r,recording)
  }
  const active={update,release,connect(fn:Connect){bindings.add(fn(service,revision))},
    receipts:()=>[...bindings].flatMap(b=>b.receipts()),
    resources:()=>({bindings:bindings.size,buffers:[...bindings].filter(b=>b.name==='lawn-grass-system').length})}
  state.active=active
  try{for(const fn of state.readers)active.connect(fn)}
  catch(e){release();throw e}
  return active
}
export function advanceWind(gfx:Graphics,elapsed:number){
  worlds.get(gfx)?.active?.update(elapsed)
}

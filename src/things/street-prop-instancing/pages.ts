import type {FixtureRow,LocalScene} from '../world-streaming/local.ts'
import type {Page,WorldStreaming} from '../world-streaming/index.ts'
import {facing,type Placement,type StreetProps} from './index.ts'
import {codes} from './families.ts'

export function placement({id,value:{family,p,a,code}}:FixtureRow):Placement{
  const index=codes.indexOf(code as typeof codes[number])
  return {id,owner:'street-plan',family,revision:0,level:0,p,yaw:facing(family,a),
    ...(family==='hydrant'?{known:index>=0,look:{palette:Math.max(0,index)}}:{})}
}
// Publish the fixtures of each page with the rest of its scenery.
export function pages(service:StreetProps,world:WorldStreaming,local:LocalScene,signal:AbortSignal,
    map:(p:Placement)=>Placement=p=>p){
  const waiting=new Set<string>(world.current()?.keys)
  let settle!:()=>void,fail!:(e:unknown)=>void
  const ready=new Promise<void>((yes,no)=>{settle=yes;fail=no})
  ready.catch(()=>{})
  if(!waiting.size)settle()
  // Registration on pages that are already live reports nothing. Resolve once
  // each of them has published, or reject as soon as one of them cannot.
  const stopped=()=>fail(new DOMException('Street props stopped','AbortError'))
  const state={disposed:0,hold:undefined as ((page:Page,signal:AbortSignal)=>Promise<void>)|undefined,fault:false}
  signal.addEventListener('abort',stopped,{once:true})
  const clear=[
    world.register({id:'street-prop-instancing',layer:'props',async stage(page,signal,scope){
      try{
        const rows=local.fixtureRows(page).map(r=>map(placement(r)))
        const batch=service.stageRows(page,rows,signal)
        let open=true
        const dispose=()=>{
          if(!open)return
          open=false;state.disposed++;batch.dispose()
          if(waiting.has(page.key))fail(Error('Street props lost page '+page.key))
        }
        scope.onCleanup(dispose)
        await state.hold?.(page,signal)
        return {publish(){
          batch.publish()
          if(state.fault)throw Error('Injected street prop fault')
          if(waiting.delete(page.key)&&!waiting.size)settle()
        },rollback:batch.rollback,dispose,snapshot:()=>batch.snapshot().map(k=>(page.namespace??'')+k)}
      }catch(e){fail(e);throw e}
    }}),
    world.on('ready',()=>service.flush()),
    world.on('removed',()=>service.flush()),
    world.on('failed',n=>{service.fail(n.error??'');service.flush()})
  ]
  return {ready,state,stop(){
    signal.removeEventListener('abort',stopped)
    for(const fn of clear.reverse())fn()
  }}
}

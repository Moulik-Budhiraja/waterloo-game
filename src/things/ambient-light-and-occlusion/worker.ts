import {bakeSteps,span} from './atlas.ts'
import {pageBuilder} from './triangles.ts'
import type {Batch} from './request.ts'
import type {Point} from './index.ts'

let start=0,builder:ReturnType<typeof pageBuilder>|undefined
let masks:NonNullable<Batch['masks']>=[]
let stages:Record<string,number>={},job=0,stop:(()=>void)|undefined
function progress(stage:string){
  stages[stage]=performance.now()-start
  self.postMessage({stage,job})
}
self.postMessage({stage:'module'})
function build(steps:ReturnType<typeof bakeSteps>){
  const {port1,port2}=new MessageChannel()
  const close=()=>{port1.close();port2.close()}
  stop=close
  function advance(){
    if(stop!==close)return
    const step=steps.next()
    if(!step.done){port2.postMessage(null);return}
    close();stop=undefined
    const page=step.value
    self.postMessage({job,page,stages,elapsed:performance.now()-start},{transfer:[page.data.buffer]})
  }
  port1.onmessage=advance
  advance()
}
self.onmessage=({data}:{data:Batch&{centre:Point,job?:number}})=>{
  const {centre,objects,buffer,more}=data
  const next=data.job??0
  if(next!==job){
    stop?.();stop=undefined
    builder=undefined
    job=next
  }
  if(!builder){
    start=performance.now()
    stages={}
    progress('received')
    builder=pageBuilder(centre,span/2+32,progress)
    masks=data.masks??[]
  }
  builder.add(objects.map(packet=>({...packet,mask:packet.mask===undefined?undefined:masks[packet.mask]})))
  self.postMessage({job,buffer,more},{transfer:[buffer]})
  if(more)return
  const faces=builder.finish()
  builder=undefined;masks=[]
  build(bakeSteps(faces,centre,progress))
}

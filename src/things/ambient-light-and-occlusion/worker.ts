import {overlap,type Saved} from './overlap.ts'
import {pack,unpack,type Previous} from './seed.ts'
import {bakeSteps,span} from './atlas.ts'
import {pageBuilder} from './triangles.ts'
import type {Batch} from './request.ts'
import type {Point} from './index.ts'

let prior:Saved|undefined,current:ReturnType<typeof overlap>|undefined
let start=0,builder:ReturnType<typeof pageBuilder>|undefined
let masks:NonNullable<Batch['masks']>=[]
let stages:Record<string,number>={},job=0,stop:(()=>void)|undefined
function progress(stage:string){
  stages[stage]=performance.now()-start
  self.postMessage({stage,job})
}
self.postMessage({stage:'module'})
function build(steps:ReturnType<typeof bakeSteps>,history?:ReturnType<typeof overlap>,bootstrap=false){
  const {port1,port2}=new MessageChannel()
  const close=()=>{port1.close();port2.close()}
  stop=close
  function advance(){
    if(stop!==close)return
    const step=steps.next()
    if(!step.done){port2.postMessage(null);return}
    close();stop=undefined
    const page=step.value
    const seed=bootstrap&&history?.saved?pack(history.saved):undefined
    // Transfer ownership or keep the local fallback, never both. The
    // transfer detaches the anchor and receiver buffers from this thread.
    prior=seed?undefined:history?.saved
    const transfer=[page.data.buffer]
    if(seed)transfer.push(seed.rows.buffer,seed.anchors.buffer,seed.receivers.buffer)
    self.postMessage({job,page,stages,elapsed:performance.now()-start,seed},{transfer})
  }
  port1.onmessage=advance
  advance()
}
self.onmessage=({data}:{data:Batch&{centre:Point,job?:number,reuse?:boolean,bootstrap?:boolean,seed?:Previous}})=>{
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
    if(data.seed)prior=unpack(data.seed)
    current=data.reuse||data.bootstrap?overlap(centre,data.reuse?prior:undefined,data.bootstrap):undefined
    builder=pageBuilder(centre,span/2+32,progress,current)
    masks=data.masks??[]
  }
  builder.add(objects.map(packet=>({...packet,mask:packet.mask===undefined?undefined:masks[packet.mask]})))
  self.postMessage({job,buffer,more},{transfer:[buffer]})
  if(more)return
  const faces=builder.finish()
  builder=undefined;masks=[]
  const history=current
  current=undefined
  history?.finish(faces)
  build(bakeSteps(faces,centre,progress,history),history,data.bootstrap)
}

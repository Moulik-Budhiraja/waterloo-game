import {bakePage,span} from './atlas.ts'
import {pageBuilder} from './triangles.ts'
import type {Batch} from './request.ts'
import type {Point} from './index.ts'

let start=0,builder:ReturnType<typeof pageBuilder>|undefined
let masks:NonNullable<Batch['masks']>=[]
const stages:Record<string,number>={}
function progress(stage:string){
  stages[stage]=performance.now()-start
  self.postMessage({stage})
}
self.postMessage({stage:'module'})
self.onmessage=({data}:{data:Batch&{centre:Point}})=>{
  const {centre,objects,buffer,more}=data
  if(!builder){
    start=performance.now()
    progress('received')
    builder=pageBuilder(centre,span/2+32,progress)
    masks=data.masks??[]
  }
  builder.add(objects.map(packet=>({...packet,mask:packet.mask===undefined?undefined:masks[packet.mask]})))
  self.postMessage({buffer,more},{transfer:[buffer]})
  if(more)return
  const faces=builder.finish()
  builder=undefined
  const page=bakePage(faces,centre,progress)
  self.postMessage({page,stages,elapsed:performance.now()-start},{transfer:[page.data.buffer]})
}

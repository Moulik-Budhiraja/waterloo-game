import {natural} from './account.mjs'

export const ambient='ambient-light-and-occlusion', night='night-light-rendering'
const fields=new Map([[ambient,['substrates','field']],[night,['pools','glows']]])
function requireValue(test,message){
 if(!test)throw Error('Invalid lighting allocation: '+message)
}

// Called only in an instrumented memory pass. Register the exact upload
// views at creation, before Three can create a handle for them.
export function trackLighting(storage){
 const sources=new WeakMap(),byId=new Map()
 const claims=[]
 function tag(view,owner,key){
   requireValue(ArrayBuffer.isView(view),'no upload array for '+owner+'/'+key)
   const p=sources.get(view)
   requireValue(!p||p.owner===owner&&p.key===key,'ambiguous data source')
   if(!p)sources.set(view,{owner,key})
 }
 function bind(owner,resource,key){
   if(!fields.has(owner))return
   requireValue(fields.get(owner).includes(key),'unknown key '+key)
   if(key==='glows'){
     // The draw node, a second aerial node and their geometry can all refer
     // to one interleaved allocation. Only the GPU handles count.
     const geometry=resource.isBufferGeometry?resource:resource.geometry
     requireValue(geometry?.isBufferGeometry,'missing glow geometry')
     for(const a of Object.values(geometry.attributes))tag(a.isInterleavedBufferAttribute?a.data.array:a.array,owner,key)
     if(geometry.index)tag(geometry.index.array,owner,key)
   }else tag(resource.image?.data,owner,key)
 }
 function upload(handle,source){
   const p=sources.get(source)
   if(!p||!source.byteLength)return
   const id=storage.ids.get(handle)
   requireValue(id&&storage.slots.has(handle),'source without a GL allocation')
   const prev=byId.get(id)
   requireValue(!prev||prev.owner===p.owner&&prev.key===p.key,'conflicting GL owner')
   if(prev)return
   byId.set(id,p)
   const at=storage.events.findLastIndex(e=>e[5]===id)
   requireValue(at>=0,'upload missing storage')
   claims.push([id,p.owner,p.key,at])
 }
 return {claims,bind,upload}
}

// A typed upload can follow immutable allocation and all its mip levels.
// Replay the complete history by ID, including events before the first upload.
// The tool never infers identity from a footprint or peak difference.
export function replayLighting({events,claims,peak,live}){
 requireValue(Array.isArray(events)&&Array.isArray(claims),'missing storage trace')
 const claimed=new Map(),history=new Map()
 const owners=new Map([...fields.keys()].map(key=>[key,{peak:0,live:0,keys:new Set()}]))
 for(const [id,owner,key,at] of claims){
   requireValue(natural(id)>0&&!claimed.has(id),'duplicate or empty handle')
   requireValue(fields.get(owner)?.includes(key),'unknown owner or key')
   requireValue(natural(at)<events.length,'bad upload index')
   requireValue(events[at][5]===id&&events[at][3]>0,'upload without a live allocation')
   claimed.set(id,{owner,key})
 }
 let total=0,high=0
 for(const [i,[tick,part,before,after,value,id]] of events.entries()){
   requireValue(natural(id)>0&&typeof part==='string'&&part,'missing handle or subresource')
   requireValue(tick===-1||Number.isSafeInteger(tick)&&tick>=0,'invalid tick')
   let h=history.get(id)
   if(!h){h={parts:new Map()};history.set(id,h)}
   requireValue((h.parts.get(part)??0)===natural(before),'old byte count')
   const delta=natural(after)-before
   h.parts.set(part,after)
   total=natural(total+delta)
   requireValue(total===value,'live total')
   high=Math.max(high,total)
   const claim=claimed.get(id)
   if(!claim)continue
   const o=owners.get(claim.owner)
   o.live=natural(o.live+delta)
   if(after)o.keys.add(claim.key)
   if(o.live>o.peak){o.peak=o.live;o.tick=tick;o.event=i}
 }
 requireValue(peak===high&&live===total,'global graphics high-water mark')
 return owners
}

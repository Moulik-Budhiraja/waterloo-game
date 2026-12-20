import {search} from './search.ts'
import {detour} from './floor.ts'
import {paged,Blocks,type Slice} from './paged.ts'
let deliver:(page:Slice)=>void
self.onmessage=async({data})=>{
 if(data.page){deliver(data.page);return}
 const {edges,request,gates,floor,remote,windows}=data
 const cache=new Blocks()
 try{
  const bends=floor?detour(floor):[]
  const route=remote?await paged(request,async key=>{
   const bytes=cache.get(key)
   if(bytes)return JSON.parse(new TextDecoder().decode(bytes))
   const page=await new Promise<Slice>(resolve=>{deliver=resolve;postMessage({read:key})})
   cache.put(key,new TextEncoder().encode(JSON.stringify(page)))
   return page
  },gates,windows):search(edges.concat(bends),request,gates,windows)
  postMessage({bends,route,peak:cache.peak,evictions:cache.evictions})
 }catch(error){postMessage({error:String(error)})}
 finally{cache.clear()}
}

import {search} from './search.ts'
import {detour} from './floor.ts'
self.onmessage=({data:{edges,request,gates,floor}})=>{
 try{
  const bends=floor?detour(floor):[]
  postMessage({bends,route:search(edges.concat(bends),request,gates)})
 }catch(error){postMessage({error:String(error)})}
}

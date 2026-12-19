import {search} from './search.ts'
self.onmessage=({data:{edges,request,gates}})=>{
 try{postMessage({route:search(edges,request,gates)})}
 catch(error){postMessage({error:String(error)})}
}

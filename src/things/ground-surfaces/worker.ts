import {tileBuilder} from './builder.ts'
import type {Setup,TileRequest} from './transfer.ts'

let build:ReturnType<typeof tileBuilder>
self.onmessage=({data}:MessageEvent<{setup:Setup}|{id:number,request:TileRequest}>)=>{
 if('setup' in data){build=tileBuilder(data.setup);postMessage({ready:true});return}
 const {id,request}=data
 try{
  const {tile,transfer}=build(request)
  postMessage({id,tile},{transfer})
 }catch(error){postMessage({id,error:String(error)})}
}

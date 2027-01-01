import {resolve4} from 'node:dns/promises'
import {request} from 'node:https'

// A newly published hostname can be missing from the OS cache even when
// the configured resolver already returns its A records. Retry DNS errors
// only, before any request bytes could have been sent.
export async function fetchBoard(input,options={},transport=fetch,resolve=resolve4){
 try{return await transport(input,options)}
 catch(error){
  const url=new URL(input)
  if(url.protocol!=='https:'||error.cause?.code!=='ENOTFOUND')throw error
  const [address]=await resolve(url.hostname)
  if(!address)throw error
  return new Promise((done,fail)=>{
   const {signal,method,headers,body}=options
   const req=request(url,{signal,method,headers,family:4,lookup:(_,opts,cb)=>cb(null,address,4)},res=>{
    const chunks=[]
    res.on('data',b=>chunks.push(b)).on('error',fail).on('end',()=>{
     // A response without a body, such as 304, must be given none.
     done(new Response(chunks.length?Buffer.concat(chunks):null,{status:res.statusCode,headers:res.headers}))
    })
   })
   req.on('error',fail);req.end(body)
  })
 }
}

import {apply} from './queue.mjs'
const headers={'cache-control':'no-store','x-content-type-options':'nosniff'}
const json=(data,status=200)=>Response.json(data,{status,headers})
export async function digest(text){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
 return [...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,'0')).join('')
}
async function body(request){
 if(request.headers.get('content-type')!=='application/json')return null
 let bytes=0,text=''
 const decoder=new TextDecoder()
 for await(const chunk of request.body||[]){
  bytes+=chunk.byteLength
  if(bytes>65536)return null
  text+=decoder.decode(chunk,{stream:true})
 }
 try{return JSON.parse(text+decoder.decode())}catch{return null}
}
// A transaction must read, change and save the queue synchronously.
export async function api(request,maintainerHash,transaction){
 const {pathname}=new URL(request.url)
 const op=pathname==='/board.json'?'board':pathname.match(/^\/v1\/([a-z]+)$/)?.[1]
 if(!op)return json({error:'Unknown route'},404)
 if(request.method!==(op==='board'?'GET':'POST'))return json({error:'Method not allowed'},405)
 const auth=request.headers.get('authorization')
 const admin=!!auth&&auth.startsWith('Bearer ')&&await digest(auth.slice(7))===maintainerHash
 if(auth&&!admin)return json({error:'Invalid maintainer credential'},403)
 if(!admin&&!['board','claim','release','submit','heartbeat'].includes(op))return json({error:'Maintainer access required'},403)
 const payload=op==='board'?{}:await body(request)
 if(!payload||typeof payload!=='object'||Array.isArray(payload))return json({error:'Expected a JSON object up to 64 KiB'},400)
 try{
  return json(transaction(state=>apply(state,op,payload,admin)))
 }catch(e){
  if(e.status)return json({error:e.message},e.status)
  console.error('Queue transaction failed',e.name)
  return json({error:'Queue temporarily unavailable'},503)
 }
}
export function assetResponse(file,type){
 return new Response(file,{headers:{
  'content-type':type,'cache-control':type.startsWith('text/')?'no-cache':'public,max-age=3600',
  'x-content-type-options':'nosniff','referrer-policy':'no-referrer',
  'content-security-policy':"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'"
 }})
}

// Fetch decodes the body but leaves the upstream compression and length headers.
export function mirror(response){
 return new Response(response.body,{status:response.status,headers:{...headers,'content-type':'application/json'}})
}

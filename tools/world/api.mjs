import {authorize,verify,message} from './access.mjs'
import {collect,revisionOp} from './revisions.mjs'
import {apply} from './queue.mjs'
const headers={'cache-control':'no-store','x-content-type-options':'nosniff'}
const json=(data,status=200)=>Response.json(data,{status,headers})
export async function digest(text){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
 return [...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,'0')).join('')
}
async function body(request,max=65536){
 if(request.headers.get('content-type')!=='application/json')return null
 let bytes=0,text=''
 const decoder=new TextDecoder()
 for await(const chunk of request.body||[]){
  bytes+=chunk.byteLength
  if(bytes>max)return null
  text+=decoder.decode(chunk,{stream:true})
 }
 return text+decoder.decode()
}
// A transaction must read, change and save the queue synchronously.
export async function api(request,maintainerHash,transaction,photos){
 const {pathname}=new URL(request.url)
 const op=pathname==='/board.json'?'board':pathname.match(/^\/v1\/([a-z]+)$/)?.[1]
 const image=pathname.match(/^\/demo\/([a-zA-Z0-9_-]{1,80})\/([0-9a-f-]+)\.jpg$/)
 if(image&&photos&&request.method==='GET'){
  const [,id,version]=image
  let row=photos.get(id)
  if(row?.version!==version)row=photos.get(id+':context')
  if(row?.version!==version)return new Response('No demo',{status:404})
  if(!row.public&&(!maintainerHash||await digest(request.headers.get('authorization')?.slice(7)||'')!==maintainerHash))return new Response('Unpublished',{status:403})
  return new Response(row.bytes,{headers:{...headers,'content-type':'image/jpeg'}})
 }
 if(!op)return json({error:'Unknown route'},404)
 if(request.method!==(op==='board'?'GET':'POST'))return json({error:'Method not allowed'},405)
 const auth=request.headers.get('authorization')
 const admin=!!auth&&auth.startsWith('Bearer ')&&await digest(auth.slice(7))===maintainerHash
 if(auth&&!admin)return json({error:'Invalid maintainer credential'},403)
 if(!admin&&!['board','offers','claim','submit','heartbeat','release','demo','revision','upload','download'].includes(op))return json({error:'Maintainer access required'},403)
 const text=op==='board'?'{}':await body(request,op==='upload'?530000:op==='demo'?440000:65536)
 let proof,payload
 if(!admin&&op!=='board'){
  const time=Number(request.headers.get('x-world-time')),nonce=request.headers.get('x-world-nonce')
  if(text&&Number.isSafeInteger(time)&&Math.abs(time-Date.now())<=90000&&/^[a-f0-9-]{36}$/.test(nonce)){
   const key=await verify(request.headers.get('x-world-signature'),message(op,time,nonce,text))
   if(key)proof={key,time,nonce}
  }
  if(!proof)return json({error:'Sign in with a GitHub repository collaborator key'},403)
 }
 try{payload=JSON.parse(text)}catch{}
 if(!payload||typeof payload!=='object'||Array.isArray(payload))return json({error:'Expected a JSON object up to 64 KiB'},400)
 try{
  if(op==='demo'){
   if(!photos||typeof payload.image!=='string'||payload.image.length>427000)return json({error:'Expected JPEG up to 320 kB'},400)
   let bytes
   try{bytes=Uint8Array.from(atob(payload.image),c=>c.charCodeAt(0))}catch{return json({error:'Malformed image'},400)}
   if(!validPhoto(bytes))return json({error:'Expected JPEG at least 300 × 200'},400)
   const version=crypto.randomUUID()
   return json(transaction(state=>{
    const actor=proof?authorize(state,proof):undefined
    const t=state.tasks.find(t=>t.id===payload.id)
    const owner=t?.lease&&t.lease.expires>Date.now()&&t.lease.token===payload.token&&t.lease.admin===admin&&t.lease.actor===actor
    if(!t||!(owner||admin&&['Blocked','In review','Done'].includes(t.stage)))throw Object.assign(Error('A live claim or maintainer review is required'),{status:409})
    if(t.audit||t.stage==='Done')throw Object.assign(Error('Reviewed evidence is locked'),{status:409})
    const context=payload.view==='context',field=context?'context':'demo'
    const other=photos.get(context?t.id:t.id+':context')
    if(other&&t[context?'demo':'context']){
     const prev=new Uint8Array(other.bytes)
     if(prev.length===bytes.length&&prev.every((v,i)=>v===bytes[i]))throw Object.assign(Error('Use two distinct views'),{status:409})
    }
    photos.put(context?t.id+':context':t.id,version,bytes,admin)
    t[field]='/demo/'+t.id+'/'+version+'.jpg'
    return {[field]:t[field]}
   }))
  }
  return json(transaction(state=>{
   const actor=proof?authorize(state,proof):undefined
   if(admin&&op==='roster'){
    if(!Array.isArray(payload.keys)||payload.keys.some(k=>!Number.isSafeInteger(k?.id)||typeof k.key!=='string'||k.key.length>2048))throw Object.assign(Error('Invalid collaborator list'),{status:400})
    state.roster={keys:payload.keys,until:Date.now()+7*60000}
    return {updated:true}
   }
   const result=revisionOp(state,op,payload,admin,actor,photos)??apply(state,op,payload,admin,Date.now(),actor)
   if(['checkpoint','upstream','release','claim','submit'].includes(op))collect(state,photos)
   if(op==='submit'&&result.synced){photos?.publish(payload.id);photos?.publish(payload.id+':context')}
   if(op==='review'&&payload.stage==='Done'){photos?.publish(payload.id);photos?.publish(payload.id+':context')}
   return result
  }))
 }catch(e){
  if(e.status)return json({error:e.message},e.status)
  console.error('Queue transaction failed',e.name)
  return json({error:'Queue temporarily unavailable'},503)
 }
}
export function assetResponse(file,type){
 return new Response(file,{headers:{
  'content-type':type,'cache-control':type.startsWith('text/')||type==='image/jpeg'?'no-cache':'public,max-age=3600',
  'x-content-type-options':'nosniff','referrer-policy':'no-referrer',
  'content-security-policy':"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'"
 }})
}

// Fetch decodes the body but leaves the upstream compression and length headers.
export function mirror(response){
 const type=response.headers.get('content-type')==='image/jpeg'?'image/jpeg':'application/json'
 return new Response(response.body,{status:response.status,headers:{...headers,'content-type':type}})
}

// Check the frame dimensions and scan markers before storing the JPEG.
export function validPhoto(b){
 if(b.length<512||b.length>320000||b[0]!==255||b[1]!==216||b.at(-2)!==255||b.at(-1)!==217)return false
 const word=i=>b[i]*256+b[i+1]
 let frame=false
 for(let i=2;i+8<b.length;){
  if(b[i++]!==255)return false
  const marker=b[i++],size=word(i)
  if(size<2||i+size>=b.length)return false
  if(marker===192||marker===194){
   const h=word(i+3),w=word(i+5)
   frame=w>=300&&h>=200&&w<=4096&&h<=4096
  }
  if(marker===218)return frame
  i+=size
 }
 return false
}

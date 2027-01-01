// Verify the standard OpenSSH ssh-keygen -Y sign envelope with Web Crypto.
const encoder=new TextEncoder()
const bytes=s=>encoder.encode(s)
const raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const b64=b=>btoa(String.fromCharCode(...b))
const concat=(...parts)=>{
 const out=new Uint8Array(parts.reduce((n,b)=>n+b.length,0))
 let offset=0
 for(const part of parts){out.set(part,offset);offset+=part.length}
 return out
}
const field=b=>concat(Uint8Array.of(0,0,b.length>>8,b.length&255),b)
function reader(b){
 let i=0
 const take=n=>{
  if(n>b.length-i)throw Error('Invalid length')
  i+=n
  return b.subarray(i-n,i)
 }
 const word=()=>new DataView(take(4).buffer,b.byteOffset+i-4,4).getUint32(0)
 const value=()=>take(word())
 return {take,word,value,text:()=>new TextDecoder().decode(value()),end:()=>i===b.length}
}
export const namespace='world.moulik.dev'
export const message=(op,time,nonce,body)=>bytes([namespace,op,time,nonce,body].join('\n'))
export async function verify(signature,data){
 try{
  if(!signature||signature.length>4096)return
  const r=reader(raw(signature))
  if(b64(r.take(6))!==b64(bytes('SSHSIG'))||r.word()!==1)return
  const blob=r.value(),key=reader(blob),type=key.text()
  if(r.text()!==namespace||r.value().length||r.text()!=='sha512')return
  const sig=reader(r.value()),algorithm=sig.text(),value=sig.value()
  if(!r.end()||!sig.end())return
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-512',data))
  const signed=concat(bytes('SSHSIG'),field(bytes(namespace)),field(bytes('')),field(bytes('sha512')),field(digest))
  let pub
  if(type==='ssh-ed25519'&&algorithm===type){
   pub=await crypto.subtle.importKey('raw',key.value(),'Ed25519',false,['verify'])
  }else if(type==='ssh-rsa'&&['rsa-sha2-512','rsa-sha2-256'].includes(algorithm)){
   const integer=()=>{const v=key.value();return b64(v[0]===0?v.subarray(1):v).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
   const e=integer(),n=integer()
   pub=await crypto.subtle.importKey('jwk',{kty:'RSA',e,n},{name:'RSASSA-PKCS1-v1_5',hash:'SHA-'+algorithm.slice(-3)},false,['verify'])
  }else return
  if(key.end()&&await crypto.subtle.verify(pub.algorithm.name,pub,value,signed))return b64(blob)
 }catch{return}
}

export function authorize(state,proof,now=Date.now()){
 const roster=state.roster
 // Check the list before the key, so the reply is the same for every key.
 if(!(roster?.until>now))throw Object.assign(Error('The board’s collaborator list has expired, so it cannot check any key. Retry after the host refreshes the list'),{status:403})
 const actor=roster.keys.find(k=>k.key===proof.key)?.id
 if(!actor||Math.abs(proof.time-now)>90000)
  throw Object.assign(Error('A current GitHub repository collaborator key is required'),{status:403})
 const seen=state.used??={}
 for(const [n,end] of Object.entries(seen))if(end<now)delete seen[n]
 if(seen[proof.nonce])throw Object.assign(Error('Request already used'),{status:409})
 seen[proof.nonce]=proof.time+90000
 return actor
}

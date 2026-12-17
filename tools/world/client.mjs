import {sign} from './sign.mjs'
import {fetchBoard} from './network.mjs'
import {readFileSync} from 'node:fs'
export function connect(url='https://world.moulik.dev',keyFile){
 const {origin,hostname,protocol}=new URL(url)
 const tailnet=/^100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+$/.test(hostname)
 if(protocol!=='https:'&&!(protocol==='http:'&&(['localhost','127.0.0.1'].includes(hostname)||(!keyFile&&tailnet))))throw Error('Use HTTPS, localhost or a Tailscale worker address')
 const headers={'content-type':'application/json'}
 if(keyFile)headers.authorization='Bearer '+readFileSync(keyFile,'utf8').trim()
 return async (op,payload={})=>{
  const read=op==='board'
  const body=read?undefined:JSON.stringify(payload)
  const proof=read||keyFile?{}:sign(op,body)
  const response=await fetchBoard(origin+(read?'/board.json':'/v1/'+op),{
   method:read?'GET':'POST',headers:{...headers,...proof},redirect:'error',signal:AbortSignal.timeout(12000),
   body
  })
  if(!response.ok){
   const message=(await response.json().catch(()=>({}))).error
   throw Object.assign(Error(message||'Board returned HTTP '+response.status),{status:response.status})
  }
  return response.json()
 }
}

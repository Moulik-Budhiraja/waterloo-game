import type {Messaging} from './index.ts'
import {text} from './channels.ts'

export type Attachment={kind:'photo'|'location',key:string,grant:string}
export function validAttachment(v:Attachment){
  return !!v&&['photo','location'].includes(v.kind)&&text(v.key)&&text(v.grant)&&Object.keys(v).length===3
}
export type Consumer={
  grant:(actor:string,ref?:Attachment)=>boolean
  waypoint?:(actor:string,ref:Attachment)=>void
  pushPreview?:(actor:string,id:number,preview?:string)=>void
  locked?:()=>boolean
  quiet?:()=>boolean
  changed?:(actor:string,plan:ReturnType<Messaging['plan']>)=>void
  open?:()=>void
}
export type ConsumerName='personal-agenda'|'phone-messages-app'|'media'|'location'|'notification-system'

// The device supplies the authenticated principal. Recheck each capability on
// use so a previously returned card or a stale callback has no authority.
export function consumers(){
  const clients=new Map<ConsumerName,Map<string,Consumer>>()
  function client(name:ConsumerName,a:string){
    const c=clients.get(name)?.get(a)
    return c?.grant(a)?c:undefined
  }
  function permits(a:string,v:Attachment){
    return validAttachment(v)&&!!client(v.kind==='photo'?'media':'location',a)?.grant(a,{...v})
  }
  function attach(name:ConsumerName,a:string,adapter:Consumer){
    let map=clients.get(name)
    if(!map)clients.set(name,map=new Map())
    if(map.has(a))throw Error('Already attached')
    map.set(a,adapter)
    return ()=>{if(map.get(a)===adapter)map.delete(a)}
  }
  function waypoint(a:string,ref:Attachment){
    if(ref.kind!=='location'||!permits(a,ref))return false
    const c=client('location',a)
    if(!c?.waypoint)return false
    c.waypoint(a,{...ref});return true
  }
  function pushPreview(a:string,id:number,body:string,ref?:Attachment){
    const c=client('notification-system',a)
    if(!c?.pushPreview||c.quiet?.())return
    c.pushPreview(a,id,c.locked?.()||ref&&!permits(a,ref)?undefined:body)
  }
  return {client,pushPreview,permits,waypoint,attach,active:()=>clients.size>0,stop:()=>clients.clear()}
}

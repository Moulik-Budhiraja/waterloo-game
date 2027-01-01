// The queue and its current Git ref advance in the same SQLite transaction.
// Only the short tail since the last successful GitHub push needs hosting.
import {leaseMs} from './policy.mjs'
const sha=s=>typeof s==='string'&&/^[0-9a-f]{40}$/.test(s)
function check(ok,message,status=409){
 if(!ok)throw Object.assign(Error(message),{status})
}
const partKey=(key,n)=>'pack:'+key+':'+n
export function revisionOp(state,op,p,admin,actor,store){
 const w=state.world
 if(op==='bootstrap'){
  check(admin&&sha(p.head)&&!w,'World already initialized or invalid revision')
  state.world={head:p.head,mirror:p.head,tail:[]}
  for(const t of state.tasks)if(t.stage==='Pending'&&t.pool==='host'&&/^system-/.test(t.id))t.pool='any'
  return {head:p.head}
 }
 if(!['revision','checkpoint','upload','download','upstream'].includes(op))return
 check(w,'Shared Git history has not been initialized')
 if(op==='revision')return w
 if(op==='upstream'){
  check(admin&&w.head===p.base&&sha(p.head),'World changed')
  w.head=w.mirror=p.head
  w.tail=[]
  return {head:w.head}
 }
 if(op==='checkpoint'){
  const i=w.tail.findIndex(r=>r.head===p.head)
  check(admin&&w.mirror===p.base&&(i>=0||p.head===w.mirror),'Checkpoint changed')
  w.tail.splice(0,i+1)
  w.mirror=p.head
  return {mirror:w.mirror}
 }
 const {id,token,base,head,part,count,data}=p
 check(sha(head)&&Number.isInteger(part)&&part>=0,'Invalid Git pack part',400)
 if(op==='download'){
  const pack=w.tail.find(r=>r.head===head)
  check(pack&&part<pack.count,'Checkpoint changed')
  const row=store.get(partKey(pack.key,part))
  check(row,'Missing Git pack part')
  return {data:new TextDecoder().decode(row.bytes)}
 }
 const lease=state.tasks.find(t=>t.id===id)?.lease
 check(lease?.base&&lease.token===token&&lease.admin===admin&&lease.actor===actor&&lease.expires>Date.now(),'Invalid or expired claim')
 check(w.head===base,'World changed')
 check(head!==base&&Number.isInteger(count)&&count>0&&count<=256&&part<count&&
  typeof data==='string'&&data.length<=524288&&data.length>0&&data.length%4===0&&
  !/[^a-zA-Z0-9+/=]/.test(data)&&(part||data.startsWith('UEFDSw')),'Invalid Git pack',400)
 if(!part)lease.upload={base,head,count,key:crypto.randomUUID(),received:0}
 const u=lease.upload
 check(u&&u.head===head&&u.base===base&&u.count===count&&u.received===part,'Unexpected Git pack part')
 store.put(partKey(u.key,part),head,new TextEncoder().encode(data),false)
 // A large change can take longer to send than the time left on its claim.
 lease.expires=Math.min(Date.now()+leaseMs,lease.deadline)
 return {received:++u.received}
}
export function advance(w,t,p,required){
 check(p.base===w.head,'World changed')
 if(!p.head){
  check(!required,'Submit the changed game files from the synchronized source folder',409)
  return
 }
 const u=t.lease.upload
 check(u&&u.base===w.head&&u.head===p.head&&u.received===u.count,'Incomplete Git upload')
 w.tail.push({base:u.base,head:u.head,key:u.key,count:u.count})
 t.revision=w.head=u.head
}
// Collect superseded uploads, abandoned claims and mirrored packs after a claim or checkpoint changes.
export function collect(state,store){
 if(!state.world||!store?.packs)return
 const keep=new Set([...state.world.tail.map(r=>r.key),...state.tasks.map(t=>t.lease?.upload?.key)])
 for(const {id} of store.packs())if(!keep.has(id.split(':')[1]))store.remove(id)
}

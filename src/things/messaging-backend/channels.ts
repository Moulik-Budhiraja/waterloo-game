export const text=(s:unknown):s is string=>typeof s==='string'&&!!s.trim()
export const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
export const distinct=(ids:string[])=>Array.isArray(ids)&&ids.every(text)&&new Set(ids).size===ids.length
const kinds=['match','class','team','household','floor','staff','workplace','neighbourhood'] as const
export type Rights={id:string,read:boolean,post:boolean,enrolled:boolean,start?:number,end?:number}
export type Roster={owner:string,kind:typeof kinds[number],key:string,label:string,revision:number,members:Rights[],closed?:boolean}
export type Channel=Omit<Roster,'members'>&{members:(Rights&{interval:number,left?:boolean})[],sequence:number}
export const channelKey=(g:Pick<Roster,'kind'|'owner'|'key'>)=>JSON.stringify([g.kind,g.owner,g.key])
export function validRoster(g:Roster){
  return g&&kinds.includes(g.kind)&&[g.owner,g.key,g.label].every(text)&&natural(g.revision)&&g.revision>0&&
    (g.closed===undefined||typeof g.closed==='boolean')&&Array.isArray(g.members)&&
    (g.kind!=='match'||g.owner==='dating-and-romance'&&g.members.length===2&&
      g.members.every(m=>m?.read&&m.post&&m.enrolled&&m.start===undefined&&m.end===undefined))&&
    g.members.every(m=>m&&[m.read,m.post,m.enrolled].every(b=>typeof b==='boolean')&&natural(m.start??0)&&
      natural(m.end??1)&&(m.end??Infinity)>(m.start??0))&&distinct(g.members.map(m=>m.id))
}
export const assigned=(m:Rights,t:number)=>(m.start??0)<=t&&t<(m.end??Infinity)
const indexes=new WeakMap<Channel,Map<string,Channel['members'][number]>>()
export function member(g:Channel|undefined,id:string,t:number){
  if(!g||g.closed)return
  let index=indexes.get(g)
  if(!index){index=new Map(g.members.map(m=>[m.id,m]));indexes.set(g,index)}
  const m=index.get(id)
  if(m&&m.enrolled&&!m.left&&assigned(m,t))return m
}
// Never transfer a capability to a replacement assignment, even if the
// principal and the display label are identical. Unrelated changes are safe.
export function renew(batch:Roster,old?:Channel):Channel{
  const prior=new Map(old?.members.map(m=>[m.id,m]))
  let sequence=old?.sequence??0
  const members=batch.members.map(({id,read,post,enrolled,start,end})=>{
    const prev=prior.get(id)
    const same=prev&&prev.start===start&&prev.end===end&&prev.read===read&&prev.post===post
    const stay=same&&prev.enrolled===enrolled
    return {id,read,post,enrolled,...(start!==undefined?{start}:{}),...(end!==undefined?{end}:{}),
      ...(same&&prev.left?{left:true}:{}),interval:stay?prev.interval:++sequence}
  })
  const {owner,kind,key,label,revision,closed}=batch
  return {owner,kind,key,label,revision,members,sequence,...(closed?{closed}: {})}
}
export function validChannel(g:Channel){
  return validRoster(g)&&natural(g.sequence)&&new Set(g.members.map(m=>m.interval)).size===g.members.length&&
    g.members.every(m=>natural(m.interval)&&m.interval>0&&m.interval<=g.sequence&&(m.left===undefined||m.left===true))
}

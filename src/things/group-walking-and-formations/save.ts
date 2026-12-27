import type {Manifest,Party} from './index.ts'
import {exchanges} from './conversation.ts'

export function detached<T>(value:T):T{return JSON.parse(JSON.stringify(value))}

export function cursor(p:Party){
  const c=p.conversation,t=p.transfer
  const manifest:Manifest={...p.manifest,leader:p.leader,members:p.members.map(w=>({
    ...p.manifest.members.find(m=>m.id===w.id)!,s:w.s,r:w.r,phase:w.g.phase,talk:w.talk,hands:w.hands,carry:w.carry
  }))}
  return detached({id:p.id,manifest,revision:p.revision,time:p.time,tick:p.tick,join:p.join,state:p.state,
    clearTime:p.clearTime,waiting:p.waiting,cancelled:p.cancelled,stationary:p.stationary,lastProgress:p.lastProgress,
    draws:p.draws,conversation:{ordinal:c.ordinal,next:c.next,serial:c.serial},
    cursors:p.members.map(w=>({slot:w.slot,lag:w.lag,branch:w.branch,held:w.held,cleared:w.cleared,
      gate:w.handle?.occupied,support:p.track.at(w.s).edge.support,x:w.g.x,y:w.g.y,z:w.g.z,a:w.g.a,moving:w.g.moving})),
    grips:p.pairs.map(pair=>({a:pair.a.id,b:pair.b.id,linked:pair.phase==='linked',tested:pair.tested,
      retry:pair.retry,began:pair.began,departing:pair.departing})),
    carry:t?.loaded?{a:t.a.id,b:t.b.id,yaw:t.yaw,pending:t.pending||t.phase==='lower'}:undefined,
    tour:p.tour&&{progress:p.tour.progress,phase:p.tour.phase,angle:p.tour.angle,age:p.tour.age,from:p.tour.from,toes:p.tour.toes}})
}
export type Cursor=ReturnType<typeof cursor>
export type Save={serial:number,world:number,parties:Cursor[],receipts:{id:string,payload:string,generation:number,reason?:string}[],
  aliases:[string,number][],departures:string[],sizeOrdinals:[string,number][]}
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
const text=(s:string)=>typeof s==='string'&&s.length>0
const pose=(p:Manifest['start'])=>Number.isFinite(p.x)&&Number.isFinite(p.z)&&text(p.support)
function valid(m:Manifest){
  const ids=new Set(m.members.map(w=>w.id))
  return Object.hasOwn(exchanges,m.topic)&&text(m.evidence)&&Number.isFinite(m.departure)&&pose(m.start)&&pose(m.goal)&&
    (!m.via||m.via.every(pose))&&ids.size===m.members.length&&ids.size>=1&&ids.size<=(m.topic==='tour'&&m.booking?7:6)&&
    (!m.leader||ids.has(m.leader))&&new Set(m.members.map(w=>w.city)).size===ids.size&&m.members.every(w=>
      text(w.id)&&w.id!=='player'&&Number.isSafeInteger(w.city)&&w.walk===true&&w.available===true&&typeof w.talk==='boolean'&&
      (!w.dependentOn||w.dependentOn!==w.id&&ids.has(w.dependentOn))&&w.profile.mode==='walk'&&
      [w.s,w.r,w.phase??0,w.profile.radius??.3,w.profile.pace??1.33].every(Number.isFinite)&&
      (w.profile.radius??.3)>0&&(w.profile.pace??1.33)>=0)
}
export function accepts(data:unknown):data is Save{
  try{
    const d=data as Save,keys=new Set<string>(),seen=new Set<string>(),cities=new Set<number>(),receipts=new Map<string,Manifest>()
    if(!natural(d.serial)||!Number.isSafeInteger(d.world)||!Array.isArray(d.receipts)||!Array.isArray(d.parties)||
      !Array.isArray(d.sizeOrdinals)||!d.sizeOrdinals.every(([k,n])=>text(k)&&natural(n))||
      new Map(d.sizeOrdinals).size!==d.sizeOrdinals.length||
      !Array.isArray(d.departures)||!d.departures.every(text)||!Array.isArray(d.aliases)||
      !d.aliases.every(([id,n])=>text(id)&&natural(n))||new Set(d.aliases.map(([id])=>id)).size!==d.aliases.length||
      new Set(d.aliases.map(([,n])=>n)).size!==d.aliases.length)return false
    for(const r of d.receipts){
      const [owner,n]=JSON.parse(r.id),m=JSON.parse(r.payload)
      if(!text(owner)||!natural(n)||!n||JSON.stringify([owner,n])!==r.id||!natural(r.generation)||!r.generation||
        r.generation>d.serial||keys.has(r.id)||!valid(m)||m.members.length===1&&!owner.startsWith('dismiss/')||r.reason!==undefined&&typeof r.reason!=='string')return false
      keys.add(r.id)
      if(r.reason===undefined)receipts.set(r.id,m)
    }
    for(const p of d.parties){
      const m=p.manifest,original=receipts.get(p.id)
      if(!original||!valid(m)||!Array.isArray(p.grips)||!Array.isArray(p.cursors)||
        typeof p.cancelled!=='string'||typeof p.waiting!=='boolean'||
        p.carry&&(!Number.isFinite(p.carry.yaw)||typeof p.carry.pending!=='boolean'||
          !m.members.some(w=>w.id===p.carry!.b&&w.dependentOn===p.carry!.a))||
        p.tour&&(!m.booking||![p.tour.progress,p.tour.angle,p.tour.age,p.tour.from,p.tour.toes].every(Number.isFinite)||
          p.tour.progress<0||p.tour.progress>2.001||!['ready','turn','back','return','waiting','done','handover'].includes(p.tour.phase))||
        !p.grips.every(g=>typeof g.linked==='boolean'&&typeof g.tested==='boolean'&&Number.isFinite(g.began))||
        p.cursors.filter(w=>w.gate).length>1||!natural(p.revision)||!p.revision||!natural(p.tick)||!Number.isFinite(p.time)||p.time<0||
        !['moving','yielding','regrouping','crossing','suspended','assembling'].includes(p.state)||
        ![p.clearTime,p.stationary,p.lastProgress,p.join??0,p.conversation.next].every(Number.isFinite)||
        ![p.draws.speech,p.draws.hands,p.draws.carry,p.conversation.ordinal,p.conversation.serial].every(natural)||
        m.members.length!==p.cursors.length)return false
      receipts.delete(p.id)
      for(const [i,w] of m.members.entries()){
        const v=p.cursors[i]
        if(!original.members.some(x=>x.id===w.id&&x.city===w.city)||seen.has(w.id)||cities.has(w.city)||
          !text(v.support)||typeof v.held!=='boolean'||typeof v.cleared!=='boolean'||
          v.gate!==undefined&&(!text(v.gate)||v.cleared)||![v.x,v.y,v.z,v.a,v.moving,v.lag,v.slot.r,v.slot.back].every(Number.isFinite)||!natural(v.slot.row))return false
        seen.add(w.id);cities.add(w.city)
      }
      for(const pair of [...p.grips,...p.carry?[p.carry]:[]]){
        if(pair.a===pair.b||![pair.a,pair.b].every(id=>m.members.some(w=>w.id===id)))return false
      }
    }
    return !receipts.size
  }catch{return false}
}

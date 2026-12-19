// Offline only. One synchronous operation models a serialized board transaction.
// No filesystem probe, network, dispatcher or worker.
import {isDeepStrictEqual} from 'node:util'
import {apply} from '../../queue.mjs'
import {offers,lane} from '../../t3.mjs'
import {limit} from '../../policy.mjs'

const cycle=['repair','audit','expand','new','repair','audit','expand','expand']
export const ttl=60_000
const MiB=2**20
// Illustrative envelopes, not measured peak requirements.
export const job=256*MiB, release=1024*MiB, writes=128*MiB
export const space=n=>release+writes+n*job

function select(view,holds,count,full,turn){
 // Project outstanding promises into the existing deficit and repair pickers.
 for(const {offer} of holds){
  const row=view.tasks.find(t=>t.id===offer.id)
  row.ready=false
  row.stage='Running'
  if(lane(row)==='repair')view.repairTurn++
 }
 if(full)return offers(view,true,count)
 const batch=[]
 while(batch.length<count){
  const group=cycle[(turn+holds.length+batch.length)%cycle.length]
  // Keep the whole dependency graph. Only mask eligibility in other lanes.
  const filtered=view.tasks.map(t=>t.ready&&lane(t)!==group?{...t,ready:false}:t)
  const [next]=offers({...view,tasks:filtered},true,1)
  const choice=next??offers(view,true,1)[0]
  if(!choice)break
  batch.push(choice)
  const row=view.tasks.find(t=>t.id===choice.id)
  row.ready=false
  row.stage='Running'
  if(lane(row)==='repair')view.repairTurn++
 }
 return batch
}

export function admission(state,{now,read,slots=limit}){
 if(!Number.isSafeInteger(slots)||slots<1||slots>limit)throw Error('Invalid slot ceiling')
 state.disk??={holds:[],turn:0,serial:0,lastSample:-1}
 function transact(request,maxStarts=limit){
  const at=now(),ledger=state.disk
  const view=apply(state,'board',{},true,at)
  const eligible=offer=>offers({...view,tasks:view.tasks.map(t=>
   t.id===offer.id?t:{...t,ready:false})},true,1)[0]
  ledger.holds=ledger.holds.filter(h=>h.until>at&&isDeepStrictEqual(h.offer,eligible(h.offer)))
  let sample
  try{sample=read()}catch{return []}
  // A new sample for this operation, even if the fake clock hasn't moved.
  const checked=now()
  if(!sample||!Number.isSafeInteger(sample.bytes)||sample.bytes<0||
    !Number.isSafeInteger(sample.serial)||sample.serial<=ledger.lastSample||
    !Number.isSafeInteger(sample.at)||sample.at<at||sample.at>checked||checked-at>2000)return []
  ledger.lastSample=sample.serial
  const capacity=Math.min(slots,Math.max(0,Math.floor((sample.bytes-release-writes)/job)))
  const used=view.hostActive+ledger.holds.length
  if(request){
   const i=ledger.holds.findIndex(h=>isDeepStrictEqual(h,request))
   if(i<0)return []
   ledger.holds.splice(i,1)
   if(used>capacity||request.until<=now())return []
   const claims=apply(state,'claim',{worker:'fake',slots,protocol:1,id:request.offer.id},true,now())
   if(claims.length)ledger.turn=(ledger.turn+1)%cycle.length
   return claims
  }
  if(used>=capacity||!Number.isSafeInteger(maxStarts)||maxStarts<1)return []
  const openings=capacity-used
  const full=capacity===limit&&maxStarts>=openings
  const choices=select(view,ledger.holds,Math.min(openings,maxStarts),full,ledger.turn)
  const holds=choices.map(offer=>({offer,serial:++ledger.serial,until:at+ttl}))
  ledger.holds.push(...holds)
  return structuredClone(holds)
 }
 return {reserve:maxStarts=>transact(null,maxStarts),claim:ticket=>ticket?transact(ticket):[]}
}

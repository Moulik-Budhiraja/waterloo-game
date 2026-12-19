import {integer} from '../game-clock/calendar.ts'
import {key} from '../placement-data/decode.ts'
export type Phase='operating'|'restoration'|'suspended'|'retired'|'planned'
export type Operation={place:string,reason:string}&(
  {kind:'phase',phase:Phase}|{kind:'close',zone?:string,end?:number}|{kind:'clear',target:number})
export type RecordEntry={producer:string,serial:number,revision:number,instant:number,operation:Operation}
export type History={changes:RecordEntry[]}
export function canonical(op:Operation):Operation{
  const {place,reason,kind}=op
  if(!key(place)||typeof reason!=='string'||!reason.trim())throw Error('Invalid change')
  if(kind==='phase'&&['operating','restoration','suspended','retired','planned'].includes(op.phase))
    return {place,reason,kind,phase:op.phase}
  if(kind==='close'&&(op.zone===undefined||key(op.zone)))
    return {place,reason,kind,...op.zone&&{zone:op.zone},...op.end!==undefined&&{end:integer(op.end)}}
  if(kind==='clear'&&Number.isSafeInteger(op.target)&&op.target>0)return {place,reason,kind,target:op.target}
  throw Error('Invalid operation')
}
export function accepts(raw:unknown):raw is History{
  try{
    const {changes}=raw as History
    const counts=new Map<string,number>(),cleared=new Set<number>()
    return Array.isArray(changes)&&changes.every(({producer,serial,revision,instant,operation}:RecordEntry,i)=>{
      if(!key(producer)||revision!==i+1||serial!==(counts.get(producer)??0)+1||
        integer(instant)<(changes[i-1]?.instant??0))return false
      counts.set(producer,serial)
      const op=canonical(operation)
      if(producer!==op.place||JSON.stringify(op)!==JSON.stringify(operation))return false
      if(op.kind==='close'&&op.end!==undefined&&op.end<=instant)return false
      if(op.kind==='clear'){
        const original=changes[op.target-1]
        if(op.target>=revision||original?.producer!==producer||original.operation.kind!=='close'||cleared.has(op.target))return false
        cleared.add(op.target)
      }
      return true
    })
  }catch{return false}
}

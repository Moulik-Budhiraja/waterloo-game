import type {Bus} from './graph.ts'

export type Role='danger'|'addressed'|'player'|'programme'|'environment'|'ordinary'|'background'
export type Span=Readonly<{phrase?:string,occurrence:number,revision:number,active:boolean,next?:number}>
export type Spoken={
  // Absolute audio deadline. The owner maps its programme position onto this clock.
  read(time:number,sequence:number):Span|undefined
  subscribe(changed:()=>void):()=>void
}
export type Recording={assetId:string,revision:number,category:Bus,lufs:number,broadcast?:boolean}
export type MixInfo=Readonly<{role?:Role,crowd?:boolean,address?:'player'|'public'|'other',
  occurrence?:string,spoken?:Spoken,record?:Readonly<Recording>}>
export type Admitted={owner:string,key:string,bus:Bus,sequence:number,gain:number,mix?:MixInfo}
export type PolicyHooks={
  limit():number
  audit(bus:Bus,info:MixInfo):void
  resolve(time:number,live:Admitted[],reset:boolean):{radio:number,crowd:number,next?:number}
  changed():void
}
export function metadata(m:MixInfo){
  if(!m||typeof m!=='object'||Array.isArray(m)||m.role!==undefined&&!['danger','addressed','player','programme','environment','ordinary','background'].includes(m.role)||
    m.address!==undefined&&!['player','other','public'].includes(m.address)||
    m.crowd!==undefined&&typeof m.crowd!=='boolean'||m.crowd&&(m.address==='player'||m.address==='public'||m.role==='addressed'||m.role==='danger'||m.role==='programme')||
    m.occurrence!==undefined&&(typeof m.occurrence!=='string'||!m.occurrence.trim())||
    m.spoken!==undefined&&(typeof m.spoken?.read!=='function'||typeof m.spoken?.subscribe!=='function'))
    throw RangeError('Invalid source mix metadata')
  return Object.freeze({...m,record:m.record&&Object.freeze({...m.record})})
}

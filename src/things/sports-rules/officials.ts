import type {Grade} from './families.ts'

/** Metres a second, metres and milliseconds. The two speeds belong to the common foul. */
export const bounds={ordinary:1.5,hard:6,sight:30,near:3,whistle:250,shown:350,signal:1250,restart:3000,call:3000,argue:5000,dispute:4000,leave:60000} as const
/** One contact, judged by how fast the offender alone was moving towards the victim. `set` is a victim who had the place first. */
export type Contact=Readonly<{by:string,against:string,at:number,speed:number,shooting:boolean,set:boolean,points?:number}>
export function grade({speed,shooting,set}:Pick<Contact,'speed'|'shooting'|'set'>):Grade|null{
  return speed<bounds.ordinary?null:speed>bounds.hard?'hard':shooting||set?'common':null
}

/** An official as they stand at the contact: metres from it, and whether anybody or a wall is on the line. */
export type Official=Readonly<{id:string,skill:number,metres:number,clear:boolean}>
/** Only the nearest official judges, and one with a clear line comes first. */
export function judge(real:boolean,officials:readonly Official[],rng:()=>number,home=false){
  const seen=officials.filter(o=>o.metres<=bounds.sight),pool=seen.some(o=>o.clear)?seen.filter(o=>o.clear):seen
  const one=pool.reduce<Official|undefined>((m,o)=>!m||o.metres<m.metres?o:m,undefined)
  if(!one)return {by:null,called:false}
  const chance=real?(.68+.3*one.skill/100-(home?.03:0))*(one.clear?1:.6):.02*(1-one.skill/100)
  return {by:one.id,called:rng()<chance}
}
export const callsIt=(resolve:number)=>.8-.5*resolve
export const accepts=(real:boolean,resolve:number)=>real?.9-.4*resolve:.1

export const grief={wrong:.35,missed:.25,right:.1,trailing:.1,most:1.6,fade:.1/60000} as const
export const patience=(resolve:number)=>.4+.5*resolve
/** 0 is calm, 1 argues, 2 gets a technical foul and 3 is sent off. */
export function stage(grievance:number,resolve:number){
  // Sums of tenths fall a hair short of the line they should meet.
  const over=grievance-patience(resolve)+1e-9
  return over<0?0:over<.3?1:over<.6?2:3
}
/** What a match remembers about its people's tempers. Plain JSON, because it is saved with the match. */
export type Temper={at:number,grievance:Record<string,number>,stage:Record<string,number>
  /** How many times somebody has been heard by an official, and who was told that only captains may speak. */
  heard:Record<string,number>,told:string[],trailed:string[]
  /** Somebody sent off who has not left yet. */
  leaving:{person:string,until:number}|null}
export const calm=():Temper=>({at:0,grievance:{},stage:{},heard:{},told:[],trailed:[],leaving:null})
export function add(t:Temper,person:string,by:number){
  t.grievance[person]=Math.min(grief.most,(t.grievance[person]??0)+by)
}
export function fade(t:Temper,at:number){
  const by=Math.max(0,at-t.at)*grief.fade
  t.at=at
  for(const id in t.grievance){
    t.grievance[id]-=by
    if(t.grievance[id]<=0)delete t.grievance[id]
  }
}
export function validTemper(v:unknown){
  const o=v as Temper,row=(x:unknown)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.values(x).every(n=>Number.isFinite(n)&&(n as number)>=0)
  const list=(x:unknown)=>Array.isArray(x)&&x.length<=60&&x.every(p=>typeof p==='string')
  return !!o&&typeof o==='object'&&Object.keys(o).length===7&&Number.isFinite(o.at)&&row(o.grievance)&&row(o.stage)&&row(o.heard)&&list(o.told)&&list(o.trailed)&&
    (o.leaving===null||!!o.leaving&&typeof o.leaving.person==='string'&&Number.isFinite(o.leaving.until))
}

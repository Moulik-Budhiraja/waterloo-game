import {clamp,random} from '../../geo.ts'
import {seed,type Residents} from '../resident-model/index.ts'
import {varsityRosters} from './rosters.ts'
import {rulesets} from './rulesets.ts'
import {varsityRules} from './teams.ts'

export type SkillKey=`sport/${string}`
/** The varsity team somebody is on, resident or visitor. */
export function athleteOf(id:string){
  const [,team,key]=id.startsWith('guest/')?id.split('/'):['',...teamOf.get(id)??[]]
  return team&&key&&(sportOf(key)||key)?{team,key,sport:sportOf(key)??key}:null
}
const sportOf=(key:string)=>rulesets.find(r=>r.id===varsityRules[key])?.sport
const teamOf=new Map(Object.entries(varsityRosters).flatMap(([k,ids])=>ids.map(id=>[id,k.split('/')] as const)))
/** What a resident is born and trained to, before anything has been practised. */
export function talent(id:string,key:SkillKey,age:number,varsity=false){
  const u=random(seed(id+'/'+key))()
  const grown=varsity?75+20*u:15+50*u**1.5
  const aged=Math.max(5,grown-.4*Math.max(0,age-40))
  return age<13?aged*.6:aged
}
/** A practised or taught value kept with the resident wins over the seeded one. The player is average at everything. */
export function skillOf(residents:Pick<Residents,'get'>,id:string,key:SkillKey){
  if(id==='player')return 50
  // Guests are the visiting players of varsity teams, who have no resident row.
  if(id.startsWith('guest/'))return talent(id,key,22,true)
  const p=residents.get(id)
  const kept=(p as {values?:Record<string,unknown>}|undefined)?.values?.[JSON.stringify(['skill',key])]
  return typeof kept==='number'&&Number.isFinite(kept)?clamp(kept,0,100):talent(id,key,p?.age??25,key==='sport/pace'||key==='sport/'+athleteOf(id)?.sport?!!athleteOf(id):false)
}
export const topSpeed=(pace:number)=>4.2+.03*pace

/** Metres from the rim at which a shot stops being a layup, and the arc. */
export const layup=1.8,arc=6.749
/** 1 with a defender within arm's length, 0 with nobody inside two metres. */
export const contest=(metres:number)=>clamp((2-metres)/1.2,0,1)
export function chance(from:number,skill:number,defence=0,metres=Infinity){
  const base=from<=layup?.6:from<=arc?.4:.3
  return clamp(base+.003*(skill-50)-contest(metres)*(.06+.0018*defence),.03,.97)
}
export const freeThrow=(skill:number)=>clamp(.65+.003*(skill-50),.03,.97)

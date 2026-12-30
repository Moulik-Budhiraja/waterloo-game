import {random} from '../../geo.ts'
import {bucket,hash} from '../material-library/catalog.ts'
import {appearance} from './catalogue.ts'
import {plan,type Assignment} from './stock.ts'
import type {HomeStorage,Context} from './index.ts'

type Role='study'|'reader'|'display'|'play'|'book'|'media'|'dining'|'storage'|'entry'
export type Demand={
 city:string,unit:string,slot:string,household:string,beneficiary:string,role:Role,seed:number,
 occupied:boolean,authorized:boolean,mandatory?:boolean,existing?:string,supplied?:string,
 separate?:boolean,year?:number,formal?:boolean,colonial?:boolean,age?:number,month?:number,
 compact?:boolean,tub?:boolean,hobby?:boolean,draw?:number,lost?:string[]
}
export function choices(d:Demand,n:number){
 switch(d.role){
 case 'study':return ['study']
 case 'reader':return ['tall','short']
 case 'display':return ['display']
 case 'play':return (d.age??Infinity)<13?['low']:[]
 case 'book':return n<.5?['tall','short','cube']:n<.75?['short','tall','cube']:['cube','tall','short']
 case 'media':return d.compact?['bench']:n<.75?['console','wall']:['wall','console']
 case 'dining':return d.formal||d.colonial||(d.separate&&(d.year??Infinity)<=1960)?['china','narrow']:[]
 case 'storage':return d.tub?['deep','tub']:['wire','deep']
 case 'entry':return d.month==null?[]:d.month>=11||d.month<=3?['boot']:['shoe','boot']
 }
}
export function style(edge:number,finish:number,wear:number){
 return {...appearance(edge,finish),wear:bucket(wear)}
}
export function stockFor(model:string,d?:Demand):Assignment{
 switch(model){
 case 'study':return 'student'
 case 'tall':case 'short':return d?.role==='book'?'common':'reader'
 case 'cube':return d?'common':'games'
 case 'console':case 'wall':case 'bench':return 'media'
 case 'china':case 'narrow':return 'dining'
 case 'deep':case 'tub':return !d||d.hobby?'hobby':'storage'
 default:return 'vacant'
 }
}
// Physical slots survive lease changes. Existing inventory always wins over inference.
export function programme(service:ReturnType<typeof HomeStorage>,rows:Demand[],context:(d:Demand,model:string)=>Context|undefined){
 const slots=new Map<string,Demand>()
 for(const d of rows){
  const key=JSON.stringify([d.city,d.unit,d.slot])
  const prev=slots.get(key)
  if(prev&&JSON.stringify(prev)!==JSON.stringify(d))throw Error('Conflicting lease data '+key)
  slots.set(key,d)
 }
 return [...slots.keys()].sort().map(key=>{
  const d=slots.get(key)!
  const reject=(reason:string)=>({key,reason,failed:!!d.mandatory&&reason!=='no demand'})
  if(d.existing)return {key,existing:d.existing}
  if(!d.occupied)return reject('no demand')
  if(!d.authorized||!d.beneficiary||!d.household)return reject('missing rights')
  const draw=(purpose:string)=>random(hash(d.seed,1,key,d.household,d.beneficiary,d.role,purpose))()
  const models=d.supplied?[d.supplied]:choices(d,d.draw??draw('model'))
  if(!models.length)return reject('no demand')
  const look=style(draw('edge'),draw('finish'),Math.floor(draw('wear')*100))
  const reasons:string[]=[]
  for(const model of models){
   const ctx=context(d,model),def=service.get(model,look.variant)
   if(!ctx||!def){reasons.push(model+' unavailable');continue}
   const fit=service.candidate(model,ctx)
   if(!fit.ok){reasons.push(model+' '+fit.reason);continue}
   const goods=plan(def,stockFor(model,d),Math.floor(draw('stock')*4))
    .filter(g=>!d.lost?.includes(g.key)).map(g=>({...g,id:key+'/'+g.key}))
   return {key,role:d.role,model,look,size:def.data.size,goods,cause:d.supplied?'supplied':d.role}
  }
  return reject(reasons.join(', '))
 })
}

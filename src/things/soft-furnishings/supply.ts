import {random} from '../../geo.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'
import {fixed,type Treatment} from './opening.ts'
import type {Model} from './catalogue.ts'

type Stock=Treatment|Model
type Source='saved'|'evidence'|'supplied'|'programme'|'inferred'
type Choice={source:Source,date:string,stock:Stock|'blind'|null,pattern?:number,fraction?:number}
export type Slot={
 key:string,city:string,room:string,beneficiary:string,seed:number,
 use:'opening'|'bedroom'|'living'|'couch'|'chair'|'throw'|'insert',
 student?:boolean,latestYear?:number,public?:boolean,choices?:Choice[],
 // The layout owner returns free rectangles and spare supports in local millimetres.
 spaces:{key:string,x:number,z:number,width:number,length:number}[],
 fits:(model:Stock,support:string,turned:boolean)=>boolean
}
type Draw=(slot:Slot,purpose:string)=>number
function draw(s:Slot,purpose:string){
 let h=s.seed
 for(const c of JSON.stringify([s.beneficiary,s.room,purpose==='ground'?'':[s.use,s.key],purpose]))
  h=Math.imul(h^c.charCodeAt(0),16777619)
 return random(h)()
}
const rank:Source[]=['saved','evidence','supplied','programme','inferred']
const hardware:Treatment[]=['lined','vertical','venetian','roller']
function treatment(s:Slot,b:number):Treatment|null{
 if(b>=95)return null
 if(s.student&&b<12)return b<8?'flag':'foil'
 if(!s.student&&s.latestYear!==undefined&&s.latestYear<=1960)
  return b<35?'lace':b<55?'lined':b<65?'vertical':b<85?'venetian':'roller'
 return hardware[b<30?0:b<45?1:b<70?2:3]
}
export type Allocation={id:string,city:string,room:string,beneficiary:string,support:string,turned:boolean,
 model:Stock,pattern:number,wear:string,fraction:number,source:Source,date:string}
export function joinSlots(input:readonly Slot[],uniform:Draw=draw){
 const records:Allocation[]=[],exceptions:{key:string,city:string,reason:string}[]=[]
 const slots=new Map<string,Slot>()
 for(const s of input){
  const prior=slots.get(s.key)
  slots.set(s.key,prior?{...prior,choices:[...prior.choices??[],...s.choices??[]]}:s)
 }
 const used=new Set<string>()
 for(const [key,s] of [...slots].sort(([a],[b])=>a.localeCompare(b))){
  const reject=(reason:string)=>exceptions.push({key,city:s.city,reason})
  const pick=(p:string,n=100)=>{
   const u=uniform(s,p)
   if(!(u>=0&&u<1))throw Error('Invalid furnishing draw')
   return Math.floor(n*u)
  }
  const choice=s.choices?.slice().sort((a,b)=>rank.indexOf(a.source)-rank.indexOf(b.source)||
   b.date.localeCompare(a.date)||JSON.stringify(a).localeCompare(JSON.stringify(b)))[0]
  if(choice?.stock===null){reject('empty');continue}
  if(!choice&&(s.public||s.use==='insert')){reject('missing');continue}
  const b=pick('presence'),rug=s.use==='living'||s.use==='bedroom'
  const places=s.spaces.slice().sort((a,b)=>rug?b.width*b.length-a.width*a.length||a.x-b.x||a.z-b.z||a.width-b.width:a.key.localeCompare(b.key))
  let count=1,options:Stock[]=[]
  if(choice){
   options=choice.stock==='blind'?hardware.slice(1):[choice.stock!]
   if(choice.stock==='blind')options.unshift(...options.splice(pick('blind',3),1))
  }else if(s.use==='opening'){
   const first=treatment(s,b)
   if(first)options=[first,...hardware.filter(k=>k!==first)]
  }else if(rug){
   if(b<(s.use==='living'?60:35))options=['rug-2000','rug-1600','rug-1168','rug-762']
  }else if(s.use==='throw'){
   if(b<40)options=pick('drape')<50?['drape','folded']:['folded']
  }else{
   count=Math.min(s.use==='chair'?1:3,b<25?0:b<60?1:b<90?2:3)
  }
  if(!count||!options.length&&s.use!=='chair'&&s.use!=='couch'){reject('bare');continue}
  for(let i=0;i<count;i++){
   const id=JSON.stringify([key,i]),models=options.length?options:[pick('shape'+i,2)?'cushion-500':'cushion-420'] as Model[]
   let found=false
   search:for(const model of models)for(const p of places){
    const token=JSON.stringify([s.city,s.room,p.key])
    if(used.has(token))continue
    for(const turned of rug?[p.width>p.length,p.width<=p.length]:[false]){
     if(!s.fits(model,p.key,turned))continue
     const f=pick('closure'),w=pick('wear'+i),ground=pick('ground',8)*24
     const design=model==='lace'?pick('lace',2)?21:15:model==='flag'?ground+pick('layout',2)*3:
      model==='foil'?192:model==='vertical'||model==='venetian'?ground:ground+pick('motif'+i,24)
     const fraction=choice?.fraction??(s.use!=='opening'||fixed(model as Treatment)?0:f<30?0:f<70?.5:1)
     const pattern=choice?.pattern??design
     if(!(fraction>=0&&fraction<=1)||!Number.isInteger(pattern)||pattern<0||pattern>192||
      fixed(model as Treatment)&&(!s.student||fraction!==0))continue
     records.push({id,city:s.city,room:s.room,beneficiary:s.beneficiary,support:p.key,turned,model,
      source:choice?.source??'inferred',date:choice?.date??'',pattern,fraction,wear:w<20?'clean':w<85?'used':'worn'})
     used.add(token);found=true;break search
    }
   }
   if(!found)reject('refused')
  }
 }
 return freeze({records,exceptions,duplicates:input.length-slots.size})
}

// Inventory supplies the current physical location even while both rooms are
// unloaded. The selector never writes another copy of that ledger.
export type Location={city:string,room:string,support:string,owner:string,condition:number}
export function census(slots:readonly Slot[],locate:(id:string)=>Location|null|undefined,uniform:Draw=draw){
 const base=joinSlots(slots,uniform)
 const cities=['Waterloo','Kitchener'].map(city=>{
  const local=slots.filter(s=>s.city===city)
  return {city,unique:new Set(local.map(s=>s.key)).size,requests:local.length,
   refused:base.exceptions.filter(s=>s.city===city&&s.reason==='refused').length,
   missing:base.exceptions.filter(s=>s.city===city&&s.reason==='missing').length,
   evidenced:0,inferred:0,moved:0,removed:0}
 })
 const records=base.records.flatMap(record=>{
  const location=locate(record.id)
  const home=cities.find(c=>c.city===record.city)
  if(location===null){if(home)home.removed++;return []}
  const current=cities.find(c=>c.city===(location?.city??record.city))
  if(current){
   if(location&&(location.room!==record.room||location.city!==record.city))current.moved++
   if(record.source==='inferred')current.inferred++
   else current.evidenced++
  }
  return [{...record,...location}]
 })
 return freeze({...base,records,cities})
}

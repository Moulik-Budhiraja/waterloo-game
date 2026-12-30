import {backs,design} from './catalogue.ts'

type Draw=(role:string)=>number
const eras=['early','middle','recent']
const materials=['wood','laminate','glass','folding']
const weights=[[80,15,5,0],[40,35,15,10],[30,40,20,10]]
function pick(options:string[],weights:number[],draw:number){
 const total=weights.reduce((a,b)=>a+b,0)
 if(!total||!(draw>=0&&draw<1))throw Error('Invalid selection')
 let end=0
 return options[weights.findIndex(w=>(end+=w)/total>draw)]
}
export function selection(seats:number,draw:Draw,options:{era?:string,year?:number,formal?:boolean,study?:boolean,compatible?:string[]}={}){
 const year=options.year??2026
 const era=options.era??pick(eras,[20,year>=1970?30:0,year>=2000?50:0],draw('era'))
 const i=eras.indexOf(era)
 if(i<0||year<[-Infinity,1970,2000][i]||![2,4,6].includes(seats))throw Error('Incompatible group')
 const length=options.formal?1800:Math.max(options.study?1200:800,seats*300)
 const names=materials.map(m=>m==='folding'?m:m+'-'+(options.study?'study-':'')+length)
 const allowed=weights[i].map((w,j)=>j===3&&(length!==800)||options.compatible&&!options.compatible.includes(names[j])?0:w)
 const table=pick(names,allowed,draw('table'))
 design(table,era)
 const match=options.formal||!options.study&&draw('matching')<.75
 const chairs:string[]=[],pool:string[]=[]
 for(let j=0;j<seats;j++){
  if(!pool.length)pool.push(...backs)
  const back=match&&j?chairs[0]:pick(pool,pool.map(()=>1),draw('seat-'+j))
  chairs.push(back)
  if(!match||!j)pool.splice(pool.indexOf(back),1)
 }
 return {era,table,chairs}
}

export function occasional(draw:Draw,fits:(name:string,slot:string)=>boolean){
 const slots:string[]=[]
 if(draw('coffee')<.8)slots.push('coffee')
 const ends=Number(pick(['0','1','2'],[20,50,30],draw('ends')))
 for(let i=0;i<ends;i++)slots.push('end-'+i)
 if(draw('console')<.35)slots.push('console')
 return slots.flatMap(slot=>{
  const options=(slot==='coffee'?['glass-round','wood-round','wood-coffee','laminate-coffee']:
   slot==='console'?['wood-console','laminate-console']:['wood-end','laminate-end']).filter(name=>fits(name,slot))
  return options.length?[{slot,name:pick(options,options.map(()=>1),draw(slot+'-model'))}]:[]
 })
}

export type Requirement={id:string,city:string,manager?:string,permitted:boolean,models:string[],era:string}
export function plan(rows:Requirement[]){
 const seen=new Set<string>()
 return [...rows].sort((a,b)=>a.id.localeCompare(b.id)).map(r=>{
  if(!r.id||seen.has(r.id))throw Error('Duplicate requirement')
  seen.add(r.id)
  const status=!r.manager?'missing-provider':!r.permitted?'denied':!r.models.length?'incompatible':'eligible'
  const pieces=status==='eligible'?r.models.map((name,i)=>{
   const {model,size}=design(name,r.era)
   return {key:r.id+'/piece-'+i,model,size}
  }):[]
  return {id:r.id,city:r.city,status,pieces}
 })
}

// Clock is in active milliseconds. Each completion owns just its own staging resources.
export function generations<T extends {dispose():void}>(){
 const active=new Map<string,T>(),pending=new Map<string,{ctrl:AbortController,age:number}>()
 function cancel(id:string){
  const old=pending.get(id)
  pending.delete(id);old?.ctrl.abort()
 }
 function release(id:string){
  cancel(id);active.get(id)?.dispose();active.delete(id)
 }
 return {active,pending,release,
  advance(ms:number){
   if(!(ms>=0&&Number.isFinite(ms)))throw Error('Invalid elapsed time')
   for(const [id,t] of pending)if((t.age+=ms)>=45000)cancel(id)
  },
  async publish(id:string,load:(signal:AbortSignal)=>Promise<T>){
   cancel(id)
   const ticket={ctrl:new AbortController(),age:0},signal=ticket.ctrl.signal
   pending.set(id,ticket)
   try{
    const loaded=load(signal).then(value=>{
     if(signal.aborted){value.dispose();signal.throwIfAborted()}
     return value
    })
    const value=await Promise.race([loaded,new Promise<never>((_,reject)=>{
     const stop=()=>reject(signal.reason)
     if(signal.aborted)stop()
     else signal.addEventListener('abort',stop,{once:true})
    })])
    if(signal.aborted){value.dispose();signal.throwIfAborted()}
    active.get(id)?.dispose();active.set(id,value)
    return value
   }finally{if(pending.get(id)===ticket)pending.delete(id)}
  },
  dispose(){for(const id of new Set([...pending.keys(),...active.keys()]))release(id)}
 }
}

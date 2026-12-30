import {backs,catalogue} from './catalogue.ts'
import {layout,type Request} from './layout.ts'

type Draw=(role:string)=>number
function choose<T>(values:readonly T[],weights:number[],u:number){
 if(!(u>=0&&u<1))throw RangeError('Invalid contents draw')
 const sum=weights.reduce((a,b)=>a+b,0)
 let edge=0
 for(const [i,w] of weights.entries())if(w&&(edge+=w)/sum>u)return values[i]
 throw RangeError('No compatible design')
}
const eras=['early','middle','recent'] as const
const materials=['wood','laminate','glass','folding']
export function selection(draw:Draw,count:number,options:{formal?:boolean,study?:boolean,year?:number,period?:typeof eras[number],allowed?:string[]}={}){
 if(!Number.isSafeInteger(count)||count<0||count>6)throw RangeError('Invalid module size')
 const year=options.year??2026
 const period=options.period??choose(eras,[20,year>=1970?30:0,year>=2000?50:0],draw('era'))
 if((year<2000&&period==='recent')||(year<1970&&period==='middle'))throw RangeError('Future stock')
 const weights=[[80,15,5,0],[40,35,15,10],[30,40,20,10]][eras.indexOf(period)]
 const construction=choose(materials,weights.map((w,i)=>i===3&&(count!==2||options.study)||options.allowed&&!options.allowed.includes(materials[i])?0:w),draw('construction'))
 const match=options.formal||(!options.study&&choose([true,false],[75,25],draw('matching')))
 const chairs:string[]=[],left:string[]=[]
 for(let i=0;i<count;i++){
  if(!left.length)left.push(...backs)
  if(match&&i)chairs.push(chairs[0]);else{
   const name=choose(left,left.map(()=>1),draw('chair-'+i))
   chairs.push(name);left.splice(left.indexOf(name),1)
  }
 }
 return {period,construction,chairs,legs:choose(['tapered','twin'],[1,1],draw('legs')),
  stain:choose(['996D45','70452F','C69A65','49372E'],[1,1,1,1],draw('stain')),
  wear:choose(['clean','used','worn'] as const,[50,35,15],draw('wear'))}
}
// Only fill optional slots not already covered by a supplied programme.
export function occasional(draw:Draw,fits:(role:string,name:string,clearance:number)=>boolean,supplied:readonly string[]=[]){
 const result:{role:string,name:string}[]=[]
 function offer(role:string,pattern:RegExp,clearance:number){
  if(supplied.includes(role))return
  const names=catalogue.filter(m=>m.era==='recent'&&pattern.test(m.name)&&fits(role,m.name,clearance)).map(m=>m.name)
  if(names.length)result.push({role,name:choose(names,names.map(()=>1),draw(role+'-design'))})
 }
 if(choose([true,false],[8,2],draw('coffee')))offer('coffee',/-(coffee|round)$/,450)
 const ends=choose([0,1,2],[2,5,3],draw('ends'))
 for(let i=0;i<ends;i++)offer('end-'+i,/-end$/,100)
 if(choose([true,false],[35,65],draw('console')))offer('console',/-console$/,20)
 return result
}
export type Requirement={id:string,city:string,request:Request,manager?:string,permission:boolean,evidence:string,
 status?:'pending'|'vacant'|'authored'|'incompatible'|'removed'|'off-map'|'missing-provider'}
export function reconcile(rows:readonly Requirement[],expected:readonly string[]){
 const keys=new Set(expected)
 if(keys.size!==expected.length)throw Error('Repeated requirement')
 const result=rows.map(r=>{
  if(!r.id||!r.evidence||!keys.delete(r.id))throw Error('Unmatched or duplicate requirement')
  const status=r.status??(!r.manager?'missing-provider':!r.permission?'denied':'eligible')
  return {...r,status}
 }).sort((a,b)=>a.id.localeCompare(b.id))
 if(keys.size)throw Error('Missing disposition')
 return result
}

// A shared kitchen has one permanent requirement, not one supply per lease.
export function sharedKitchen(row:Requirement,leases:readonly string[]){
 const [entry]=reconcile([row],[row.id])
 if(entry.status!=='eligible')return {status:entry.status,assignments:[]}
 if(leases.length!==4||new Set(leases).size!==4||leases.some(id=>!id))throw Error('Invalid study leases')
 const request={...entry.request,kind:'study'},group=layout(request)
 if(group.usable!==4)return {status:'incompatible',assignments:[]}
 return {status:entry.status,id:row.id,manager:row.manager,request,
  assignments:[...leases].sort().map((lease,i)=>({lease,seat:row.id+'/'+group.seats[i].id}))}
}

// Deadlines count only active time. Cancellation must settle callers even if
// a decoder ignores AbortSignal; the continuation still owns its resources.
export function deadline(controller:AbortController,now=()=>performance.now(),limit=45000){
 let remaining=limit,start=now(),paused=false,timer:ReturnType<typeof setTimeout>|undefined
 const stop=()=>clearTimeout(timer)
 function tick(){
  stop()
  if(paused||controller.signal.aborted)return
  const t=now();remaining-=t-start;start=t
  if(remaining<=0)controller.abort(new Error('Furniture read timeout'))
  else timer=setTimeout(tick,remaining)
 }
 function pause(value:boolean){
  if(value===paused)return
  if(value){tick();stop()}else start=now()
  paused=value
  if(!paused)tick()
 }
 tick()
 return {pause,tick,stop}
}

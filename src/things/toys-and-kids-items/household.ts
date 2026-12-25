import {freeze,itemId} from '../inventory-and-ownership/index.ts'
import {fit,type Definition,type Room,type Pose} from '../furniture-asset-contract/index.ts'

export const provider='toys-and-kids-items'
type Resident={id:string,age:number,school?:boolean,soccer?:boolean}
export type Programme={city:string,unit:string,household:string,occupied:boolean,people:Resident[],tidiness:number,
 // The parent supplies permanent role keys and previously issued crosswalks, including away stock.
 slot?:(person:string,role:string)=>string,excluded?:string[],assigned?:Record<string,string>,issued?:Piece[]}
export type Piece={key:string,id:string,owner:string,role:string,model:string,style:number,palette:number,inferred:boolean}
type Draw=(key:string)=>number
export function demand(p:Programme,draw:Draw){
 const result:Piece[]=[]
 if(p.issued)return freeze(structuredClone(p.issued).sort(order))
 const people=[...new Map(p.people.map(r=>[r.id,r])).values()].filter(r=>p.occupied&&Number.isInteger(r.age)&&r.age>=0&&r.age<18)
 function add(owner:string,model:string,role=model,ordinal=0,cut=1,inferred=false){
  const slot=(name:string)=>p.slot?.(owner,name)??JSON.stringify([p.unit,p.household,owner,name])
  const key=slot(role),group=role.split('/')[0]
  const random=(purpose:string)=>draw(JSON.stringify([1,p.household,owner,slot(group),purpose]))
  if(p.excluded?.includes(key)||cut<1&&random('supply')>=cut)return
  result.push({key,id:p.assigned?.[key]??itemId(provider,key),owner,role,model,inferred,
   style:Number(random('style')>=.5),palette:(Math.floor(random('colour')*4)+ordinal)%4})
 }
 if(people.some(r=>r.age<3))add(p.household,'stroller')
 if(people.some(r=>r.age<=12))add(p.household,'mat')
 for(const {id,age:a,school,soccer} of people){
  if(a<3){add(id,'chair');add(id,'animal','comfort')}
  else{
   if(a<=12){
    for(const car of ['engine','coach','caboose'])add(id,car,'train/'+car)
    for(let i=0;i<6;i++)add(id,'block','block/'+i,i)
    add(id,'animal')
   }
   add(id,a<8?'scooter-s':'scooter-l','scooter',0,a<8?.5:a<=12?.35:.1,true)
  }
  if(school??a>=4)add(id,a<8?'pack-s':a<=12?'pack-m':'pack-l','pack',0,1,school===undefined)
  if(a>=4&&soccer!==false)add(id,a<8?'ball-3':a<=13?'ball-4':'ball-5','ball',0,soccer?1:.4,!soccer)
 }
 return freeze(result.sort(order))
}
function order(a:{key:string},b:{key:string}){return a.key<b.key?-1:a.key>b.key?1:0}
export type Slot={key:string,zone:string,x:number,z:number,yaw?:number,rank:number,path:number,enclosed?:boolean,
 parent?:string,route:boolean,approach:boolean,rest:boolean,dry:boolean,walkable?:boolean,sight?:boolean,transfer?:boolean,wall?:-1|1}
type Location={zone:string,x:number,y:number,z:number,yaw:number,parent?:string,bin?:string,wall?:number}
export type Context={draw:Draw,slots:(piece:Piece,kind:string)=>Slot[],room:(piece:Piece,at:Location)=>Room,
 available:(piece:Piece,at:Location,def:Definition)=>boolean}
export function propose(rows:Definition[],p:Programme,c:Context){
 const stock=demand(p,c.draw),occupied=new Set<string>(),used:{zone:string,x:number,y:number,z:number,w:number,d:number}[]=[]
 let plush=0
 const plans=stock.map(piece=>{
  const {role,model,style,key}=piece,def=rows.find(d=>d.asset.model===model+'-'+style)
  const base={...piece,parts:def?.data.roles.map(r=>r.id),grips:def?.data.grips.map(g=>g.id)}
  if(p.assigned?.[key]||p.issued)return {...base,reason:'retained'}
  if(!def)return {...base,reason:'definition'}
  const train=['engine','coach','caboose'].indexOf(model),block=model==='block',common=role==='comfort'
  const i=common?plush++:block?Number(role.split('/')[1]):train
  const shelf=train>=0||block||model==='animal'
  const floor=train>=0?p.tidiness<2/3:block&&p.tidiness<1/3
  function choices(kind:string){
   return c.slots(piece,kind).slice().sort((a,b)=> (p.tidiness>=2/3?Number(!!b.enclosed)-Number(!!a.enclosed):0)||
    a.rank-b.rank||a.path-b.path||order(a,b))
  }
  function locate(s:Slot,stored:boolean):Location{
   const {zone,x,z,yaw=0,wall}=s
   if(!shelf)return {zone,x,z,y:0,yaw,wall}
   const dx=block?40+i%3*80:train>=0?80+i*160:common?120+i%3*250:615
   const dz=block?80+Math.floor(i/3)*80:120
   if(!stored)return {zone,x:x+((block?120:-480)+dx)/1000,z:z+((block?-60:-360)+dz)/1000,y:0,yaw:0}
   const top=block||common&&i%6>=3
   return {zone,parent:s.parent,bin:top?'top':'bottom',x:x+(dx-375)/1000,z:z+(dz-70)/1000,y:top?.32:.04,yaw:0}
  }
  let reason='slot'
  const well=common?'common/'+Math.floor(i/6):'case'
  const options=shelf?choices(well):choices(role)
  const home=shelf&&options[0]?locate(options[0],true):undefined
  for(const s of [...(floor?choices('patch'):[]),...options]){
   const at=locate(s,shelf&&options.includes(s))
   if(!s.route||!s.approach||!s.rest||!s.dry||!Number.isFinite(s.path)){reason='access';continue}
   if(model==='mat'&&(!s.walkable||!s.sight)){reason='sight or finish';continue}
   if(model==='chair'&&!s.transfer){reason='transfer';continue}
   if(shelf&&options.includes(s)&&!at.parent){reason='case';continue}
   if(!shelf&&occupied.has(s.key)){reason='occupied';continue}
   const {x,y,z,yaw,zone}=at
   const pose:Pose={center:[x,y,z],rotation:[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]}
   const [w,,d]=def.data.size,cos=Math.abs(Math.cos(yaw)),sin=Math.abs(Math.sin(yaw))
   const box={zone,x,y,z,w:(w*cos+d*sin)/2000,d:(d*cos+w*sin)/2000}
   if(used.some(b=>b.zone===zone&&Math.abs(y-b.y)<.001&&Math.abs(x-b.x)<b.w+box.w+(shelf?.005:.05)-1e-9&&Math.abs(z-b.z)<b.d+box.d+(shelf?.005:.05)-1e-9)||
    !c.available(piece,at,def)||!fit(def,pose,c.room(piece,at)).ok){reason='blocked';continue}
   used.push(box)
   if(!shelf)occupied.add(s.key)
   return {...base,at,home,reason:'placed'}
  }
  return {...base,reason}
 })
 // A floor group is indivisible. Refit it on its reserved shelf if any member failed.
 const blocked=new Set(plans.filter(r=>/^(block|train)\//.test(r.role)&&r.reason!=='retained'&&(!('at' in r)||r.at?.parent))
  .map(r=>JSON.stringify([r.owner,r.role.split('/')[0]])))
 if(p.tidiness<2/3&&blocked.size&&plans.some(r=>'at' in r&&r.at&&!r.at.parent&&blocked.has(JSON.stringify([r.owner,r.role.split('/')[0]])))){
  return propose(rows,p,{...c,slots:(r,k)=>k==='patch'&&blocked.has(JSON.stringify([r.owner,r.role.split('/')[0]]))?[]:c.slots(r,k)})
 }
 return freeze(plans)
}

// Include offscreen programmes. An address alone is never placement authority.
export function reconcile(rows:Definition[],homes:Programme[],context:(p:Programme)=>Context|undefined,draw:Draw){
 const units=new Map<string,Programme>()
 for(const p of homes){
  const id=JSON.stringify([p.city,p.unit,p.household])
  const prior=units.get(id)
  units.set(id,prior?{...prior,people:[...prior.people,...p.people]}:{...p})
 }
 const seen=new Set<string>()
 return freeze([...units.entries()].sort(([a],[b])=>order({key:a},{key:b})).map(([,p])=>{
  p.people=[...new Map(p.people.map(r=>[r.id,r])).values()].sort((a,b)=>order({key:a.id},{key:b.id}))
  const c=context(p)
  const requested=demand({...p,excluded:undefined},c?.draw??draw)
  const fitted=new Map(c?propose(rows,p,c).map(r=>[r.key,r]):[])
  const pieces=requested.map(r=>{
   const plan=fitted.get(r.key)
   const reason=plan?.reason??(p.excluded?.includes(r.key)?'excluded':p.issued||p.assigned?.[r.key]?'retained':'no programme')
   const status=reason==='placed'?'fulfilled':reason==='excluded'||reason==='retained'?reason:'unmet'
   if(status!=='excluded'){
    if(seen.has(r.id))throw Error('Duplicate child stock '+r.id)
    seen.add(r.id)
   }
   return {...(plan??r),reason,status}
  })
  return {city:p.city,unit:p.unit,household:p.household,joined:!!c,pieces}
 }))
}

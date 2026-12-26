import {random} from '../../geo.ts'
import {bin,createInventory,freeze,itemId,volume,type Batch,type Box,type Definition} from '../inventory-and-ownership/index.ts'
import {catalogue,unit,utensils,type Unit} from './index.ts'

const sequences=['noodle noodle cereal rice','rice rice cereal noodle','rice noodle rice cereal','cereal cereal rice noodle']
const pans=['saucepan skillet','stockpot skillet','wok saucepan','tinpan saucepan']
const forms=new Map<string,Unit[]>()
for(const r of catalogue()){
 const list=forms.get(r.form)??[]
 list.push(r);forms.set(r.form,list.sort((a,b)=>a.variant-b.variant))
}
export type Programme={
 id:string,city:string,owner?:string,members:string[],incomeBand:number,tidiness:number,
 seed?:number,ages?:Record<string,number>,personal?:boolean,students?:boolean,style?:number,
 workplace?:'staff'|'office',display?:boolean,oven?:boolean,draws?:Record<string,number>,
 history?:{id:string,days:number,style:number,spices:string[]}[],allows?:(actor:string,r:Unit)=>boolean,
 existing?:Record<string,{id:string,key:string}>,bays?:Record<string,number>
}
export function styleIndex(draw:number){
 if(!(draw>=0&&draw<1))throw Error('draw')
 return Math.floor(draw*4)
}
const provider='kitchenware-and-pantry'
export function propose(p:Programme){
 const people=[...new Set(p.members)].sort(),n=people.length,b=p.incomeBand
 const vacant=!n&&!p.workplace||p.display
 const lines:{line:string,role:string,copy:number,key?:string,id:string,owner:string,existing:boolean,dirty:boolean,
  bay:string,slot:string,x:number,z:number,y:number,yaw:number,short?:string,covered:boolean}[]=[]
 const cold={mass:0,volume:0,count:0,depth:0}
 const result=()=>freeze({programme:p.id,city:p.city,lines,cold,style,category:vacant?'vacant':!p.owner?'unsupported':
  lines.some(r=>r.short)?'short':lines.some(r=>!r.existing)?'inferred':'supplied'})
 let style=0
 if(vacant||!p.owner)return result()
 if(!Number.isInteger(b)||b<0||b>5||!(p.tidiness>=0&&p.tidiness<=1))throw Error('household')
 function draw(role:string,line:string,copy:number,purpose:string){
  if(p.draws?.[purpose]!==undefined){styleIndex(p.draws[purpose]);return p.draws[purpose]}
  let h=2166136261
  for(const c of new TextEncoder().encode(JSON.stringify([1,p.seed??1,p.owner,role,line,copy,purpose])))h=Math.imul(h^c,16777619)
  return random(h>>>0)()
 }
 const meals=[...new Map((p.history??[]).filter(m=>m.days>=0&&m.days<28).map(m=>[m.id,m])).values()]
 const counts=sequences.map((_,i)=>meals.filter(m=>m.style===i).length)
 style=p.style??(meals.length?counts.indexOf(Math.max(...counts)):styleIndex(draw('food','dry',0,'style')))
 if(!sequences[style])throw Error('style')
 const dry=sequences[style].split(' '),settings=n<=2?4:Math.max(n,6)
 const dirty=[2,1,0][Math.min(2,Math.floor(p.tidiness*3))]*(p.students?2:1)
 const used=new Set<string>(),bays=new Map<string,number>()
 let x=5,z=5,depth=0,shelf=0
 function add(role:string,line:string,i:number,choices:string[],personal=false){
  const code=line+'/'+i,prior=p.existing?.[code],owner=personal&&p.personal&&n?people[i%n]:p.owner!
  const actors=owner===p.owner?people:[owner]
  const variant=draw(role,line,['side','glass','bowl',...utensils].includes(line)?(p.personal?i%n:0):i,'variant')
  let selected=prior?unit(prior.key):undefined
  for(const form of choices){
   if(selected)break
   const eligible=(forms.get(form)??[unit(form)]).filter(r=>!used.has(r.key)&&(!p.allows||actors.every(a=>p.allows!(a,r))))
   selected=eligible[Math.floor(variant*eligible.length)]
  }
  const r=selected
  const row:typeof lines[number]={line,copy:i,role,owner,key:r?.key,id:prior?.id??itemId(provider,JSON.stringify([p.id,role,line,i])),
   dirty:line==='side'&&i<dirty,existing:!!prior,bay:'',slot:'row',x:0,y:0,z:0,yaw:0,covered:false}
  lines.push(row)
  if(!r){row.short='no eligible variant';return}
  if(['pan','jar','tool'].includes(line))used.add(r.key)
  if(prior)return
  const tray=utensils.indexOf(line)
  const parent=lines.find(l=>l.line===(tray>=0?'tray':'rack')&&l.copy===(tray>=0?Math.floor(i/6):0))
  if((tray>=0||line==='jar')&&parent&&!parent.short){
   row.bay=parent.id;row.slot='cell-'+(tray>=0?tray:i)
   row.x=tray>=0?(tray-1.5)*83:(i-1.5)*54;row.y=tray>=0?5+i%6*5:6
   if(tray>=0&&i%6)lines.filter(l=>l.line===line&&l.copy===i-1).forEach(l=>l.covered=true)
   return
  }
  const fridge=role==='fridge',width=fridge?600:560,height=fridge?380:340
  const [w,h,d]=r.size,v=volume(r.size)
  const limit=p.tidiness>=2/3?0:p.tidiness>=1/3?8:20
  const angle=(2*draw(role,line,i,'yaw')-1)*limit*Math.PI/180
  for(const yaw of [angle,0]){
   const W=Math.ceil(Math.abs(w*Math.cos(yaw))+Math.abs(d*Math.sin(yaw)))
   const D=Math.ceil(Math.abs(d*Math.cos(yaw))+Math.abs(w*Math.sin(yaw)))
   if(W+10>width||D+10>480||h+5>height)continue
   if(fridge){
    if(cold.mass+r.mass>48000||cold.volume+v>108000000||cold.count>=40)break
    let X=x,Z=z,L=shelf,A=depth
    if(X+W+5>width){X=5;Z+=A+5;A=0}
    if(Z+D+5>500){L++;X=Z=5;A=0}
    if(L>=3)continue
    x=X+W+5;z=Z;shelf=L;depth=Math.max(A,D)
    row.bay='fridge';row.y=L*400;row.x=X+W/2;row.z=Z+D/2
    cold.mass+=r.mass;cold.volume+=v;cold.count++;cold.depth=Math.max(cold.depth,Z+depth+5)
    for(const old of lines)if(old.bay===row.bay&&old.y===row.y&&old.z<Z&&old.key&&Math.abs(old.x-row.x)<(unit(old.key).size[0]+W)/2)old.covered=true
   }else{
    const index=bays.get(role)??0
    if(index>=(p.bays?.[role]??Infinity)||v>560*340*480*.6||r.mass>16000)break
    row.bay=role+'/'+index;bays.set(role,index+1)
    row.x=5+W/2;row.z=role.includes('drawer')?480-5-D/2:5+D/2
   }
   row.yaw=yaw;return
  }
  row.short='no clear bay'
 }
 function repeat(role:string,line:string,count:number,form=line,personal=false){
  for(let i=0;i<count;i++)add(role,line,i,[form],personal)
 }
 if(p.workplace){if(p.workplace==='staff')repeat('staff','mug',6)}
 else{
  repeat('cutlery drawer','tray',Math.ceil(settings/6))
  for(const form of utensils)repeat('cutlery drawer',form,settings)
  repeat('utensil drawer','blade',b>=4?2:1)
  const tools=[...forms.get('tool')!],preferred=tools.splice([1,2,3,4][style],1)[0]
  tools.unshift(preferred)
  for(let i=0;i<7;i++)add(i<2?'cutlery drawer':'utensil drawer','tool',i,[tools[i].key])
  for(const form of ['side','bowl','glass'])repeat('dish',form,settings)
  repeat('dish','mug',n+2,'mug',true)
  repeat('food','tin',n+2,'tin',true)
  const order=[...new Set([...pans[style].split(' '),'skillet','saucepan','stockpot','wok','braiser','tinpan'])].filter(k=>k!=='tinpan'||p.oven)
  for(let i=0;i<[2,2,3,3,5,5][b];i++)add('pan','pan',i,order)
  repeat('food','rack',1)
  const spices=forms.get('jar')!.slice()
  const freq=(r:Unit)=>meals.filter(m=>m.spices.includes(r.key)).length
  spices.sort((a,b)=>freq(b)-freq(a)||(a.variant+10-style)%10-(b.variant+10-style)%10)
  for(let i=0;i<4;i++)add('food','jar',i,spices.map(r=>r.key),true)
  repeat('fridge','carton',n<3?1:2,'carton',true);repeat('fridge','tub',Math.ceil(n/2),'tub',true)
  repeat('fridge','produce',n+1,'produce',true);repeat('fridge','hinge',1,'hinge',true)
  for(let i=0;i<Math.min(n,4);i++)add('fridge','drink',i,[people.every(a=>(p.ages?.[a]??0)>=19)&&draw('fridge','drink',i,'drink')<.5?'tall':'bottle'],true)
  repeat('freezer','frozen',1+Math.ceil(n/2),'frozen',true)
 }
 for(let i=0;i<(p.workplace?p.workplace==='staff'?2:1:Math.min(n+4,10));i++)
  add(p.workplace??'food','dry',i,[...dry.slice(i%4),...dry.slice(0,i%4)],true)
 return result()
}

// Detached issuers use the same Inventory constraints as a fitted room.
// A proposal never registers property in the resident ledger.
export function verifyBatch(p:Programme){
 const plan=propose(p),units:Batch['units']=[],stores=new Map<string,string>()
 const ids=new Set(plan.lines.map(l=>l.id))
 for(const l of plan.lines){
  if(!l.key||l.short||l.existing)continue
  const r=unit(l.key),def:Definition={kind:r.form,size:r.size,mass:r.mass,condition:l.dirty?'dirty':'clean'}
  if(r.form==='tray'||r.form==='rack'){
   const tray=r.form==='tray'
   def.bins=Object.fromEntries(utensils.map((_,i)=>['cell-'+i,{...bin(tray?[75,45,240]:[49,110,53],tray?650:100,tray?6:1),rotations:[0]}]))
  }
  if(!ids.has(l.bay)&&!stores.has(l.bay)){
   const key=JSON.stringify([p.id,'store',l.bay]),cold=l.bay==='fridge',size:Box=cold?[600,1200,500]:[560,340,480]
   stores.set(l.bay,itemId(provider,key))
   units.push({key,owner:p.owner!,def:{kind:'store',mass:4000,fixed:true,size,bins:{row:{...bin(size,cold?60000:20000,cold?40:48),rotations:[0]}}},
    place:{anchor:key,city:p.city,room:p.id,level:0,xyz:[stores.size,0,0],q:[0,0,0,1]}})
  }
  units.push({key:JSON.stringify([p.id,l.role,l.line,l.copy]),def,owner:l.owner,
   permitted:l.owner===p.owner?[...p.members].sort():[],place:{parent:stores.get(l.bay)??l.bay,slot:l.slot,position:l.id}})
 }
 const graph=createInventory()
 if(units.length)graph.register(provider,1,{units})
 const restored=createInventory(structuredClone(graph.save()))
 if(units.length)restored.register(provider,1,{units:[...units].reverse()})
 for(const u of units)if(restored.get(itemId(provider,u.key))?.owner!==u.owner)throw Error('lost title')
 return {plan,registered:units.length-stores.size,load:stores.has('fridge')?restored.load(stores.get('fridge')!):undefined}
}
export function audit(city:string,input:Programme[]=[]){
 const programmes=new Map<string,ReturnType<typeof propose>>()
 for(const p of input.filter(p=>p.city===city)){
  const plan=propose(p),prior=programmes.get(p.id)
  if(prior&&JSON.stringify(plan)!==JSON.stringify(prior))throw Error('conflicting programme '+p.id)
  programmes.set(p.id,plan)
 }
 return freeze({city,unsupported:['room-furnishing-generator','kitchens-generator','container-contents','dining-rooms-generator'],
  installed:0,visible:0,programmes:[...programmes.values()].sort((a,b)=>a.programme.localeCompare(b.programme))})
}

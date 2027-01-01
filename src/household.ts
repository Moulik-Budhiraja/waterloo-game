import type {Walk} from './household-walk.ts'
export type Point={x:number,z:number}
export const path=[[462.8,-689.15],[458.44,-686.81],[439.97,-719.18],[436.8,-725],[430,-737],[439.56,-741.34],[440.7,-738.36]].map(([x,z])=>({x,z}))
// Where Ivo stands at Nora's door to collect the box.
export const collect:Point={x:462.07,z:-688.76}
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
type Resident={id:string,name:string,household:string,languages:string[],role:string,duty:string,work:string|null,shift:number[]|null,appearance:Record<string,string|number>}
export type Town={people:Resident[],edges:string[][],households:{id:string,members:string[],incomeBand:number,vehicles:string[]}[],fleet:{id:string,household:string,permitted:string[],parked:string}[]}
export type Local={year:number,month:number,day:number,minute:number,dayOfWeek:number}
export const day=(c:Local)=>Date.UTC(c.year,c.month-1,c.day)/86400000
export function start(c:Local,town?:Town){
  const date=day(c)+(4-c.dayOfWeek+7)%7+(c.dayOfWeek===4&&c.minute>=1027?7:0)
  return {date,revision:0,time:-10080 as number,phase:'planned' as 'planned'|'offered'|'agreed'|'carrying'|'retry'|'primary'|'delivered'|'thanked',
    hold:'p0001' as string|null,handler:'',inventory:{books:'p0003'},next:0,groundYaw:-Math.PI/2,ground:null as Point|null,position:{...path[0]},ivo:{...path[6]},target:5,
    receipt:null as null|{helper:string,when:number,requester:string,seen:boolean},// Fictional petty cash in cents, independent of the survey's income bands.
    money:Object.fromEntries([['player',0],...(town?.households??[]).map(h=>[h.id,2500*(1+h.incomeBand)])]) as Record<string,number>,
    owner:{books:'h0002',v0001:'h0001'},missed:false}
}
export type Save=ReturnType<typeof start>&{phone?:import('./things/phone-network-and-numbers/network.ts').Receipt,clockTransaction?:number}
export function working(s:Save,r:Resident){
  const m=((s.time%1440)+1440)%1440
  return !!r.shift&&(m+1440<r.shift[1]||m>=r.shift[0]&&m<(r.id==='p0001'&&s.time>=0&&s.time<1440?1030:r.shift[1]))
}
export function available(s:Save,town:Town,id:string,atCar:boolean){
  const driver=town.people.find(r=>r.id===id),car=town.fleet[0]
  return !!driver&&car.permitted.includes(id)&&car.parked==='yard'&&atCar&&!working(s,driver)&&(!held(s)||s.hold===id)
}
export const held=(s:Save)=>!!s.hold&&s.time>=1018&&s.time<1022
function retry(s:Save){
  s.handler='p0001';s.inventory.books='p0003';s.phase='retry';s.position={...path[0]};s.next=0
}
export function clock(s:Save,c:Local){
  s.time=Math.max(s.time,(day(c)-s.date)*1440+c.minute)
  if(s.phase==='planned'&&s.time>=1022){s.hold=null;s.missed=true;s.phase='offered';s.revision++}
  if((s.phase==='offered'||s.phase==='agreed')&&s.time>=1027){retry(s);s.revision++}
}
function deliver(s:Save){
  s.owner.books='h0001';s.inventory.books='porch';s.position={...path[6]};s.phase='delivered'
  s.receipt={helper:s.handler,when:s.time,requester:'p0003',seen:false}
}
export const liftReady=(age:number)=>age>=1.72
export function action(s:Save,key:string,revision:number,phone?:Save['phone']){
  if(s.revision!==revision)return false
  if(s.phase==='offered'&&key==='accept'){
    s.phase='agreed'
    if(phone)s.phone=phone
  }else if(s.phase==='agreed'&&key==='pickup'){
    s.phase='carrying';s.inventory.books=s.handler='player';s.next=1
  }else if(((s.phase==='offered'||s.phase==='agreed')&&key==='decline')||(s.phase==='carrying'&&key==='return'))retry(s)
  else if(s.phase==='carrying'&&key==='drop'&&s.next===path.length)deliver(s)
  else if(s.phase==='delivered'&&key==='thanks'&&s.receipt?.helper==='player'&&!s.receipt.seen&&Math.floor(s.time/1440)>Math.floor(s.receipt.when/1440)){
    s.receipt.seen=true;s.phase='thanked'
  }else return false
  s.revision++;return true
}
export function carry(s:Save,p:Point,clear:boolean){
  if(s.phase!=='carrying')return
  const a=s.position,q=path[s.next],dx=p.x-a.x,dz=p.z-a.z
  s.position={x:p.x,z:p.z}
  if(!clear||!q)return
  const u=Math.min(1,Math.max(0,((q.x-a.x)*dx+(q.z-a.z)*dz)/(dx*dx+dz*dz||1)))
  if(distance(p,q)<=1.2||(distance(a,p)<.65&&distance({x:a.x+u*dx,z:a.z+u*dz},q)<=1.2)){s.next++;s.revision++}
}
// The stretch of his walk where Ivo turns off for a box. He comes from the
// porch, so a box lying on two stretches belongs to the first he reaches.
function turning(box:Point){
  const gaps=path.slice(1).map((b,i)=>{
    const a=path[i],dx=b.x-a.x,dz=b.z-a.z
    const t=Math.min(1,Math.max(0,((box.x-a.x)*dx+(box.z-a.z)*dz)/(dx*dx+dz*dz)))
    return distance(box,{x:a.x+t*dx,z:a.z+t*dz})
  })
  const near=Math.max(.9,Math.min(...gaps))
  let leg=0
  gaps.forEach((d,i)=>{if(d<=near)leg=i})
  return leg
}
function beside(a:Point,box:Point):Point{
  const k=.84/(distance(a,box)||1)
  return {x:box.x+(a.x-box.x)*k,z:box.z+(a.z-box.z)*k}
}
export function recover(s:Save,dt:number,free:boolean,blocked:(p:Point,leaving?:boolean)=>boolean,ready?:(lifting:boolean)=>boolean,walk?:Walk){
  if(dt<=0||!free||s.time<1040||!['retry','primary'].includes(s.phase))return false
  const a=s.ivo,leg=s.phase==='retry'&&s.ground?turning(s.ground):-1
  const box=s.target<=leg?s.ground!:undefined,gap=box?distance(a,box):Infinity
  const stand=box&&(walk?walk.stand(box,a):beside(a,box))
  if(box&&stand&&gap>=.74&&gap<=.86&&(walk?.reach(a,box)??true)){
    if(blocked(a)||ready&&!ready(true))return false
    s.phase='primary';s.inventory.books='p0001';s.position={...a}
    s.next=s.target=leg+1;s.revision++
    return true
  }
  const goal=stand??(s.target===0?collect:path[s.target]),b=walk?walk.next(a,goal):goal
  if(!b)return false
  const d=distance(a,b)
  // A box can land against him, and an older save can hold him against it.
  // Let him back away from it, but not through anything else.
  const close=gap<.74,step=d?Math.min(1,dt*1.42/d,close?.02/d:1):1
  const p=step===1?{...b}:{x:a.x+(b.x-a.x)*step,z:a.z+(b.z-a.z)*step}
  if(blocked(p,close&&distance(p,box!)>gap))return false
  s.ivo=p
  if(s.phase==='primary')s.position={...p}
  if(stand||step<1||distance(b,goal)>1e-6)return d>0
  if(s.target===0){
    // Nothing to lift until the box is back at Nora's.
    if(s.ground||ready&&!ready(true))return d>0
    s.phase='primary';s.inventory.books='p0001';s.target=s.next=1
  }else if(s.target===6){
    if(ready&&!ready(false))return false
    s.next=7;deliver(s)
  }else if(s.phase==='primary')s.next=++s.target
  else s.target--
  s.revision++
  return true
}

// A default is derived from the household whenever read. Only edits belong
// in an owner checkpoint, including an explicit zero balance.
export function balances(s:Save,rows:Town['households']){
  for(const {id,incomeBand} of rows)if(!Object.hasOwn(s.money,id)){
    Object.defineProperty(s.money,id,{
      configurable:true,get:()=>2500*(1+incomeBand),
      set(value:number){Object.defineProperty(s.money,id,{configurable:true,writable:true,enumerable:true,value})}
    })
  }
}

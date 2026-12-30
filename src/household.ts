export type Point={x:number,z:number}
export const path=[[462.8,-689.15],[458.44,-686.81],[439.97,-719.18],[436.8,-725],[430,-737],[439.56,-741.34],[440.7,-738.36]].map(([x,z])=>({x,z}))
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
export function recover(s:Save,dt:number,free:boolean,blocked:(p:Point)=>boolean,ready?:(lifting:boolean)=>boolean){
  if(dt<=0||!free||s.time<1040||!['retry','primary'].includes(s.phase))return false
  const a=s.ivo,b=s.target===0?(s.ground?{x:s.ground.x-.84,z:s.ground.z}:{x:462.07,z:-688.76}):path[s.target],d=distance(a,b),u=Math.min(1,dt*1.42/(d||1))
  // A dropped box can lie on the return route itself. Stop on the porch side
  // of it, then retrace this segment rather than walking on to Nora first.
  let step=u
  if(s.phase==='retry'&&s.target>0&&s.ground&&s.inventory.books==='p0003'){
    const gap=distance(a,s.ground)
    // Older saves can be stopped just outside the parcel collider but too close to lift.
    if(gap>=.72&&gap<.74){
      const back=path[s.target+1],length=distance(a,back)
      if(!length||blocked(a))return false
      const retreat=Math.min(1,dt*1.42/length,.02/length)
      const q={x:a.x+(back.x-a.x)*retreat,z:a.z+(back.z-a.z)*retreat}
      if(distance(q,s.ground)<=gap||blocked(q))return false
      s.ivo=q
      return true
    }
    if(gap>=.74&&gap<=.9){
      if(blocked(a)||ready&&!ready(true))return false
      s.phase='primary';s.inventory.books='p0001';s.position={...a}
      s.next=++s.target;s.revision++
      return true
    }
    if(gap>.9&&d>0)step=Math.min(step,(gap-.84)/d)
  }
  const p={x:a.x+(b.x-a.x)*step,z:a.z+(b.z-a.z)*step}
  if(blocked(p))return false
  s.ivo=p
  if(s.phase==='primary')s.position={...p}
  if(step===1||d===0){
    if((s.target===0||s.target===6)&&ready&&!ready(s.target===0))return false
    if(s.target===0){
      s.phase='primary';s.inventory.books='p0001';s.target=s.next=1
    }else if(s.target===6){s.next=7;deliver(s)}
    else if(s.phase==='primary')s.next=++s.target
    else s.target--
    s.revision++
  }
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

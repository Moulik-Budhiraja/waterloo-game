import {Equipment,denominations as values} from './equipment.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {Handle,View} from '../interaction-arbitration/index.ts'
import {action,adapter} from '../interaction-arbitration/live.ts'
import type {Quote,Economy} from '../economy/thing.ts'

export const amount=(counts:number[])=>counts.reduce((sum,n,i)=>sum+n*values[i],0)
const order=values.map((_,i)=>i).sort((a,b)=>values[b]-values[a])
const valid=(a:number[])=>new Equipment('short').count(a)
export function exchange(old:number[],presented:number,change:number,manifest?:number[]){
  if(!valid(old)||![presented,change].every(n=>Number.isSafeInteger(n)&&n>=0&&n%5===0)||change>amount(old))return
  const incoming=manifest?.slice()??values.map(()=>0)
  if(!manifest){
    let left=presented
    for(const i of order){incoming[i]=Math.floor(left/values[i]);left%=values[i]}
  }
  if(!valid(incoming)||amount(incoming)!==presented)return
  // Mandatory withdrawals make room for the deposit. Only old pieces can leave.
  const result=old.map((n,i)=>n+incoming[i])
  const available=old.map((n,i)=>{
    const excess=Math.max(0,result[i]-(i<5?50:40))
    change-=excess*values[i]
    result[i]-=excess
    return n-excess
  })
  if(change<0)return
  // Process smaller denominations first. Equal cost prefers more of the new larger coin.
  let costs=new Int16Array(change/5+1).fill(1000)
  costs[0]=0
  const used:Uint8Array[]=[]
  for(const i of [...order].reverse()){
    const next=costs.slice(),step=values[i]/5
    used[i]=new Uint8Array(costs.length)
    for(let k=1;k<=available[i];k++)for(let j=k*step;j<costs.length;j++){
      const cost=costs[j-k*step]+k
      if(cost<=next[j]){next[j]=cost;used[i][j]=k}
    }
    costs=next
  }
  if(costs[change/5]===1000)return
  for(const i of order){
    const n=used[i][change/5]
    result[i]-=n
    change-=n*values[i]
  }
  return result
}

type Intent='scan'|'assist'|'remove'|'card'|'cash'|'open'|'close'|'take'
type Pose=Parameters<Equipment['reach']>[1]
type Job={actor:string,intent:Intent,unit:string,revision:number,operation:string}
type Evidence={pose:Pose,instant:number,minute:number,eligible:boolean,revision:number,readable:boolean,clearance:number,
  incident?:string,staff:boolean,miss?:boolean,answer?:'locked'|'approved'|'challenge',answerFor?:string}
type Token=NonNullable<ReturnType<Furniture['reserve']>['token']>
type Sale=Parameters<Economy['settle']>[0]
type Owners={
  furniture:Furniture,id:string,key:string,generation:number,economy:Economy,deposit:string,drawer?:string,
  evidence:(j:Job)=>Evidence,prepare:(j:Job,lines:string[])=>Sale|undefined,
  // Required atomic boundary. No direct fixed-instrument debit on the live path.
  cash?:{sale:(sale:Sale,before:number[],after:number[])=>string,
    take:(actor:string,incident:string,before:number[])=>string},
  checkpoint:()=>void
}
type Reach={job:Job,token:Token,handle:Handle,at:number,finish:number,hit:boolean,moving:boolean,
  challenge:boolean,sale?:Sale,after?:number[],incident?:string}
export class Lane {
  equipment:Equipment
  owner:Owners
  revision=1
  latch=100
  customer=''
  operator=''
  waiting:string[]=[]
  lines:string[]=[]
  problem=''
  paid=''
  last?:{producer:string,serial:number,id:string}
  taking=''
  jam=false
  result='ready'
  active?:Reach
  time=0
  serial=0
  constructor(e:Equipment,owner:Owners){this.equipment=e;this.owner=owner}
  save(){
    const e=this.equipment
    return {key:this.owner.key,model:e.model,revision:this.revision,latch:this.latch,...this.last?{last:{...this.last}}:{},taking:this.taking,
      counts:e.counts.slice(),extension:e.extension,powered:e.powered,paper:Math.floor(e.paper),slips:e.slips,
      loads:structuredClone(e.loads),run:e.run}
  }
  restore(data:ReturnType<Lane['save']>){
    const e=this.equipment,o=this.owner
    if(this.active||this.customer||data.key!==o.key||data.model!==e.model||!valid(data.counts)||
      !Number.isSafeInteger(data.revision)||data.revision<1||typeof data.powered!=='boolean'||
      !Number.isInteger(data.latch)||data.latch<0||data.latch>100||
      !Number.isInteger(data.paper)||data.paper<0||data.paper>12000||!Number.isSafeInteger(data.slips)||data.slips<0||
      !Number.isFinite(data.extension)||data.extension<0||data.extension>300||
      !Number.isFinite(data.run)||data.run<0||typeof data.taking!=='string'||
      (e.drawer?(!o.drawer||o.economy.balance(o.drawer)!==amount(data.counts)):!!(amount(data.counts)||data.extension)))
      throw Error('Disputed checkout')
    if(data.last&&!this.receipt(data.last))throw Error('Disputed receipt')
    const belt=new Equipment(e.model)
    for(const p of data.loads){
      if(!belt.load(p)||!Number.isFinite(p.x)||p.x<0||p.x+p.width>(belt.loads.at(-2)?.x??(e.belt+30))-30)
        throw Error('Disputed load')
      belt.loads.at(-1)!.x=p.x
    }
    Object.assign(e,{loads:belt.loads,run:data.run,extension:data.extension,powered:data.powered,paper:data.paper,
      slips:data.slips,feed:0,printing:false,direction:0})
    e.count(data.counts)
    this.revision=data.revision
    this.latch=data.latch
    this.last=data.last?{...data.last}:undefined
    this.taking=data.taking
  }
  receipt(ref=this.last){
    if(!ref||!Number.isSafeInteger(ref.serial)||ref.serial<1||typeof ref.producer!=='string')return
    const row=this.owner.economy.receipt(ref.producer,ref.serial)
    if(typeof row==='string'||String(row.sequence)!==ref.id||row.request.kind!=='business'||row.request.input.op.type!=='sale')return
    const {quote:q}=row.request.input.op.value
    if(q.tender.till!==(q.tender.method==='cash'?this.owner.drawer:this.owner.deposit))return
    return {id:ref.id,actor:row.request.input.actor,merchant:q.basket.merchant,instant:row.request.input.instant,
      lines:q.basket.lines,subtotal:q.subtotal,tax:q.tax,rounding:q.rounding,total:q.total,change:q.change,method:q.tender.method}
  }
  copy(actor:string){
    const receipt=this.receipt()
    if(!receipt||actor!==receipt.actor||this.jam||!this.equipment.print())return false
    this.equipment.detail='$'+(receipt.total/100).toFixed(2)
    this.equipment.lines=receipt.lines.length
    this.equipment.message=this.result='copy'
    return true
  }
  reserve(actor:string,worker:string,revision:number){
    if(this.equipment.model==='rack'||!actor||revision!==this.revision||this.customer||this.active||this.equipment.status==='closed'||
      !this.equipment.powered||!this.equipment.self&&(!worker||worker===actor)||this.waiting.length&&this.waiting[0]!==actor)return false
    if(this.waiting.length)this.waiting.shift()
    this.customer=actor
    this.operator=this.equipment.self?actor:worker
    this.revision++
    return true
  }
  queue(actor:string){
    if(!actor||!this.customer||this.customer===actor||this.waiting.includes(actor)||this.waiting.length>=2)return false
    this.waiting.push(actor)
    return true
  }
  exit(actor:string,clear:boolean){
    if(actor!==this.customer||!clear)return false
    this.cancel()
    this.customer=this.operator=this.problem=this.paid=''
    this.lines=[]
    this.equipment.lines=0
    this.equipment.message=this.equipment.detail=''
    this.equipment.status='ready'
    this.revision++
    return true
  }
  private check(j:Job,v:Evidence){
    const e=this.equipment,k=j.intent,physical=['open','close','take'].includes(k)
    const device=physical?'drawer':k==='assist'?'service':k==='scan'||k==='remove'?'scanner':'reader'
    if(!v.eligible||!e.powered||v.revision!==j.revision||!e.reach(device,v.pose))return false
    if(physical)return k==='take'?!!v.incident&&!!e.wells.length&&amount(e.wells)>0:
      k==='close'?v.staff:v.staff||!!v.incident&&this.latch===0
    if(!this.customer||this.paid||e.status==='closed'||v.incident)return false
    if(k==='cash'&&e.extension!==0&&!this.active?.moving)return false
    if(k==='assist')return v.staff&&!!this.problem&&j.unit===this.problem&&v.readable
    if(k==='remove')return this.lines.includes(j.unit)&&j.actor===this.operator
    if(this.problem)return false
    if(k==='scan')return !!j.unit&&j.actor===this.operator&&(e.self||v.staff)&&!this.lines.includes(j.unit)
    return j.actor===this.customer&&this.lines.length>0&&(k==='card'||e.drawer)
  }
  provider(select:(v:View)=>{actor:string,intent:Intent,unit:string,space:NonNullable<ReturnType<typeof action>['space']>}|undefined){
    return adapter('checkout/'+this.owner.key,v=>{
      const q=select(v)
      if(!q||q.actor!==v.actor||this.active)return []
      const {space,...terms}=q
      const job={...terms,revision:this.revision,operation:this.owner.key+'/'+this.owner.generation+'/'+(this.serial+1)}
      if(!this.check(job,this.owner.evidence(job)))return []
      return [action(this.owner.key,q.intent,q.intent,150,h=>this.begin(job,h),{space,intent:'use',
        context:{owner:'life',target:this.owner.key},revision:this.revision,generation:this.owner.generation})]
    },()=>{})
  }
  private begin(j:Job,h:Handle){
    const o=this.owner,v=o.evidence(j),f=o.furniture,read=f.read(o.id,j.actor)
    if(!('revision' in read)||this.active||j.revision!==this.revision||!this.check(j,v))return false
    const sale=j.intent==='cash'||j.intent==='card'?o.prepare(j,this.lines.slice()):undefined
    if((j.intent==='cash'||j.intent==='card')&&!sale)return false
    const r=f.reserve({id:o.id,actor:j.actor,target:'use',producer:'checkout',operation:j.operation,expected:read.revision},
      {profile:'adult',minute:v.minute,clear:true,stance:true,level:true,reach:true})
    if(!r.ok||!r.token)return false
    this.serial++
    const scan=['scan','assist','remove'].includes(j.intent)
    this.active={job:j,token:r.token,handle:h,at:this.time+(scan?70:190),finish:this.time+(scan?210:380),
      hit:false,moving:false,challenge:false,sale,incident:v.incident}
    return 'pending' as const
  }
  cancel(reason='cancel'){
    const r=this.active
    if(!r)return
    this.active=undefined
    this.equipment.direction=0
    this.owner.furniture.release(r.token,'exit')
    r.handle.report(reason==='finish'?'finish':'cancel',reason)
    if(reason!=='finish')this.equipment.message=this.result=reason
  }
  private end(r:Reach,result:string,success=false){
    const e=this.equipment
    e.lines=this.lines.length
    e.message=result.startsWith('missing')?'unavailable':result
    const q=r.sale?.value.quote
    e.detail=q?(result==='paid'&&q.change?'CHANGE $'+(q.change/100).toFixed(2):'$'+(q.total/100).toFixed(2)):''
    this.result=result
    r.challenge=r.moving=false
    if(success){
      this.revision++
      this.owner.checkpoint()
      r.handle.report('commit')
    }else r.handle.report('miss',result)
  }
  private contact(r:Reach,v:Evidence){
    const j=r.job,k=j.intent,e=this.equipment,o=this.owner
    r.hit=true
    if(v.miss)return this.end(r,'miss')
    if(!o.furniture.contact(r.token,{actor:j.actor,target:'use',profile:'adult',minute:v.minute,clear:true,
      stance:true,level:true,reach:true,confirmed:true}).ok||!r.handle.report('contact'))return this.cancel('stale')
    if(k==='scan'||k==='assist'){
      this.problem=v.readable?'':j.unit
      e.status=this.problem?'assistance':'ready'
      if(!this.problem)this.lines.push(j.unit)
      return this.end(r,this.problem?'assistance':'scanned',true)
    }
    if(k==='remove'){this.lines=this.lines.filter(x=>x!==j.unit);return this.end(r,'removed',true)}
    if(k==='take'){
      if(!o.cash||!o.drawer)return this.end(r,'missing prepareTillTransfer / prepareCashChange')
      if(o.economy.balance(o.drawer)!==amount(e.counts))return this.end(r,'count')
      const id=o.cash.take(j.actor,v.incident!,e.counts.slice())
      if(!id)return this.end(r,'refused')
      e.count(values.map(()=>0))
      this.taking=id
      return this.end(r,'taken',true)
    }
    if(k==='card'){
      if(v.answer==='challenge'){r.challenge=true;this.result='pending';return}
      return this.pay(r,v)
    }
    if(k==='cash'){
      const q=r.sale!.value.quote
      if(!o.cash)return this.end(r,'missing prepareTillTransfer / prepareCashChange')
      if(!o.drawer||q.tender.method!=='cash'||q.tender.till!==o.drawer||o.economy.balance(o.drawer)!==amount(e.counts)||
        Number(o.economy.balance(q.tender.source))<q.presented||!(r.after=exchange(e.counts,q.presented,q.change)))return this.end(r,'change')
    }
    const travel=k==='close'?e.extension:300-e.extension
    if(!(v.clearance>=travel)||!e.slide(k!=='close',true))return this.end(r,'blocked')
    r.moving=true
    r.finish=r.at+Math.ceil(travel/.625)
    this.result='moving'
  }
  private pay(r:Reach,v:Evidence){
    const o=this.owner,s=r.sale!,q:Quote=s.value.quote,e=this.equipment
    if(!Number.isSafeInteger(v.instant)||v.instant<s.instant||v.instant>=q.expires)return this.end(r,'stale')
    const command={...s,instant:v.instant}
    if(!s.value.delivery||!s.value.contact||s.actor!==this.customer||q.total<=0||
      JSON.stringify(s.value.delivery.changes.map(c=>c.id).sort())!==JSON.stringify([...this.lines].sort()))return this.end(r,'stale')
    let id=''
    if(r.job.intent==='cash'){
      if(r.after&&o.drawer&&amount(e.counts)===o.economy.balance(o.drawer)){
        id=o.cash!.sale(command,e.counts.slice(),r.after.slice())
        if(id)e.count(r.after)
      }
    }else{
      if(v.answer!=='approved'||v.answerFor!==r.job.operation||q.tender.method!=='electronic'||q.tender.till!==o.deposit||
        JSON.parse(o.deposit)[1]!=='chequing'||!q.tender.credential)return this.end(r,'declined')
      const res=o.economy.settle(command)
      if(res.receipt)id=String(res.receipt.sequence)
    }
    if(!id)return this.end(r,'declined')
    this.last={producer:s.producer,serial:s.serial,id}
    this.paid=id
    if(!this.jam)e.print()
    this.end(r,'paid',true)
  }
  advance(ms:number){
    if(!Number.isSafeInteger(ms)||ms<this.time)throw Error('clock')
    const r=this.active,e=this.equipment
    const tick=(to:number,clearance=Infinity)=>{
      const printing=e.printing
      e.tick((to-this.time)/1000,Infinity,clearance)
      this.time=to
      if(printing&&!e.printing)this.owner.checkpoint()
    }
    if(r){
      const v=this.owner.evidence(r.job)
      if(r.handle.signal.aborted||((!r.hit||r.moving||r.challenge)&&
        (!this.check(r.job,v)||v.incident!==r.incident)))this.cancel('interrupted')
      else{
        if(!r.hit&&ms>=r.at){tick(r.at);this.contact(r,v)}
        if(r.challenge&&v.answer!=='challenge')this.pay(r,v)
        if(r.moving){
          tick(Math.min(ms,r.finish),Math.max(0,v.clearance))
          if(!e.direction){
            if(e.extension!==(r.job.intent==='close'?0:300))this.end(r,'blocked')
            else if(r.job.intent==='cash')this.pay(r,v)
            else this.end(r,e.extension?'open':'closed',true)
          }
        }
        if(ms>=r.finish&&!r.challenge)this.cancel('finish')
      }
    }
    tick(ms)
  }
}

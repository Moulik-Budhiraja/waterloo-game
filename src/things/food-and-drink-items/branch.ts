import {account,connect,cash,bank,type Quote} from '../economy/thing.ts'
import {createInventory,itemId,check,type Request} from '../inventory-and-ownership/index.ts'
import type {Context} from '../feature-modules/index.ts'
import {create,recipe,definition,decode} from './state.ts'
import {retail,type Front} from './retail.ts'
import {action,adapter} from '../interaction-arbitration/live.ts'
import type {createResolver} from '../interaction-arbitration/index.ts'
import {fixed} from '../localized-text-system/screen.ts'

// Loopback contract insert. There is no live Stock, ColdCases or Checkout
// owner yet. Use an independent Inventory and Economy sharing one test store.
export function branch(){
 const seller='fixture-merchant',producer='fixture-stock',buyer='player',branch='fixture-branch'
 const till=account(seller,'chequing','sales'),drawer=account(seller,'till','lane-2')
 const instant=Date.parse('2026-10-06T17:00:00Z')
 const cleanup:(()=>void)[]=[],controller=new AbortController()
 const disk=new Map<string,unknown>()
 const snapshot=(id:string)=>disk.has(id)?{status:'durable',record:{data:disk.get(id)}}:{status:'empty'}
 const inv=createInventory(undefined,()=>disk.set('inventory-and-ownership',inv.save()))
 const ctx={signal:controller.signal,get:(key:string)=>key==='save-state'?{snapshot,watch:()=>()=>{}}:inv,
  onCleanup:(fn:()=>void)=>cleanup.push(fn),checkpoint:()=>disk.set('economy',economy.save!())} as unknown as Context
 let decline=false,recall=false,ack=true,restricted=false
 const economy=connect(ctx,{instant,seed:[[bank,4500],[cash,0],[till,0],[drawer,0]],
  authorize:(_q,id,op,card)=>op!=='debit'||id===bank&&card==='test-card'&&!decline})
 const s=economy.service
 const offer={seller,city:'Waterloo',channel:'fixture',product:'pop',variant:'standard',unit:'bottle',
  start:0,end:8640000000000000,cents:200,minimum:1,revision:1,tax:'final' as const,
  observed:'2026-12-19',url:'https://world.moulik.dev/'}
 cleanup.push(s.registerPrices(seller,[offer]))
 const width=560,height=270,depth=160,rating=10000,r=recipe('bottle-1')
 const across=Math.floor(width/(r.size[0]+10)),rows=Math.floor(depth/(r.size[2]+10))
 const units=Array.from({length:across*rows},(_,index)=>{
  const col=Math.floor(index/rows),row=index%rows,key=String(index),id=itemId(producer,key)
  const unit=create(id,r,instant,producer,1)
  unit.batch='test-lot'
  return {id,col,row,position:[5.118+.08*row,.950,7.911+.08*(col-3)] as [number,number,number],
   record:{key,owner:seller,place:{anchor:'tier-2/'+key,offsite:true as const},def:definition({version:1,unit},r.key)}}
 })
 check(units.reduce((n,v)=>n+v.record.def.mass,0)<=rating&&r.size[1]+8<=height)
 inv.register(producer,1,{units:units.map(v=>v.record)})
 const target=units[6],id=target.id
 let receipt:Parameters<typeof s.settle>[0]|undefined
 const ports=retail(inv,{
  read(id){
   const v=inv.get(id)
   if(!v)return
   const unit=decode(v.def.condition)!.unit
   return {id,unit:{...unit,recalled:recall},revision:v.revision,lot:unit.batch,branch,seller,restricted,
    product:offer.product,variant:offer.variant,city:offer.city,channel:offer.channel,pack:offer.unit}
  },
  acknowledge:()=>ack,allowed:f=>!f.restricted,
  pick(f,actor){
   const move:Request={producer,actor,minute:instant/60000,serial:inv.serial(producer),expected:{},
    changes:[{kind:'hold',id:f.id,holder:null}]}
   const plan=inv.preview(move)
   return plan.status==='valid'&&inv.commit({...move,expected:plan.expected}).status==='committed'
  },
  checkout({front,quote,buyer},time){
   const delivery:Request={producer,serial:inv.serial(producer),actor:seller,minute:Math.floor(time/60000),
    receipt:'economy',changes:[{id:front.id,kind:'sell',place:{actor:buyer,slot:'right'}}],expected:{},
    sale:{seller,buyer,currency:'CAD',cents:quote.total}}
   const plan=inv.preview(delivery)
   if(plan.status!=='valid')return 'refused'
   delivery.expected=plan.expected
   const expected=[bank,till].map((id):[string,number]=>{
    const wallet=s.wallet(JSON.parse(id)[0])
    check(wallet!=='missing')
    return [id,wallet.find(v=>v.id===id)!.revision]
   })
   receipt={producer:'fixture-lane-2',actor:buyer,serial:1,instant:time,place:branch,reason:'card',expected,
    value:{quote,contact:true,delivery}}
   return s.settle(receipt).status
  }
 })
 const first=ports.read(id,buyer,instant)!
 let line:ReturnType<typeof ports.scan>,open=false
 function pick(actor=buyer,distance=Math.hypot(.868,.314,.171),front:Front=first){
  return ports.pick(front,actor,{open,clear:true,level:true,front:front.id===id,distance},instant)
 }
 function quote(){
  return s.quote({merchant:seller,place:branch,lines:[{...offer,quantity:1}]},
   {method:'electronic',source:bank,till,credential:'test-card'},instant) as Quote
 }
 function scan(elapsed:number){
  const q=quote()
  if(q.status==='quoted')line??=ports.scan(id,buyer,q,instant+1000+elapsed,elapsed)
  return Number(!!line)
 }
 function pay(elapsed:number,refuse=false,contact=true){
  decline=refuse
  return line?ports.tender(line,instant+3000+elapsed,elapsed,contact):'empty'
 }
 function read(){
  const displayed=units.filter(u=>inv.at(u.record.place.anchor).length)
  const v=inv.get(id)!
  return {id,owner:v.owner,holder:v.holder,displayed:displayed.length,back:displayed.filter(v=>v.row===1).length,
   positions:displayed.map(v=>v.position),grams:displayed.reduce((g,u)=>g+inv.get(u.id)!.gross,0),
   bank:s.balance(bank),cash:s.balance(cash),merchant:s.balance(till),drawer:s.balance(drawer),
   lines:Number(!!line),history:inv.history(id).length,portions:v.def.portions}
 }
 return {read,pick,scan,pay,held(){
  const v=inv.get(id)
  if(!v?.grip||v.holder!==buyer)return
  return {inventory:inv,id}
 },glass:(v:boolean)=>{open=v},recall:(v:boolean)=>{recall=v},
  ack:(v:boolean)=>{ack=v},restrict:(v:boolean)=>{restricted=v},
  replay:()=>receipt&&s.settle(receipt).status,
  dispose(){controller.abort();for(const f of cleanup.splice(0).reverse())f()}}
}

export function branchLab(ctx:Context){
 let test:ReturnType<typeof branch>|undefined,remove:(()=>void)|undefined
 function stop(){remove?.();remove=undefined;test?.dispose();test=undefined}
 ctx.onCleanup(stop)
 return {start(){
  stop();test=branch()
  const resolver=ctx.get<ReturnType<typeof createResolver>>('interaction-arbitration')
  remove=resolver.register(adapter('food-test-insert',()=>{
   if(!test||ctx.rooms.active?.l.b.id!==39606058)return []
   const room=ctx.rooms.active,[x,z]=room.world(5.118,7.911),p=ctx.player
   const distance=Math.hypot(p.x-x,p.y+1.374-room.y-1.06,p.z-z)
   return [action('insert-6','pickup',fixed('interaction.prompt.pick-up-pop'),245,()=>test?.pick('player',distance),{continuation:true})]
  },()=>{}))
  return test.read()
 },stop,get current(){return test}}
}

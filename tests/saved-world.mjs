// The real save path without a browser: save-state, the inventory thing, the
// economy, the food journal and the city, all sharing one storage.
import saveState from '../src/things/save-state/thing.ts'
import inventoryThing from '../src/things/inventory-and-ownership/thing.ts'
import {connect,descriptor as money,account,cash} from '../src/things/economy/thing.ts'
import {Journal} from '../src/things/food-and-drink-items/journal.ts'
import {accepts as servings} from '../src/things/food-and-drink-items/state.ts'
import {createHost} from '../src/things/feature-modules/index.ts'
import {CityState} from '../src/city-state.ts'
import {itemId,key,profiles} from '../src/things/inventory-and-ownership/index.ts'
import {bin} from '../src/things/inventory-and-ownership/graph.ts'
import {createCrafting} from '../src/things/crafting-system/index.ts'
import {accepts as crafted} from '../src/things/crafting-system/record.ts'
import {arrange,settle} from '../src/device-market.ts'

export const records={inventory:'waterloo.thing.1.inventory-and-ownership',economy:'waterloo.thing.1.economy',
  food:'waterloo.thing.1.food-and-drink-items',
  crafting:'waterloo.thing.1.crafting-system',city:'waterloo.city.1'}
export const size=rows=>[...rows].reduce((n,[k,v])=>n+k.length+v.length,0)
const rich=[['waterloo.city.1',JSON.stringify({cash:50000,jobs:0,history:[],people:{},keys:[],taken:[],reports:0,owed:0})]]
export function storage(rows=rich,quota=Infinity){
  const disk={rows:new Map(rows),quota,writes:[],refused:0,wrote:undefined,
    getItem:k=>disk.rows.get(k)??null,
    setItem(k,v){
      // Chromium only checks the quota when a value grows.
      const old=disk.rows.get(k)
      if(k.length+v.length>(old===undefined?0:k.length+old.length)&&size(disk.rows)-(old===undefined?0:k.length+old.length)+k.length+v.length>disk.quota){
        disk.refused++
        throw new DOMException('Full','QuotaExceededError')
      }
      disk.rows.set(k,v);disk.writes.push(k);disk.wrote?.(k)
    }}
  return disk
}
// One printer that works through a job by itself.
const input=itemId('bench','input'),output=itemId('bench','output'),at={x:0,y:0,z:0}
const wide={...bin([2000,1500,1000],100000,64),separate:true}
const crafting=services=>({id:'crafting-system',version:1,accepts:crafted,requires:['inventory-and-ownership'],setup(ctx){
  const inventory=ctx.get('inventory-and-ownership')
  inventory.register('bench',1,{units:['input','output'].map(name=>({key:name,owner:'shop',place:{anchor:'bench',offsite:true},
    def:{kind:'store',mass:20000,size:[2200,1600,1100],fixed:true,bins:{main:wide}}}))})
  const run=services.crafting=createCrafting({inventory,saved:ctx.saved,seed:7,minute:()=>5,clear:()=>true,checkpoint:ctx.checkpoint})
  run.service.registerStations('bench',1,[{id:'bench',family:'3d-printer',place:{anchor:'bench',city:'waterloo',room:'LIB',level:2},
    base:{x:-.8,y:0,z:0},point:{x:-.8,y:1.1,z:0},slots:1,tools:[{id:'printing',capability:'printing',level:1,powered:true,maxLength:600}],
    input:{unit:input,slot:'main'},output:{unit:output,slot:'main'},sample:()=>({open:true,power:true,permitted:true})}])
  run.service.registerActor('player',{read:()=>({feet:at,city:'waterloo',room:'LIB',level:2,ready:true})})
  return {service:run,save:run.save,update({dt}){run.advance(dt)}}
}})
const scene={index:10,pose:{x:0,z:0},officer:{x:1,z:1},trail:[],bag:false}
const zero=Date.parse('2026-10-06T13:00:00-04:00'),till=account('shop','till','main')
// `folds:false` keeps the full history, as every earlier version of the game did.
export async function open(disk,{folds=true,people=['Lin'],printer=false,others=[]}={}){
  globalThis.localStorage=disk
  const state=new CityState(),notices=[]
  const city={state,open:false,notify:text=>notices.push(text.key),satchels:{air:new Map()},emptyExchange(){},
    life:{shirt:{id:'shirt',owner:'Lin',state:'wet',seconds:0},returns:{item:'none',dirty:0},emptyMeal(){}}}
  const encounters={bags:new Map(),active:new Map()},services={}
  let clock=zero,journal,elapsed=0
  const residents={id:'resident-model',setup:()=>({service:{adoption:()=>({records:[],values:[],through:0}),walletOwners:()=>people,
    minute:()=>Math.floor(clock/60000),resolve:(space,n)=>key(space,n),attachPossessions:()=>()=>{},acknowledgePossessions(){}}})}
  const inventory={...inventoryThing,setup(ctx){
    return inventoryThing.setup(ctx).then(instance=>{
      services.inv=instance.service;services.checkpoint=ctx.checkpoint
      if(!folds)instance.service.fold=()=>{}
      return instance
    })
  }}
  const economy={...money,id:'economy',requires:['save-state','inventory-and-ownership'],setup(ctx){
    const instance=connect(ctx,{city:true,seed:[[till,0]],instant:zero,authorize:()=>true})
    services.economy=instance.service
    return instance
  }}
  const food={id:'food-and-drink-items',version:1,accepts:servings,requires:['save-state','inventory-and-ownership','economy'],setup(ctx){
    const {data,property:binding}=state,book=data.property,inv=ctx.get('inventory-and-ownership'),store=ctx.get('save-state')
    services.store=store
    // The inventory can't be read: nothing to eat with a record, as in the game.
    if(!binding)return {}
    binding.handling.fit=()=>true
    journal=new Journal({inventory:inv,binding,book,now:()=>clock,minute:()=>Math.floor(clock/60000),checkpoint:ctx.checkpoint,
      save:()=>{state.save();return true},durable:()=>store.snapshot('inventory-and-ownership').status==='durable'},ctx.saved)
    state.food={order:(item,price,apply,collect)=>journal.order(item,price,apply,collect)}
    let confirmed=ctx.saved
    return {save(){
      const receipt=book.receipts.at(-1)
      if(receipt&&inv.recorded(receipt)!=='saved')return confirmed??{through:0,units:[],timers:[],doses:[]}
      return confirmed=journal.record()
    }}
  }}
  const host=createHost([saveState,residents,inventory,economy,food,...printer?[crafting(services)]:[],...others],{city,people:{encounters,selected:[]},player:{x:0,y:0,z:0},
    rooms:{},physics:{},clock:{current:()=>({year:2026,month:10,day:6,minute:780,offset:-240})}})
  await host.start()
  const {inv}=services,d=state.data,pack=itemId('city-property','pack')
  function commit(producer,changes,actor='player'){
    const q={producer,actor,serial:inv.serial(producer),minute:Math.floor(clock/60000),expected:{},changes},plan=inv.preview(q)
    if(plan.status!=='valid')return false
    return inv.commit({...q,expected:plan.expected}).status==='committed'
  }
  const empty=()=>inv.held('player').find(v=>['shell','dirty'].includes(journal.readUnit(v.id)?.outcome))
  const actions={
    buy:type=>!d.item&&state.purchase(type,false,true),
    steal:type=>!d.item&&state.purchase(type,true,true),
    bite(){
      const id=d.property.food
      // An exchange lunch has no food record.
      if(d.item?.exchange&&inv.get(id)?.grip){
        if(!--d.item.left)delete d.item
        return state.save()
      }
      return !!id&&!!d.item&&!!inv.get(id)?.grip&&journal.bite(id,inv.get(id).revision,'player',()=>{
        if(!--d.item.left){delete d.item;delete d.property.food}
        state.save();return true
      })
    },
    clear(n){
      const v=empty()
      if(!v)return false
      return journal.deposit(v.id,v.revision,key('bin',n),12)||commit('loose-prop',[{id:v.id,kind:'drop',holder:'player',place:{anchor:key('table',n),offsite:true}}])
    },
    give(n){
      const who=key('city',n)
      return !!d.property.food&&journal.give(n,who,()=>{delete d.item;state.save();return true})
    },
    stow:()=>state.property.equip(false),hold:()=>state.property.equip(true),
    drop:()=>state.property.dropOrder(d.property.food,{city:'waterloo',room:'yard',level:0,anchor:key('loose',d.property.food??''),xyz:[1,0,1],q:[0,0,0,1]}),
    pick(){
      const [id]=Object.keys(d.property.looseFood??{})
      return !!id&&state.property.recoverOrder(id,inv.get(id).revision)
    },
    arrive:n=>inv.adopt({people:[key('traffic',n)],items:[],marks:[]}),
    satchel(n){
      const bag={id:n,x:n,y:1,z:2,angle:.5},owner=key('city',n),v=inv.get(itemId('satchels',owner,1))
      if(!v)return commit('satchels',[{kind:'issue',id:itemId('satchels',owner,1),owner,def:profiles.satchel,place:{actor:owner,slot:'left'}}],owner)
      return v.holder===owner&&!!encounters.property?.('drop',bag)
    },
    // A shop with its own till sells through the economy.
    stock(){
      const serial=inv.serial('shop')
      return commit('shop',[{kind:'issue',id:itemId('shop',key('panel',serial),1),owner:'shop',
        def:{kind:'panel',mass:200,size:[100,80,5]},place:{anchor:'shelf',offsite:true}}],'shop')
    },
    sale(){
      const unit=inv.at('shelf').find(v=>v.owner==='shop')
      if(!unit)return false
      const q={producer:'shop',actor:'shop',serial:inv.serial('shop'),minute:Math.floor(clock/60000),expected:{},receipt:'economy',
        changes:[{id:unit.id,kind:'sell',place:{anchor:'bench',offsite:true}}],sale:{seller:'shop',buyer:'player',currency:'CAD',cents:150}}
      const plan=inv.preview(q),{economy}=services
      if(plan.status!=='valid')return false
      q.expected=plan.expected
      const revision=id=>economy.wallet(JSON.parse(id)[0]).find(p=>p.id===id).revision
      let serial=1
      while(economy.receipt('till',serial)!=='missing')serial++
      return economy.transfer({producer:'till',serial,actor:'player',instant:clock,reason:'Panel',place:'Waterloo',objects:[unit.id],delivery:q,
        legs:[{id:cash,cents:-150,revision:revision(cash)},{id:till,cents:150,revision:revision(till)}]}).status==='committed'
    },
    // Crafted things name the stock they used up.
    craft(){
      const supply=itemId('crafting-system',key('panel',inv.serial('crafting-system')),1)
      if(!commit('crafting-system',[{id:supply,kind:'issue',owner:'player',cause:JSON.stringify({phase:'supply'}),
        def:{kind:'panel',mass:200,size:[100,80,5]},place:{anchor:'bench',offsite:true}}]))return false
      const serial=inv.serial('crafting-system'),id=itemId('crafting-system',key('case',serial),1),cause=JSON.stringify({item:id,used:[supply],serial})
      return commit('crafting-system',[{id:supply,kind:'retire',cause},{id,kind:'issue',owner:'player',cause,
        def:{kind:'case',mass:150,size:[90,60,5]},place:{anchor:'rack',offsite:true}}])
    },
    // Every car adds its key to a card that is reissued whole.
    share:n=>state.access('lot/'+n,true,[]),street:n=>state.access('street/'+n,false,[]),
    stopped:()=>!d.custody&&(state.custody.start(scene),true),
    released:()=>!!d.custody&&(state.custody.release(),true),
    lunch(){
      const item={type:'meal',left:4,stolen:false,exchange:true},{handling}=state.property
      handling.exchange={fits:()=>true,collect(){},empty(){}}
      return !d.item&&!d.custody&&state.property.order(item,0,()=>{d.item=item;state.save();return true},false,true)
    },
    print(){
      const {service}=services.crafting
      // It takes a free hand.
      if(service.machines().length||inv.held('player').some(v=>v.grip))return false
      const serial=inv.serial('crafting-system')
      if(service.supply('player','filament-'+serial,'print-filament','player',{parent:input,slot:'main',position:'c'+(inv.contents(input).length+1)},'shop').status!=='committed')return false
      const {plan}=service.preview('player','bench',key('cable-clip','print'))
      if(!plan||service.start(plan,service.nextStart('player')).status!=='started')return false
      for(let i=0;i<12;i++)frame(.1)
      return service.machines().length===1
    },
    phone:()=>state.property.device('basic',(d.property.phones=(d.property.phones??0)+1),7,'player',5,()=>state.record('Phone',-5,'seller/7'))
  }
  function frame(dt=.1){globalThis.localStorage=disk;host.update({dt,elapsed:elapsed+=dt<1?1:dt,local:{}})}
  return {disk,city,state,d,inv,journal,host,services,notices,encounters,pack,actions,commit,
    // Several games can take turns, like tabs.
    act(name,n){globalThis.localStorage=disk;clock+=60000;return !!actions[name](n)},
    stop(){globalThis.localStorage=disk;host.stop()},
    frame,
    get clock(){return clock},set clock(t){clock=t}}
}
// What the game before this one does to the same storage. It can't read the
// inventory, so it leaves that alone and plays on from the city record. This
// game does the same with an inventory from a newer one.
export async function older(disk,play,options){
  const row=disk.getItem(records.inventory),{version,data}=JSON.parse(row),newer=JSON.stringify({version:version+1,data}),wrote=console.error
  disk.rows.set(records.inventory,newer)
  console.error=()=>{}
  const w=await open(disk,options).finally(()=>{console.error=wrote}),{state,d}=w
  const actions={
    buy:type=>!d.item&&state.purchase(type,false,true),
    steal:type=>!d.item&&state.purchase(type,true,true),
    bite(){
      if(!d.item||d.custody)return false
      if(!--d.item.left)delete d.item
      return state.save()
    },
    stopped:w.actions.stopped,released:w.actions.released,share:w.actions.share,street:w.actions.street,
    offer:(model,n)=>arrange(state,model,{id:n,name:'Kai',place:'SLC'})&&settle(state,model,d.devices.version,n,'player')
  }
  w.frame();w.frame(5)
  const done=play((name,...args)=>{globalThis.localStorage=disk;return !!actions[name](...args)},w)
  w.frame(5);w.stop()
  if(state.property||disk.getItem(records.inventory)!==newer)throw Error('The older game read the inventory')
  disk.rows.set(records.inventory,row)
  return done
}
// The card or other thing that a reissued one is today.
export function today(inv,id){
  for(const seen=new Set();id&&!inv.get(id)&&!seen.has(id);){
    seen.add(id)
    id=inv.history(id).flatMap(e=>e.terms.changes).find(c=>c.id===id&&c.kind==='retire'&&c.cause==='reissued')?.successors[0]
  }
  return id&&inv.get(id)?id:null
}
export const cards=w=>w.inv.contents(w.pack).filter(v=>v.def.kind==='card'&&JSON.parse(v.id)[0]==='city-property')
// Everything another part of the game can learn about the player's things.
export function facts(w,ids){
  const {inv,journal,d}=w
  const units=Object.fromEntries(ids.map(id=>{
    const v=inv.get(id),rows=inv.history(id)
    if(!v)return [id,today(inv,id)]
    return [id,{view:v,serving:journal.readUnit(id,w.clock)??null,last:rows.at(-1)?.sequence??0,
      // What satchels, crafting, electronics, plates and printers look up.
      drop:rows.flatMap(e=>e.terms.changes).findLast(c=>c.id===id&&c.kind==='drop')?.place,
      issue:rows.flatMap(e=>e.terms.changes).find(c=>c.id===id&&c.kind==='issue'&&!c.def.condition?.startsWith('food/'))?.cause,
      sale:rows.filter(e=>e.terms.changes.some(c=>c.id===id&&c.kind==='sell')).map(e=>[e.producer,e.serial,e.terms.receipt,e.terms.sale,
        e.terms.changes.find(c=>c.id===id&&c.kind==='sell').place]),
      // Only printed things ask, and a serving has its own record.
      moved:!journal.readUnit(id)&&rows.some(e=>e.terms.changes.some(c=>c.id===id&&c.kind!=='issue')),
      taken:rows.flatMap(e=>e.terms.changes.filter(c=>c.kind==='take').map(c=>[e.actor,c.case]))}]
  }))
  const {cash,owed,jobs,keys,taken,incidents,item,looseFood}=d,{receipts,folded,served,...book}=d.property
  return JSON.parse(JSON.stringify({units,owned:['player','shop','Lin'].map(who=>inv.owned(who).map(v=>v.id)),held:inv.held('player').map(v=>v.id),
    selection:inv.selection('player'),serials:['city-property','loose-prop','satchels','shop','crafting-system'].map(p=>inv.serial(p)),
    audit:{...inv.audit(),subscriptions:0},cash,owed,jobs,keys,taken,incidents:incidents?.map(({id,...v})=>v),item,looseFood,book,
    cards:cards(w).map(v=>[v.id,v.owner,v.def.credentials.map(c=>c.lock),v.thefts]),drives:[...keys,...taken].map(k=>d.property.units&&w.state.property.canDrive(k)),
    blocked:journal.blocked,through:journal.revision,next:journal.next()}))
}

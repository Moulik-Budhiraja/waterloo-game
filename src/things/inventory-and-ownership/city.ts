import {trafficKey,type CityState,type Item} from '../../city-state.ts'
import {models,type Model} from '../../device-market.ts'
import {decode,encode} from '../food-and-drink-items/state.ts'
import {folded,itemId,profiles,key,tail,type Data,type Served,type Inventory,type Change,type Request,type Definition,type Place} from './index.ts'

export type Book={receipts:Request[],
  // The last receipt let go of for each producer, and what the food journal made of them.
  folded?:[string,number][],served?:Served,
  food?:string,looseFood?:Record<string,Item>,projectile?:string,phone?:string,units:Record<string,string>}
export type Binding=ReturnType<typeof bindCity>
const source='city-property',player='player',shop='food-counter',pack=itemId(source,'pack'),original=itemId(source,'original')
const packed={parent:pack,slot:'main'},pocket={actor:player,slot:'pocket2'}
const off=(anchor:string)=>({anchor,offsite:true} as const)
function product(item:Item):Definition{
  const drink=['coffee','tea','drink'].includes(item.type),small=['snack','pizza','cone'].includes(item.type)
  return {kind:item.type,mass:drink?350:small?150:650,size:drink?[90,90,140]:small?[160,100,50]:[210,150,80],
    portions:item.left,refill:!!item.refill,use:'life'}
}
function deviceDef(model:string):Definition{
  return {...(model==='fold'?{kind:'laptop',mass:1000,size:[320,220,24] as [number,number,number]}:profiles.phone),
    condition:model,credentials:[{lock:'account',version:1,uses:['login']}]}
}
// What everyone starts out with. The player's model is dressed by it.
export function outfit(s:Inventory){
  if(!s.get(pack))s.register(source,1,{units:[
    {key:'pack',def:profiles.pack,owner:player,place:{actor:player,slot:'back'}},
    {key:'original',def:deviceDef('original'),owner:player,place:pocket}
  ]})
}
const unconfirmed=new WeakMap<Book,number>()
// `stored` reads the inventory record back from storage.
export function bindCity(city:CityState,s:Inventory,minute:()=>number,resolve:(n:number)=>string,
  stored:()=>Data|undefined=()=>undefined){
  const d=city.data,existing=d.property
  if(existing&&(!Array.isArray(existing.receipts)||!existing.units||typeof existing.units!=='object'))throw Error('Invalid city property book')
  const book:Book=d.property??={receipts:[],units:{}}
  outfit(s)
  const cutoff=unconfirmed.get(book)??book.receipts.length
  let disputed=false
  function reconcile(receipts=book.receipts){
    const conflicts=s.reconcile(source,receipts,new Map(book.folded))
    disputed=!!conflicts.length
    return conflicts
  }
  const conflicts=reconcile(book.receipts.slice(0,cutoff))
  for(const terms of book.receipts.slice(cutoff))s.settleSale(terms,{source,confirm:()=>'pending'})
  if(conflicts.length)console.warn("Disputed city property",conflicts)
  let writing=false,durable=false,retry=unconfirmed.has(book)
  // A receipt is only needed until the inventory record in storage holds its
  // effects for good. Nothing is let go before that record is really written,
  // and nothing at all while any property is disputed.
  function prune(){
    if(writing||retry||disputed||!handling.counted?.()||book.receipts.length<tail||
      !book.receipts.some(q=>q.serial<=s.folded(q.producer)))return
    const data=stored()
    if(!data?.base)return
    const safe=folded(data)
    const old=(q:Request)=>q.serial<=(safe.get(q.producer)??0),done=book.receipts.filter(old)
    if(!done.length)return
    const last=new Map(book.folded)
    for(const q of done)last.set(q.producer,Math.max(q.serial,last.get(q.producer)??0))
    book.folded=[...last];book.served=data.base.served
    book.receipts=book.receipts.filter(q=>!old(q))
  }
  const next=(k:string)=>itemId(source,key(k,s.serial(source)),1)
  // The cash owner stores exact accepted terms alongside its balance, even for
  // changes between sales. This makes later receipt revisions replayable.
  function preview(changes:Change[],actor=player,sale?:Request['sale'],producer=source){
    const q:Request={producer,actor,serial:s.serial(producer),minute:minute(),expected:{},changes,...(sale?{sale}:{})}
    const plan=s.preview(q)
    if(plan.status!=='valid')return
    q.expected=plan.expected
    return q
  }
  function transact(changes:Change[],apply:()=>boolean,actor=player,sale?:Request['sale'],producer=source){
    const q=preview(changes,actor,sale,producer)
    if(!q)return false
    prune()
    const serving=d.item?.exchange&&book.food
    const result=s.settleSale(q,{source,confirm(terms){
      writing=true;durable=false
      book.receipts.push(terms)
      try{
        if(!apply()){book.receipts.pop();return 'refused'}
        if(!durable&&!retry){
          unconfirmed.set(book,book.receipts.length-1)
          retry=true
        }
        return durable?'durable':'pending'
      }finally{writing=false}
    }})
    if(retry&&durable){retry=false;unconfirmed.delete(book);reconcile()}
    // A hit moves the same serving into looseFood. Emptying its dish here
    // would invalidate the pack revision captured by the same impact.
    if(result.status==='committed'&&serving&&!d.item&&!book.looseFood?.[serving])handling.exchange?.empty()
    return result.status==='committed'
  }
  const store=()=>{city.save();return true}
  // The Life counter has an immediate collection marker. Phone orders and
  // old saves still require a reachable store. Preview the final graph once.
  const storage=()=>{
    const bag=s.get(pack)
    return bag?.holder===player&&!bag.sealedBy&&'actor' in bag.place&&bag.place.slot==='back'
  }
  const handling:{
    fit?:(item:Item)=>boolean
    returned?:(item:Item)=>void
    // False while the food journal disputes the receipts.
    counted?:()=>boolean
    exchange?:{fits:(def:Definition,place:Place)=>boolean,collect:()=>void,empty:()=>void}
  }={}
  // Phone Take has two contacts: first the order goes in the pack, then
  // the player picks it up. A counter purchase can go straight to hand.
  function canTake(item:Item,def=product(item)){
    if(!item.stolen||d.item||book.food||d.custody||!storage()||handling.fit&&!handling.fit(item))return false
    if(item.exchange&&!handling.exchange?.fits(def,packed))return false
    const id=next('order')
    return !!preview([{kind:'issue',id,def,owner:shop,place:off(shop)},
      {kind:'take',id,case:id,location:shop,place:packed}])
  }
  function order(item:Item,price:number,apply:()=>boolean,legacy=false,collect=false){
    const direct=collect&&!!handling.fit
    if(book.food||(direct?!handling.fit!(item):!legacy&&!storage()))return false
    const def=product(item),id=next('order')
    // What the player already has waits for Unpack when the pack is full or away.
    const fits=!legacy||storage()&&!!preview([{kind:'issue',id,def,owner:player,place:packed}])
    const place=direct?{actor:player,slot:'right'}:fits?packed:off('review')
    const exchange=item.exchange&&!legacy?handling.exchange:undefined
    if(item.exchange&&!legacy&&!exchange?.fits(def,place))return false
    const paid=!legacy&&!item.stolen&&!item.refill
    const changes:Change[]=[{kind:'issue',id,def,owner:paid||item.stolen?shop:player,place:paid||item.stolen?off(shop):place}]
    if(item.stolen)changes.push({kind:'take',id,case:id,location:shop,place})
    if(paid)changes.push({kind:'sell',id,place})
    const accepted=transact(changes,()=>{
      book.food=id
      if(apply())return true
      delete book.food;return false
    },paid?shop:player,paid?{seller:shop,buyer:player,currency:'CAD',cents:price*100}:undefined)
    // Phone Take bypasses Life.receiveProduct. Both paths owe one vessel.
    if(accepted)exchange?.collect()
    if(accepted&&d.supply)city.outcome?.()
    return accepted
  }
  function equipChange(held:boolean):Change|boolean{
    const id=book.food
    if(!id||!d.item||d.custody)return false
    const unit=s.get(id)
    if(!unit||unit.sealedBy)return false
    const reclaim=held&&'offsite' in unit.place&&unit.place.anchor==='review'
    if(unit.holder!==player&&!reclaim)return false
    if(!!unit.grip===held)return true
    if(held?handling.fit&&!handling.fit(d.item):!storage())return false
    return held?{kind:'hold',id}:{kind:'stow',id,place:packed}
  }
  function canEquip(held:boolean){
    const change=equipChange(held)
    return typeof change==='boolean'?change:!!preview([change])
  }
  function equip(held:boolean){
    const change=equipChange(held)
    return typeof change==='boolean'?change:transact([change],store)
  }
  function give(n:number,apply:()=>boolean){
    const id=book.food,recipient=resolve(n)
    if(!id||s.get(id)?.holder!==player)return false
    return transact([{kind:'give',id,recipient,place:{actor:recipient,slot:'right'}}],()=>{
      delete book.food
      if(apply())return true
      book.food=id;return false
    })
  }
  function device(model:Model,version:number,n:number,buyer:number|'player',price:number,apply:()=>boolean,legacy=false){
    const seller=resolve(n),who=buyer===player?player:resolve(buyer),id=itemId(source,key(model,n,version),1)
    if(!legacy&&who===player&&!storage())return false
    const place=who===player?(model==='fold'?packed:pocket):off(who)
    const changes:Change[]=[{kind:'issue',id,def:deviceDef(model),owner:legacy?who:seller,place:legacy?place:off(seller)}]
    if(!legacy)changes.push({kind:'sell',id,place})
    const active=who===player&&model!=='fold'&&(!legacy||d.devices?.phone===model)
    const prior=book.phone??original
    // The old phone can still be sealed for a stop that ended in an older game.
    const sealed=s.get(prior)?.sealedBy
    if(active)changes.push(sealed?{kind:'release',id:prior,case:sealed,disposition:'review',place:packed}:{kind:'stow',id:prior,place:packed})
    return transact(changes,()=>{
      if(active)book.phone=id
      book.units[model]=id
      if(apply())return true
      if(active)book.phone=prior
      delete book.units[model];return false
    },seller,legacy?undefined:{seller,buyer:who,currency:'CAD',cents:price*100})
  }
  // One card carries up to 32 shared cars. Cars taken without paying go on their
  // own card, because theft claims belong to the whole card. Adding a car reissues
  // the card and retires the earlier one in the same change. Each reissue is saved
  // whole, so the limit keeps the save from growing with the square of the cars.
  const cards=(paid:boolean)=>s.contents(pack).filter(v=>v.def.kind==='card'&&
    JSON.parse(v.id)[0]===source&&(v.owner===player)===paid&&(v.def.credentials?.length??0)<32)
  function reissue(id:string,paid:boolean,place:Place,owner:string,added:string[]=[]){
    const prior=cards(paid),claims=[...new Set(prior.flatMap(v=>v.thefts??[]))]
    const credentials=[...prior.flatMap(v=>v.def.credentials??[]),...added.map(lock=>({lock,version:1,uses:['drive']}))]
    const changes:Change[]=[{kind:'issue',id,def:{...profiles.card,credentials},owner,place,...(claims.length?{claims}:{})},
      ...prior.map((v):Change=>({kind:'retire',id:v.id,cause:'reissued',successors:[id]}))]
    return {changes,assign(apply:()=>boolean){
      const units=book.units
      book.units={...units,...Object.fromEntries(credentials.map(c=>[key(c.lock),id]))}
      if(apply())return true
      book.units=units;return false
    }}
  }
  function carCard(lock:string,buy:boolean,legacy=false){
    const id=next(lock),seller='car-share',held=legacy&&buy
    const card=reissue(id,buy,held?packed:off(lock),held?player:seller,[lock])
    if(!buy)card.changes.push({kind:'take',id,location:lock,case:id,place:packed})
    else if(!legacy)card.changes.push({kind:'sell',id,place:packed})
    const sale:Request['sale']=buy&&!legacy?{seller,buyer:player,currency:'CAD',cents:1200}:undefined
    return {...card,actor:buy?seller:player,sale}
  }
  // The pack can still be full of other things when the first card is issued.
  function roomForCar(lock:string,buy:boolean){
    const {changes,actor,sale}=carCard(lock,buy)
    return !!preview(changes,actor,sale)
  }
  function roomForOrder(type:Item['type']){
    const id=next('order')
    return !storage()||!!preview([{kind:'issue',id,def:product({type,left:1,stolen:false}),owner:player,place:packed}])
  }
  function drive(lock:string,buy:boolean,apply:()=>boolean,legacy=false){
    if(trafficKey(lock))return apply()
    if(!legacy&&!storage())return false
    const card=carCard(lock,buy,legacy)
    return transact(card.changes,()=>card.assign(apply),card.actor,card.sale)
  }
  // Older saves hold a card for each car. Merge them so the pack has room again.
  function mergeCards(){
    for(const paid of [true,false])if(cards(paid).length>1){
      const card=reissue(next('car-share'),paid,packed,paid?player:'car-share')
      transact(card.changes,()=>card.assign(store))
    }
  }
  function sync(){
    const changes:Change[]=[],food=book.food,a=d.devices,phone=book.phone??original
    for(const id of [phone,food]){
      if(!id)continue
      const unit=s.get(id)
      if(!unit)continue
      if(id===food){
        if(!d.item){changes.push({kind:'retire',id,cause:'consumed'});continue}
        if(unit.def.portions!==d.item.left)changes.push({kind:'update',id,def:product(d.item)})
      }
      const place:Place=id===food?packed:a?.left?{anchor:'Porter',room:'LIB',city:'Waterloo',level:2,
        xyz:[a.left.x,a.left.y,a.left.z],q:[0,0,0,1]}:pocket
      if(d.custody&&!unit.sealedBy&&unit.holder===player)changes.push({kind:'seize',id,case:'review',place:off('review')})
      if(!d.custody&&unit.sealedBy==='review')changes.push({kind:'release',id,case:'review',disposition:'review',place})
      if(id===phone&&a&&!d.custody){
        if((!!a.left&&unit.holder===player)||(!a.left&&'anchor' in unit.place&&unit.place.anchor==='Porter'))
          changes.push({kind:'move',id,place})
        if(!!unit.def.credentials?.[0].revoked!==a.revoked||unit.def.authorization!==a.authorization){
          const def=deviceDef(a.phone)
          def.credentials![0].revoked=a.revoked
          if(a.authorization)def.authorization=a.authorization
          changes.push({kind:'update',id,def})
        }
      }
    }
    if(!changes.length)return
    // Try the pack first. Return a loose order directly to a free hand.
    // A dish exchange or a busy hand needs Unpack later, without keeping
    // either the serving or the phone sealed in review.
    const order=changes.find(c=>c.kind==='release'&&c.id===food)
    let held=false
    if(order&&(!storage()||!preview(changes))){
      if(d.item&&!d.item.exchange&&handling.fit?.(d.item)){
        order.place={actor:player,slot:'right'}
        held=!!preview(changes)
      }
      if(!held)order.place=off('review')
    }
    const ok=transact(changes,()=>{if(!d.item)delete book.food;return store()})
    if(ok&&held&&d.item)handling.returned?.(d.item)
    return ok
  }
  function impact(){
    const id=book.projectile
    if(id)transact([{kind:'retire',id,cause:'spent'}],()=>{delete book.projectile;return store()})
  }
  const binding={
    order,canTake,equip,canUnpack:()=>canEquip(true),canStowFood:()=>canEquip(false),give,device,drive,roomForCar,roomForOrder,impact,handling,storage,
    dropOrder(id:string,place:Extract<Place,{xyz:number[]}>){
      const item=d.item
      if(id!==book.food||!item||!s.get(id)?.grip)return false
      return transact([{id,kind:'drop',holder:player,place}],()=>{
        ;(book.looseFood??={})[id]=item
        delete book.food;delete d.item
        return store()
      })
    },
    recoverOrder(id:string,revision:number){
      const item=book.looseFood?.[id],v=s.get(id)
      if(!item||book.food||d.item||d.custody||!v||v.revision!==revision||
        !('xyz' in v.place)||v.place.anchor!==key('loose',id))return false
      return transact([{id,kind:'hold',holder:null}],()=>{
        delete book.looseFood![id]
        book.food=id;d.item=item
        return store()
      })
    },
    settle(producer:string,changes:Change[],actor:string,sale:Request['sale'],apply:()=>boolean){
      return transact(changes,apply,actor,sale,producer)
    },
    online(kind:'phone'|'fold'){
      const id=kind==='fold'?book.units.fold:book.phone??original
      const access=s.access(player,id,'account','login',{minute:minute()})
      return !d.custody&&access.physical&&access.permission
    },
    canDrive(lock:string){
      return !d.custody&&(trafficKey(lock)||s.keysFor(lock).some(v=>s.access(player,v.id,lock,'drive',{minute:minute()}).physical))
    },
    launch(){
      const id=book.food,item=d.item
      if(!id||!s.get(id)?.grip)return false
      impact()
      const launched=transact([{kind:'throw',id,place:off('food-projectile')}],()=>{
        book.projectile=id;delete book.food;delete d.item;return store()
      })
      if(launched&&item?.exchange)city.emptyExchange(item)
      return launched
    },
    save(write:()=>boolean):boolean{
      if(writing)return durable=write()
      if(city.outcome&&!city.outcome())return false
      prune()
      const changed=sync()
      if(changed!==undefined)return changed&&durable
      const ok=write()
      if(ok&&retry){retry=false;unconfirmed.delete(book);reconcile()}
      return ok
    }
  }
  city.property=binding
  // An older game can't read a folded inventory. Until the player is back on
  // this one it sells, serves and eats with no property record, so what the city
  // says they carry replaces the serving left here. It can still be sealed for a
  // stop that ended over there, and an exchange lunch has no food record: bites
  // of that one alone are left to sync().
  const unit=book.food?s.get(book.food):undefined,record=decode(unit?.def.condition)
  if(unit&&(unit.def.kind!==d.item?.type||!!unit.thefts?.length!==!!d.item.stolen||unit.def.portions!==d.item.left&&(record||unit.sealedBy))){
    const {id,sealedBy}=unit,changes:Change[]=[]
    if(sealedBy)changes.push({kind:'release',id,case:sealedBy,disposition:'review',place:off('review')})
    changes.push({kind:'retire',id,cause:record?encode({version:1,unit:{...record.unit,outcome:'retired'}}):'consumed'})
    transact(changes,()=>{delete book.food;return store()})
  }
  // A dispute doesn't stop this. A disputed serving or phone is still named in
  // the book, so it isn't issued twice. If the book itself was lost, the dispute
  // hides the earlier serving.
  if(d.item&&!book.food)order(d.item,0,store,true)
  for(const model of models){
    const offer=d.devices?.offers[model]
    if(offer&&offer.buyer!==undefined&&!book.units[model])device(model,offer.version,offer.seller.id,offer.buyer,offer.amount,store,true)
  }
  // A full pack could also leave a paid car without its card.
  for(const lock of [...d.keys,...d.taken])if(!['cab key','plaza-motorcycle',d.fleet?.vin].includes(lock)&&!book.units[key(lock)]&&!trafficKey(lock))drive(lock,d.keys.includes(lock),store,true)
  mergeCards()
  impact();sync()
  return binding
}

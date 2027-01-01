import {itemId,key,profiles,type Change,type Definition,type Inventory,type Place,type Request} from './index.ts'
import type {Save} from '../../household.ts'
import type {Save as City} from '../../city-state.ts'
import type {State as Care} from '../../care.ts'
import type {State as Fleet} from '../../fleet.ts'
import type {Response} from '../../response.ts'
import type {Account} from '../../renison-exchange.ts'
import {initial,purchasePrice} from '../../fleet.ts'
import {dogs} from '../../care.ts'

const player='player'
export const off=(anchor:string):Place=>({anchor,offsite:true})
const hand=(actor:string):Place=>({actor,slot:'right'})
const parcel=(kind:string):Definition=>({kind,mass:1000,size:[200,200,200]})
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b)
export function provider(s:Inventory,producer:string,minute:()=>number){
  const id=(name:string)=>itemId(producer,name,1)
  function commit(changes:Change[],actor=player,sale?:Request['sale'],receipt?:string){
    if(!changes.length)return true
    const request:Request={producer,actor,minute:minute(),serial:s.serial(producer),expected:{},changes,...sale?{sale}:{}}
    const plan=s.preview(request)
    if(plan.status!=='valid')return false
    request.expected=plan.expected
    return (receipt?s.settleSale(request,{source:receipt,confirm:()=>'durable'}):s.commit(request)).status==='committed'
  }
  function project(changes:Change[],name:string,owner:string,def:Definition,place:Place){
    const k=id(name),old=s.get(k)
    // Re-projecting an unchanged assignment cannot unpack a child
    // from a dropped bag. New assignments can still use a free socket.
    if(old&&'parent' in old.place&&old.place.parent===itemId('city-property','pack')&&
      'actor' in place&&place.actor===player&&old.owner===owner)place=old.place
    if(!old)changes.push({kind:'issue',id:k,owner,def,place})
    else if(old.owner!==owner)changes.push({kind:'give',id:k,recipient:owner,place})
    else if(!same(old.def,def))changes.push({kind:'update',id:k,def,place})
    else if(!same(old.place,place))changes.push({kind:'move',id:k,place})
    return k
  }
  return {id,commit,project}
}
export function adapters(s:Inventory,minute:()=>number,resolve=(ns:string,n:string)=>key(ns,n)){
  const pack=itemId('city-property','pack')
  const carry=(actor:string,slot:string):Place=>actor===player&&s.get(pack)?.holder===player?{parent:pack,slot:'main'}:{actor,slot}
  function books(h:Save,height?:number){
    const {project,commit,id}=provider(s,'lester',minute),changes:Change[]=[]
    const holder=h.inventory.books,owner=h.owner.books
    const yaw=h.groundYaw??0
    const place:Place=h.ground&&height!==undefined&&['p0003','porch'].includes(holder)?
      {anchor:key('lester',holder),city:'Waterloo',room:'exterior',level:0,
        xyz:[h.ground.x,height+.003,h.ground.z],q:[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]}:
      holder==='porch'?off('porch'):hand(holder)
    project(changes,'books',owner,profiles.books,place)
    return commit(changes,s.get(id('books'))?.owner??owner)
  }
  function response(c:Response['cases'][number],to=c.holder){
    const {project,commit,id}=provider(s,'response',minute),changes:Change[]=[]
    const who=(n:string)=>n===player?n:resolve('response',n)
    const owner=who(c.owner.id),actor=who(to.id),unit=id(c.bag),old=s.get(unit)
    const place=actor===player&&s.held(player).some(v=>v.grip&&v.id!==unit&&'slot' in v.place&&v.place.slot==='right')?{actor,slot:'left'}:hand(actor),caseId=key('station',c.index)
    if(!old)project(changes,c.bag,owner,profiles.satchel,hand(owner))
    if((old?.sealedBy?resolve('response','unit'):old?.holder??owner)!==actor){
      if(to.id==='unit')changes.push({kind:'seize',id:unit,case:caseId,place})
      else if(old?.sealedBy)changes.push({kind:'release',id:unit,case:caseId,disposition:caseId,place})
      else if(actor===player)changes.push({kind:'take',id:unit,case:caseId,location:'station',place})
      else if(old?.thefts?.length)changes.push({kind:'recover',id:unit,case:caseId,place})
      else changes.push({kind:'move',id:unit,place})
    }
    return commit(changes,actor)
  }
  function care(c:Care){
    const {project,commit}=provider(s,'oak',minute),changes:Change[]=[]
    const who=(name:string)=>name===player?player:resolve('care',name||'Mina')
    for(const [i,p] of c.pets.entries()){
      const owner=who(p.owner),handler=who(p.handler)
      project(changes,'pet/'+i,owner,{...parcel('dog'),mass:dogs[i].kg*1000,condition:p.handler||'loose'},off(handler))
      const active=c.index===i&&p.handler==='player'&&c.phase==='walking'
      const end=c.index===i&&c.phase==='pending'&&c.end
      project(changes,'lead/'+i,owner,{...parcel('lead'),socket:'lead/'+i},end?
        {anchor:key('lead',i),city:'Waterloo',room:'exterior',level:0,xyz:end,q:[0,0,0,1]}:
        {actor:handler,slot:active?'left':'lead/'+i})
    }
    for(const [name,count] of Object.entries(c.inventory)){
      const anchor='oak/'+name,existing=s.at(anchor).filter(u=>u.def.kind===name)
      for(const u of existing.slice(count))changes.push({id:u.id,kind:'retire',cause:'used'})
      for(let n=existing.length;n<count;n++)project(changes,key(name,s.serial('oak'),n),who('Mina'),parcel(name),off(anchor))
    }
    return commit(changes)
  }
  function stock(t:NonNullable<City['supply']>){
    const {project,commit}=provider(s,'kitchen',minute),changes:Change[]=[]
    // Move each portion through cooking, donation or disposal before retiring
    // it. A new service starts a new run of source IDs.
    const existing=s.byProvider('kitchen')
    const retained=new Set<string>()
    for(const [kind,stages] of Object.entries({
      chicken:{counter:t.chicken},rice:{counter:t.rice},fries:{counter:t.fries,waste:t.waste,hauler:t.collected},
      frozen:{freezer:t.reserve,donation:t.rescued}
    })){
      const available=existing.filter(u=>u.def.kind===kind&&u.def.condition===String(t.start))
      let i=0
      for(const [stage,count] of Object.entries(stages)){
        const place=off('kitchen/'+stage)
        for(let n=0;n<count;n++){
          const unit=available[i++]
          if(unit){
            retained.add(unit.id)
            if(!same(unit.place,place))changes.push({kind:'move',id:unit.id,place})
          }else project(changes,key(t.start,kind,s.serial('kitchen'),n,stage),'food-counter',
            {kind,condition:String(t.start),mass:150,size:[160,100,50]},place)
        }
      }
    }
    for(const u of existing)if(!retained.has(u.id))changes.push({kind:'retire',id:u.id,cause:u.def.condition===String(t.start)?'served':'service ended'})
    return commit(changes)
  }
  function picnic(p:NonNullable<City['picnic']>){
    const {project,commit}=provider(s,'picnic',minute),changes:Change[]=[]
    let n=0
    for(const slot of ['bin','covered','bag','loose'] as const)
      for(let i=0;i<p[slot];i++)project(changes,key(p.day,n++),'club',parcel('scrap'),off('picnic/'+slot))
    for(const k of ['pads','liner'] as const)if(p[k])project(changes,key(p.day,k),'club',parcel(k),off(p.packed?'club':p[k]))
    return commit(changes)
  }
  function fleet(f:Fleet,settle?:import('./city.ts').Binding['settle'],apply=()=>true){
    const {id,commit,project}=provider(s,'fleet',minute),changes:Change[]=[]
    const {vin,epoch}=f,owner=f.owner==='resident'?player:'fleet/'+f.owner
    const old=s.get(id(vin)),prior=Number(old?.def.condition??1)
    if(prior>epoch)return false
    const car={...profiles.car,condition:String(epoch),locks:[vin]}
    const place=off(f.missing?'missing':f.location)
    const sold=old&&old.owner!==owner
    if(sold){
      changes.push({id:old.id,kind:'sell',place},{id:old.id,kind:'update',def:car})
    }else project(changes,vin,owner,car,place)
    for(let version=prior;version<=epoch;version++){
      for(let slot=0;slot<2;slot++){
        const name=key(vin,version,slot),k=id(name)
        const def={...profiles.key,credentials:[{lock:vin,version,uses:['ignition','drive']}]}
        const at=slot<f.keys[f.owner]?carry(owner,'pocket2'):off(f.keyInside?vin:'lost')
        if(version===epoch)project(changes,name,owner,def,at)
        else{
          if(!s.get(k))project(changes,name,'fleet/seller',def,off('former'))
          if(!slot)changes.push({id:k,kind:'rekey',lock:vin})
          changes.push({id:k,kind:'revoke',lock:vin},{id:k,kind:'move',place:off('former')})
        }
      }
    }
    if(!sold){
      // Rekeying and other physical changes must wait for the fleet command too.
      if(settle&&changes.length)return settle('fleet',changes,player,undefined,apply)
      return commit(changes)&&apply()
    }
    const receipt=[...f.receipts].reverse().find(r=>r.command.action===(owner===player?'buy':'sell'))
    if(!receipt)return false
    // The wallet may change between commands. Resale uses the valuation at transfer.
    const cents=receipt.command.action==='buy'?purchasePrice:receipt.value
    const sale={seller:old.owner,buyer:owner,cents,currency:'CAD'}
    if(settle)return settle('fleet',changes,old.owner,sale,apply)
    return commit(changes,old.owner,sale,key(vin,receipt.command.id))
  }
  function motorcycle(settle:import('./city.ts').Binding['settle'],apply:()=>boolean){
    const {id,project}=provider(s,'campus',minute),changes:Change[]=[]
    const lock='plaza-motorcycle'
    changes.push({id:id(lock),kind:'sell',place:off('plaza')})
    project(changes,'motorcycle-key',player,{...profiles.key,credentials:[{lock,version:1,uses:['drive']}]},carry(player,'pocket1'))
    return settle('campus',changes,'plaza',{seller:'plaza',buyer:player,currency:'CAD',cents:550000},apply)
  }
  const campus=provider(s,'campus',minute)
  function courseCopy(changes:Change[],borrower?:string){
    // Reclaiming a pack need not stow a copy borrowed without it.
    const current=s.get(campus.id('Davis'))?.place
    const place=borrower===player&&current&&'actor' in current&&current.actor===player&&current.slot==='loan'
      ?current:borrower?carry(borrower,'loan'):off('Davis')
    campus.project(changes,'Davis','library',{...profiles.books,hands:1,socket:'loan'},place)
  }
  function borrowCourseCopy(){
    const changes:Change[]=[]
    courseCopy(changes,player)
    return campus.commit(changes,'plaza')&&hasCourseCopy()
  }
  function hasCourseCopy(){
    const copy=s.get(itemId('campus','Davis',1))
    return copy?.holder===player&&!copy.sealedBy
  }
  function city(d:City&{cycles?:{inventory:{helmet:boolean,spare:boolean,bagKg:number}}}){
    const {project,commit,id}=campus,changes:Change[]=[]
    courseCopy(changes,d.learning?.owner)
    const pass=d.transitPass
    if(pass)project(changes,'pass',pass.owner,{...profiles.card,credentials:[{lock:'ion',version:1,uses:['ride'],revoked:!pass.valid}]},{actor:pass.owner,slot:'pocket2'})
    const duty=d.keys.includes('cab key')
    if(duty||s.get(id('cab')))project(changes,'cab','depot',{...profiles.key,credentials:[{lock:'394482',version:1,uses:['drive'],revoked:!duty}]},duty?carry(player,'pocket1'):off('depot'))
    const cycle=d.cycles?.inventory??{helmet:true,spare:true,bagKg:3}
    if(cycle){
      for(const name of ['helmet','spare','bagKg'] as const){
        const slot='cycle/'+name,def={...parcel(name),socket:slot,mass:name==='bagKg'?Math.max(1,cycle.bagKg*1000):1000}
        project(changes,slot,player,def,cycle[name]?{actor:player,slot}:off('cycle'))
      }
    }
    const bought=d.keys.includes('plaza-motorcycle')
    project(changes,'plaza-motorcycle',bought?player:'plaza',{...profiles.car,kind:'motorcycle'},off('plaza'))
    if(bought)project(changes,'motorcycle-key',player,{...profiles.key,credentials:[{lock:'plaza-motorcycle',version:1,uses:['drive']}]},carry(player,'pocket1'))
    return commit(changes,'plaza')&&(!d.supply||stock(d.supply))&&(!d.picnic||picnic(d.picnic))&&fleet(d.fleet??initial())
  }
  function restoreLaundry(shirt:import('../../fold.ts').Load,duration:number){
    const saved=s.get(itemId('laundry',shirt.id,1))
    if(saved?.owner===shirt.owner&&saved.def.kind==='shirt'&&saved.def.condition==='folded'){
      shirt.state='folded';shirt.seconds=duration
      return true
    }
    return laundry(shirt)
  }
  function laundry(shirt:{state:string,id:string,owner:string}){
    const {project,commit}=provider(s,'laundry',minute),changes:Change[]=[]
    project(changes,shirt.id,shirt.owner,{...parcel('shirt'),condition:shirt.state},off(shirt.state))
    return commit(changes)
  }
  const renison=provider(s,'renison',minute)
  const packed=(path:readonly string[])=>path.includes(pack)
  function mealChanges(a:{item:string,dirty:number}){
    const {project,id}=renison,changes:Change[]=[]
    const token=a.item==='renison-token',name=key('vessel',a.dirty)
    project(changes,'token',player,profiles.card,token?carry(player,'pocket1'):off('Renison'))
    if(!token&&a.item!=='none')project(changes,name,'Renison',{kind:'vessel',size:[210,150,80],mass:650,condition:a.item,socket:'shoulder'},carry(player,'shoulder'))
    if(a.dirty){
      // If the last bite preceded pack recovery, only the account could
      // reflect it at pickup. Return the empty dish in the token exchange.
      const prior=key('vessel',a.dirty-1),vessel=s.get(id(prior))
      if(vessel?.holder===player)project(changes,prior,vessel.owner,{...vessel.def,condition:'renison-empty'},off('dish-return'))
    }
    return changes
  }
  function meal(a:{item:string,dirty:number}){return renison.commit(mealChanges(a))}
  function canTakeMeal(a:Account,serving:Definition,place:Place){
    if(a.item!=='renison-token'||s.get(renison.id('token'))?.holder!==player)return false
    const changes=mealChanges({item:'meal',dirty:a.dirty})
    // Preview both loads together. The actual serving is issued by city-property.
    renison.project(changes,'serving',player,serving,place)
    return s.preview({producer:'renison',actor:player,minute:minute(),serial:s.serial('renison'),expected:{},changes}).status==='valid'
  }
  // A knocked-away serving can be recovered by its inventory id even
  // while the player's current order is empty or contains another purchase.
  function looseMeal(d:Pick<City,'property'>){
    return Object.entries(d.property?.looseFood??{}).some(([id,item])=>{
      if(!item?.exchange||item.type!=='meal'||!(item.left>0))return false
      const u=s.get(id)
      return !!u&&u.holder===null&&!u.sealedBy&&u.def.use==='life'&&u.def.kind==='meal'&&
        u.def.portions===item.left&&'xyz' in u.place&&u.place.anchor===key('loose',id)
    })
  }
  function mealCondition(d:Pick<City,'item'|'property'>,condition?:string){
    const food=d.property?.food&&s.get(d.property.food)
    const current=d.item?.type==='meal'&&d.item.left>0&&(d.item.exchange||condition==='meal'&&food&&!food.def.condition)
    return current||looseMeal(d)?'meal':'renison-empty'
  }
  function restoreMeal(a:Account,d:Pick<City,'item'|'property'>){
    const {id}=renison,token=s.get(id('token'))
    // Each completed handoff parks its numbered vessel at the dish return.
    let dirty=0,vessel=s.get(id(key('vessel',dirty)))
    while(vessel&&'anchor' in vessel.place&&vessel.place.anchor==='dish-return'){
      vessel=s.get(id(key('vessel',++dirty)))
    }
    a.dirty=dirty
    if(vessel){
      a.item=vessel.holder!==player?'none':mealCondition(d,vessel.def.condition)
      // Older saves can contain both objects, even in a dropped pack. With
      // 'none' we park only the duplicate token and leave the vessel in place.
      const duplicate=token&&(token.holder===player||packed(token.path))
      if(duplicate||a.item!=='none'&&a.item!==vessel.def.condition)meal(a)
    }else if(token&&token.holder!==player)a.item='none'
    else if(d.item?.exchange&&d.item.type==='meal'&&d.item.left>0){a.item='meal';changeMeal(a)}
    else if(token)a.item='renison-token'
    else meal(a)
  }
  function changeMeal(a:Account){
    const accepted=meal(a)
    // A paid serving from an older save may have no room for its vessel.
    if(!accepted&&a.item==='meal')a.item=s.get(renison.id('token'))?.holder===player?'renison-token':'none'
    // The final bite can empty a vessel still inside a dropped pack.
    if(a.item==='renison-empty'&&s.get(renison.id(key('vessel',a.dirty)))?.holder!==player)a.item='none'
    return accepted
  }
  function watchMealPack(a:Account,city:()=>Pick<City,'item'|'property'>){
    const {id}=renison
    let held=s.get(pack)?.holder===player
    return s.subscribe({object:pack},()=>{
      const now=s.get(pack)?.holder===player
      if(now===held)return
      held=now
      // Dispatch is read-only. Active servings remain under Life's consumption logic.
      if(a.item==='meal')return
      const vessel=s.get(id(key('vessel',a.dirty)))
      if(vessel&&packed(vessel.path)){
        a.item=!now?'none':mealCondition(city(),vessel.def.condition)
      }else if(packed(s.get(id('token'))?.path??[]))a.item=now?'renison-token':'none'
    })
  }
  return {books,response,care,picnic,city,hasCourseCopy,borrowCourseCopy,fleet,motorcycle,laundry,restoreLaundry,meal,looseMeal,canTakeMeal,changeMeal,restoreMeal,watchMealPack}
}

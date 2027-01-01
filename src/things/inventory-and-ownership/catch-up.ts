import {initial} from '../../fleet.ts'
import {account,models,type Model} from '../../device-market.ts'
import type {CityState,Item,Save} from '../../city-state.ts'
import {createInventory,itemId,key,type Data,type Request} from './index.ts'

const source='city-property',player='player'
// A city rebuilt after damage is older than the inventory, or empty. Take from
// the inventory what the two must agree on. Otherwise it treats the goods moved
// since as disputed, and a vehicle title that differs refuses every later save.
export function catchUp(store:Pick<Storage,'getItem'>,d:Save){
  let entries:Data['entries'],s:ReturnType<typeof createInventory>
  try{
    const record=JSON.parse(store.getItem('waterloo.thing.1.inventory-and-ownership')!)
    if(record?.version!==1)return
    s=createInventory(record.data)
    entries=record.data.entries
  }catch{return /* The save service owns protection of unreadable records. */}

  const book=d.property??={receipts:[],units:{}},id=(q:Request)=>key(q.producer,q.serial)
  const kept=entries.flatMap(e=>'request' in e&&e.request.receipt===source?[e.request]:[]),known=new Set(kept.map(id))
  // The copy can end with a receipt that the inventory never stored.
  book.receipts=[...kept,...book.receipts.filter(q=>!known.has(id(q)))]
  s.reconcile(source,book.receipts)

  const servings:Record<string,Item>={...book.looseFood,...(book.food&&d.item?{[book.food]:d.item}:{})}
  delete book.food;delete book.looseFood;delete d.item
  const devices=account({data:d} as CityState)
  for(const v of s.byProvider(source)){
    // A sale's number is part of the device's identity, so never reuse one.
    if(models.includes(v.def.condition as Model))devices.version=Math.max(devices.version,JSON.parse(JSON.parse(v.id)[1])[2])
    const old=servings[v.id],left=v.def.portions,path:readonly string[]=v.path
    if(!left||!old&&(v.def.use!=='life'||v.owner!==player&&!v.thefts?.length))continue
    const item:Item={...(old??{stolen:!!v.thefts?.length,...(v.def.refill?{refill:true}:{})}),type:v.def.kind as Item['type'],left}
    if('xyz' in v.place)(book.looseFood??={})[v.id]=item
    // The bag can lie anywhere with the food still in it.
    else if(v.holder===player||path.includes(itemId(source,'pack'))||v.sealedBy==='review'||'anchor' in v.place&&v.place.anchor==='review'){book.food=v.id;d.item=item}
  }

  const own=(lock:string)=>{if(!d.keys.includes(lock))d.keys.push(lock)}
  if(s.get(itemId('campus','plaza-motorcycle',1))?.owner===player)own('plaza-motorcycle')
  const fleet=d.fleet??initial(),car=s.get(itemId('fleet',fleet.vin,1)),epoch=Number(car?.def.condition)
  if(car&&epoch>fleet.epoch){
    const owner=car.owner===player?'resident':'buyer'
    d.fleet={...fleet,epoch}
    // Only a city that starts over can miss a sale. Pick up just after it.
    if(owner!==fleet.owner)Object.assign(d.fleet,{asked:true,offered:true,stage:owner==='resident'?2:12,owner,plate:null,
      keys:{seller:0,resident:0,buyer:0,[owner]:2}})
    if(owner==='resident')own(fleet.vin)
  }
}

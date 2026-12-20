import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {FoodItems} from '../../../src/things/food-and-drink-items/index.ts'
import {Journal} from '../../../src/things/food-and-drink-items/journal.ts'
import {branch} from '../../../src/things/food-and-drink-items/branch.ts'
import {census,candidates,consumers,sources} from '../../../src/things/food-and-drink-items/coverage.ts'
import {bindCity} from '../../../src/things/inventory-and-ownership/city.ts'
import {createInventory,itemId} from '../../../src/things/inventory-and-ownership/index.ts'
import {catalogue} from '../../../src/things/economy/prices.ts'

// These are contract probes against the same Inventory and city receipt
// paths as a real provider. They never register with the player's city.
export function bindings(){
 const rows=[]
 for(const owner of consumers){
  const data={keys:[],taken:[],cash:45},inventory=createInventory()
  const city={data,save(){return this.property.save(()=>true)}}
  const binding=bindCity(city,inventory,()=>780,n=>'resident/'+n)
  const service=new FoodItems(()=>{throw Error('unexpected rendering')})
  const journal=new Journal({inventory,binding,book:data.property,now:()=>0,checkpoint(){},durable:()=>true,
   save:()=>{city.save();return true},publish:(u,dose)=>service.publish(u,dose)})
  service.bind(journal)
  const hall=owner==='activity-kitchener-market',home=owner==='cooking-in-kitchens',free=owner==='community-meals-and-food-banks'
  const key=home?'plate-2':free?'roll-4':owner==='cafe-and-bakery-interiors'?'coffee-1':'hinge-1'
  const pack={parent:itemId('city-property','pack'),slot:'main'}
  const client=service.consumer(owner,{allows:q=>!hall&&(q.key===key||home&&q.key==='frozen-2'||q.verb==='portion'||q.verb==='place')})
  const inputs=[]
  if(home){
   const id=service.next()
   const supply=client.preview({actor:'player',serial:1,id,verb:'issue',revision:0,key:'frozen-2',batch:owner,to:pack})
   assert(client.contact(supply,{clear:true}).ok)
   inputs.push({id,revision:inventory.get(id).revision,portions:1})
  }
  const req={actor:'player',serial:service.serial(owner),id:service.next(),verb:home?'cook':'issue',revision:0,key,batch:owner,
   ...(home?{ingredients:inputs,quality:'good'}:{}),
   to:{actor:'player',slot:'right'}}
  const events=[]
  const off=client.subscribe({id:req.id},e=>events.push(e.event))
  assert.equal(client.catalogue().length,100)
  assert.equal(client.view('player',req.id),undefined)
  const interrupted=client.preview(req)
  if(!hall){
   client.cancel(interrupted)
   assert.equal(client.contact(interrupted,{clear:true}),undefined)
   assert.equal(inventory.get(req.id),undefined)
   const token=client.preview(req)
   const result=client.contact(token,{clear:true})
   assert(result.ok)
   assert.deepEqual(client.contact(token,{clear:true}),result)
   assert.equal(client.view('player',req.id).key,key)
   assert.deepEqual(events,['changed'])
   if(home)assert.equal(inventory.get(inputs[0].id).def.portions,3)
   const eat=owner==='eat-and-drink',pantry=owner==='kitchenware-and-pantry'
   if(eat||pantry||owner==='sit-down-restaurant-interiors'){
    const to=pantry?pack:{city:'Waterloo',room:'test',level:1,xyz:[1,.78,1],q:[0,0,0,1],anchor:'table'}
    const q={actor:'player',id:req.id,verb:eat?'portion':'place',revision:inventory.get(req.id).revision,
     serial:service.serial(owner),...(!eat?{to}:{})}
    const evidence=eat?{clear:true,elapsed:1.49}:{clear:true,upright:true,distance:.72,corners:[0,0,0,0]}
    const token=client.preview(q),result=client.contact(token,evidence)
    assert(result.ok,result.reason)
    assert.deepEqual(client.contact(token,evidence),result)
    if(eat)assert.equal(journal.save().doses.length,1)
    else assert.deepEqual(inventory.get(req.id).place,to)
   }
  }else{
   assert(!interrupted)
   assert(!inventory.get(req.id))
   assert.deepEqual(events,[])
  }
  assert.equal(data.cash,45)
  assert.equal(data.property.receipts.filter(q=>q.sale).length,0)
  off();client.release();client.release()
  assert.equal(client.preview(req),undefined)
  service.dispose()
  rows.push({owner,installed:existsSync('src/things/'+owner+'/thing.ts'),fixture:true,
   source:hall?'https://www.kitchener.ca/20367':'isolated provider',date:hall?'2026-12-14':'2026-12-20',
   city:hall||home?'Kitchener':'Waterloo',id:hall?null:req.id,reason:hall?'hall closed':free?'authorised free portion':home?'home output':'issued once',
   events})
 }
 const b=branch()
 try{
  b.glass(true);b.restrict(true);assert(!b.pick())
  assert.equal(b.read().displayed,14)
 }finally{b.dispose()}
 return rows
}
export async function audit(out){
 const survey=name=>JSON.parse(execFileSync(process.execPath,['tools/world/findings/spec-'+name+'/audit.mjs'],{encoding:'utf8',maxBuffer:8e6}))
 const a=survey('food-and-drink-items'),cold=survey('drink-coolers-and-freezers'),till=survey('checkout-counters-and-tills'),stock=survey('shop-stock-and-assortment')
 const points=a.points.concat(a.outside.map(([product,,...xyz])=>({id:0,level:0,product,xyz})))
 const rows=census(points),reverse=census(points.reverse(),[...catalogue].reverse(),[...candidates].reverse())
 assert.deepEqual(rows,reverse)
 assert.deepEqual(census([...sources().values()].flat()),rows,'refresh directory.ts from the source census')
 assert.deepEqual([a.indoor,a.outdoor,a.economy,a.profiles,a.edible,a.consumers.length],[343,3,22,52,107,11])
 assert.deepEqual([cold.drinks,cold.drinksWithFronts,till.all.placements,till.all.noTill,till.all.noOffer,stock.indoorPoints],[66,24,180,33,14,343])
 assert.deepEqual([rows.offers.length,rows.economy.length,rows.stock.length],[346,22,110])
 assert.deepEqual(a.consumers,consumers)
 const profiles=readFileSync('design/specs/shop-stock-and-assortment.md','utf8').split('\n').filter(s=>/^\d+\. .* carr(y|ies) /.test(s))
 const lines=rows.stock.map(row=>{
  const [,p,i]=row.id.split('/')
  if(!i)return row
  const description=profiles.find(s=>s.startsWith(p+'. ')).split(/ carr(?:y|ies) /)[1]
  const item=[...description.matchAll(/(?:^|, | and )(.+?) at (\d+)/g)][Number(i)-1]
  assert(item,row.id)
  return {...row,description:item[1],referenceCents:Number(item[2])}
 })
 const clients=bindings()
 const rooms=JSON.parse(execFileSync(process.execPath,['tools/things/food-and-drink-items/placements.mjs'],{encoding:'utf8'}))
 const totals=Object.fromEntries(['shelf','table','empty'].map(k=>[k,rooms.reduce((sum,r)=>sum+r[k],0)]))
 assert.deepEqual([39606058,225058918,555850424].map(id=>rooms.find(r=>r.id===id&&r.level===1)?.shelf),[101,168,264])
 const summary={extract:a.date,indoor:a.indoor,outdoor:a.outdoor,buildings:a.buildings,levels:a.levels,
  kitchenerPoints:rows.offers.filter(v=>v.city==='Kitchener').length,inferred:rows.offers.filter(v=>v.inferred).length,
  economy:rows.economy.length,menuFits:rows.economy.filter(v=>v.key).length,profiles:a.profiles,candidates:lines.length,
  stockFits:lines.filter(v=>v.key).length,consumers:clients.length,installed:clients.filter(v=>v.installed).length,
  reverse:true,rooms:rooms.length,...totals,coolerFloors:cold.drinksWithFronts,registers:till.all.placements,noTill:till.all.noTill,noOffer:till.all.noOffer}
 writeFileSync(join(out,'crosswalk.json'),JSON.stringify({summary,offers:rows.offers,economy:rows.economy,stock:lines,clients,rooms},null,2))
 console.log(summary)
}

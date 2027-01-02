import test from 'node:test'
import assert from 'node:assert/strict'
import saveState from '../src/things/save-state/thing.ts'
import inventoryThing from '../src/things/inventory-and-ownership/thing.ts'
import {createHost} from '../src/things/feature-modules/index.ts'
import {CityState} from '../src/city-state.ts'

test('an inventory this game cannot read is left alone, and the game still starts',async()=>{
  const key='waterloo.thing.1.inventory-and-ownership',wrote=console.error
  for(const text of [JSON.stringify({version:99,data:{later:true}}),'{"version":1,"data":{"entries":[{}]}}','damaged']){
    const disk=new Map([[key,text]]),state=new CityState({getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)})
    globalThis.localStorage=state.store
    let inv
    const residents={id:'resident-model',setup:()=>({service:{}})}
    // Like cigarettes, tools and sleds: it lists its own things on the way in.
    const shelf={id:'shelf',requires:[inventoryThing.id],setup(ctx){
      inv=ctx.get(inventoryThing.id)
      assert(inv.register('shelf',1,{units:[{key:'box',owner:'shop',def:{kind:'parcel',mass:1,size:[1,1,1]},place:{anchor:'shelf',offsite:true}}]}))
      return {}
    }}
    console.error=()=>{}
    const host=createHost([saveState,residents,inventoryThing,shelf],{city:{state,open:false,notify(){}},clock:{current:()=>({})}})
    try{await host.start()}finally{console.error=wrote}
    host.update({dt:.1,elapsed:1,local:{}})
    // The pack is part of the player's model.
    assert.equal(inv.get('["city-property","pack",0]').place.slot,'back')
    assert.equal(inv.commit({producer:'shelf',actor:'shop',serial:1,minute:0,expected:{},changes:[]}).reason,'busy')
    host.flush();host.stop()
    assert.equal(disk.get(key),text)
  }
})

test('records about things in the inventory wait with it, and the rest are still saved',async()=>{
  const row=id=>'waterloo.thing.1.'+id,data=JSON.stringify({version:1,data:{held:['box']}}),wrote=console.error
  // A print in progress, a bank card, an advertised bike and the like.
  const about=['3d-printing','banking-and-cards','classifieds-and-marketplace','crafting-system','held-props-and-grips',
    'physics-and-ragdoll','sleds-and-toboggans','smoking-and-vaping']
  for(const readable of [false,true]){
    const disk=new Map([...about,'economy'].map(id=>[row(id),data]))
    if(!readable)disk.set(row(inventoryThing.id),JSON.stringify({version:99,data:{}}))
    const state=new CityState({getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)})
    globalThis.localStorage=state.store
    const residents={id:'resident-model',setup:()=>({service:{walletOwners:()=>[],minute:()=>0,resolve:()=>undefined,
      adoption:()=>({records:[],values:[],through:0}),attachPossessions:()=>()=>{}}})}
    // Each finds none of its things and would say so.
    const others=[...about,'economy'].map(id=>({id,version:1,accepts:()=>true,requires:[inventoryThing.id],
      setup:ctx=>({save:()=>({held:[]}),update:()=>ctx.checkpoint()})}))
    console.error=()=>{}
    const host=createHost([saveState,residents,inventoryThing,...others],{city:{state,open:false,notify(){},life:{shirt:{id:'shirt',owner:'shop',state:'wet'},returns:{item:'none',dirty:0}},satchels:{air:new Map()}},
      people:{encounters:{},selected:[]},clock:{current:()=>({})}})
    try{await host.start()}finally{console.error=wrote}
    host.update({dt:.1,elapsed:1,local:{}});host.flush();host.stop()
    for(const id of about)assert.equal(disk.get(row(id))===data,!readable,id)
    assert.notEqual(disk.get(row('economy')),data)
  }
})

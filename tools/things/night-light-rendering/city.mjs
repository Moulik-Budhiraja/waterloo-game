import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {load} from '../../world/wishlist.mjs'
import {registry} from '../../../src/things/night-light-rendering/index.ts'

const point={id:'test',key:'test',world:'waterloo',kind:'point',level:0,rangeM:16,candela:320,kelvin:6500,
  position:{x:4207.84,y:4,z:2222.2},evidence:{placement:'synthetic'}}
const target={...point.position,y:0}
const normal={x:0,y:1,z:0}

// Exercise each actual wishlist contract without installing a second game owner.
export function consumers(){
  const ids=load().filter(i=>i.deps.includes('night-light-rendering')).map(i=>i.id)
  const bindings=[]
  for(const id of ids){
    const host=registry(),api=host.service
    const reader=['wet-reflections-at-night','light-pollution-skyglow','night-insect-glow-under-lights'].includes(id)
    const panel=/window|signage|screen/.test(id)
    const spot=/headlight|handheld|emergency|lumen|street-light|sports/.test(id)
    const group=/festoon|holiday|light-structures|fire/.test(id)
    const handle=api.register(reader?'fixture':id)
    const list=Array.from({length:group?3:1},(_,i)=>{
      const key=id+'/'+i
      const shape=panel?{kind:'rectangle',axis:{x:0,y:-1,z:0},up:{x:0,y:0,z:1},width:2,height:2}:
        spot?{kind:'spot',axis:{x:0,y:-1,z:0},inner:10,outer:30,...(id==='event-lumen'?{projection:()=>.5}:{})}:{}
      return {...point,...shape,id:key,key,socket:key,circuit:id,position:{...point.position,x:point.position.x+i}}
    })
    const events=[]
    const off=api.subscribe('meter',event=>events.push(event))
    handle.replace(0,list)
    const active=()=>api.query({min:target,max:target},point.world)
    assert.equal(active().length,list.length)
    const light=api.at(target,normal)
    assert(light.light>0&&light.lux>0)
    if(id==='event-lumen')assert.equal(light.lux,19.921875/2)
    assert.equal(api.current().sources.length,list.length)
    handle.patch(1,[{...list[0],enabled:false}],[])
    assert.equal(active().length,list.length-1)
    handle.patch(2,[{...list[0],position:{...point.position,x:point.position.x+32}}],[])
    assert.equal(active().length,list.length-1)
    handle.patch(3,[],list.map(s=>s.id))
    assert.equal(api.at(target).lux,0)
    assert.equal(events.length,4)
    off();handle.dispose();host.stop()
    bindings.push({id,reader,installed:existsSync('src/things/'+id+'/thing.ts'),lux:light.lux})
  }
  assert.equal(bindings.length,25)
  return bindings
}

export function reconcile({sources,keys}){
  const pending=new Set(keys),seen=new Set(),groups={}
  assert.equal(pending.size,keys.length)
  for(const s of sources){
    const {x,z}=s.position,key=s.owner+'/'+Math.floor(x/256)+'_'+Math.floor(z/256)
    const group=groups[key]??={count:0,unmatched:[]}
    group.count++
    if(!pending.delete(s.owner+'/'+s.id)||seen.has(s.key))group.unmatched.push(s.key)
    seen.add(s.key)
  }
  assert.equal(pending.size,0)
  assert.deepEqual(Object.values(groups).flatMap(g=>g.unmatched),[])
  return groups
}

export async function city({snap,page,save,near,clear,views,compare}){
  const inventory=await snap('inventory',{inventory:true})
  const pages=reconcile(inventory.data)
  const contracts=consumers()
  save('pages',{pages,contracts})
  const keys=new Set(JSON.parse(readFileSync('public/assets/campus.json')).tiles)
  const positions=[...keys].map(key=>{
    const [x,z]=key.split('_').map(n=>256*Number(n)+128)
    return {x,y:0,z}
  })
  positions.push(target)
  const records=positions.map(({x,z},i)=>({...point,id:'point/'+i,key:'test/'+i,position:{x,y:4,z}}))
  const state=()=>page.evaluate(()=>({pages:[...walk.terrain.ground.pages.keys()].sort(),tiles:[...walk.terrain.tiles.keys()].sort(),
    pose:[walk.p.x,walk.p.y,walk.p.z],seed:__take.seed}))
  const before=await state()
  const resident=inventory.data.pages
  assert.deepEqual(Object.keys(resident).sort(),before.pages)
  const ids=new Set(inventory.data.keys)
  for(const list of Object.values(resident)){
    assert.equal(new Set(list).size,list.length)
    assert(list.every(id=>ids.has(id)))
  }
  save('resident',resident)
  const input={isolate:true,barriers:[],queries:positions}
  const off=await snap('empty',input)
  const on=await snap('centres',{...input,records,points:[{position:target,normal}]})
  const removed=await snap('removed',input)
  const after=await state()
  assert.deepEqual(before,after)
  assert.equal(positions.length,142)
  for(const row of [off,on,removed]){
    assert.equal(row.data.queries.length,positions.length)
    assert.deepEqual(row.actors,clear.actors)
    for(const s of row.data.queries)near(s.lux,row===on?19.921875:0)
  }
  for(const v of on.data.samples[0].shader)near(v,19.921875/20,.001)
  const restored=await snap('restored')
  for(const {id} of views.slice(0,2)){
    assert.equal((await compare(off.paths[id],removed.paths[id])).pixels,0)
    assert.equal((await compare(inventory.paths[id],restored.paths[id])).pixels,0)
  }
  console.log('Pages, owners, probes, terrain',Object.keys(pages).length,contracts.length,positions.length,before.pages.length)
  return {before,after,positions,contracts,pages}
}

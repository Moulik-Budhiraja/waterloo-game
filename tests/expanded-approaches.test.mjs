import test from 'node:test'
import assert from 'node:assert/strict'
import {ground,phys} from './world.mjs'
import {Walker} from '../src/physics.ts'
import {inventory} from '../tools/world/findings/release-expanded-city-approaches/inventory.mjs'

const rows=inventory()
test('expanded city keeps its original openings and reports every access violation',()=>{
  const outer=rows.filter(t=>t.newlyIncluded)
  assert.ok(rows.length>=2089&&outer.length>=416)
  assert.deepEqual(rows.filter(t=>t.errors.length),[])
  for(const [id,count] of [[760395759,1],[760395761,1],[775831540,2],[775831541,1],
    [779234403,1],[779234407,1],[779234408,1],[779234409,1],[779234412,2],
    [1055860428,2],[1055860430,1],[1055860436,2],[1055860437,1],[1174907691,1],
    [1174907692,1],[1174907701,1],[1174907703,1],[1176821716,1],[1176821721,1],
    [1176821746,1],[1183834458,1],[1183834474,2]]){
    const bays=outer.filter(t=>t.id===id&&t.type==='garage')
    assert.equal(bays.length,count,'Lost garage at '+id)
    for(const {path} of bays){
      assert.ok(path,'Missing apron at '+id)
      const [[x,z],[u,v]]=path,d=Math.hypot(u-x,v-z)
      walk([[u,v],[x+.46*(u-x)/d,z+.46*(v-z)/d]],true)
    }
  }
})

function walk(route,paved=false){
  const w=new Walker(),[x,z]=route[0]
  w.teleport(x,phys.height(x,z),z,0)
  for(const [u,v] of [...route.slice(1),...route.slice(0,-1).reverse()]){
    const distance=()=>Math.hypot(w.x-u,w.z-v)
    const frames=Math.ceil(60*(distance()/1.8+1))
    for(let i=0;i<frames&&distance()>.055;i++){
      w.tick(1/60,{forward:1,right:0},Math.atan2(w.x-u,w.z-v),phys)
      if(paved)assert.notEqual(ground.surface(w.x,w.z),1,'Grass on apron at '+[w.x,w.z])
      assert.ok(w.grounded&&Math.abs(w.y-ground.at(w.x,w.z))<.015,'Lost contact at '+[w.x,w.z])
    }
    assert.ok(distance()<.06,'Stopped at '+[w.x,w.z]+' heading to '+[u,v])
  }
}
for(const [id,start] of [
  [113021799,[[1174.03,-448.05],[1169.23,-445.9],[1143.95,-434.18]]],
  [760395766,[[509.19,-1087.31]]],
  [167410344,[[1226,-143.8],[1228.53,-138.8]]],
  [775831541,[[849.21,939],[858.4,954.64],[860.94,953.15],[862.45,955.07]]],
  [779234408,[[690.98,1094.61],[708.18,1084.36],[710.28,1084.36],[714.38,1081.83],[716.5,1083.38]]],
  [1183834474,[[-782.3,1045.23],[-769.76,1060.94]]]
])test('walk to the threshold and back at '+id,()=>{
  for(const {path} of rows.filter(t=>t.id===id)){
    const [[x,z],[u,v]]=path,d=Math.hypot(x-u,z-v)
    walk([...start,...path.slice(1).reverse(),[x+.46*(u-x)/d,z+.46*(v-z)/d]])
    assert.ok(phys.blocked(x,ground.at(x,z)+.28,z,.24),'Exterior wall should stop the walker')
  }
})

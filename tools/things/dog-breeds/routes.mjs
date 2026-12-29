// node tools/things/dog-breeds/routes.mjs /absolute/path/to/catalogue.json
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Group,Vector3} from 'three'
import {phys} from '../../../tests/world.mjs'
import {DogWalks} from '../../../src/dog-walk.ts'
import {sample} from '../../../src/paths.ts'
import {walks} from '../../../src/things/dog-breeds/walk.ts'
import {dogKey} from '../../../src/things/damage-model/population.ts'
import {resolve} from '../../../src/things/dog-breeds/profile.ts'

const {routes}=JSON.parse(readFileSync(process.argv[2],'utf8'))
const pairs=routes.filter(r=>r.dog)
const records=new Map(),failures=[]
global.fetch=async path=>new Response(readFileSync('public'+path))
const load=name=>new GLTFLoader().parseAsync(new Uint8Array(readFileSync('public/assets/'+name+'.glb')).buffer,'')
const host=new DogWalks(phys,[]),adapter=walks(phys)
host.asset=await load('dog')
const {scene:group}=await load('pedestrian'),parent=new Group()
parent.add(group)
const npc={group,bones:{HandL:group.getObjectByName('HandL')}}
let frames=0,skipped=0,error=0
try{
  for(const {path:m,dog} of pairs){
    const id=dogKey(m),record=resolve(id)
    assert.deepEqual(resolve(id),records.get(id)??record)
    records.set(id,record)
    host.routes.set(m,dog)
    for(const offset of [0,2*(m.span/m.speed+2.7)*10000]){
      for(let i=0;i<=12;i++){
        const t=offset+i/60
        sample(m,t)
        group.position.set(m.x,phys.plan.floor(m.x,m.z),m.z)
        group.rotation.y=m.a
        host.reset()
        host.show(phys,npc,m,8,t,[],false)
        adapter.finish()
        if(!host.used){skipped++;continue}
        const w=adapter.active.get(id)
        await w.ready
        assert.deepEqual(w.dog,record)
        if(w.reason){failures.push({id,t,reason:w.reason});continue}
        const slot=host.pool[0].root
        assert.ok(!slot.children[0].visible&&w.skin.root.visible)
        const lead=new Vector3().fromBufferAttribute(slot.children[1].geometry.attributes.position,12)
        error=Math.max(error,lead.distanceTo(new Vector3(...w.lead)))
        frames++
      }
      host.reset();adapter.finish()
      assert.equal(adapter.active.size,0)
    }
    host.routes.delete(m)
  }
  assert.ok(error<.001)
  console.log(JSON.stringify({frames,skipped,error,failures,records:[...records.values()]}))
}finally{adapter.dispose()}

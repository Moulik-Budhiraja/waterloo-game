import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshLambertMaterial,Vector3} from 'three'
import {Ground} from '../src/height.ts'
import {Bounds} from '../src/physics.ts'
import {PropBatch} from '../src/things/street-prop-instancing/batch.ts'
import {StreetProps} from '../src/things/street-prop-instancing/index.ts'
import {families} from '../src/things/street-prop-instancing/families.ts'
import {placement} from '../src/things/street-prop-instancing/pages.ts'
import {callback,compare,decode} from '../tools/things/street-prop-instancing/decode.mjs'
import {fixtureRow,adopted} from '../tools/things/street-prop-instancing/rows.mjs'
import {legacy} from '../tools/things/world-streaming/queries.mjs'

const asset=p=>readFileSync(new URL('../public/assets/'+p,import.meta.url))
const bytes=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
const data=JSON.parse(asset('campus.json')),h=asset('ground.bin'),s=asset('cover.bin')
const {fixtures}=legacy(data,JSON.parse(asset('assembly.json')),h,s),ground=new Ground(bytes(h),bytes(s))
const kept=fixtures.filter(r=>!r.blocked)

test('the packer keeps every accepted hydrant and drain under its source row',()=>{
  const count=(kind,label)=>kept.filter(({post})=>post[3]===kind&&(label===undefined||(post[4]==='double')===label)).length
  assert.deepEqual([count('hydrant'),count('drain',false),count('drain',true)],[174,474,71])
  assert.deepEqual(fixtures.filter(r=>r.blocked).map(r=>[r.id,r.blocked]),[['posts:873','building']])
  const source=data.streetPlan.posts.map((p,i)=>[p,i]).filter(([p])=>adopted(p)).map(([,i])=>'posts:'+i)
  assert.deepEqual(fixtures.map(r=>r.id),[...source,'university-west-drain'])
  const caps={}
  for(const {post} of kept)if(post[3]==='hydrant')caps[post[4]]=(caps[post[4]]??0)+1
  assert.deepEqual(caps,{Blue:166,Green:6,Red:1,null:1})
})

test('every uploaded vertex matches the original street callback',()=>{
  const batch=new PropBatch({material:()=>new MeshLambertMaterial()}),outdoor=new Bounds()
  const service=new StreetProps({world:'waterloo',ground,outdoor,batch})
  for(const f of families)service.registerFamily(f)
  const byId=new Map(kept.map(r=>[service.key('street-plan',r.id),r]))
  const rows=kept.map(r=>{
    const {row,value}=fixtureRow(r)
    return placement(JSON.parse(JSON.stringify({id:r.id,row,value})))
  })
  service.stageRows({},rows).publish();batch.sync()
  const worst={position:0,normal:0,color:0,uv:0},seen=new Set()
  let moved=0,components=0,reach=0
  for(const mesh of batch.group.children){
    const slots=batch['kinds'].get(mesh.name).slots
    for(let i=0;i<mesh.count;i++){
      const {key,box}=slots.ids[i],source=byId.get(key),original=callback(source,ground)
      const d=compare(decode(mesh,batch.table,i),original)
      assert.deepEqual([...mesh.geometry.index.array],original.indices)
      assert.deepEqual([...mesh.geometry.attributes.surface.array],original.kinds)
      for(const k in worst)worst[k]=Math.max(worst[k],d[k])
      moved+=d.moved;components+=d.components;seen.add(key)
      for(let v=0;v<original.positions.length;v+=3){
        const [x,y,z]=original.positions.slice(v,v+3)
        assert.ok(x>=box.min.x-1e-3&&x<=box.max.x+1e-3&&y>=box.min.y-1e-3&&y<=box.max.y+1e-3&&z>=box.min.z-1e-3&&z<=box.max.z+1e-3)
        const r=Math.hypot(x-source.p[0],z-source.p[2])
        assert.ok(r<=fixtureRow(source).reach,'reach '+r+' '+key)
        reach=Math.max(reach,r)
      }
    }
  }
  assert.equal(seen.size,719)
  // The baked light reads the model through each instance matrix instead. One
  // plane per grate follows the ground, apart from the few that cross a kink.
  const baked=[],v=new Vector3()
  for(const mesh of batch.group.children)for(let i=0;i<mesh.count;i++){
    const {key,matrix}=batch['kinds'].get(mesh.name).slots.ids[i],{positions}=callback(byId.get(key),ground),p=mesh.geometry.attributes.position
    let height=0
    for(let n=0;n<p.count;n++){
      v.fromBufferAttribute(p,n).applyMatrix4(matrix)
      assert.ok(Math.hypot(v.x-positions[3*n],v.z-positions[3*n+2])<1e-3)
      height=Math.max(height,Math.abs(v.y-positions[3*n+1]))
    }
    baked.push(height)
  }
  assert.ok(Math.max(...baked)<.025&&baked.filter(h=>h>.01).length<=10,'baked height '+Math.max(...baked))
  assert.ok(worst.position<1e-3&&worst.normal<1e-6&&worst.color<1e-6&&worst.uv<1e-6,JSON.stringify(worst))
  // Most land on the very same float. The rest are on the next one, which is
  // 0.12 mm away at this distance from the origin.
  assert.ok(worst.position<1.3e-4&&moved/components<.02,JSON.stringify({worst,moved,components}))
  // The hydrant circles are the ones that the street loop inserted.
  const walls=[...new Set([...outdoor.grid.cells.values()].flat())]
  assert.equal(walls.length,174)
  const at=new Set(kept.filter(r=>r.post[3]==='hydrant').map(r=>[r.p[0],r.p[2],.175,r.p[1]-.15,r.p[1]-.15+.922].join()))
  for(const w of walls)assert.ok(at.has([...w.a,w.r,w.base,w.top].join()))
  service.dispose()
  assert.equal([...outdoor.grid.cells.values()].flat().length,0)
})

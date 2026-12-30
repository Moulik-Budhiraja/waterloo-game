import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Vector3} from 'three'
import {createCanvas} from '@napi-rs/canvas'
import {phys} from '../../../tests/world.mjs'
import {Walker} from '../../physics.ts'
import {Life} from '../../life.ts'
import {getModels,Person} from '../../people.ts'
import {clearance} from './clearance.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {advanceStroke} from './stroke.ts'

// Independently check the skinned mesh, including the fingers during approach
// and both shoes as weight transfers to the deck.
test('student clears the solid and plants both palms without sliding',async t=>{
  t.mock.method(GLTFLoader.prototype,'loadAsync',async function(path){
    const data=await readFile(new URL('../../../public'+path,import.meta.url))
    return this.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
  })
  globalThis.document={createElement:()=>createCanvas(96,96)}
  t.after(()=>delete globalThis.document)
  const actor=new Person((await getModels()).student),life=new Life(),v=new Vector3(),meshes=[]
  actor.model.traverse(m=>{if(m.isSkinnedMesh)meshes.push(m)})
  for(const [top,gap,from] of [[1.3,.55,0],[1.03,.4,0],[1.6,.4,0],[2,.4,0],[3.2,.4,0],[2,.56,0],[2,.4,Math.PI/3]]){
    const p=new Walker()
    p.teleport(0,.9,0,from);p.grounded=false
    p.mantle={x:0,y:.9,z:0,tx:0,ty:top,tz:-gap-.3,start:0,
      stroke:{gap,from,yaw:0,face:{outward:[0,0,1],point:[0,top,-gap]}}}
    const service=new PhysicsService()
    service.registerBody({owner:'lab',id:'lip',mode:'static',position:[0,top/2,-gap-1],
      parts:[{id:'lip',shape:{kind:'box',half:[1.5,top/2,1]}}]})
    const check=clearance(actor,service)({...p.mantle.stroke,request:{feet:[0,.9,0]},
      face:{...p.mantle.stroke.face,stand:[0,top,-gap-.3],hands:[[-.2,top,-gap-.02],[.2,top,-gap-.02]]}})
    assert(check?.(0),JSON.stringify({top,gap,from,fit:!!check}))
    service.dispose()
    for(let i=1;i<=62;i++){
      p.elapsed=i/120
      advanceStroke(p,p.elapsed)
      life.pose(p,actor,phys,{arm:4,detail:{blend:0}})
      actor.group.updateMatrixWorld(true)
      const gaps=[Infinity,Infinity]
      let penetration=0,bone
      for(const m of meshes)for(let j=0;j<m.geometry.attributes.position.count;j++){
        m.getVertexPosition(j,v).applyMatrix4(m.matrixWorld)
        const d=Math.min(-gap-v.z,top-v.y)
        const name=m.skeleton.bones[m.geometry.attributes.skinIndex.getX(j)].name
        if(d>penetration){penetration=d;bone=name}
        if(name==='HandR'||name==='HandL'){
          const k=Number(name==='HandR')
          gaps[k]=Math.min(gaps[k],Math.hypot(v.x-(k?.2:-.2),v.y-top,v.z+gap+.02))
        }
      }
      assert(penetration<=.001,JSON.stringify({top,gap,from,i,bone,penetration}))
      if(i>=12&&i<=24)assert(Math.max(...gaps)<=.0025,JSON.stringify({top,gap,from,i,gaps}))
    }
  }
})

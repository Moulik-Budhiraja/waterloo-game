import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {readCompatibility} from '../../../src/things/asset-pipeline/index.ts'

export function inventory(){
  const registry=JSON.parse(readFileSync('public/assets/things/asset-pipeline/compatibility.json'))
  const owners={student:'main',Bea:'neighbours',Ivo:'neighbours',Nora:'neighbours',Maya:'neighbours'}
  for(const role of ['pedestrian','reader','scholar','varsity','runner','server','barista'])owners[role]='crowd'
  const paths=readdirSync('public',{recursive:true}).filter(p=>p.endsWith('.glb')).sort()
  const bodies=[]
  for(const path of paths){
    // The locomotion library has its own rig and transfer checks. Keep
    // requiring compatibility records for every newly discovered human.
    if(path.startsWith('assets/things/animal-rigs-and-locomotion/'))continue
    const bytes=readFileSync('public/'+path)
    const g=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
    if(!g.skins?.length)continue
    const hash=createHash('sha256').update(bytes).digest('hex')
    const file=readCompatibility(registry,path,hash)
    const name=path.split('/').pop().slice(0,-4)
    assert(owners[name],'unidentified skin '+path)
    assert.equal(g.skins.length,1)
    const joints=g.skins[0].joints.map(i=>g.nodes[i].name)
    assert.equal(new Set(joints).size,17)
    const triangles=g.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+g.accessors[p.indices??p.attributes.POSITION].count/3,0)
    bodies.push({path,name,owner:owners[name],hash,joints,triangles,shared:file.records.flatMap(r=>r.shared)})
  }
  assert.deepEqual(bodies.map(b=>b.name),Object.keys(owners).sort())
  return bodies
}

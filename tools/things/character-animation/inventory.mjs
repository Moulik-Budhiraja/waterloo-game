import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {readAsset,readCompatibility} from '../../../src/things/asset-pipeline/index.ts'

export function inventory(){
  return skinInventory().adults
}

export function skinInventory(read=readFileSync){
  const registry=JSON.parse(read('public/assets/things/asset-pipeline/compatibility.json'))
  const owners={student:'main',Bea:'neighbours',Ivo:'neighbours',Nora:'neighbours',Maya:'neighbours'}
  for(const role of ['pedestrian','reader','scholar','varsity','runner','server','barista'])owners[role]='crowd'
  const paths=readdirSync('public',{recursive:true}).filter(p=>p.endsWith('.glb')).sort()
  const adults=[],animals=[],studies=[]
  let child
  for(const path of paths){
    const bytes=read('public/'+path)
    const g=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
    if(!g.skins?.length)continue
    assert.equal(g.skins.length,1,path)
    const joints=g.skins[0].joints.map(i=>g.nodes[i].name)
    const hash=createHash('sha256').update(bytes).digest('hex')
    const animal=path.match(/^assets\/things\/(animal-rigs-and-locomotion|dog-breeds)\/([^/]+)\/([^/]+)$/)
    if(animal){
      const [,item,model,file]=animal
      const asset=readAsset(JSON.parse(read('public/assets/things/'+item+'/'+model+'/manifest.json')))
      assert(asset.item===item&&asset.model===model&&asset.animal&&asset.variants.some(v=>v.outputs.includes(file)),path)
      assert.equal(asset.files[file].sha256,hash,path)
      assert.deepEqual(joints.toSorted(),asset.joints.map(j=>j.id).sort(),path)
      assert(joints.includes('pelvis'),path)
      animals.push(path)
      continue
    }
    // The passenger uses the human skeleton with shorter limbs and its
    // own carry poses. Only the adult builds have fitted typing motions.
    if(path==='assets/things/group-walking-and-formations/child.glb'){
      const hips=g.nodes[g.skins[0].joints[joints.indexOf('Hips')]]
      assert(Math.abs(hips?.translation?.[1]-.46)<.001,path)
      child={path,joints}
      continue
    }
    // Art studies keep their own short rig and are recorded by their item.
    // They are never played, so they need no compatibility record.
    const study=path.match(/^assets\/things\/art-reference-set\/([^/]+)$/)
    if(study){
      const {entries}=JSON.parse(read('public/assets/things/art-reference-set/manifest.json'))
      const entry=entries.find(e=>Object.hasOwn(e.files,study[1]))
      assert.equal(entry?.files[study[1]].sha256,hash,path)
      assert.deepEqual(joints.toSorted(),entry.joints.map(j=>'joint__'+j.id).sort(),path)
      studies.push(path)
      continue
    }
    const file=readCompatibility(registry,path,hash)
    const name=path.split('/').pop().slice(0,-4)
    assert(owners[name],'unidentified skin '+path)
    assert.equal(new Set(joints).size,17)
    const triangles=g.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+g.accessors[p.indices??p.attributes.POSITION].count/3,0)
    adults.push({path,name,owner:owners[name],hash,joints,triangles,shared:file.records.flatMap(r=>r.shared)})
  }
  assert.deepEqual(adults.map(b=>b.name),Object.keys(owners).sort())
  assert.deepEqual(child?.joints.toSorted(),adults.find(b=>b.name==='student').joints.toSorted())
  return {adults,child,animals,studies}
}

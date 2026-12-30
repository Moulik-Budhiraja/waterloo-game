import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {shells} from '../../../src/things/vehicle-framework/models.ts'

const owners=['stalls','motors','driving','cabins','traffic','transit','fleet','cycles','terminal-plan','light-rail','cycle-parking','yard-life','fleet-world']
const qa=['city','cabins','traffic','motors','fleet','cycles','transit','streaming','activityTest','vehicleLab']
const read=path=>readFileSync(path,'utf8')
export function migration(root,out,baseline){
  const selectors={},importers={},exports={},nodes={}
  for(const name of owners){
    importers[name]=[]
    exports[name]=[...read('src/'+name+'.ts').matchAll(/^export (?:async )?(?:type|class|interface|const|function) (\w+)/gm)].map(m=>m[1])
  }
  for(const base of ['src','tools','tests']){
    for(const path of readdirSync(base,{recursive:true}).sort()){
      if(!/\.(mjs|ts)$/.test(path))continue
      const file=base+'/'+path,s=read(file)
      for(const [,name] of s.matchAll(/(?:from\s*|import\s*\()['"][^'"]*\/([\w-]+)\.ts['"]/g)){
        if(importers[name]&&!importers[name].includes(file))importers[name].push(file)
      }
      for(const [,key] of s.matchAll(/\bwalk\??\.(\w+)/g)){
        const list=selectors[key]??=[]
        if(!list.includes(file))list.push(file)
      }
    }
  }
  for(const {path} of shells){
    const data=readFileSync(resolve(root,path))
    const gltf=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)).toString())
    nodes[path]=gltf.nodes.map(n=>n.name)
    assert(nodes[path].includes(path.slice(7,-4)))
    for(const mesh of gltf.meshes)for(const p of mesh.primitives){
      for(const name of ['_SURFACE','POSITION','NORMAL'])assert(name in p.attributes,path+' '+name)
    }
  }
  const current={selectors,importers,exports,nodes,qa}
  writeFileSync(resolve(out,'migration.json'),JSON.stringify(current,null,2))
  if(baseline){
    const prior=JSON.parse(read(baseline))
    for(const category of ['exports','nodes'])for(const [owner,list] of Object.entries(prior[category])){
      for(const name of list)assert(current[category][owner]?.includes(name),owner+' lost '+name)
    }
    for(const name of prior.qa)assert(qa.includes(name),name)
  }
  return current
}
export async function checkWalk(page){
  const missing=await page.evaluate(keys=>keys.filter(k=>!(k in walk)),qa)
  assert.deepEqual(missing,[])
  assert(await page.evaluate(()=>walk.motors.bins.slice(0,4).every(b=>['_surface','_axle','_condition'].every(k=>b.geometry.hasAttribute(k)))))
}

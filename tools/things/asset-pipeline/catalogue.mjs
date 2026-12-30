import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readdirSync,readFileSync,writeFileSync,mkdirSync,copyFileSync,unlinkSync,existsSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {Matrix4,Vector3,Quaternion} from 'three'
import {unpack,sha} from './measure.mjs'
import {evidence} from './compatibility/evidence.mjs'
import {candidates} from './candidates.mjs'
import {conformance} from './conformance.mjs'
import {recipes,rebuild} from './rebuild.mjs'
import {reference} from './review.mjs'
import {build} from './asset.mjs'
import {things,published,owners,itemExports} from './owners.mjs'

const court='assets/campus-bench.glb'
const fields=['meshes','nodes','skins','animations','images']
const save=(path,value)=>writeFileSync(path,JSON.stringify(value,null,2))
function walk(root,prefix=''){
  return readdirSync(join(root,prefix),{withFileTypes:true}).flatMap(d=>{
    // Registry keys are public URLs, not native filesystem paths.
    const p=prefix?prefix+'/'+d.name:d.name
    if(d.isSymbolicLink())throw Error('Unsupported link '+p)
    return d.isDirectory()?walk(root,p):/\.glb$/i.test(p)?[p]:[]
  }).sort()
}
function selectors(path,g){
  const roots=g.scenes[g.scene??0].nodes, groups=new Map()
  // Items export one level to a file. Only the older files mix near and far roots.
  if(path.startsWith(things))return [{id:path.split('/').pop().slice(0,-4),near:[...roots],far:[]}]
  for(const i of roots){
    const name=g.nodes[i].name??String(i)
    let id=path.split('/').pop().slice(0,-4)
    if(path===court)id=name.match(/^(Backless|Backed|Table)/)?.[1]
    if(path==='cycles.glb'||/\/(device-models|lounge-seating|study-props|campus-notices|grt)\.glb$/.test(path))id=name
    if(/\/(campus-lamp|edge-stones|racks)\.glb$/.test(path))id=name.replace(/ ?far.*$/i,'').toLowerCase()
    assert(id,'Unknown root '+name)
    const group=groups.get(id)??{id,near:[],far:[]}
    group[/far/i.test(name)?'far':'near'].push(i)
    groups.set(id,group)
  }
  return [...groups.values()]
}
function inspect(path,b,model){
  const {g,bin,canonical}=unpack(b,!model,model?.asset)
  const nodes=Array(g.nodes.length).fill(null)
  function visit(i,parent,world){
    const n=g.nodes[i]
    assert(n&&nodes[i]===null,'Invalid node or duplicate parent '+i)
    const local=n.matrix?new Matrix4().fromArray(n.matrix):new Matrix4().compose(new Vector3(...(n.translation??[0,0,0])),new Quaternion(...(n.rotation??[0,0,0,1])),new Vector3(...(n.scale??[1,1,1])))
    const matrix=world.clone().multiply(local)
    assert(matrix.elements.every(Number.isFinite))
    const parts=[]
    if(n.mesh!==undefined)for(const p of g.meshes[n.mesh].primitives){
      const positions=g.accessors[p.attributes.POSITION]
      // This is a morph lookup keyed by vertex, not a triangle draw.
      const lookup=path===things+'melee-punching/fists.glb'&&p.mode===0&&p.attributes._INDEX!==undefined&&p.targets?.length
      if(!lookup)assert.equal(p.mode??4,4)
      if(p.material!==undefined)assert(g.materials[p.material])
      const index=p.indices===undefined?null:g.accessors[p.indices]
      if(p.indices!==undefined){
        assert(index&&index.type==='SCALAR')
        const v=g.bufferViews[index.bufferView],size=({5121:1,5123:2,5125:4})[index.componentType]
        assert(size)
        for(let j=0;j<index.count;j++){
          const offset=(v.byteOffset??0)+(index.byteOffset??0)+j*(v.byteStride??size)
          assert(bin.readUIntLE(offset,size)<positions.count,'Index outside position array')
        }
      }
      const count=index?.count??positions.count
      if(lookup)parts.push({...p,triangles:0,points:count})
      else{
        assert.equal(count%3,0)
        parts.push({...p,triangles:count/3})
      }
    }
    nodes[i]={...n,parent,world:matrix.elements,parts}
    for(const child of n.children??[])visit(child,i,matrix)
  }
  const records=selectors(path,g)
  for(const record of records)for(const level of ['near','far']){
    let triangles=0,draws=0
    const sum=i=>{
      for(const p of nodes[i].parts){
        triangles+=p.triangles
        const m=g.materials?.[p.material]
        draws+=m?.alphaMode==='BLEND'&&m.doubleSided?2:1
      }
      for(const child of nodes[i].children??[])sum(child)
    }
    for(const i of record[level]){visit(i,null,new Matrix4());sum(i)}
    record[level]={roots:record[level],triangles,draws}
  }
  assert(nodes.every(Boolean),'Unaccounted node')
  return {...conformance(path,g,bin,nodes,records,model),sha256:sha(b),canonical,bytes:b.length,counts:Object.fromEntries(fields.map(k=>[k,g[k]?.length??0])),
    records,nodes,materials:g.materials??[],skins:g.skins??[],animations:g.animations??[],images:g.images??[],qualifiedReductions:[]}
}
export function scan(root='public',registry,tools){
  const found=registry?{errors:[]}:published(root,tools)
  registry??=[...owners(found.models),...tools?[]:itemExports()]
  const byPath=Map.groupBy(registry,([p])=>p)
  const paths=walk(root),seen=new Set(paths),missing=[],duplicates=[],removed=[],files=[],{errors}=found
  const counts=Object.fromEntries(fields.map(k=>[k,0]))
  for(const path of paths){
    const entries=byPath.get(path)??[]
    if(!entries.length)missing.push(path)
    if(entries.length>1)duplicates.push(path)
    try{
      const [,script=null,kind=entries.length?'legacy':null,model]=entries[0]??[]
      const data=inspect(path,readFileSync(join(root,path)),model)
      if(model&&data.sha256!==model.file.sha256)data.defects.push({reason:'Differs from its manifest'})
      for(const k of fields)counts[k]+=data.counts[k]
      files.push({path,script,kind,...model&&{model:model.key,level:model.level,reference:model.asset.reference},...data})
    }catch(e){errors.push({path,error:e.message})}
  }
  for(const [p] of registry)if(!seen.has(p))removed.push(p)
  return {paths,counts,missing,duplicates,removed,errors,files}
}
export function courtTotals(){
  const records=inspect(court,readFileSync('public/'+court)).records
  return ['near','far'].map(level=>records.reduce((sum,r)=>sum+r[level].triangles*({Backed:4,Backless:23,Table:9})[r.id],0))
}
export function fixture(out){
  const root=join(out,'fixture'),registry=[...recipes].filter(([p])=>[court,'cycles.glb'].includes(p))
  for(const [p] of registry){
    mkdirSync(dirname(join(root,p)),{recursive:true})
    copyFileSync('public/'+p,join(root,p))
  }
  const a=scan(root,registry)
  assert.equal(a.paths.length,2)
  assert.deepEqual(a.errors,[])
  assert.deepEqual(a.missing,[])
  mkdirSync(join(root,'deep/nested'),{recursive:true})
  const extra='deep/nested/copy.glb'
  copyFileSync(join(root,court),join(root,extra))
  const b=scan(root,registry)
  assert.equal(b.paths.length,3)
  assert.deepEqual(b.missing,[extra])
  unlinkSync(join(root,extra))
  assert.deepEqual(scan(root,[...registry,registry[0]]).duplicates,[registry[0][0]])
  assert.deepEqual(scan(root,registry),a)
}
// Rebuild every published model and compare it with the shipped files. A shared
// build.mjs makes that comparison itself unless it is told to publish.
async function compare(out,signal){
  const {models}=published(),failed=new Map(),shared=Map.groupBy(models.filter(m=>m.script.endsWith('.mjs')),m=>m.script)
  for(const {key,script,family} of models.filter(m=>m.script.endsWith('.py'))){
    if(family){failed.set(key,'Requires item-specific rebuild: '+script);continue}
    try{await build(key,join(out,'models',key),{compare:true,signal})}
    catch(e){signal.throwIfAborted();failed.set(key,e.message)}
  }
  for(const [script,group] of shared){
    const dir=join(out,'models',group[0].asset.item,'shared')
    mkdirSync(dir,{recursive:true})
    const child=spawn(process.execPath,[script,dir],{stdio:['ignore','ignore','pipe'],signal,killSignal:'SIGKILL'})
    let log=''
    child.stderr.on('data',b=>log+=b)
    const [code]=await once(child,'close')
    signal.throwIfAborted()
    writeFileSync(join(dir,'build.log'),log)
    if(code!==0)for(const {key} of group)failed.set(key,script+' exit '+code)
  }
  save(join(out,'models.json'),{checked:models.map(m=>m.key),failed:Object.fromEntries(failed)})
  return failed
}
export async function audit(out,signal){
  const result=scan()
  save(join(out,'catalogue.json'),result)
  const paths=readdirSync('public',{recursive:true}).filter(p=>/\.glb$/i.test(p)).map(p=>p.replaceAll('\\','/')).sort()
  assert.deepEqual(result.paths,paths)
  const counts=Object.fromEntries(fields.map(k=>[k,0]))
  for(const p of paths){
    const bytes=readFileSync('public/'+p)
    const data=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
    for(const k of fields)counts[k]+=data[k]?.length??0
  }
  assert.deepEqual(result.counts,counts)
  for(const k of ['missing','duplicates','removed','errors'])assert.deepEqual(result[k],[])
  const registry='tools/things/art-reference-set/references.json'
  const entries=existsSync(registry)?JSON.parse(readFileSync(registry)).entries:[]
  const approvals=[]
  for(const file of result.files)for(const r of file.records){
    const ref=file.reference??(file.path===court?'campus-bench':r.id.toLowerCase())
    try{reference(entries,ref)}catch(e){approvals.push({path:file.path,id:r.id,ref,error:e.message})}
  }
  save(join(out,'pending.json'),approvals)
  const rebuilt=await compare(out,signal)
  const checks=await rebuild(out,signal)
  const generated=await candidates(out,result,signal)
  const failures=[]
  for(const f of result.files){
    const reasons=[]
    if(f.kind==='item')reasons.push('Requires item-specific rebuild: '+f.script)
    const check=checks[f.path]
    if(check&&!check.matches)reasons.push(check.script.endsWith('/recover.py')?'Missing independent source':'Rebuild mismatch')
    if(rebuilt.has(f.model))reasons.push('Rebuild mismatch: '+rebuilt.get(f.model))
    if(f.defects.length)reasons.push('Geometry, texture or budget check failed')
    if(f.kind==='legacy'){
      const candidate=generated.find(r=>r.id===f.path.replace(/\.glb$/,'').replaceAll('/','-'))
      if(candidate?.error)reasons.push(candidate.error)
      if(!candidate)reasons.push('Missing level candidates')
      if(candidate&&!candidate.error)reasons.push(...await evidence(f,candidate))
    }
    if(reasons.length)failures.push({path:f.path,reasons})
  }
  save(join(out,'diagnostics.json'),failures)
  const failed=failures.map(f=>f.path)
  save(join(out,'failures.json'),failed)
  return failed
}

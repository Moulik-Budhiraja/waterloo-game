import {Box3, Mesh, Object3D, Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

type Vec = [number,number,number]
type Pose = {center:Vec,rotation:[number,number,number,number]}
type Shape = Pose & {id:string} & (
  {type:'box',size:Vec}|{type:'sphere',radius:number}|{type:'capsule',radius:number,a:Vec,b:Vec}|
  {type:'hull',vertices:Vec[]})
type Part = {id:string,parent:string|null,slots:string[],pivot:Vec,mass:number,anchor:string,
  status:'solid'|'trigger'|'decorative',reason?:string,shapes:Shape[],intact:string,replacement:string|null}
type Cost = {triangles:number,colourDraws:number,shadowDraws:number}
type PartCost = Cost & {ranges?:{slot:string,first:number,count:number}[]}
type BatchCost = Record<string,Omit<Cost,'triangles'>>
type File = {sha256:string,bytes:number,textureBytes:number,parts:Record<string,PartCost>,
  batches?:Record<string,BatchCost>}
type Manifest = {
  version:1,item:string,model:string,reference:string,origin:string,seed:number,budget:string,
  inputs:{path:string,sha256:string}[],sources:{date:string,url:string,dimensions:Vec}[],
  variants:{id:string,tint:Record<string,string>,outputs:string[]}[],
  levels:{bounds:Vec,maxInstances:number,eligible:boolean}[],parts:Part[],batches?:{id:string,parts:string[]}[],slots:{id:string}[],
  sockets:({id:string,part:string,size:Vec}&Pose)[],clips:{id:string,joint:string}[],joints:{id:string}[],
  files:Record<string,File>
}
type State = {instance:string,present?:boolean,timber?:boolean,removed?:string[]}
const id=/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/
function validId(k:unknown){return typeof k==='string'&&id.test(k)}
const digest=/^[a-f0-9]{64}$/
function requireField(ok:unknown,key:string):asserts ok {if(!ok)throw Error('Invalid '+key)}
function vec(v:number[],positive=false,n=3){
  return Array.isArray(v)&&v.length===n&&v.every(x=>Number.isFinite(x)&&(!positive||x>0))
}
function pose(p:Pose){
  requireField(vec(p.center)&&vec(p.rotation,false,4)&&Math.abs(Math.hypot(...p.rotation)-1)<1e-6,'pose')
}
function ids(rows:{id:string}[],kind:string){
  const seen=new Set<string>()
  for(const row of rows){
    requireField(validId(row.id)&&!seen.has(row.id),kind+' '+row.id)
    seen.add(row.id)
  }
  return seen
}
export const limits={
  body:[[48000,16000,4000],[24,12,6],2048],
  section:[[32000,8000,2000],[16,8,4],2048],
  small:[[2000,500,100],[4,2,1],512],
  prop:[[8000,2000,500],[8,4,2],1024]
} as const
export function validateRecipe(value:unknown){
  const a=value as Manifest
  requireField(a.version===1&&[a.item,a.model,a.reference,a.origin].every(k=>validId(k)),'identity')
  requireField(Number.isInteger(a.seed)&&a.seed>=0&&a.seed<=4294967295,'seed')
  requireField(a.sources.length&&a.sources.every(s=>/^https:\/\//.test(s.url)&&Number.isFinite(Date.parse(s.date))&&vec(s.dimensions,true)),'sources')
  requireField(new Set(a.inputs.map(i=>i.path)).size===a.inputs.length&&a.inputs.every(i=>i.path&&!i.path.startsWith('/')&&digest.test(i.sha256)),'inputs')
  requireField(a.levels.length===3&&a.levels.every(l=>vec(l.bounds,true)&&Number.isSafeInteger(l.maxInstances)&&l.maxInstances>0&&typeof l.eligible==='boolean'),'levels')
  requireField(Object.hasOwn(limits,a.budget)&&(!['small','prop'].includes(a.budget)||(Math.max(...a.levels[0].bounds)<=.5)===(a.budget==='small')),'budget')
  const parts=ids(a.parts,'part'),slots=ids(a.slots,'slot'),bones=ids(a.joints,'joint')
  requireField(parts.size&&ids(a.variants,'variant').size,'empty asset')
  for(const v of a.variants){
    requireField(v.outputs.length===3&&v.outputs.every((o,i)=>o===v.id+'-l'+i+'.glb'),'outputs')
    for(const [k,c] of Object.entries(v.tint))requireField(slots.has(k)&&/^#[0-9a-f]{6}$/i.test(c),'tint')
  }
  ids(a.clips,'clip')
  for(const c of a.clips)requireField(bones.has(c.joint),'unbound bone '+c.joint)
  for(const p of a.parts){
    const seen=new Set<string>()
    for(let q:Part=p;;){
      requireField(!seen.has(q.id),'cycle')
      seen.add(q.id)
      if(q.parent===null)break
      requireField(parts.has(q.parent),'orphan')
      q=a.parts.find(x=>x.id===q.parent)!
    }
    requireField(p.slots.length&&p.slots.every(k=>slots.has(k))&&vec(p.pivot)&&p.intact===p.id&&(p.replacement===null||parts.has(p.replacement)),'part binding')
    requireField(['rigid','buried','bolted','breakaway','free'].includes(p.anchor)&&Number.isFinite(p.mass)&&
      (['free','breakaway'].includes(p.anchor)?p.mass>0:p.mass===0),'mass or anchor')
    requireField(p.status==='decorative'?!p.shapes.length&&p.reason:['solid','trigger'].includes(p.status)&&p.shapes.length,'collision')
    validateShapes(p.shapes)
  }
  ids(a.batches??[],'batch')
  const joined=(a.batches??[]).flatMap(b=>b.parts)
  requireField(new Set(joined).size===joined.length&&joined.every(k=>parts.has(k))&&
    (a.batches??[]).every(b=>b.parts.length>1),'batch parts')
  ids(a.sockets,'socket')
  for(const s of a.sockets){pose(s);requireField(parts.has(s.part)&&vec(s.size,true),'socket binding')}
  return a
}
function freeze<T>(x:T):T{
  if(x&&typeof x==='object'){Object.freeze(x);for(const k of Object.values(x))freeze(k)}
  return x
}
export function readAsset(value:unknown){
  const a=validateRecipe(structuredClone(value))
  for(const v of a.variants)for(const [i,name] of v.outputs.entries()){
    const f=a.files[name],cap=limits[a.budget as keyof typeof limits]
    requireField(f&&digest.test(f.sha256)&&Number.isSafeInteger(f.bytes)&&f.bytes>0&&Number.isSafeInteger(f.textureBytes)&&f.textureBytes>=0,name)
    requireField(f.textureBytes<=4*(4*cap[2]**2-1),'texture budget')
    let triangles=0,draws=0
    for(const p of a.parts){
      const c=f.parts[p.id]
      requireField(c&&[c.triangles,c.colourDraws,c.shadowDraws].every(n=>Number.isSafeInteger(n)&&n>=0),'cost '+p.id)
      triangles+=c.triangles;draws+=c.colourDraws
    }
    for(const b of a.batches??[]){
      const slots=Object.entries(f.batches?.[b.id]??{})
      const rows=b.parts.flatMap(k=>{
        const c=f.parts[k],ranges=c.ranges??[],owned=a.parts.find(p=>p.id===k)!.slots
        requireField(c.triangles>0&&!c.colourDraws&&!c.shadowDraws&&ranges.reduce((n,r)=>n+r.count,0)===3*c.triangles&&
          ranges.every(r=>owned.includes(r.slot)&&slots.some(([slot])=>slot===r.slot)),'ranges '+k)
        return ranges
      })
      requireField(slots.length,'batch '+b.id)
      for(const [slot,c] of slots){
        let end=0
        for(const r of rows.filter(r=>r.slot===slot).sort((x,y)=>x.first-y.first)){
          requireField(r.first===end&&Number.isSafeInteger(r.count)&&r.count>0&&r.count%3===0,'ranges '+slot)
          end+=r.count
        }
        requireField(end&&[c.colourDraws,c.shadowDraws].every(n=>Number.isSafeInteger(n)&&n>0),'batch cost '+slot)
        draws+=c.colourDraws
      }
    }
    requireField(triangles<=cap[0][i]&&draws<=cap[1][i],'budget '+name)
  }
  return freeze(a)
}
export function partsFor(a:Manifest,s:State){
  const removed=new Set(s.removed)
  if(s.timber===false)removed.add('timber')
  const active=(p:Part):boolean=>!removed.has(p.id)&&(p.parent===null||active(a.parts.find(q=>q.id===p.parent)!))
  return a.parts.filter(p=>s.present!==false&&active(p)).map(p=>({...p,instance:s.instance,part:p.id}))
}
export function shapesFor(a:Manifest,s:State){
  return partsFor(a,s).flatMap(p=>p.shapes.map(shape=>({...shape,instance:s.instance,part:p.id,status:p.status})))
}
export function socketsFor(a:Manifest,s:State){
  return partsFor(a,s).flatMap(p=>a.sockets.filter(x=>x.part===p.id).map(x=>({...x,instance:s.instance})))
}
function lookup(a:Manifest,key:string,level:number){
  const variant=a.variants.find(v=>v.id===key)
  requireField(variant&&[0,1,2].includes(level),'variant or level')
  const name=variant.outputs[level]
  return {name,file:a.files[name],variant}
}
export function costFor(a:Manifest,key:string,level:number,state:State,count:number){
  requireField(Number.isSafeInteger(count)&&count>=0,'count')
  const {file}=lookup(a,key,level),parts=partsFor(a,state),active=new Set(parts.map(p=>p.id))
  // A joined draw remains until every part using its slot is gone.
  const shared=(a.batches??[]).flatMap(b=>Object.entries(file.batches![b.id]).filter(([slot])=>
    b.parts.some(k=>active.has(k)&&file.parts[k].ranges!.some(r=>r.slot===slot))).map(([,c])=>({triangles:0,...c})))
  const sum=(k:keyof Cost)=>count*[...parts.map(p=>file.parts[p.id]),...shared].reduce((n,c)=>n+c[k],0)
  return {triangles:sum('triangles'),colourDraws:sum('colourDraws'),shadowDraws:sum('shadowDraws'),
    textureBytes:count&&parts.length?file.textureBytes:0,downloadBytes:count&&parts.length?file.bytes:0}
}
// No instancing credit until the owner measures a batch. Assume a full overlap
// of all active levels. Removing pieces here only reduces the intact total.
export function peakCost(a:Manifest,key:string){
  const active=a.levels.map((l,i)=>costFor(a,key,i,{instance:'peak'},l.maxInstances))
  const sum=(k:keyof Cost)=>active.reduce((n,c)=>n+c[k],0)
  const seen=new Set<string>()
  let resident=0,cold=0
  for(const [i,l] of a.levels.entries()){
    const {file}=lookup(a,key,i)
    cold+=file.textureBytes*l.maxInstances
    if(!seen.has(file.sha256))resident+=file.textureBytes
    seen.add(file.sha256)
  }
  return {triangles:sum('triangles'),colourDraws:sum('colourDraws'),shadowDraws:sum('shadowDraws'),
    uniqueTextureBytes:resident,coldTextureBytes:cold}
}
export async function loadLevel(a:Manifest,key:string,level:number,signal:AbortSignal){
  const {name,file,variant}=lookup(a,key,level)
  signal.throwIfAborted()
  const response=await fetch('/assets/things/'+a.item+'/'+a.model+'/'+name,{signal})
  if(!response.ok)throw Error(name+' '+response.status)
  const data=await response.arrayBuffer()
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('')
  requireField(data.byteLength===file.bytes&&hash===file.sha256,'digest '+name)
  signal.throwIfAborted()
  const {scene,animations}=await new GLTFLoader().parseAsync(data,'')
  const parts=new Map<string,Object3D>(),batches=new Map<string,Object3D>()
  let released=false
  function release(){
    if(released)return
    released=true
    scene.removeFromParent()
    const resources=new Set<{dispose:()=>void}>()
    scene.traverse(o=>{
      if(o instanceof Mesh){
        resources.add(o.geometry)
        for(const m of [o.material].flat()){
          resources.add(m)
          for(const t of Object.values(m) as any[])if(t?.isTexture)resources.add(t)
        }
        if('skeleton' in o)resources.add((o as import('three').SkinnedMesh).skeleton)
      }
    })
    for(const r of resources)r.dispose()
    parts.clear();batches.clear()
  }
  try{
    signal.throwIfAborted()
    const bounds=new Box3()
    const bind=(name:string,slots:string[])=>{
      const obj=scene.getObjectByName(name+'__l'+level)
      requireField(obj,name)
      obj.traverse(o=>{
        if(o instanceof Mesh)for(const m of [o.material].flat()){
          requireField(slots.includes(m.name),'slot '+m.name)
          if(variant.tint[m.name])m.color.set(variant.tint[m.name])
        }
      })
      bounds.expandByObject(obj,true)
      return obj
    }
    const joined=new Set(a.batches?.flatMap(b=>b.parts))
    for(const p of a.parts)if(!joined.has(p.id))parts.set(p.id,bind('part__'+p.id+'__'+p.slots[0],p.slots))
    for(const b of a.batches??[])batches.set(b.id,bind('batch__'+b.id,a.parts.filter(p=>b.parts.includes(p.id)).flatMap(p=>p.slots)))
    requireField(bounds.getSize(new Vector3()).toArray().every((x,i)=>Math.abs(x-a.levels[level].bounds[i])<=.001),'bounds')
    return {scene,animations,parts,batches,release}
  }catch(e){release();throw e}
}


// Legacy parts retain their source glTF node indices and local transforms.
function validateShapes(shapes:Shape[]){
  ids(shapes,'shape')
  for(const s of shapes){
    pose(s)
    if(s.type==='box')requireField(vec(s.size,true),'box')
    else if(s.type==='hull'){
      requireField(s.vertices.length>=4&&s.vertices.length<=64&&s.vertices.every(v=>vec(v)),'hull vertices')
      const [first,...rest]=s.vertices.map(v=>new Vector3(...v))
      const offsets=rest.map(v=>v.sub(first))
      const axis=offsets.find(v=>v.lengthSq()>0)
      const normal=axis&&offsets.map(v=>v.clone().cross(axis)).find(v=>v.lengthSq()>0)
      requireField(normal&&offsets.some(v=>Math.abs(v.dot(normal))>0),'flat hull')
    }
    else requireField((s.type==='sphere'||s.type==='capsule'&&vec(s.a)&&vec(s.b)&&s.a.some((x,i)=>x!==s.b[i]))&&Number.isFinite(s.radius)&&s.radius>0,'radius or segment')
  }
}
type LegacyFile={
  path:string,sha256:string,status:'reproduced'|'mismatch'|'missing-source',
  records:{id:string,roots:number[],shared:number[],triangles:number,draws:number}[],
  collision:{index:number,shapes:Shape[]}[]
}
export function readCompatibility(value:unknown,path:string,sha256:string){
  const data=value as {version:number,files:LegacyFile[]}
  requireField(data?.version===1&&Array.isArray(data.files),'compatibility version')
  const matches=data.files.filter(f=>f.path===path)
  requireField(matches.length===1&&digest.test(sha256)&&matches[0].sha256===sha256,'compatibility source')
  const file=structuredClone(matches[0])
  requireField(file.status==='reproduced','unverified source')
  const index=(i:number)=>Number.isSafeInteger(i)&&i>=0
  const seen=new Set<number>()
  for(const part of file.collision){
    requireField(index(part.index)&&!seen.has(part.index)&&part.shapes.length,'collision owner')
    seen.add(part.index)
    validateShapes(part.shapes)
  }
  const selectors=new Set<string>()
  for(const r of file.records){
    requireField(r.id&&!selectors.has(r.id)&&r.roots.length&&r.roots.every(index),'selector')
    selectors.add(r.id)
    requireField(r.shared.length&&r.shared.every(i=>i===1||i===2)&&index(r.triangles)&&index(r.draws),'shared level')
  }
  return freeze(file)
}

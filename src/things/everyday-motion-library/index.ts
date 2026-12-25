import {Matrix4, Quaternion as Q, Vector3 as V} from 'three'
import {costFor,loadLevel,readAsset} from '../asset-pipeline/index.ts'
import {describeBody,retarget,type Body} from '../character-animation/rig.ts'
import {masks} from '../character-animation/layers.ts'

type Asset=ReturnType<typeof readAsset>
type Level=Awaited<ReturnType<typeof loadLevel>>
type Variant={id:string,pitch:number,yaw:number,pole:number,peak:number}
type Recipe={version:number,rig:number,owner:string,family:string,revision:number,units:string,axes:string,
  bind:{name:string,parent:string,position:number[],inverse:number[]}[],variants:Variant[],role:string,
  mask:string[],markers:{name:string,time:number}[],keys:number[],targets:number[][],handX:number,poleDown:number,
  observations:{url:string,published:string,accessed:string,sha256:string,fps:number,frames:number[],times:number[],description:string,status:string,inferred?:string}[]}
type Row={key:string,revision:number,variant:string,clip:string,glb:string,duration:number,bytes:number,
  sha256:string,source:string,recipe:string,seed:number,rig:number,review:{approved:boolean,digest:string}}
export type Family=Asset & {motion:{version:number,recipe:Recipe,index:Row[]}}
type Entry={asset:Family,row:Row,variant:Variant}
const joint=(n:string)=>'joint__'+n.replace(/([LR])$/,'-$1').toLowerCase()
const hash=/^[a-f0-9]{64}$/
function valid(ok:unknown):asserts ok {if(!ok)throw Error('invalid')}
const finite=(a:number[],size:number)=>a.length===size&&a.every(Number.isFinite)
const slug=/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/
export function validateFamily(input:Family){
  const asset=readAsset(input) as Family
  const {recipe:r,index,version}=asset.motion
  valid(version===1&&r.version===1&&r.rig===1&&r.owner===asset.item&&r.family===asset.model&&slug.test(r.role))
  valid(Number.isSafeInteger(r.revision)&&r.revision>0&&r.units==='metres'&&r.axes==='Y up, -Z forward')
  valid(r.bind.length===17&&r.mask.length===9&&new Set(r.mask).size===9&&r.mask.every(n=>Object.hasOwn(masks.upper,n)))
  const parents:Record<string,string>={Root:'',Hips:'Root',Spine:'Hips',Chest:'Spine',Head:'Chest'}
  for(const s of ['L','R'])Object.assign(parents,{['Arm'+s]:'Chest',['Fore'+s]:'Arm'+s,['Hand'+s]:'Fore'+s,
    ['Thigh'+s]:'Hips',['Shin'+s]:'Thigh'+s,['Foot'+s]:'Shin'+s})
  const world=new Map<string,Matrix4>()
  for(const b of r.bind){
    valid(parents[b.name]===b.parent&&Object.hasOwn(masks.full,b.name)&&!world.has(b.name)&&finite(b.position,3)&&finite(b.inverse,16))
    valid(b.name==='Root'?!b.parent:world.has(b.parent)&&Math.hypot(...b.position)>0)
    const m=(world.get(b.parent)?.clone()??new Matrix4()).multiply(new Matrix4().makeTranslation(new V().fromArray(b.position)))
    valid(m.clone().invert().elements.every((x,i)=>Math.abs(x-b.inverse[i])<1e-5))
    world.set(b.name,m)
  }
  valid(asset.clips.length===1&&asset.clips[0].id===r.family+'-'+r.role&&asset.clips[0].joint==='root')
  valid(asset.joints.length===17&&r.bind.every(b=>asset.joints.some(j=>j.id===joint(b.name).slice(7))))
  const duration=r.keys.at(-1)!
  valid(r.keys[0]===0&&duration>0&&r.keys.every((x,i)=>Number.isFinite(x)&&(!i||x>r.keys[i-1])))
  valid(r.targets.length>=2&&r.targets.every(x=>finite(x,3))&&Number.isFinite(r.handX)&&Number.isFinite(r.poleDown)&&r.poleDown>0)
  valid(r.markers.length&&r.markers.every((m,i)=>slug.test(m.name)&&m.time>=0&&m.time<=duration&&(!i||m.time>r.markers[i-1].time)))
  valid(r.observations.length&&r.observations.every(o=>o.url.startsWith('https://')&&hash.test(o.sha256)&&o.description&&
    (o.published==='undated'||Number.isFinite(Date.parse(o.published)))&&Number.isFinite(Date.parse(o.accessed))&&
    (o.status==='measured'||o.status==='inferred'&&o.inferred)&&o.fps>0&&o.frames.length===3&&o.times.length===3&&
    o.frames.every((f,i)=>Number.isInteger(f)&&f>=0&&Math.abs(f/o.fps-o.times[i])<1e-6)))
  valid(index.length===asset.variants.length&&index.length===r.variants.length)
  valid(asset.parts.length===1&&asset.parts[0].status==='decorative'&&!asset.sockets.length)
  return index.map((row,i)=>{
    const variant=r.variants[i],v=asset.variants[i],f=asset.files[row.glb]
    valid(variant.id===v.id&&row.variant===v.id&&finite([variant.pitch,variant.yaw,variant.peak,variant.pole],4)&&
      variant.peak>0&&variant.peak<duration&&variant.pole>0)
    valid(row.key===[r.owner,r.family,v.id,r.role].join('/')&&(!i||row.key>index[i-1].key)&&row.revision===r.revision)
    valid(row.clip===r.family+'-'+r.role&&row.duration===duration&&row.glb===v.outputs[0]&&row.rig===r.rig&&row.seed===asset.seed)
    valid(row.bytes===f.bytes&&row.sha256===f.sha256&&hash.test(row.source)&&hash.test(row.review.digest))
    for(let l=0;l<3;l++){
      const {downloadBytes,...cost}=costFor(asset,v.id,l,{instance:'motion'},1)
      valid(downloadBytes<=262144&&Object.values(cost).every(x=>x===0))
    }
    return {asset,row,variant}
  })
}
export function decode(entry:Entry,level:Level){
  const {row,asset:{motion:{recipe:r}}}=entry
  const {scene,animations}=level
  valid(animations.length===1&&animations[0].name===row.clip&&animations[0].tracks.length===r.mask.length)
  let count=0
  scene.traverse(o=>{valid(!('geometry' in o));if(o.name.startsWith('joint__'))count++})
  valid(count===17)
  for(const b of r.bind){
    const o=scene.getObjectByName(joint(b.name))
    valid(o&&(!b.parent||o.parent?.name===joint(b.parent))&&o.position.distanceTo(new V().fromArray(b.position))<1e-6)
  }
  const tracks=r.mask.map(name=>{
    const track=animations[0].tracks.find(t=>t.name===joint(name)+'.quaternion')
    valid(track&&track.getValueSize()===4)
    const {times,values}=track
    valid(times[0]===0&&Math.abs(times.at(-1)!-row.duration)<1e-6&&values.length===4*times.length)
    const rotations:Q[]=[]
    for(const [i,t] of times.entries()){
      const q=new Q().fromArray(values,i*4)
      valid(Math.abs(q.lengthSq()-1)<1e-5&&(!i||t>times[i-1]&&t-times[i-1]<=.010001&&q.dot(rotations[i-1])>=0))
      rotations.push(q.normalize())
    }
    valid(rotations[0].angleTo(rotations.at(-1)!)<=.005)
    return {name,times,rotations}
  })
  return (body:Body)=>{
    const d=describeBody(body)
    valid(d.version===r.rig&&r.bind.every(b=>d.parents[b.name]===b.parent))
    const curves=tracks.map(({name,times,rotations})=>{
      const bind=r.bind.find(b=>b.name===name)!
      const local=new Matrix4().fromArray(d.rest[bind.parent]).invert().multiply(new Matrix4().fromArray(d.rest[name]))
      const target=new Q().setFromRotationMatrix(local)
      const keys=rotations.map(q=>retarget(new V(),q,new Q(),target,Math.hypot(...bind.position),d.lengths[name]).rotation)
      return (t:number)=>{
        let i=Math.min(times.length-2,Math.max(0,Math.floor(t*100)))
        while(i&&times[i]>t)i--
        while(i<times.length-2&&times[i+1]<t)i++
        const u=Math.min(1,Math.max(0,(t-times[i])/(times[i+1]-times[i])))
        return [name,keys[i].clone().slerp(keys[i+1],u)] as const
      }
    })
    return (t:number)=>Object.fromEntries(curves.map(f=>f(t)))
  }
}
type Compile=ReturnType<typeof decode>
type Load={controller:AbortController,promise:Promise<Compile>,refs:number,free?:()=>void}
export type Lease=Entry & {compile:Compile,release:()=>void,closed:boolean}
export function library(loader=loadLevel){
  const registry=new Map<string,Entry>(),pending=new Map<Entry,Load>()
  const leases=new Set<Lease>()
  function registerFamily(input:Family){
    const entries=validateFamily(input)
    const previous=[...registry.values()].filter(e=>e.asset.model===input.model)
    if(previous.length){
      valid(previous[0].asset.item===input.item)
      if(JSON.stringify(previous[0].asset)===JSON.stringify(input))return
      valid(previous[0].row.revision<entries[0].row.revision)
      for(const e of previous)registry.delete(e.row.key)
    }
    for(const e of entries)registry.set(e.row.key,e)
  }
  function listMotions(filter:(row:Row)=>boolean=()=>true){
    return [...registry.keys()].sort().map(k=>registry.get(k)!.row).filter(filter)
  }
  async function prepareMotion(key:string,revision:number,signal:AbortSignal):Promise<Lease>{
    if(signal.aborted)throw Error('aborted')
    const entry=registry.get(key)
    if(!entry)throw Error('missing')
    if(entry.row.revision!==revision)throw Error('stale')
    let load=pending.get(entry)
    if(!load){
      const controller=new AbortController()
      const task:Load={controller,refs:0,promise:Promise.resolve().then(async()=>{
        const level=await loader(entry.asset,entry.row.variant,0,controller.signal)
        try{
          if(pending.get(entry)!==task)throw Error('stale')
          const result=decode(entry,level)
          task.free=level.release
          return result
        }catch(e){level.release();throw e}
      })}
      pending.set(entry,load=task)
    }
    const task=load
    task.refs++
    return new Promise((resolve,reject)=>{
      let closed=false
      const release=()=>{
        if(closed)return
        closed=true
        signal.removeEventListener('abort',abort)
        if(!--task.refs){
          if(pending.get(entry)===task)pending.delete(entry)
          task.controller.abort();task.free?.();task.free=undefined
        }
      }
      const abort=()=>{release();reject(Error('aborted'))}
      signal.addEventListener('abort',abort,{once:true})
      task.promise.then(compile=>{
        if(closed)return
        if(pending.get(entry)!==task){release();reject(Error('stale'));return}
        signal.removeEventListener('abort',abort)
        const lease={...entry,compile,get closed(){return closed},release(){leases.delete(lease);release()}}
        leases.add(lease);resolve(lease)
      },e=>{release();reject(Error(/invalid|digest/i.test(e.message)?'invalid':'load-failed'))})
    })
  }
  function dispose(){
    for(const l of leases)l.release()
    for(const t of pending.values()){t.controller.abort();t.free?.();t.free=undefined}
    pending.clear();registry.clear()
  }
  return {registerFamily,listMotions,prepareMotion,dispose,resources:()=>({leases:leases.size,loads:pending.size})}
}
export const {registerFamily,listMotions,prepareMotion,dispose,resources}=library()
export const describeMotion=(l:Lease)=>l.row
export const releaseMotion=(l:Lease)=>l.release()

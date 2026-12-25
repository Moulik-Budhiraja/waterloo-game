import {Vector3 as V,Quaternion} from 'three'
import {readAsset,partsFor,socketsFor,shapesFor} from '../asset-pipeline/index.ts'
import {freeze,volume,type Bin} from '../inventory-and-ownership/graph.ts'
import type {Profile} from '../damage-model/parts.ts'
import {axes,matrix,solid,type Vec,type Asset} from './geometry.ts'

type Motion={part:string,kind:'slide'|'hinge',axis:Vec,travel:number,sweep:string}
type Point={id:string,part:string,socket:string,verb:'sit'|'lie'|'use',handler:string,profiles:string[],
  entry:string[],exit:string[],body:string,required:string[],spaces:string[],targets:Record<string,string>,
  motion?:Motion,store?:string,slot?:string}
type Role={id:string,grams:number,component:string,profile:Profile,breakable:boolean,removable:boolean,
  reason?:string,owner?:string,children:string[]}
type Store=Required<Pick<Bin,'rotations'>>&Bin&{id:string,anchor:string,types:string[],closure:'open'|'moving',lock:string|null,point:string}
export type Extension={
  version:1,variant:string,revision:number,family:string,kind:'chair'|'functional'|'decorative',reason?:string,
  mount:'free'|'fixed',supports:string[],bearings:string[],installation:string[],size:Vec,hands:1|2,
  dryGrams:number,cents:number,valuationRevision:number,roles:Role[],points:Point[],stores:Store[],
  grips:{id:string,operators:string[][],rating?:{grams:number,size:Vec}}[],
  slots:{id:string,plane:string,bounds:string,grams:number}[],levels:Asset['sockets'][]
}
export type Definition={key:string,asset:Asset,data:Extension}
const id=(s:string)=>typeof s==='string'&&/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(s)
const positive=(n:number)=>Number.isSafeInteger(n)&&n>0
const unique=(a:unknown[])=>new Set(a).size===a.length
const ids=(a:string[],min=0)=>Array.isArray(a)&&a.length>=min&&a.every(id)&&unique(a)
const profiles:Profile[]=['glass','tempered','laminated','drywall','upholstery','wood','plastic','metal','masonry','steel']

// Project each moving vertex into the stationary sweep box. For a hinge
// each coordinate is c + a cos(t) + b sin(t), including interior extrema.
function covered(asset:Asset,m:Motion,box:Asset['sockets'][number]){
  const inv=matrix(box).invert(),axis=new V(...m.axis),part=asset.parts.find(p=>p.id===m.part)!
  const pivot=new V(...part.pivot).applyMatrix4(inv)
  axis.transformDirection(inv)
  const moving=new Set([part.id])
  for(let i=0;i<asset.parts.length;i++)for(const p of asset.parts)if(p.parent&&moving.has(p.parent))moving.add(p.id)
  if(moving.has(box.part)||!part.shapes.length)return false
  for(const p of asset.parts)if(moving.has(p.id))for(const shape of p.shapes){
    const {vertices,radius}=solid(shape,inv)
    for(const v of vertices)for(const [i,n] of axes.entries()){
      const limit=box.size[i]/2-radius+1e-10
      if(Math.abs(v.dot(n))>limit)return false
      if(m.kind==='slide'){
        if(Math.abs(v.dot(n)+axis.dot(n)*m.travel)>limit)return false
      }else{
        const d=v.clone().sub(pivot),centre=pivot.clone().addScaledVector(axis,d.dot(axis))
        const a=v.dot(n)-centre.dot(n),b=axis.clone().cross(d).dot(n),c=centre.dot(n)
        const end=Math.min(Math.abs(m.travel),2*Math.PI),sign=Math.sign(m.travel)
        const test=(t:number)=>Math.abs(c+a*Math.cos(t)+sign*b*Math.sin(t))<=limit
        if(!test(end))return false
        for(let t=Math.atan2(sign*b,a)+Math.PI*2;t>=0;t-=Math.PI)if(t<=end&&!test(t))return false
      }
    }
  }
  return true
}

export function define(manifest:unknown,extension:unknown){
  let key='unknown',path='manifest'
  function check(ok:unknown,field:string,reason='invalid or missing'){
    path=field
    if(!ok)throw Error(reason)
  }
  try{
    const raw=manifest as Asset,d=structuredClone(extension) as Extension
    key=[raw?.item,raw?.model,d?.variant,d?.revision].join('/')
    const asset=readAsset(raw),state={instance:key}
    const parts=partsFor(asset,state),sockets=socketsFor(asset,state),shapes=shapesFor(asset,state)
    const part=(s:string)=>parts.some(p=>p.id===s),socket=(s:string)=>sockets.some(p=>p.id===s)
    const refs=(a:string[],min=1)=>ids(a,min)&&a.every(socket)
    function finite(value:unknown,field:string,seen=new Set<object>()){
      if(typeof value==='number')check(Number.isFinite(value),field,'nonfinite number')
      if(value&&typeof value==='object'){
        check(!seen.has(value),field,'cycle')
        seen.add(value)
        for(const [k,v] of Object.entries(value))finite(v,field+'.'+k,seen)
        seen.delete(value)
      }
    }
    finite(d,'extension')
    check(d.version===1,'version','unsupported version')
    check(asset.variants.some(v=>v.id===d.variant),'variant')
    check(positive(d.revision),'revision')
    check(positive(d.valuationRevision),'valuationRevision')
    check(id(d.family)&&['chair','functional','decorative'].includes(d.kind),'family')
    check(['free','fixed'].includes(d.mount)&&ids(d.supports,1),'mount.supports')
    check(refs(d.bearings),'bearings')
    check(refs(d.installation,0),'installation')
    check(Number.isSafeInteger(d.cents)&&d.cents>=0,'cents')
    check(positive(d.dryGrams)&&[1,2].includes(d.hands),'dryGrams/hands')
    path='size';volume(d.size)
    const bodies=shapes.map(s=>solid(s))
    for(const [i,n] of axes.entries())if(bodies.length){
      const ranges=bodies.map(b=>b.range(n))
      check(Math.max(...ranges.map(r=>r[1]))-Math.min(...ranges.map(r=>r[0]))<=d.size[i]/1000+1e-10,'size.'+i,'geometry exceeds envelope')
    }
    check(Array.isArray(d.levels)&&d.levels.length===3,'levels')
    for(const [i,level] of d.levels.entries()){
      path='levels.'+i
      check(level.length===sockets.length&&ids(level.map(s=>s.id)),path)
      for(const s of sockets){
        path='levels.'+i+'.'+s.id
        const t=level.find(x=>x.id===s.id)
        check(t&&t.part===s.part&&matrix(t)&&t.center.every((x,j)=>Math.abs(x-s.center[j])<=.0010000001)&&
          new Quaternion(...t.rotation).normalize().angleTo(new Quaternion(...s.rotation).normalize())<1e-6&&
          t.size.length===3&&t.size.every((x,j)=>x===s.size[j]),path,'socket mismatch')
      }
    }
    for(const field of ['roles','grips','points','stores','slots'] as const){
      path=field
      check(Array.isArray(d[field])&&ids(d[field].map(x=>x.id)),field,'invalid or duplicate ID')
    }
    check(d.roles.length===parts.length&&ids(d.roles.map(r=>r.component)),'roles','incomplete or duplicate component')
    for(const r of d.roles){
      const p=parts.find(p=>p.id===r.id),k='roles.'+r.id
      check(p&&positive(r.grams)&&(!p.mass||Math.abs(p.mass*1000-r.grams)<1e-8),k+'.grams')
      check(profiles.includes(r.profile)&&typeof r.breakable==='boolean'&&typeof r.removable==='boolean'&&ids(r.children),k)
      if(!r.breakable)check(id(r.owner!)&&typeof r.reason==='string'&&r.reason.trim(),k+'.reason')
    }
    check(d.roles.reduce((n,r)=>n+r.grams,0)===d.dryGrams,'dryGrams','part total mismatch')
    for(const g of d.grips){
      const k='grips.'+g.id
      check(Array.isArray(g.operators)&&g.operators.length&&g.operators.every(a=>refs(a)&&a.length<=2)&&unique(g.operators.flat()),k)
      if(g.operators.length>1||g.rating){
        path=k+'.rating'
        check(g.rating&&positive(g.rating.grams)&&volume(g.rating.size),path)
      }
    }
    if(d.kind==='functional')check(d.points.length||d.slots.length||d.grips.length,'kind','no declared function')
    if(d.kind==='chair'){
      check(d.points.some(p=>p.verb==='sit'),'points','missing seat')
      if(d.mount==='free')check(d.grips.some(g=>{
        const hands=g.operators.flat().length
        return hands>=d.hands&&(g.operators.length>1?
          g.rating!.grams>=d.dryGrams&&d.size.every((v,i)=>v<=g.rating!.size[i]):
          d.dryGrams<=(hands===1?5000:20000)&&Math.max(...d.size)<=(hands===1?600:1200))
      }),'grips','no usable grip')
    }
    if(d.kind==='decorative')check(typeof d.reason==='string'&&d.reason.trim()&&!d.points.length&&!d.stores.length&&!d.slots.length,'reason')
    for(const s of d.slots)check(socket(s.plane)&&socket(s.bounds)&&positive(s.grams),'slots.'+s.id)
    check(ids(d.stores.map(s=>s.anchor)),'stores.anchor')
    for(const s of d.stores){
      path='stores.'+s.id
      check(volume(s.opening)&&volume(s.inside)>=s.volume&&[s.volume,s.grams,s.count].every(positive)&&
        ids(s.types,1)&&Array.isArray(s.rotations)&&s.rotations.length&&unique(s.rotations)&&s.rotations.every(i=>Number.isInteger(i)&&i>=0&&i<6)&&
        ['open','moving'].includes(s.closure)&&(s.lock===null||id(s.lock))&&(s.separate===undefined||typeof s.separate==='boolean')&&
        d.points.some(p=>p.id===s.point&&p.store===s.id&&p.verb==='use'&&(s.closure==='open'||p.motion)),path)
    }
    for(const p of d.points){
      const k='points.'+p.id
      check(sockets.some(s=>s.id===p.socket&&s.part===p.part)&&id(p.handler)&&ids(p.profiles,1),k+'.socket')
      check(ids(p.required,1)&&p.required.includes(p.part)&&p.required.every(part),k+'.required')
      check(refs(p.entry)&&refs(p.exit)&&socket(p.body)&&ids(p.spaces,1),k+'.clearance')
      check((p.store===undefined||d.stores.some(s=>s.id===p.store&&s.point===p.id))&&
        (p.slot===undefined||d.slots.some(s=>s.id===p.slot)),k+'.binding')
      const names=p.verb==='sit'?['pelvis','left','right','facing']:p.verb==='lie'?['head','pelvis','foot','facing']:['hand','stance','facing']
      path=k+'.targets'
      check(['sit','lie','use'].includes(p.verb)&&names.every(n=>socket(p.targets[n]))&&Object.values(p.targets).every(socket),path)
      if(p.motion!==undefined){
        const m=p.motion
        path=k+'.motion'
        check(p.required.includes(m.part)&&['slide','hinge'].includes(m.kind)&&Number.isFinite(m.travel)&&m.travel!==0&&
          m.axis.length===3&&Math.abs(Math.hypot(...m.axis)-1)<1e-6,path)
        const box=sockets.find(s=>s.id===m.sweep)
        check(box&&covered(asset,m,box),path+'.sweep','missing or incomplete travel cover')
      }
    }
    return freeze({ok:true as const,definition:{key,asset,data:d}})
  }catch(e){return freeze({ok:false as const,errors:[{key,path,reason:String(e)}]})}
}

export type Filter={family?:string,verb?:string,support?:string,size?:Vec,grip?:number}
export function catalogue(rows:readonly Definition[],f:Filter={}){
  return freeze(rows.filter(({data:d})=>(!f.family||f.family===d.family)&&(!f.verb||d.points.some(p=>p.verb===f.verb))&&
    (!f.support||d.supports.includes(f.support))&&(!f.size||d.size.every((n,i)=>n<=f.size![i]))&&
    (f.grip===undefined||d.grips.some(g=>g.operators.flat().length===f.grip))).sort((a,b)=>a.key.localeCompare(b.key)))
}

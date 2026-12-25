import type {Layout} from '../../layout.ts'
import {Envelope,type Drawn} from '../audio-system/panes.ts'
import {currentTenant} from '../../shops-plan.ts'
import {surveyed} from './families.ts'

// Record the producing edge, including returns. Never project to a nearest
// wall: a recessed or diagonal light can sit closer to the adjoining shop.
const offsets=new WeakMap<Drawn,number>()
const owners=new WeakMap<Drawn,number>()
export class Display extends Envelope {
  edge=-1
  override face(...args:Parameters<Envelope['face']>){
    const offset=this.indices.length
    super.face(...args)
    if(this.edge>=0)offsets.set(this.panes.at(-1)!,offset)
    if(this.edge>=0)owners.set(this.panes.at(-1)!,this.edge)
  }
}
// Cold cells have no batch yet. Generated from the near and far producer
// join in census.mjs. That scan rejects stale or missing return assignments.
const returns=new Set([
  "1286020911/2",
  "2039606053/1",
  "2100203001/3",
  "2100203001/5",
  "2100203001/6",
  "2100280111/1",
  "39606053/6",
  "39606057/5",
  "39606059/1",
  "39606060/1",
  "39606069/4",
  "39606069/5",
  "39606069/6",
  "553610427/3",
  "553610430/1",
  "553610430/4",
  "553610435/0",
  "553610435/2",
  "555850422/3",
  "555850424/1",
  "555850424/3",
  "800167150/2"
])
export function inventory(layouts:Layout[],city='Waterloo'){
  const seen=new Set<string>()
  return layouts.filter(l=>l.b.shop).flatMap(l=>{
    const id=l.b.id,style=currentTenant(l.b)?.style
    const family=!l.doors.length?'shell-only':id===225058919?'big-box':
      ['street','brick','flat'].includes(style??'')?'main-street':'plaza'
    const known=surveyed(l)
    const unit=id===2100280106?106:known[0]?.unit??id
    return l.edges.map((e,edge)=>{
      const key=JSON.stringify([city,id,unit,1,edge]),door=e.door
      if(seen.has(key)||!Number.isFinite(e.length)||e.length<=0)throw Error('Invalid span '+key)
      seen.add(key)
      return Object.freeze({...known.find(r=>r.edge===edge),key,city,building:id,unit,level:1,edge,
        base:l.b.base,width:e.length,x:e.x,z:e.z,yaw:e.yaw,family,source:'Plan / Architecture',
        room:l.doors.length?id+'/1':undefined,party:!!e.common||!!e.party,
        opening:door&&{u:door.t-e.length/2,width:door.w,leaves:door.w<1.5?1:2},
        disposition:!l.doors.length?'shell-only':door||returns.has(id+'/'+edge)?'adopted':e.common?'party':'wall'})
    })
  }).sort((a,b)=>a.key.localeCompare(b.key,'en'))
}
export type Span=ReturnType<typeof inventory>[number]
export function surfaces(span:Span,faces:readonly Drawn[]){
  return faces.filter(p=>owners.get(p)===span.edge).map(({a,b,base,top,of})=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz)
    if(!(w>0&&top>base))throw Error('Invalid pane '+span.key)
    const support='shell:'+span.building+'/0/pane/'+of
    return {id:JSON.stringify([span.key,of,a,b]),support,of,base,top,width:w,
      polygon:[[a[0],base,a[1]],[b[0],base,b[1]],[b[0],top,b[1]],[a[0],top,a[1]]],
      normal:[-dz/w,0,dx/w],gravity:[0,-1],inside:span.room,outside:'street',
      shelter:span.posts?.length||span.hoods?.length?'covered':'unknown',reserved:true}
  })
}
export function reconcile(rows:Span[],baseline:Span[]){
  const remaining=new Map(baseline.map(r=>[r.key,r]))
  for(const r of rows){
    const ref=remaining.get(r.key)
    if(!ref)throw Error('Duplicate or unknown receiver '+r.key)
    if(ref.level!==r.level)throw Error('Level mismatch '+r.key)
    if(JSON.stringify(r)!==JSON.stringify(ref))throw Error('Changed span '+r.key)
    remaining.delete(r.key)
  }
  if(remaining.size)throw Error('Missing span '+remaining.keys().next().value)
}

// Only independently indexed display quads are candidates. The damage
// owner already masks the solver face and checks occupancy before repair.
// Keep the original geometry for repair and replace identity for viewCast.
export function paneMask(mesh:import('three').Mesh,group:object,building:number,all:Drawn[],
  publish:(group:object,faces:Drawn[])=>void){
  const original=mesh.geometry,indices=original.index
  const eligible=all.filter(p=>owners.has(p))
  if(!indices||!eligible.length)return
  const ranges=new Map<number,Drawn>()
  const position=original.getAttribute('position')
  for(const p of eligible){
    const start=offsets.get(p)!
    if(start+6>indices.count||ranges.has(start))continue
    const ids=Array.from(indices.array.slice(start,start+6))
    if(new Set(ids).size!==4||!ids.every(i=>{
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
      return Math.min(Math.abs(y-p.base),Math.abs(y-p.top))<.001&&
        [p.a,p.b].some(([a,b])=>Math.hypot(a-x,b-z)<.001)
    }))continue
    ranges.set(start,p)
  }
  let last=''
  function update(broken:(key:string)=>boolean){
    const missing=new Set([...ranges.values()].filter(p=>broken('shell:'+building+'/0/pane/'+p.of)))
    const signature=[...missing].map(p=>p.of).join('/')
    if(signature===last)return false
    last=signature
    const g=missing.size?original.clone():original
    if(missing.size){
      const keep:number[]=[]
      for(let i=0;i<indices!.count;i++){
        if(missing.has(ranges.get(i)!)){i+=5;continue}
        keep.push(indices!.getX(i))
      }
      g.setIndex(keep)
    }
    mesh.geometry.dispose();mesh.geometry=g
    publish(group,all.filter(p=>!missing.has(p)))
    return true
  }
  return {update,release(){update(()=>false)}}
}

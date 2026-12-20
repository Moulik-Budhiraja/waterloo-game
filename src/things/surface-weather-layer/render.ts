import {InstancedMesh,Mesh,Vector3,type Object3D,type BufferAttribute} from 'three'
import type {Woods} from '../../trees.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Context} from '../feature-modules/index.ts'
import {worlds} from '../environment-state/geometry.ts'
import {type Film,ellipse,type Position} from './film.ts'
import {crowns,intervals,edits,panes} from './shader.ts'

export const forests=new WeakMap<object,Woods>()
export type Patch={x:number,z:number,radius:number,film:Film,A:number,regular:boolean,offset:[number,number]}
type Panel={x:number,z:number,width:number,depth:number,row:number[]}

// Cache projected edges by geometry revision, never by the observer's
// frustum. Flat glass is often one city-wide batch containing many roofs.
function glassIndex(){
  const cache=new WeakMap<Mesh,{stamp:string,panels:Panel[]}>()
  function project(m:Mesh){
    const g=m.geometry,p=g.attributes.position as BufferAttribute,ix=g.index
    const stamp=[g.id,p.version,ix?.version,...m.matrixWorld.elements].join(',')
    const old=cache.get(m)
    if(old?.stamp===stamp)return old.panels
    const panels:Panel[]=[]
    const a=new Vector3(),b=new Vector3(),c=new Vector3()
    const vertex=(v:Vector3,i:number)=>v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(m.matrixWorld)
    const end=Math.min(ix?.count??p.count,g.drawRange.start+g.drawRange.count)
    for(let i=g.drawRange.start;i+2<end;i+=3){
      vertex(a,i);vertex(b,i+1);vertex(c,i+2)
      if(Math.max(Math.abs(b.y-a.y),Math.abs(c.y-a.y))>.001)continue
      const u=b.x-a.x,v=b.z-a.z,w=c.x-a.x,t=c.z-a.z,det=u*t-v*w
      if(Math.abs(det)<.01)continue
      const left=Math.min(a.x,b.x,c.x),right=Math.max(a.x,b.x,c.x)
      const near=Math.min(a.z,b.z,c.z),far=Math.max(a.z,b.z,c.z)
      const x=(left+right)/2,z=(near+far)/2,width=(right-left)/2,depth=(far-near)/2
      panels.push({x,z,width,depth,row:[a.x,a.z,a.y,a.y,x,z,width,depth,t/det,-w/det,-v/det,u/det]})
    }
    cache.set(m,{stamp,panels})
    return panels
  }
  return (groups:Set<Object3D>,p:Position)=>{
    const list:{row:number[],d:number}[]=[]
    for(const group of groups)group.traverse(m=>{
      if(!(m instanceof Mesh)||m instanceof InstancedMesh||!m.material.transparent||!m.geometry.attributes.position)return
      m.updateWorldMatrix(true,false)
      for(const {x,z,width,depth,row} of project(m)){
        const d=Math.max(0,Math.abs(x-p.x)-width)**2+Math.max(0,Math.abs(z-p.z)-depth)**2
        if(d<80**2)list.push({row,d})
      }
    })
    return list.sort((a,b)=>a.d-b.d)
  }
}

// Exact for discrete weather changes. If a continuously varying front
// exhausts the uniform window, integrate time-weighted buckets for drawing
// only. The environment reader always retains every committed interval.
export function pack(f:Film,rows:Float32Array,head:Float32Array,offset=0,end=intervals){
  const start=f.start()
  const initial=start<0?f.initial:f.rows[start].supply
  const count=f.rows.length-start-1,step=Math.max(1,Math.ceil(count/(end-offset)))
  let cursor=offset
  for(let i=start+1;i<f.rows.length;i+=step){
    let amount=0,dt=0
    for(let j=i;j<Math.min(i+step,f.rows.length);j++){
      const elapsed=f.duration(j)
      amount+=elapsed*f.rows[j].supply;dt+=elapsed
    }
    if(dt>0)rows.set([amount/dt,dt,-1,0],4*cursor++)
  }
  head.set([initial,Number(start<0&&f.absolute),offset,cursor])
  return step
}

export function display(ctx:Context,env:EnvironmentState,film:()=>Film,report:(reason:string)=>void){
  const world=worlds.get(ctx.city),woods=forests.get(ctx.city),u=ctx.gfx.surfaceStage.uniforms,glass=glassIndex()
  const binding={report}
  let mounted=false,enabled=true,patch:Patch|undefined,detail='auto',stride=1
  let anchor='',dirty=true
  const stage=ctx.gfx.surfaceStage
  function sync(){
    if(!mounted||!enabled)return
    const {x,z}=ctx.player
    const key=Math.floor(x/6)+'/'+Math.floor(z/6)
    if(anchor!==key||dirty){
      anchor=key;dirty=false
      const trees=woods?[...woods.grid.around(x,z,80)].map(t=>({t,d:(t.x-x)**2+(t.z-z)**2}))
        .filter(r=>r.d<80**2).sort((a,b)=>a.d-b.d||a.t.row-b.t.row):[]
      u.swTrees.value=0
      for(const {t} of trees){
        const e=ellipse(t)
        if(!e){report('Invalid crown '+t.row);continue}
        u.swCanopy.value.set([e.x,e.z,e.top,e.loss,e.a,e.b,e.c,e.d],8*u.swTrees.value++)
        if(u.swTrees.value===crowns)break
      }
      const panels=world?glass(world.groups,ctx.player):[]
      u.swRoofs.value=Math.min(panels.length,panes)
      for(let i=0;i<u.swRoofs.value;i++)u.swPlanes.value.set(panels[i].row,i*12)
      const overrides=new Map<string,number>()
      const trace=env.trace()
      u.swPin.value=trace.pins.wetness??-1
      for(const r of [...(u.swPin.value<0?env.save().changes:[]),...trace.local]){
        if(r.values.wetness!==undefined&&r.surface.startsWith('ground/'))overrides.set(r.surface,r.values.wetness)
      }
      u.swChanges.value=0
      for(const [surface,value] of overrides){
        const [,i,j]=surface.split('/').map(Number)
        if(!Number.isSafeInteger(i)||!Number.isSafeInteger(j))continue
        u.swEdits.value.set([i,j,value,0],4*u.swChanges.value++)
        if(u.swChanges.value===edits)break
      }
    }
    const f=film()
    stride=pack(f,u.swHistory.value,u.swStart.value,0,patch?intervals-16:intervals)
    if(patch){
      const {x,z,radius,A,offset,regular}=patch
      pack(patch.film,u.swHistory.value,u.swTest.value,intervals-16)
      u.swPatch.value.set([x,z,radius,A])
      u.swOrigin.value.set([...offset,Number(regular)])
    }else u.swPatch.value.fill(0)
  }
  function apply(){
    if(mounted&&enabled)sync()
    stage.set(mounted&&enabled?binding:undefined)
  }
  return {sync,invalidate(){dirty=true},
    bind(on:boolean){mounted=on;apply()},
    mode(on:boolean,tier='auto'){enabled=on;detail=tier;apply()},
    patch(value?:Patch){patch=value;sync()},
    stats:()=>({enabled:mounted&&enabled,detail,trees:u.swTrees.value,glassTriangles:u.swRoofs.value,
      corrections:u.swChanges.value,intervals:film().rows.length,stride,textureBytes:0,patch:!!patch}),
    uniforms:u}
}

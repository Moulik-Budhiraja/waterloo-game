import {transparent} from '../../pane-passes.ts'
import {InstancedMesh,Mesh,Vector3,type Object3D,type BufferAttribute,type Matrix4} from 'three'
import type {Woods} from '../../trees.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Context} from '../feature-modules/index.ts'
import type {install} from './service.ts'
import {worlds} from '../environment-state/geometry.ts'
import {type Film,ellipse,type Position} from './film.ts'
import {dawn,type Winter} from './winter.ts'
import {fleet,fleets,movingParts} from './vehicles.ts'
import {crowns,indexCrowns,intervals,edits,panes} from './shader.ts'

export const forests=new WeakMap<object,Woods>()
export type Patch={x:number,z:number,radius:number,film:Film,A:number,regular:boolean,offset:[number,number]}
type Panel={x:number,z:number,width:number,depth:number,row:number[]}

// Cache projected edges by geometry revision, never by the observer's
// frustum. Flat glass is often one city-wide batch containing many roofs.
function glassIndex(){
  const cache=new WeakMap<Mesh,{id:number,version:number,order?:number,matrix:Matrix4,panels:Panel[]}>()
  function project(m:Mesh){
    const g=m.geometry,p=g.attributes.position as BufferAttribute,ix=g.index
    const id=g.id,version=p.version,order=ix?.version
    const old=cache.get(m)
    if(old&&old.id===id&&old.version===version&&old.order===order&&old.matrix.equals(m.matrixWorld))return old.panels
    const matrix=m.matrixWorld.clone()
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
    cache.set(m,{id,version,order,matrix,panels})
    return panels
  }
  return (groups:Set<Object3D>,p:Position)=>{
    const list:{row:number[],d:number}[]=[]
    for(const group of groups)group.traverse(m=>{
      if(!(m instanceof Mesh)||m instanceof InstancedMesh||!transparent(m)||!m.geometry.attributes.position)return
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

export function packWinter(f:Winter,rows:Float32Array,head:Float32Array,frost:number){
  const start=f.start()
  const first=start<0?f.initial:f.rows[start]
  // Lighter snow on frozen cover changes no static face. Leave it out, so a
  // winter of storms keeps its deepest one exact within the window.
  const kept:number[]=[]
  for(let i=start+1;i<f.rows.length;i++)if(!f.rows[i].idle)kept.push(i)
  const step=Math.max(1,Math.ceil(kept.length/intervals))
  let cursor=0
  for(let i=0;i<kept.length;i+=step){
    let dt=0
    const end=Math.min(i+step,kept.length)
    for(let j=i;j<end;j++)dt+=f.duration(kept[j])
    const r=f.rows[kept[end-1]]
    if(!dt&&!r.measured)continue
    rows.set([r.depth,dt,(r.thaw?-1:1)*(r.freeze?2:1),Number(r.measured)],cursor++*4)
  }
  head.set([first.depth,Number(first.freeze),cursor,frost])
  return step
}
export function display(ctx:Context,env:EnvironmentState,layer:ReturnType<typeof install>){
  const {film,solid,report}=layer
  const world=worlds.get(ctx.city),woods=forests.get(ctx.city),u=ctx.gfx.surfaceStage.uniforms,glass=glassIndex()
  const cars=fleets.get(ctx.ground)
  const mobility=cars&&fleet(cars,env,woods,ctx.gfx.surfaceStage)
  const binding={report,air:ctx.gfx.air}
  let mounted=false,enabled=true,patch:Patch|undefined,detail='auto',stride=1
  let anchor='',dirty=true,inputs=true,contactRevision=-1
  const stage=ctx.gfx.surfaceStage
  const moving=movingParts(stage,env,woods)
  // Shelter normally sleeps when particles stop. A cold morning or a
  // carried deposit can outlast them, even as the player moves on.
  function needsShelter(){
    if(!mounted||!enabled)return false
    if(stage.snow?.carrying)return true
    const top=solid().sample(1,1)
    return !!(film().sample(1,600)||top.ice||top.snowDepthM||dawn(env.current()))
  }
  let lastCommit=-Infinity,carrying=false
  function commit(){
    if(!layer.committed())return
    const f=film(),ice=solid()
    if(lastCommit===f.instant)return
    lastCommit=f.instant
    const top=ice.sample(1,1)
    if(!f.sample(1,600)&&!top.ice&&!top.snowDepthM&&!stage.snow?.carrying){
      if(carrying){moving.clear();mobility?.clear();carrying=false}
      return
    }
    carrying=true
    mobility?.update(f,ice)
    moving.update(f,ice)
  }
  function sync(){
    if(!enabled)return
    // Take the same place in every shader's hooks even while the finishes
    // load. Ambient light edits the text this layer adds, so it has to run
    // after it whenever the textures arrive.
    stage.discover(ctx.scene,world?.grass,ctx.gfx.textures.canopy)
    if(!mounted)return
    const {x,z}=ctx.player
    const key=Math.floor(x/6)+'/'+Math.floor(z/6)
    if(anchor!==key||dirty){
      anchor=key;dirty=false;inputs=true
      const trees=woods?[...woods.grid.around(x,z,80)].map(t=>({t,d:(t.x-x)**2+(t.z-z)**2}))
        .filter(r=>r.d<80**2).sort((a,b)=>a.d-b.d||a.t.row-b.t.row):[]
      u.swTrees.value=0
      for(const {t} of trees){
        const e=ellipse(t)
        if(!e){report('Invalid crown '+t.row);continue}
        u.swCanopy.value.set([e.x,e.z,e.top,e.loss,e.a,e.b,e.c,e.d],8*u.swTrees.value++)
        if(u.swTrees.value===crowns)break
      }
      indexCrowns(u,x,z)
      const panels=world?glass(world.groups,ctx.player):[]
      u.swRoofs.value=Math.min(panels.length,panes)
      for(let i=0;i<u.swRoofs.value;i++)u.swPlanes.value.set(panels[i].row,i*12)
    }
    if(inputs||contactRevision!==layer.contactRevision()){
      inputs=false;contactRevision=layer.contactRevision()
      const overrides=new Map<string,number[]>()
      const trace=env.trace()
      u.swPin.value=trace.pins.wetness??-1
      u.swFrozenPins.value.set([trace.pins.ice??-1,trace.pins.snowDepthM??-1])
      for(const [surface,v] of layer.contacts)overrides.set(surface,
        [u.swPin.value<0?v.wetness??-1:-1,u.swFrozenPins.value[0]<0?v.ice??-1:-1,
          u.swFrozenPins.value[1]<0?v.snowDepthM??-1:-1,v.frost??-1])
      for(const r of [...env.save().changes,...trace.local]){
        const cell=overrides.get(r.surface)??[-1,-1,-1,-1]
        for(const [ix,k] of (['wetness','ice','snowDepthM'] as const).entries()){
          const v=r.values[k]
          if(v!==undefined&&(!('owner' in r)||trace.pins[k]===undefined))cell[ix]=v
        }
        overrides.set(r.surface,cell)
      }
      u.swChanges.value=0
      const cells=[]
      for(const [surface,values] of overrides){
        if(!surface.startsWith('ground/')&&!surface.startsWith('room/'))continue
        const [i,j]=surface.split('/').slice(-2).map(Number)
        if(!Number.isSafeInteger(i)||!Number.isSafeInteger(j))continue
        const level=surface.startsWith('ground/')?0:stage.room(surface.split('/').slice(0,3).join('/'))
        cells.push({row:[i,j,level,0,...values],d:(i/2-x)**2+(j/2-z)**2})
      }
      for(const {row} of cells.sort((a,b)=>a.d-b.d).slice(0,edits))
        u.swEdits.value.set(row,8*u.swChanges.value++)
    }
    const f=film()
    // Commit also runs in the host update, independently of rendering.
    // A preview camera reads the copied static estimate only.
    commit()
    u.swTravel.value=Number(layer.committed()&&carrying)
    stride=Math.max(pack(f,u.swHistory.value,u.swStart.value,0,patch?intervals-16:intervals),
      packWinter(solid(),u.swCold.value,u.swWinter.value,dawn(env.current())))
    u.swNeeded.value=Number(!!(stage.snow?.carrying||u.swStart.value[0]||u.swStart.value[3]||u.swWinter.value.some(v=>v>0)||
      u.swChanges.value||u.swPin.value>0||u.swFrozenPins.value.some(v=>v>0)))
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
  return {sync,commit,needsShelter,invalidate(geometry=true){inputs=true;dirty||=geometry;lastCommit=-Infinity;mobility?.invalidate()},
    bind(on:boolean){mounted=on;apply()},
    mode(on:boolean,tier='auto'){enabled=on;detail=tier;apply()},
    patch(value?:Patch){patch=value;sync()},
    stats:()=>({enabled:mounted&&enabled,detail,trees:u.swTrees.value,glassTriangles:u.swRoofs.value,
      corrections:u.swChanges.value,intervals:film().rows.length,stride,textureBytes:0,patch:!!patch}),
    uniforms:u}
}

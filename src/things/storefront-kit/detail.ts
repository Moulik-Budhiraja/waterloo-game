import {Box3,Frustum,Matrix4,Mesh,Uint8BufferAttribute,Vector3,type BufferGeometry} from 'three'
import type {Layout} from '../../layout.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Detail} from '../level-of-detail/index.ts'
import {key as area} from '../world-streaming/index.ts'
import {bind,registerCost,scope} from '../performance-budget/index.ts'
import {exterior} from '../audio-system/panes.ts'
import {paneMask,surfaces,type Span} from './coverage.ts'

// WebGL2 reserves 255 for primitive restart. This is an exact representation
// of the original triangle stream, including its ordering and winding.
export function packing(g:BufferGeometry){
  const full=g.index
  if(!full||!full.count||full.array.BYTES_PER_ELEMENT<=1||full.array.some(i=>i>=255))return
  const small=new Uint8BufferAttribute(full.array,1)
  const bytes=[full,small].map(i=>i.array.byteLength)
  function apply(level:number){
    const next=level?small:full
    if(g.index===next)return
    g.dispose()
    g.setIndex(next)
  }
  return {apply,bytes,triangles:full.count/3}
}
const owner='storefront-kit'
export function stream(ctx:Context,detail:Detail,rows:Span[]){
  const damage=ctx.get<import('../damage-model/model.ts').DamageModel>('damage-model')
  const masks=new Map<Layout,{group:object,mask:ReturnType<typeof paneMask>}>()
  const broken=(key:string)=>!!damage.readPart(key)?.broken
  ctx.onCleanup(damage.subscribe(events=>{
    for(const event of events)if(event.kind==='partChanged'||event.kind==='repairChanged'){
      const match=/^shell:(\d+)\/0\/pane\//.exec(event.target)
      if(match)for(const [layout,{mask}] of masks)if(layout.b.id===Number(match[1]))mask?.update(broken)
    }
  }))
  const arch=ctx.sound.architecture!,rooms=ctx.rooms
  const byId=new Map<number,Span[]>()
  for(const row of rows){
    if(!byId.has(row.building))byId.set(row.building,[])
    byId.get(row.building)!.push(row)
  }
  const held=new Set<Layout>()
  const live=new Map<Layout,{group:object,geometry?:BufferGeometry,release:()=>void,pack:ReturnType<typeof packing>}>()
  let override:number|undefined,replayed:number|'auto'|undefined
  function force(level?:number){
    if(level!==undefined&&level!==0&&level!==1)throw Error('Unknown storefront level')
    override=level
    for(const r of live.values())r.pack?.apply(level??1)
  }
  ctx.onCleanup(registerCost(owner,{cases:['C','W','H'],peak:160,resources:['display-index'],batches:['glazing'],
    active:()=>[...live.keys()].map(l=>String(l.b.id)),
    control(){
      const prev=override
      replayed=prev??'auto'
      force(0)
      return ()=>{replayed=undefined;force(prev)}
    },
    sampleOutput:()=>replayed??override??'auto',
    replay(_,value){
      // Automatic presentation uses the original index in the control.
      // An explicit fixture selection still takes effect at its own tick.
      if(value!=='auto'&&value!==0&&value!==1)throw Error('Invalid level')
      replayed=value
      const level=value==='auto'?0:value
      if(level!==override)force(level)
    }}))
  function releaseRooms(){
    for(const l of held)rooms.detailRooms.delete(l)
    held.clear()
  }
  function sync(){
    releaseRooms()
    for(const [l,r] of live)if(arch.live.get(l)?.group!==r.group){r.release();live.delete(l);masks.delete(l)}
    for(const [l,m] of arch.live){
      if(!l.b.shop||!l.doors.length)continue
      const mesh=m.group.children.find((o):o is Mesh=>o instanceof Mesh&&(o.material===arch.displayGlass||o.material===arch.shopGlass.material))
      if(mesh&&mesh.material===arch.displayGlass&&!masks.has(l)){
        const mask=paneMask(mesh,m.group,l.b.id,exterior.get(m.group)??[],(g,f)=>exterior.set(g,f))
        masks.set(l,{group:m.group,mask});mask?.update(broken)
      }
      const prev=live.get(l)
      if(prev&&prev.geometry===mesh?.geometry)continue
      prev?.release()
      const stops:(()=>void)[]=[],geometry=mesh?.geometry,pack=geometry&&packing(geometry)
      const instance=String(l.b.id)
      if(mesh&&pack){
        bind(owner,mesh.geometry,'display-index')
        stops.push(detail.registerPart({owner,instance,area:area(...l.origin),part:'display',variant:'host',revision:0,
          bounds:new Box3().setFromObject(mesh),transform:mesh.matrixWorld,bindings:mesh,passes:['eye','reflection','shadow'],
          batch:owner+'/'+instance,levels:pack.bytes.map((bytes,level)=>({level,bytes,limit:Infinity,proof:()=>true,
            triangles:pack.triangles,draws:1,missing:0})),apply:n=>pack.apply(override??n)}))
        pack.apply(override??1)
      }
      for(const row of byId.get(l.b.id)??[])for(const p of surfaces(row,exterior.get(m.group)??[])){
        const polygon=p.polygon.map(v=>new Vector3(...v)),box=new Box3().setFromPoints(polygon)
        stops.push(detail.registerOpening({host:p.id,polygon,floor:1,rooms:[row.room!],open:false,transmission:.82,
          contributes:({camera})=>new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsBox(box),
          prepare(){
            if(rooms.active||rooms.phys.passage||rooms.detailRooms.has(l)||!m.near&&!rooms.live.has(l))return
            const current=rooms.live.get(l)
            if(current&&current.level!==1)return
            rooms.detailRooms.add(l);held.add(l)
            rooms.load(l,1).setVisible(true)
          }}))
      }
      live.set(l,{group:m.group,geometry,pack,release(){for(const off of stops)off();pack?.apply(0)}})
    }
  }
  ctx.onCleanup(()=>{releaseRooms();for(const r of live.values())r.release();live.clear();for(const r of masks.values())r.mask?.release();masks.clear()})
  return {sync:()=>scope(owner,'update',sync),force,stats:()=>[...live].map(([l,r])=>({id:l.b.id,
    bytes:r.pack?.bytes,actual:r.geometry?.index?.array.byteLength,triangles:r.pack?.triangles}))}
}

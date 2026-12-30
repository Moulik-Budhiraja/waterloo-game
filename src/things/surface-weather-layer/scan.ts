import * as T from 'three'
import {Terrain} from '../../terrain.ts'
import type {Context} from '../feature-modules/index.ts'
import type {AreaKey} from '../world-streaming/index.ts'
import type {LocalGround} from '../world-streaming/ground.ts'
import {Surfaces} from '../ground-surfaces/index.ts'
import type {Atlas} from '../ground-surfaces/atlas.ts'
import {codes,tracked} from '../material-library/world.ts'
import {roles} from './shader.ts'

const groundFamilies=['unknown','vegetation','soil','concrete','pavers','asphalt','water','vegetation','void']
type Count=Record<string,number>
function add(table:Count,id:string,n=1){table[id]=(table[id]??0)+n}

// A preview ticket does not attach a town to the live player's scene.
// Count its indexed land separately from the actual committed scene.
export async function scan(ctx:Context,active:Surfaces){
  const stage=ctx.gfx.surfaceStage
  const world=active.world!,keys=Object.keys(active.manifest!.pages).sort()
  const initial=world.stats().handles
  const base=Object.create(active.base!) as LocalGround
  base.pages=new Map()
  const index=base.surfaces=new Surfaces()
  index.ring=active.ring;index.base=base
  const t=new Terrain(ctx.plan.data,base,ctx.gfx)
  t.all=new Set(keys)
  const pages:Record<string,Count>={}
  // Preview forbids publishing the rest of a page into the live city.
  // Report its immutable attachment IDs separately from actual draw faces.
  const staged:Record<string,Count>={},unique=new Map<string,Set<string>>()
  let total=0,excluded=0,missed=0,duplicate=0,sides=0,nonContact=0
  for(const key of keys){
    ctx.signal.throwIfAborted()
    const k=key as AreaKey,ticket=world.previewPage(k)
    try{
      await ticket.staged
      ctx.signal.throwIfAborted()
      const plan=ticket.sample(k,'ground-surfaces') as Atlas
      const grid=ticket.sample(k,'ground') as LocalGround['pages'] extends Map<AreaKey,infer V>?V:never
      if(!plan||!grid)throw Error('Incomplete page '+key)
      const owners=staged[key]={} as Count
      for(const layer of ['shells','props','rooms','people']){
        const ids=ticket.sample(k,layer)
        if(!Array.isArray(ids))throw Error('Missing '+layer+' snapshot for '+key)
        for(const id of ids){
          const group=layer+'/'+id.split(':')[0]
          add(owners,group)
          if(!unique.has(group))unique.set(group,new Set())
          unique.get(group)!.add(id)
        }
      }
      base.pages.set(k,grid)
      index.pages.set(k,plan)
      const [i,j]=key.split('_').map(Number)
      await t.load(i,j)
      await index.groundReady([key])
      const {mesh,texture}=t.tiles.get(k)!,sheet=index.tiles.get(k)!
      if(!texture.image||!mesh.geometry.index)throw Error('Missing geometry '+key)
      const registered=stage.active&&stage.role(mesh.material)==='fields'&&tracked.get(mesh.material)?.active()
      const row=pages[key]={} as Count
      const seen=new Uint8Array(mesh.geometry.index.count/3)
      for(const faces of sheet.values())for(const {part,id} of faces){
        if(seen[id]++)duplicate++
        if(part.code===6||part.code===8){excluded++;continue}
        add(row,'ground-surfaces/ground/'+groundFamilies[part.code])
        if(!registered)missed++
        total++
      }
      // A vertical curb return or pit wall is intentionally absent from
      // the supporting-face grid. Inspect its own draw index and class.
      const {index:ix,attributes:{surface},userData}=mesh.geometry
      for(let id=0;id<seen.length;id++)if(!seen[id]){
        const code=surface.getX(ix!.getX(id*3))
        if(code===6||code===8){excluded++;continue}
        if(userData.sides?.has(id))sides++
        else nonContact++
        if(!registered||!groundFamilies[code])missed++
        add(row,'ground-surfaces/side/'+(groundFamilies[code]??'generic'))
        total++
      }
    }finally{
      ticket.cancel();t.clear();base.pages.clear();index.pages.clear()
    }
  }
  const {resident,unsupported}=receivers(ctx)
  const attachments=Object.fromEntries([...unique].map(([key,ids])=>[key,ids.size]))
  return {pages,staged,attachments,total,excluded,sides,nonContact,missed,duplicate,resident,unsupported,
    additionalHandles:world.stats().handles-initial,retained:index.tiles.size}
}

// Count actual resident meshes once for each published window. Overlapping
// windows are intentionally separate so a shared building isn't summed twice.
export function receivers(ctx:Context){
  const stage=ctx.gfx.surfaceStage
  const resident:Count={},unsupported:Count={}
  ctx.scene.traverseVisible(node=>{
    if(!(node instanceof T.Mesh)||!node.geometry.attributes.position)return
    const g=node.geometry,n=node instanceof T.InstancedMesh?node.count:1
    const count=Math.min((g.index??g.attributes.position).count-g.drawRange.start,g.drawRange.count)
    if(!n||!count)return
    for(const m of (Array.isArray(node.material)?node.material:[node.material])){
      if(!m.visible||roles.get(m)==='ignore')continue
      const role=stage.role(m)
      if(!role){
        if(m instanceof T.MeshLambertMaterial||m instanceof T.MeshPhongMaterial||m instanceof T.MeshStandardMaterial)
          add(unsupported,node.name||m.name||m.type)
        continue
      }
      const key=role+'/'+(role==='rooms'?'indoor':role==='fields'?'ground':'object')
      if(g.attributes.surface&&(role==='built'||role==='rooms')){
        const a=g.attributes.surface
        for(let i=g.drawRange.start;i<g.drawRange.start+count;i+=3)
          add(resident,key+'/'+(codes[a.getX(g.index?g.index.getX(i):i)]??'generic'),n)
      }else add(resident,key,n*count/3)
    }
  })
  return {resident,unsupported}
}

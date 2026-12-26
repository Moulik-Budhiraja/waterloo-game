import type {Context} from '../feature-modules/index.ts'
import type {AreaKey} from '../world-streaming/index.ts'
import type {LocalGround} from '../world-streaming/ground.ts'
import type {Atlas} from '../ground-surfaces/atlas.ts'
import {Surfaces} from '../ground-surfaces/index.ts'
import {Terrain} from '../../terrain.ts'
import {lakeCrossings} from '../../park-lake-plan.ts'
import {boardwalkSpans} from '../../park-boardwalk.ts'
import {hard,outlets,shoe} from './receiver.ts'
import {fields,key} from './water.ts'

type V=number[]
type Count={faces:number,area:number,missed:number,duplicate:number,occluded:number,retried:number}
const count=():Count=>({faces:0,area:0,missed:0,duplicate:0,occluded:0,retried:0})
const wet=fields({I:.25,L:0,T:0},0,0),dry=fields({I:0,L:0,T:0},0,0)

// Preview each immutable page in its own ground index. Never evict or
// install a live collision page merely to visit an audit point.
export async function scan(ctx:Context,active:Surfaces,reverse:boolean){
  const world=active.world!,keys=Object.keys(active.manifest!.pages).sort()
  const initial=world.stats().handles,base=Object.create(active.base!) as LocalGround
  base.pages=new Map()
  const ground=base.surfaces=new Surfaces()
  ground.base=base;ground.ring=active.ring
  const terrain=new Terrain(ctx.plan.data,base,ctx.gfx)
  terrain.all=new Set(keys)
  const pages:Record<string,Count>={},levels:Record<string,Count>={}
  const candidates=[...outlets,{...shoe,id:'physics-shoe'}]
  const sources:Record<string,{reason:string,part?:string,drop?:number}>={}
  function check(r:Count,[a,b,c]:V[],part:string,level:string,bound:boolean){
    const d=Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))/2
    if(!d)return
    r.area+=d;r.faces++
    const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3
    function inspect(x:number,z:number,y:number){
      const h=ground.groundAt(x,z,level)
      if(h?.part===part){
        const shader=level+'/'+Math.floor(x*4)+'/'+Math.floor(z*4)
        return bound&&key(h.x,h.z,h.level)===shader&&wet.H===1&&dry.H===0?'hit':'miss'
      }
      // A higher curb or a winning coincident face can mask the centroid.
      // Count it separately only if the index confirms a covering surface.
      if(level!=='ground')return 'miss'
      const tile=Math.floor(x/256)+'_'+Math.floor(z/256)
      const top=ground.tiles.get(tile)?.locate(Math.floor(x/2)+256*Math.floor(z/2),x,z)
      return top&&top.part.id!==part&&top.y>=y-1e-7?'covered':'miss'
    }
    const y=(a[1]+b[1]+c[1])/3,result=inspect(x,z,y)
    if(result==='hit')return
    let covered=result==='covered'
    for(const p of [a,b,c]){
      const sample=inspect(.2*x+.8*p[0],.2*z+.8*p[2],.2*y+.8*p[1])
      if(sample==='hit'){r.retried++;return}
      if(sample!=='covered')covered=false
    }
    if(covered)r.occluded++
    else r.missed++
  }
  for(const name of reverse?keys.reverse():keys){
    ctx.signal.throwIfAborted()
    const k=name as AreaKey,ticket=world.previewPage(k)
    try{
      await ticket.staged
      ctx.signal.throwIfAborted()
      const atlas=ticket.sample(k,'ground-surfaces') as Atlas
      const grid=ticket.sample(k,'ground') as LocalGround['pages'] extends Map<AreaKey,infer V>?V:never
      if(!atlas||!grid)throw Error('Missing page '+name)
      base.pages.set(k,grid);ground.pages.set(k,atlas)
      const [i,j]=name.split('_').map(Number)
      await terrain.load(i,j);await ground.groundReady([name])
      const {mesh}=terrain.tiles.get(k)!,r=pages[name]=count()
      const bound=ctx.gfx.surfaceStage.role(mesh.material)==='fields'
      const seen=new Uint8Array(mesh.geometry.index!.count/3)
      for(const group of ground.tiles.get(k)!.values())for(const f of group){
        if(!hard.has(f.part.code))continue
        if(seen[f.id]++)r.duplicate++
        check(r,f.v,f.part.id,'ground',bound)
      }
      const here=(x:number,z:number)=>Math.floor(x/256)===i&&Math.floor(z/256)===j
      for(const p of candidates)if(here(p.x,p.z)){
        const h=ground.groundAt(p.x,p.z)
        sources[p.id]=h?{part:h.part,drop:p.y-h.y,reason:h.y>=p.y?'disconnected':
          hard.has(h.code)||h.code===1?'applied':'missingSupport'}:{reason:'missingSupport'}
      }
      for(const [n,q] of lakeCrossings.entries()){
        if(!q.p.some(([x,z])=>here(x,z)))continue
        const level='deck-'+n,row=levels[level]??=count()
        for(const span of boardwalkSpans(q))for(let t=0;t<span.count;t++){
          const [a,b,c,d]=span.panel(t)
          for(const triangle of [[a,b,c],[a,c,d]]){
            const [u,v,w]=triangle
            if(here((u[0]+v[0]+w[0])/3,(u[2]+v[2]+w[2])/3))check(row,triangle,level,level,true)
          }
        }
      }
    }finally{ticket.cancel();terrain.clear();base.pages.clear();ground.pages.clear()}
  }
  for(const p of candidates)sources[p.id]??={reason:'missingSupport'}
  return {pages,levels,sources,bridges:ctx.plan.data.streets.filter(l=>l.bridge&&!l.sky).length,
    additionalHandles:world.stats().handles-initial,retained:ground.tiles.size}
}

import {Triangle,Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import {createResolver} from '../ground-material-behaviour/resolve.ts'
import {defaultAbove,defaultBlocked,type Cover,type LandingProbe} from './cover.ts'
import {nearby,splashes,type registry,type Contact} from './contacts.ts'

type Landing=Pick<Contact,'point'|'normal'|'kind'|'receiver'|'boundary'|'valid'>&{drawY?:number}
type Land={
  (grid:Cover,a:Vector3,b:Vector3,extra?:LandingProbe):Landing|null
  clear?:(grid:Cover,a:Vector3,b:Vector3,extension:number)=>boolean
}
// Custom landing callbacks retain their original three arguments.
type Test=(grid:Cover,ax:number,ay:number,az:number,bx:number,by:number,bz:number,extension:number)=>boolean
const columns=new WeakMap<Land,{clear:NonNullable<Land['clear']>,open:Test}>()
export const clearColumn=(land:Land)=>columns.get(land)
export function acceptsProbe(land:Land){return columns.has(land)}
export function receivers(ctx:Context,ground:Surfaces,surface:SurfaceWeather,water:ReturnType<typeof registry>):Land{
  const materials=createResolver({index:ground,data:()=>ctx.plan.data,surface:(x,z)=>ctx.ground.surface(x,z)})
  // Only a real intersection needs to retain a page and revision.
  function land(grid:Cover,a:Vector3,b:Vector3,extra?:LandingProbe):Landing|null{
    if(!water.readers.size&&grid.above(a,b))return null
    const revision=ground.revision
    const face=extra?grid.landing(a,b,extra):grid.first(a,b)
    const supplied=water.readers.size?water.query(a,b,revision):null
    return face||supplied?resolve(grid,a,b,revision,face,supplied):null
  }
  function resolve(grid:Cover,a:Vector3,b:Vector3,revision:number,face:ReturnType<Cover['first']>,
    supplied:ReturnType<typeof water.query>):Landing|null{
    const p=a.clone().lerp(b,face?.t??1)
    const key=Math.floor(p.x/256)+'_'+Math.floor(p.z/256)
    const page=ground.tiles.get(key)
    if(!page)return null
    const valid=()=>ground.revision===revision&&ground.tiles.get(key)===page
    if(supplied&&(!face||supplied.point.y>=p.y-1e-6)){
      const {id,state,revision:r,boundary,frame}=supplied
      // The wind observer reuses its vectors immediately after this call.
      const owner=water.owners.get(id),from=a.clone(),to=b.clone()
      return {point:p.copy(supplied.point),normal:new Vector3().copy(supplied.normal),kind:state==='solid'?'hard':'liquid',
        receiver:id,boundary:{circle:boundary.circle,edges:nearby(boundary.edges??[],p)},valid:()=>{
          if(!valid()||water.owners.get(id)!==owner)return false
          const current=water.query(from,to,revision)
          return current?.id===id&&current.revision===r&&current.frame===frame&&current.state===state
        }}
    }
    if(!face)return null
    const f=face.face,normal=Triangle.getNormal(f.a,f.b,f.c,new Vector3())
    if(normal.y<0)normal.negate()
    if(normal.y<.5)return null
    if(f.silver||f.code===6){
      const receiver=f.silver?'silver/'+p.y.toFixed(3):'water/'+key
      if(water.owners.has(receiver))return null
      return {point:p,normal,kind:'liquid',receiver,valid,boundary:{edges:nearby([...grid.banks.values()],p)}}
    }
    const {x,y,z}=p
    const support=ground.supportsAt(x,z).find(h=>Math.abs(h.y-y)<.01||
      h.level==='ground'&&Math.abs(ctx.plan.floor(x,z)-y)<.015)
    if(!support)return null
    // The E7 court is rendered 2 mm above its physical walk surface.
    // Keep that anti-z-fighting offset out of the impact time and bead arc.
    const floor=support.level==='ground'?ctx.plan.floor(x,z):support.y
    if(Math.abs(y-floor)<=.00201&&Math.abs(support.y-floor)>.01)p.y=floor
    const {level,part,code}=support
    const hit={x,y:p.y,z,normal,part,level,code,triangle:face.id}
    const film=surface.impact?surface.impact(hit):surface.sample(hit)
    if(!film||film.exposure!=='open')return null
    const {kind}=materials.at({...support,y,normal})
    if(!splashes(kind,normal.y,film.snowDepthM))return null
    return {point:p,drawY:y,normal,kind:'hard',receiver:level+'/'+part,valid}
  }
  // The same open cell clears both the real segment and its extended
  // endpoint. A room can move above the cached column height. Recheck
  // its current ceiling before clearing a drop without testing the floor plan.
  function clear(grid:Cover,a:Vector3,b:Vector3,extension:number){
    return open(grid,a.x,a.y,a.z,b.x,b.y,b.z,extension)
  }
  function open(grid:Cover,ax:number,ay:number,az:number,bx:number,by:number,bz:number,extension:number){
    if(water.readers.size||grid.blocked!==defaultBlocked||grid.above!==defaultAbove)return false
    const x=Math.floor(bx),z=Math.floor(bz)
    if(x!==Math.floor(ax)||z!==Math.floor(az))return false
    const cell=grid.cells.at(x,z)
    if(!((cell?.high??-Infinity)<Math.min(ay,by-extension)))return false
    const rooms=cell?.rooms
    if(rooms)for(let i=0;i<rooms.length;i++)if(by<rooms[i].y+rooms[i].h)return false
    return true
  }
  columns.set(land,{clear,open})
  return Object.assign(land,{clear})
}

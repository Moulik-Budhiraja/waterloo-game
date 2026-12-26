import {Triangle,Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import {createResolver} from '../ground-material-behaviour/resolve.ts'
import type {Cover} from './cover.ts'
import {nearby,splashes,type registry,type Contact} from './contacts.ts'

type Landing=Pick<Contact,'point'|'normal'|'kind'|'receiver'|'boundary'|'valid'>&{drawY?:number}
export function receivers(ctx:Context,ground:Surfaces,surface:SurfaceWeather,water:ReturnType<typeof registry>){
  const materials=createResolver({index:ground,data:()=>ctx.plan.data,surface:(x,z)=>ctx.ground.surface(x,z)})
  return (grid:Cover,a:Vector3,b:Vector3):Landing|null=>{
    if(!water.readers.size&&grid.above(a,b))return null
    const revision=ground.revision
    const face=grid.first(a,b)
    const supplied=water.readers.size?water.query(a,b,revision):null
    if(!face&&!supplied)return null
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
    const film=surface.sample({x,y:p.y,z,normal,part,level,code,triangle:face.id})
    if(!film||film.exposure!=='open')return null
    const {kind}=materials.at({...support,y,normal})
    if(!splashes(kind,normal.y,film.snowDepthM))return null
    return {point:p,drawY:y,normal,kind:'hard',receiver:level+'/'+part,valid}
  }
}

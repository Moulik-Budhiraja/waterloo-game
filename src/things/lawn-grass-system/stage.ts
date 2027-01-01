import type {Material} from 'three'

type Shader=Parameters<Material['onBeforeCompile']>[0]
export type TurfFinish={version:string,compile:(shader:Shader)=>void}
// Each terrain tile has its own ground material. Keep them here so bound
// turf can finish the tiles already drawn and the ones which stream in.
export class TurfStage{
  private members=new Set<Material>()
  private finish?:TurfFinish
  get count(){return this.members.size}
  get bound(){return !!this.finish}
  track(m:Material){
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey
    this.members.add(m)
    m.addEventListener('dispose',()=>this.members.delete(m))
    m.customProgramCacheKey=()=>key.call(m)+(this.finish?'-'+this.finish.version:'')
    m.onBeforeCompile=(shader,renderer)=>{
      compile.call(m,shader,renderer)
      this.finish?.compile(shader)
    }
  }
  bind(finish:TurfFinish){
    if(this.finish)throw Error('Turf finish already bound')
    const refresh=()=>{for(const m of this.members)m.needsUpdate=true}
    this.finish=finish
    refresh()
    return ()=>{if(this.finish===finish){this.finish=undefined;refresh()}}
  }
}

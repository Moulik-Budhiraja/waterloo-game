import type {Thing} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import type {WebGLRenderer} from 'three'
import type {referenceProbe} from './probe.ts'

type Probe=ReturnType<typeof referenceProbe>
type Local=Window & {walk:{renderer:WebGLRenderer},artInspection?:ReturnType<typeof adapterFactory>}

// The CLI stages the QA bundle beside the view build, outside public.
function adapterFactory(){
  let current:Probe|undefined,version=0
  return {
    async prepare(_params:unknown,seed:number){
      const generation=++version
      current?.close()
      current=undefined
      const url='/inspection.js'
      const module:typeof import('./probe.ts')=await import(url)
      if(version!==generation)throw Error('Inspection cancelled')
      current=module.referenceProbe((window as unknown as Local).walk.renderer)
      current.reset()
      return {seed,generation}
    },
    async ready(event:string){
      if(!current)throw Error('Inspection unavailable')
      await current.wait('art-reference-set/'+event)
    },
    get probe(){return current},
    observe(){return current?.counters()??null},
    dispose(){version++;current?.close();current=undefined}
  }
}
export default {
  id:'art-reference-set',
  setup(ctx){
    const query=new URLSearchParams(location.search)
    if(!['127.0.0.1','localhost'].includes(location.hostname)||!query.has('qa')||!query.has('artInspection'))return {}
    const local=window as unknown as Local,adapter=adapterFactory()
    local.artInspection=adapter
    const unregister=registerCapture('art-reference-set',adapter)
    ctx.onCleanup(()=>{adapter.dispose();unregister();delete local.artInspection})
    return {}
  }
} satisfies Thing

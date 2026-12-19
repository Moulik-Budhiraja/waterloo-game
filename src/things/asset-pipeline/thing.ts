import {registerCapture} from '../capture-harness/thing.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {ArtsFurniture} from '../../arts-furniture.ts'

type LocalGame={site:{furniture:ArtsFurniture},info():{calls:number,triangles:number}}

export default {
  id:'asset-pipeline',
  setup(ctx){
    if(!('__take' in window)||!['localhost','127.0.0.1'].includes(location.hostname)||!new URLSearchParams(location.search).has('qa'))return {}
    const game=()=> (window as unknown as {walk:LocalGame}).walk
    const furniture=()=>game().site.furniture
    let saved:{present:boolean,timber:boolean}|undefined
    function apply(flags:{present:boolean,timber:boolean}){
      furniture().set(0,flags)
      furniture().update(ctx.player.x,ctx.player.z)
    }
    const unregister=registerCapture('asset-pipeline',{
      prepare(params,seed){
        const input=params as {case:number,present:boolean,timber:boolean}
        if(seed!==37||![4,5,6,7,8,9].includes(input.case)||typeof input.present!=='boolean'||typeof input.timber!=='boolean')throw Error('Invalid bench fixture')
        const {present,timber}=furniture().items[0]
        saved={present,timber}
        apply({present:input.present,timber:input.timber})
        return {...input,seed}
      },
      async ready(name){
        if(name!=='court'||furniture().items[0]?.model!=='Backed')throw Error('Court unavailable')
      },
      target(name){
        if(name!=='bench')throw Error('Unknown court target')
        const {x,y,z}=furniture().items[0]
        return [x,y,z]
      },
      observe(){
        if(!saved)return null
        const {present,timber,barriers}=furniture().items[0],{calls,triangles}=game().info()
        return {parts:present?(timber?['frame','timber']:['frame']):[],camera:ctx.camera.position.toArray(),
          calls,triangles,barriers:barriers.map(b=>Number.isFinite(b.top)?{active:true,top:b.top}:{active:false})}
      },
      dispose(){if(saved)apply(saved);saved=undefined;unregister()}
    })
    ctx.onCleanup(unregister)
    return {}
  }
} satisfies Thing

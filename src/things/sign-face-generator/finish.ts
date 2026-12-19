import type {BufferGeometry,Mesh,MeshStandardMaterial} from 'three'
import type * as Library from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import type {Wear} from '../material-library/catalog.ts'
export type LibraryService=typeof Library&{open():Materials}
export type State={wear:Wear,seed?:number}

// Preserve the library compiler and both array bindings. Select its material
// parameters *before* the single sample and weather stage, in the original UV frame.
export function finish(mesh:Mesh<BufferGeometry,MeshStandardMaterial>,owner:string,state:State,
                       library:LibraryService,ref:Materials,hasProbe:boolean){
  const descriptor={owner,part:'panel',...state,layout:'owner',family:'sign-sheet',printed:1,
    frame:library.plane([0,0,0],[1,0,0],[0,1,0])}
  const binding=library.bind(mesh,descriptor,ref)
  const m=mesh.material,compile=m.onBeforeCompile,key=m.customProgramCacheKey
  // Without a reflection probe, fully metallic PBR loses all indirect light.
  // Treat the dull oxidised back as a diffuse oxide in that environment.
  const metal=library.uniforms({...descriptor,family:'metals',roughness:.56,metalness:hasProbe?1:0},ref)
  m.customProgramCacheKey=()=>key.call(m)+'-sign-skin-v1'
  m.onBeforeCompile=(shader,renderer)=>{
    compile.call(m,shader,renderer)
    Object.assign(shader.uniforms,{coreRecipe:metal.mlRecipe,coreControls:metal.mlControls})
    shader.vertexShader='attribute float panelRegion; varying float isCore;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nisCore=1.-step(.5,panelRegion);')
      .replace('#include <project_vertex>','mlRest=vec3(uv,0.);\n#include <project_vertex>')
    const split=shader.fragmentShader.indexOf('struct Finish')
    if(split<0)throw Error('Missing material compiler')
    shader.fragmentShader=shader.fragmentShader.slice(0,split)+`
      varying float isCore;
      uniform vec4 coreRecipe,coreControls;
      vec4 panelRecipe(){ return mix(mlRecipe,coreRecipe,isCore); }
      vec4 panelControls(){ return mix(mlControls,coreControls,isCore); }
      `+shader.fragmentShader.slice(split).replaceAll('mlRecipe','panelRecipe()').replaceAll('mlControls','panelControls()')
  }
  return ()=>{m.onBeforeCompile=compile;m.customProgramCacheKey=key;binding.release()}
}

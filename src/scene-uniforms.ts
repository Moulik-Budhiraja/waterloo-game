import type {WebGLRenderer} from 'three'

// Three caches individual uniforms but sends flat arrays on every material
// change. The room materials share these inputs, often hundreds of times per
// frame. Each linked program owns its own copy, including after context loss.
const shared=['swCanopy','swHistory','swCold','swMotion','swPlanes','swEdits','swPages','swHeights',
  'probeDoors','junctionLens','bankGrid','columnLight','columnWall','mlRecipes','mlMeans','mlSeeds']
const float=0x1406,vec2=0x8b50,vec3=0x8b51,vec4=0x8b52,uint=0x1405,uvec4=0x8dc8

type Uniform={
  type:number,size:number,
  setValue(gl:WebGL2RenderingContext,data:unknown,textures?:unknown):void
}
type Program={getUniforms():{map:Record<string,Uniform>}}
type Properties={currentProgram?:Program}

// The fog window has one writer. Its 768 words can reach the same program
// several hundred times per frame, even in clear weather.
const fogRevisions=new WeakMap<Uint32Array,number>()
export function beginFogGrid(grid:Uint32Array){
  fogRevisions.set(grid,(fogRevisions.get(grid)??0)+1)
}

function remember(u:Uniform){
  const send=u.setValue
  const components=u.type===vec4||u.type===uvec4?4:u.type===vec3?3:u.type===vec2?2:u.type===float||u.type===uint?1:0
  if(!components)return
  const length=u.size*components
  const ArrayType=u.type===uint||u.type===uvec4?Uint32Array:Float32Array
  let input:Float32Array|Uint32Array|undefined,words:Uint32Array|undefined,previous:Uint32Array|undefined
  let revision:number|undefined
  u.setValue=function(gl,data,textures){
    // Foreign materials can bind vectors or a different array view. Always
    // let the renderer handle those and drop the last known value.
    if(!(data instanceof ArrayType)||data.length!==length){
      previous=input=words=undefined
      revision=undefined
      return send.call(this,gl,data,textures)
    }
    const version=data instanceof Uint32Array?fogRevisions.get(data):undefined
    if(version!==undefined&&input===data&&revision===version)return
    revision=undefined
    if(input!==data){
      words=data instanceof Uint32Array?data:new Uint32Array(data.buffer,data.byteOffset,length)
      input=data
    }
    // Compare bits, including signed zero. Array identity alone is not
    // enough since the weather simulation edits the same buffers in place.
    if(previous){
      let i=0
      while(i<length&&words![i]===previous[i])i++
      if(i===length){revision=version;return}
    }
    send.call(this,gl,data,textures)
    ;(previous??=new Uint32Array(length)).set(words!)
    revision=version
  }
}

export function shareSceneUniforms(renderer:WebGLRenderer){
  const draw=renderer.renderBufferDirect,seen=new WeakSet<Program>()
  renderer.renderBufferDirect=function(camera,scene,g,m,o,group){
    const result=draw.call(renderer,camera,scene,g,m,o,group)
    const program=(renderer.properties.get(m) as Properties).currentProgram
    // Only touch already-linked programs. A new Three version without this
    // uniform layout keeps its original setters.
    if(program&&typeof program.getUniforms==='function'&&!seen.has(program)){
      seen.add(program)
      const table=program.getUniforms().map
      for(const name of shared){
        const u=table?.[name]
        if(u?.size>1&&typeof u.setValue==='function')remember(u)
      }
    }
    return result
  }
}

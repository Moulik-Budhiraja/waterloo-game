import {Matrix4,type WebGLRenderer} from 'three'

// Three caches individual uniforms but sends flat arrays on every material
// change. The room materials share these inputs, often hundreds of times per
// frame. Each linked program owns its own copy, including after context loss.
const shared=['swThin','swCanopy','swStrips','swHistory','swCold','swMotion','swPlanes','swEdits','swPages','swHeights',
  'probeDoors','junctionLens','bankGrid','columnLight','columnWall','mlRecipes','mlMeans','mlSeeds']
const mat4=0x8b5c,float=0x1406,vec2=0x8b50,vec3=0x8b51,vec4=0x8b52,uint=0x1405,uvec4=0x8dc8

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

// Most materials in one view reuse every word. Check two vec4s at
// a time with a single branch. A set bit in any lane survives the OR.
function sameWords(a:Uint32Array,b:Uint32Array){
  const length=b.length,end=length&~7
  let i=0
  for(;i<end;i+=8){
    if((a[i]^b[i])|(a[i+1]^b[i+1])|(a[i+2]^b[i+2])|(a[i+3]^b[i+3])|
       (a[i+4]^b[i+4])|(a[i+5]^b[i+5])|(a[i+6]^b[i+6])|(a[i+7]^b[i+7]))return false
  }
  for(;i<length;i++)if(a[i]!==b[i])return false
  return true
}

// Three flattens the shadow matrix list for every material. Round to
// float32 once here so comparisons match the bits sent to WebGL.
function flattenShadow(list:unknown[],out:Float32Array){
  for(let i=0;i<list.length;i++){
    const m=list[i]
    if(!(m instanceof Matrix4)||m.toArray!==Matrix4.prototype.toArray)return false
    m.toArray(out,16*i)
  }
  // Three recognizes a flattened list by its first numeric component.
  return !Number.isNaN(out[0])
}

function remember(u:Uniform){
  const send=u.setValue
  const components=u.type===mat4?16:u.type===vec4||u.type===uvec4?4:u.type===vec3?3:u.type===vec2?2:u.type===float||u.type===uint?1:0
  if(!components)return
  const length=u.size*components
  const ArrayType=u.type===uint||u.type===uvec4?Uint32Array:Float32Array
  let input:Float32Array|Uint32Array|undefined,words:Uint32Array|undefined,previous:Uint32Array|undefined
  let revision:number|undefined
  const shadow=u.type===mat4?new Float32Array(length):undefined
  u.setValue=function(gl,data,textures){
    if(shadow&&Array.isArray(data)&&data.length===u.size&&flattenShadow(data,shadow))data=shadow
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
    if(previous&&sameWords(words!,previous)){revision=version;return}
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
      const shadow=table?.directionalShadowMatrix
      if(shadow?.size>0&&shadow.type===mat4&&typeof shadow.setValue==='function')remember(shadow)
    }
    return result
  }
}

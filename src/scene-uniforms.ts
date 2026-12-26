import type {WebGLRenderer} from 'three'

// Three caches individual uniforms but sends flat arrays on every material
// change. The room materials share these inputs, often hundreds of times per
// frame. Each linked program owns its own copy, including after context loss.
const shared=['swCanopy','swHistory','swCold','swMotion','swPlanes','swEdits','probeDoors','junctionLens']

type Uniform={
  type:number,size:number,
  setValue(gl:WebGL2RenderingContext,data:unknown,textures?:unknown):void
}
type Program={getUniforms():{map:Record<string,Uniform>}}
type Properties={currentProgram?:Program}

function remember(u:Uniform){
  const send=u.setValue
  let input:Float32Array|undefined,words:Uint32Array|undefined,previous:Uint32Array|undefined
  const length=u.size*(u.type===0x8b52?4:1)
  u.setValue=function(gl,data,textures){
    // Foreign materials can bind vectors or a different array view. Always
    // let the renderer handle those and drop the last known value.
    if(!(data instanceof Float32Array)||data.length!==length){
      previous=input=words=undefined
      return send.call(this,gl,data,textures)
    }
    if(input!==data){
      words=new Uint32Array(data.buffer,data.byteOffset,length)
      input=data
    }
    // Compare bits, including signed zero. Array identity alone is not
    // enough since the weather simulation edits the same buffers in place.
    if(previous){
      let i=0
      while(i<length&&words![i]===previous[i])i++
      if(i===length)return
    }
    send.call(this,gl,data,textures)
    ;(previous??=new Uint32Array(length)).set(words!)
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
        if(u?.size>1&&(u.type===0x8b52||u.type===0x1406)&&typeof u.setValue==='function')remember(u)
      }
    }
    return result
  }
}

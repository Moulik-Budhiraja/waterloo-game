import type {WebGLRenderer} from 'three'

// A first visit used to spend most of its time in the first draw, waiting for
// the graphics driver to link programs one after another. Nearly all of them
// are known when the game is built. Link those in the background while the
// campus loads, and hand each one over when Three asks for exactly the same
// source. Anything else, such as a source the list lacks or a driver that
// cannot link in the background, goes the usual way.
//
// tools/early-programs.mjs records one visit with a mouse and one on a phone.
// `on` has bit 1 for a program the first linked and bit 2 for the second.
// `build` is the version of main.js that it visited. During a deploy a page can
// get the list of another build, and linking that would only cost time.
export type List={build:string,blocks:string[],shaders:number[][],programs:[vertex:number,fragment:number,on:number,first?:string][]}
type Linked={program:WebGLProgram,vertex:WebGLShader,fragment:WebGLShader}
type Source=[vertex:string,fragment:string,first:string|undefined]

// Some drivers lose the context when they get every program at once.
const most=16
// Without any progress for this long, stop holding the first draw.
const patience=20000
// Turning on an extension waits for everything the driver was given before it.
// Ask for the ones the game and Three use later while there is nothing to wait for.
const extensions=['EXT_texture_filter_anisotropic','EXT_texture_compression_bptc','WEBGL_compressed_texture_astc',
  'WEBGL_compressed_texture_s3tc','WEBGL_compressed_texture_s3tc_srgb','WEBGL_multi_draw','EXT_clip_control','EXT_disjoint_timer_query_webgl2']
const key=([vertex,fragment,first='']:Source)=>first+'\n'+vertex+'\0'+fragment

export function prelink(renderer:WebGLRenderer,phone:boolean,build:string|null,list:Promise<List>){
  const gl=renderer.getContext() as WebGL2RenderingContext
  const parallel=gl.getExtension('KHR_parallel_shader_compile')
  const linked=new Map<string,Linked>(),pending=new Set<string>(),asked=new Set<string>(),waiting:Source[]=[]
  const counts={listed:0,linked:0,used:0,missed:0,failed:0}
  const settled:(()=>void)[]=[]
  let timer:ReturnType<typeof setTimeout>|undefined,stopped=!parallel,progress=0
  const release=()=>{for(const done of settled.splice(0))done()}
  function discard(id:string){
    const e=linked.get(id)!
    linked.delete(id);pending.delete(id)
    gl.deleteProgram(e.program);gl.deleteShader(e.vertex);gl.deleteShader(e.fragment)
  }
  function shader(type:number,source:string){
    const shader=gl.createShader(type)!
    gl.shaderSource(shader,source);gl.compileShader(shader)
    return shader
  }
  function link(source:Source){
    const id=key(source),[v,f,first]=source
    if(asked.has(id)||linked.has(id))return
    const program=gl.createProgram()!,vertex=shader(gl.VERTEX_SHADER,v),fragment=shader(gl.FRAGMENT_SHADER,f)
    gl.attachShader(program,vertex);gl.attachShader(program,fragment)
    if(first!==undefined)gl.bindAttribLocation(program,0,first)
    gl.linkProgram(program)
    linked.set(id,{program,vertex,fragment});pending.add(id)
    counts.linked++
  }
  function pump(){
    timer=undefined
    if(gl.isContextLost()){stop();return}
    const now=performance.now()
    for(const id of pending){
      const {program}=linked.get(id)!
      if(!gl.getProgramParameter(program,parallel!.COMPLETION_STATUS_KHR))continue
      progress=now
      pending.delete(id)
      // Let Three link a broken program itself and report it.
      if(!gl.getProgramParameter(program,gl.LINK_STATUS)){counts.failed++;discard(id)}
    }
    while(pending.size<most&&waiting.length){link(waiting.shift()!);progress=now}
    gl.flush()
    if(!pending.size||now-progress>patience)release()
    if(pending.size)timer=setTimeout(pump,20)
  }
  function stop(){
    if(timer!==undefined)clearTimeout(timer)
    timer=undefined;stopped=true
    waiting.length=0;asked.clear()
    for(const id of linked.keys())discard(id)
    renderer.domElement.removeEventListener('webglcontextlost',stop)
    release()
  }
  if(!stopped){
    for(const name of extensions)gl.getExtension(name)
    renderer.domElement.addEventListener('webglcontextlost',stop)
  }
  list.then(({build:made,blocks,shaders,programs})=>{
    if(stopped||made!==build)return
    const text=shaders.map(ids=>ids.map(i=>blocks[i]).join('\n'))
    for(const [v,f,on,first] of programs)if(on&(phone?2:1))waiting.push([text[v],text[f],first])
    counts.listed=waiting.length
    pump()
  }).catch(error=>{console.warn('Shader list',error);stop()})
  return {counts,stop,
    // Anything that reads back from the graphics process queues behind the links
    // under way and freezes the page. Wait here first: the page stays alive.
    settled:()=>pending.size?new Promise<void>(done=>settled.push(done)):Promise.resolve(),
    take(context:unknown,...source:Source):Linked|undefined{
      if(stopped||context!==gl)return
      const id=key(source),e=linked.get(id)
      if(!e){asked.add(id);counts.missed++;return}
      linked.delete(id);pending.delete(id)
      counts.used++
      return e
    }}
}

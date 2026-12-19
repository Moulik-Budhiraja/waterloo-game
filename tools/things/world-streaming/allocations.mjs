// Install before WebGL initialisation in the return test only. Count allocated
// storage at the GL boundary, including textures outside the scene graph.
export function allocations(){
  const gl=WebGL2RenderingContext.prototype
  const names=new Map(),bound=new Map(),objects=new WeakMap(),textures=new Map()
  let serial=0,unit=0
  const record=(type,object,size,target=false)=>{
    if(!object)return
    if(!objects.has(object))objects.set(object,++serial)
    names.set(objects.get(object),{type,size,target})
  }
  const wrap=(method,after)=>{
    const native=gl[method]
    gl[method]=function(...args){
      const value=native.apply(this,args)
      after(...args)
      return value
    }
  }
  const sizes=new Map()
  for(const [bytes,list] of [
    [1,'R8 R8UI R8I STENCIL_INDEX8'],
    [2,'RG8 RG8UI R16F RGB565 RGB5_A1 RGBA4 DEPTH_COMPONENT16'],
    [3,'RGB8 SRGB8 DEPTH_COMPONENT24'],
    [4,'RGBA8 RGBA8UI RGB10_A2 SRGB8_ALPHA8 R32F RG16F DEPTH24_STENCIL8 DEPTH_COMPONENT32F R11F_G11F_B10F RGBA'],
    [6,'RGB16F'],[8,'RGBA16F RG32F DEPTH32F_STENCIL8'],[12,'RGB32F'],[16,'RGBA32F']
  ])for(const name of list.split(' '))sizes.set(gl[name],bytes)
  const formats=new Set()
  const stride=format=>{if(!sizes.has(format))formats.add(format);return sizes.get(format)??0}
  const tex=target=>textures.get(unit+'/'+target)
  wrap('activeTexture',n=>unit=n-gl.TEXTURE0)
  wrap('bindTexture',(target,o)=>textures.set(unit+'/'+target,o))
  for(const type of ['Buffer','Renderbuffer','Texture'])wrap('delete'+type,o=>{
    names.delete(objects.get(o))
    for(const map of [textures,bound])for(const [k,v] of map)if(v===o)map.delete(k)
  })
  wrap('bindBuffer',(t,o)=>bound.set(t,o))
  wrap('bufferData',(t,value,usage,offset=0,length=0)=>{
    const bytes=typeof value==='number'?value:length?length*value.BYTES_PER_ELEMENT:value.byteLength-offset*(value.BYTES_PER_ELEMENT??1)
    record('buffers',bound.get(t),bytes)
  })
  wrap('bindRenderbuffer',(t,o)=>bound.set(t,o))
  wrap('renderbufferStorage',(t,f,w,h)=>record('attachments',bound.get(t),stride(f)*w*h,true))
  wrap('renderbufferStorageMultisample',(t,n,f,w,h)=>record('attachments',bound.get(t),stride(f)*w*h*Math.max(1,n),true))
  function storage(t,levels,f,w,h,d=1){
    let n=0
    for(let i=0;i<levels;i++){
      n+=w*h*d
      w=Math.max(1,w>>1);h=Math.max(1,h>>1)
      if(t===gl.TEXTURE_3D)d=Math.max(1,d>>1)
    }
    record('textures',tex(t),n*stride(f)*(t===gl.TEXTURE_CUBE_MAP?6:1))
  }
  wrap('texStorage2D',storage);wrap('texStorage3D',storage)
  wrap('texImage2D',(t,l,f,w,h)=>{
    if(l!==0)return
    if(t>=gl.TEXTURE_CUBE_MAP_POSITIVE_X&&t<=gl.TEXTURE_CUBE_MAP_NEGATIVE_Z)t=gl.TEXTURE_CUBE_MAP
    if(typeof w==='number'&&typeof h==='number'&&w<=16384&&h<=16384)storage(t,1,f,w,h)
  })
  wrap('framebufferTexture2D',(t,a,kind,o)=>{
    const r=names.get(objects.get(o))
    if(r)r.target=true
  })
  window.storageQA=()=>{
    const report={buffers:0,textures:0,attachments:0,targets:0,allocations:names.size,unknown:[...formats]}
    for(const {type,size,target} of names.values()){
      report[type]+=size
      if(target)report.targets+=size
    }
    return report
  }
}

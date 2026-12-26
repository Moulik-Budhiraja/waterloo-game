import {trackLighting} from './lighting.mjs'
import {Storage,bytes,natural,triangles} from './account.mjs'

export function install(generation,memory){
 const storage=new Storage(generation),undo=[],contexts=new Set()
 const lighting=memory?trackLighting(storage):undefined
 let fixture,signal,attached=false,raw={calls:0,triangles:0},extra=0
 function hook(obj,key,fn){
   const original=obj[key],own=Object.hasOwn(obj,key)
   obj[key]=function(...args){
     const result=original.apply(this,args)
     fn.call(this,...args)
     return result
   }
   undo.push(()=>{if(own)obj[key]=original;else delete obj[key]})
 }
 const proto=HTMLCanvasElement.prototype,original=proto.getContext
 proto.getContext=function(...args){
   const gl=original.apply(this,args)
   if(gl instanceof WebGL2RenderingContext&&!contexts.has(gl)){
     contexts.add(gl)
     instrument(gl)
   }
   return gl
 }
 undo.push(()=>proto.getContext=original)
 function instrument(g){
   const bound=new Map(),indices=new WeakMap(),elements=new Map(),textures=new Map(),extensions=new Set()
   let vao=null,unit=g.TEXTURE0,rb
   const element=g.ELEMENT_ARRAY_BUFFER
   const buffer=t=>t===element?elements.get(vao):bound.get(t)
   const cube=t=>t>=g.TEXTURE_CUBE_MAP_POSITIVE_X&&t<=g.TEXTURE_CUBE_MAP_NEGATIVE_Z
   const texture=t=>textures.get(unit+':'+(cube(t)?g.TEXTURE_CUBE_MAP:t))
   const put=(h,key,n)=>storage.put(generation,h,key,n)
   const mutable=new WeakMap()
   const on=(key,fn)=>hook(g,key,fn)
   on('bindVertexArray',v=>vao=v)
   on('deleteVertexArray',v=>elements.delete(v))
   on('bindBuffer',(t,h)=>t===element?elements.set(vao,h):bound.set(t,h))
   function slice(data,offset=0,length=0){
     const b=data.BYTES_PER_ELEMENT??1
     return new Uint8Array(data.buffer??data,(data.byteOffset??0)+offset*b,length?length*b:data.byteLength-offset*b)
   }
   on('bufferData',(t,data,...args)=>{
     const h=buffer(t),src=typeof data==='number'?null:slice(data,args[1],args[2])
     if(memory){put(h,'buffer',src?.byteLength??data);lighting.upload(h,data)}
     else if(t===element)indices.set(h,{data:src?.slice()??new Uint8Array(data),cache:new Map()})
   })
   on('bufferSubData',(t,at,data,offset,length)=>{
     const record=indices.get(buffer(t))
     if(record){record.data.set(slice(data,offset,length),at);record.cache.clear()}
   })
   on('deleteBuffer',h=>{storage.remove(h);indices.delete(h)})
   if(memory){
     on('bindRenderbuffer',(_,h)=>rb=h)
     function renderbuffer(){
       const read=p=>g.getRenderbufferParameter(g.RENDERBUFFER,p)
       put(rb,'renderbuffer',bytes(read(g.RENDERBUFFER_INTERNAL_FORMAT),read(g.RENDERBUFFER_WIDTH),read(g.RENDERBUFFER_HEIGHT),Math.max(1,read(g.RENDERBUFFER_SAMPLES))))
     }
     on('renderbufferStorage',renderbuffer)
     on('renderbufferStorageMultisample',renderbuffer)
     on('deleteRenderbuffer',h=>storage.remove(h))
     on('activeTexture',t=>unit=t)
     on('bindTexture',(t,h)=>textures.set(unit+':'+t,h))
     on('deleteTexture',h=>storage.remove(h))
     function image(t,l,f,w,h,d=1,type){
       const handle=texture(t)
       if(l===0)mutable.set(handle,{f,w,h,d,type})
       put(handle,t+':'+l,bytes(f,w,h,d,type))
     }
     function levels(t,n,f,w,h,d=1,type){
       for(let l=0;l<n;l++){
         if(t===g.TEXTURE_CUBE_MAP)for(let i=0;i<6;i++)image(g.TEXTURE_CUBE_MAP_POSITIVE_X+i,l,f,w,h,1,type)
         else image(t,l,f,w,h,d,type)
         w=Math.max(1,w>>1);h=Math.max(1,h>>1)
         if(t===g.TEXTURE_3D)d=Math.max(1,d>>1)
       }
     }
     function immutable(t,...args){
       levels(t,...args)
       mutable.delete(texture(t))
     }
     on('texStorage2D',immutable);on('texStorage3D',immutable)
     on('generateMipmap',t=>{
       const base=mutable.get(texture(t))
       if(!base)return // Immutable storage already includes all levels.
       const {f,w,h,d,type}=base
       const n=1+Math.floor(Math.log2(Math.max(w,h,t===g.TEXTURE_3D?d:1)))
       levels(t,n,f,w,h,d,type)
     })
     const upload=(target,...args)=>lighting.upload(texture(target),args.find(ArrayBuffer.isView))
     on('texSubImage2D',upload);on('texSubImage3D',upload)
     on('texImage2D',(t,l,f,...a)=>{
       if(a.length===3)image(t,l,f,a[2].videoWidth||a[2].naturalWidth||a[2].width,a[2].videoHeight||a[2].naturalHeight||a[2].height,1,a[1])
       else image(t,l,f,a[0],a[1],1,a[4])
       upload(t,...a)
     })
     on('texImage3D',(t,l,f,w,h,d,b,fmt,type,src)=>{image(t,l,f,w,h,d,type);upload(t,src)})
     on('compressedTexImage2D',(t,l,f,w,h)=>image(t,l,f,w,h))
     on('compressedTexImage3D',(t,l,f,w,h,d)=>image(t,l,f,w,h,d))
     on('copyTexImage2D',(t,l,f,x,y,w,h)=>image(t,l,f,w,h))
     return
   }
   function count(mode,n,instances=1,type,offset){
     let splits=[]
     if(type!==undefined&&n&&instances&&mode>=4){
       const rec=indices.get(buffer(element))
       if(!rec)throw Error('Unknown index data')
       const key=[type,offset,n].join('/')
       splits=rec.cache.get(key)
       if(!splits){
         const View=type===g.UNSIGNED_INT?Uint32Array:type===g.UNSIGNED_SHORT?Uint16Array:type===g.UNSIGNED_BYTE?Uint8Array:null
         if(!View)throw Error('Unknown index type')
         const view=new View(rec.data.buffer,offset,n),restart=2**(8*View.BYTES_PER_ELEMENT)-1
         splits=[]
         for(let i=view.indexOf(restart);i>=0;i=view.indexOf(restart,i+1))splits.push(i)
         rec.cache.set(key,splits)
       }
     }
     raw.calls=natural(raw.calls+1)
     raw.triangles=natural(raw.triangles+triangles(mode,n,instances,splits))
   }
   on('drawArrays',(mode,start,n)=>count(mode,n))
   on('drawArraysInstanced',(mode,start,n,i)=>count(mode,n,i))
   on('drawElements',(mode,n,t,o)=>count(mode,n,1,t,o))
   on('drawRangeElements',(mode,start,end,n,t,o)=>count(mode,n,1,t,o))
   on('drawElementsInstanced',(mode,n,t,o,i)=>count(mode,n,i,t,o))
   const get=g.getExtension
   g.getExtension=function(name){
     const ext=get.call(g,name)
     if(ext&&name.toLowerCase()==='webgl_multi_draw'&&!extensions.has(ext)){
       extensions.add(ext)
       for(const indexed of [true,false])for(const instanced of [true,false]){
         const key='multiDraw'+(indexed?'Elements':'Arrays')+(instanced?'Instanced':'')+'WEBGL'
         hook(ext,key,(mode,...args)=>{
           const draws=args.pop(),io=instanced?args.pop():0,instances=instanced?args.pop():null
           const [counts,base,type,offsets,first]=args
           for(let j=0;j<draws;j++)count(mode,indexed?counts[base+j]:type[offsets+j],instances?.[io+j]??1,indexed?type:undefined,indexed?offsets[first+j]:undefined)
           extra+=Math.max(0,draws-1)
         })
       }
     }
     return ext
   }
   undo.push(()=>g.getExtension=get)
 }
 let baseline,segments=[]
 function counters(){
   const {calls,triangles}=walk.renderer.info.render
   return {calls,triangles}
 }
 function segment(){
   const end=counters()
   segments.push({calls:end.calls-baseline.calls,triangles:end.triangles-baseline.triangles})
   baseline=end
 }
 function close(){
   attached=false;fixture=null
   while(undo.length)undo.pop()()
   contexts.clear()
 }
 window.budgetMeter={
   storage,close,lighting,get subscriptions(){return undo.length+Number(attached)},
   attach(id,s,fn){
     if(attached||id!=='performance-budget')throw Error('Invalid meter binding')
     attached=true;fixture=fn;signal=s
     return close
   },
   ready(){
     if(!attached||signal.aborted||!contexts.has(walk.renderer.getContext()))throw Error('Meter unavailable')
   },
   begin(){
     this.ready()
     baseline=counters()
     raw={calls:0,triangles:0};extra=0
     const info=walk.renderer.info,reset=info.reset
     info.reset=function(){
       segment()
       reset.call(info)
       baseline=counters()
     }
     undo.push(()=>info.reset=reset)
   },
   inject(){
     const lens=walk.lens,draw=lens.draw
     lens.draw=function(...args){
       lens.draw=draw
       fixture(walk.renderer)
       return draw.apply(this,args)
     }
   },
   finish(){
     segment()
     const total=segments.reduce((s,r)=>({calls:s.calls+r.calls,triangles:s.triangles+r.triangles}),{calls:extra,triangles:0})
     if(total.calls!==raw.calls||total.triangles!==raw.triangles)throw Error('Draw mismatch '+JSON.stringify({total,raw,segments}))
     const result={...raw,segments,extra}
     segments=[];extra=0;raw={calls:0,triangles:0}
     return result
   }
 }
}

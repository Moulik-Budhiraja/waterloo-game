import * as T from 'three'

type Attributes=T.BufferGeometry['attributes']
type Rows={
  pane?:T.InstancedMesh,shared?:string[],optional?:string,limit?:number,shadow?:boolean
}
const eyeSlot='_visibleInstances',shadowSlot='_shadowInstances'

// Pull the eye planes through each affine instance. Local normal lengths
// account for scale and shear, even on banked or airborne cars.
export function inView(planes:T.Plane[],m:Float32Array,k:number,{cy,r2}:{cy:number,r2:number}){
  if(m[k+3]!==0||m[k+7]!==0||m[k+11]!==0||m[k+15]!==1)return true
  const x=m[k+12]+cy*m[k+4],y=m[k+13]+cy*m[k+5],z=m[k+14]+cy*m[k+6]
  for(let i=0;i<6;i++){
    const {normal:n,constant}=planes[i],d=n.x*x+n.y*y+n.z*z+constant+.1
    if(d<0){
      const a=n.x*m[k]+n.y*m[k+1]+n.z*m[k+2]
      const b=n.x*m[k+4]+n.y*m[k+5]+n.z*m[k+6]
      const c=n.x*m[k+8]+n.y*m[k+9]+n.z*m[k+10]
      if(d*d>r2*(a*a+b*b+c*c))return false
    }
  }
  return true
}

function supported(a:Attributes,keys:string[]){
  for(const key in a){
    const field=a[key]
    if(key===eyeSlot||key===shadowSlot)continue
    if('isInstancedBufferAttribute' in field){
      if(!keys.includes(key))return false
    }else if('data' in field&&'isInstancedInterleavedBuffer' in field.data)return false
  }
  return !a.instanceMatrix&&!a.instanceColor
}

// A complete visible row travels in one interleaved upload. The original
// attributes and instance order remain available to picking and simulation.
export function instanceRows(body:T.InstancedMesh,layout:Record<string,number>,options:Rows={}){
  const {pane,shared=[],optional,limit=body.instanceMatrix.count}=options
  const slot=options.shadow?shadowSlot:eyeSlot
  const keys=Object.keys(layout),sizes=Object.values(layout),stride=sizes.reduce((a,b)=>a+b,0)
  const g=body.geometry,a=g.attributes,p=a.position,source='data' in p?p.data:p,version=source.version
  const paint=body.material,glazing=pane?.material,glassGeometry=pane?.geometry,glassSource=glassGeometry?.attributes
  const channel=new T.InstancedInterleavedBuffer(new Float32Array(limit*stride),stride,1).setUsage(T.DynamicDrawUsage)
  const dst=new Uint32Array(channel.array.buffer),ids=new Uint16Array(limit),range={start:0,count:0}
  const shell:Attributes=Object.create(a),glass:Attributes|undefined=glassSource&&Object.create(glassSource)
  const values:Record<string,Float32Array>={},bits:(Uint32Array|undefined)[]=[],versions:number[]=[]
  let offset=0
  for(let j=0;j<keys.length;j++){
    const key=keys[j]
    shell[key]=new T.InterleavedBufferAttribute(channel,sizes[j],offset)
    if(glass&&(key==='instanceMatrix'||shared.includes(key)))glass[key]=shell[key]
    offset+=sizes[j]
  }
  // Let Three upload, dispose and restore this buffer as part of its owner.
  g.setAttribute(slot,shell.instanceMatrix)
  const cached=new T.Matrix4()
  const state={body,pane,shell,glass,kept:-1,total:0,channel,uploaded:-1,ids,cached}
  channel.onUpload(()=>{state.uploaded=channel.version;range.count=0;channel.clearUpdateRanges()})
  g.addEventListener('dispose',()=>{
    state.uploaded=-1
    // Three drops the body's buffer but retains the pane's vertex bindings.
    // A fresh view makes the pane bind the replacement buffer on reuse.
    if(glass)glass.instanceMatrix=new T.InterleavedBufferAttribute(channel,16,0)
  })
  let ready=false
  function read(camera:T.Camera,matrix:T.Matrix4,eligible=true){
    const n=body.count,last=state.kept
    let same=ready&&n===state.total&&cached.equals(matrix)
    ready=false
    state.kept=n===0?0:-1;state.total=n
    if(!eligible||!n||n>65535||!body.visible||!camera.layers.test(body.layers)||body.material!==paint||Array.isArray(paint)||!paint.visible||
       body.geometry!==g||g.attributes!==a||a[slot]!==shell.instanceMatrix||g.morphAttributes.position||body.morphTexture||
       !supported(a,keys)||a.position!==p||source.version!==version||!!layout.instanceColor!==!!body.instanceColor)return false
    if(pane){
      if(pane.material!==glazing||pane.instanceMatrix!==body.instanceMatrix||pane.count!==n||pane.instanceColor||
         pane.geometry!==glassGeometry||pane.geometry.attributes!==glassSource||glassSource.position!==p||
         !supported(glassSource,shared)||pane.geometry.morphAttributes.position||pane.morphTexture||
         !pane.matrixWorld.equals(body.matrixWorld))return false
      for(let j=0;j<shared.length;j++)if(glassSource[shared[j]]!==a[shared[j]])return false
    }
    for(let j=0;j<keys.length;j++){
      const key=keys[j],src=key==='instanceMatrix'?body.instanceMatrix:key==='instanceColor'?body.instanceColor:a[key]
      if(!src&&key===optional){
        if(bits[j]){same=false;bits[j]=undefined;delete values[key]}
        continue
      }
      if(!src||'data' in src||!('meshPerAttribute' in src)||src.itemSize!==sizes[j]||src.meshPerAttribute!==1||
         src.count<n||src.normalized||src.gpuType===T.IntType||!(src.array instanceof Float32Array))return false
      if(versions[j]!==src.version){same=false;versions[j]=src.version}
      if(values[key]!==src.array){
        same=false
        values[key]=src.array
        bits[j]=new Uint32Array(src.array.buffer,src.array.byteOffset,src.array.length)
      }
    }
    ready=true
    if(same){state.kept=last;return false}
    cached.copy(matrix)
    return true
  }
  function submit(kept:number){
    if(kept===state.total||kept>ids.length)return
    state.kept=kept
    if(!kept)return
    let changed=false,at=0
    for(let j=0;j<keys.length;j++){
      const src=bits[j],width=sizes[j]
      if(src)for(let i=0,t=at;i<kept;i++,t+=stride){
        const first=ids[i]*width
        for(let n=0;n<width;n++){
          const value=src[first+n]
          if(dst[t+n]!==value){dst[t+n]=value;changed=true}
        }
      }
      at+=width
    }
    if(changed){
      // Another eye or a skipped shadow upload can leave a larger pending prefix.
      range.count=Math.max(range.count,kept*stride)
      channel.updateRanges[0]=range
      channel.needsUpdate=true
    }
  }
  return {state,ids,values,read,submit}
}

type Stream={
  state:ReturnType<typeof instanceRows>['state'],
  prepare(frustum:T.Frustum,camera:T.Camera,matrix:T.Matrix4):void
}

// On overcast days the sun shafts use a separate shadow camera. Its
// depth pass follows the player render, so it can reuse the depth rows.
// The player rows, including the corresponding glass, stay untouched.
type ShadowDraw=(light:T.DirectionalLight,render:()=>void)=>void
const additional=new WeakMap<T.Scene,{renderer:T.WebGLRenderer,draw:ShadowDraw}>()
// A feature that picks its own rows hears about this pass before it draws.
type Follow=(light:T.DirectionalLight)=>void
const followers=new WeakMap<T.Scene,Set<Follow>>()
export function onShadow(world:T.Scene,fn:Follow){
  const set=followers.get(world)??new Set()
  followers.set(world,set);set.add(fn)
  return ()=>{set.delete(fn)}
}
// A pass that draws the player's list again goes around the mesh's own hooks.
// It asks here for the rows to draw, then puts the full set back.
export const ownRows=new WeakMap<T.Object3D,(camera:T.Camera)=>()=>void>()
export function shadowInstances(renderer:T.WebGLRenderer,world:T.Scene,light:T.DirectionalLight,render:()=>void){
  for(const fn of followers.get(world)??[])fn(light)
  const pass=additional.get(world)
  if(pass?.renderer===renderer)return pass.draw(light,render)
  render()
}

// Three uploads each geometry once before either pass. The sun needs its
// own rows, since a car behind the player can cast a shadow in front.
export function bindInstances(renderer:T.WebGLRenderer,world:T.Scene,eye:T.Camera,streams:Stream[],
  shadows?:{sun:T.DirectionalLight,streams:Stream[]},reflections?:T.CubeCamera){
  const views=new WeakMap<T.Object3D,typeof streams[number]['state']>()
  for(const {state} of streams){
    views.set(state.body,state)
    if(state.pane)views.set(state.pane,state)
  }
  const depth=new WeakMap<T.Object3D,Stream['state']>()
  for(const {state} of shadows?.streams??[])depth.set(state.body,state)
  const sun=shadows?.sun,light=sun?.shadow.camera
  const frustum=new T.Frustum(),view=new T.Matrix4(),matrix=new T.Matrix4()
  const prior=world.onBeforeRender,direct=renderer.renderBufferDirect
  const control={enabled:true,streams}
  let prepared:T.Camera|undefined,casting:T.Camera|undefined
  function prepare(c:T.Camera,list:Stream[]){
    view.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
    for(const entry of list){
      matrix.multiplyMatrices(view,entry.state.body.matrixWorld)
      frustum.setFromProjectionMatrix(matrix,T.WebGLCoordinateSystem,c.reversedDepth)
      entry.prepare(frustum,c,matrix)
    }
  }
  if(shadows)additional.set(world,{renderer,draw(source,render){
    if(prepared!==eye||!control.enabled||world.overrideMaterial||renderer.xr?.isPresenting)return render()
    casting=undefined
    source.shadow.updateMatrices(source)
    prepare(source.shadow.camera,shadows.streams)
    casting=source.shadow.camera
    // The previous shadow camera can no longer rely on these rows.
    try{render()}finally{casting=undefined}
  }})
  world.onBeforeRender=function(r,s,c,g,m,k){
    prior.call(this,r,s,c,g,m,k)
    if(r!==renderer)return
    // A reflection can redraw just a small rectangle on a cube face.
    // Use the face's current, cropped projection for the entire plant.
    if(c!==eye&&(!reflections||c.parent!==reflections))return
    prepared=casting=undefined
    // When we restore a face instead of clearing it, the draw list
    // drops the opaque plants. Avoid rebuilding and uploading their rows.
    if(c!==eye&&(!r.autoClear||r.getRenderTarget()!==reflections?.renderTarget))return
    if(!control.enabled||world.overrideMaterial||r.xr?.isPresenting||'isArrayCamera' in c)return
    prepare(c,streams)
    if(c===eye&&shadows&&sun&&light&&r.shadowMap.enabled&&sun.castShadow&&sun.visible&&
      (sun.shadow.autoUpdate||sun.shadow.needsUpdate)){
      sun.shadow.updateMatrices(sun)
      prepare(light,shadows.streams)
      casting=light
    }
    prepared=c
  }
  renderer.renderBufferDirect=function(camera,scene,g,material,o,group){
    const mesh=o as T.InstancedMesh
    const shadow=casting===camera&&!scene&&material instanceof T.MeshDepthMaterial&&!mesh.customDepthMaterial
    const view=mesh.isInstancedMesh&&prepared&&control.enabled&&!world.overrideMaterial
    const s=view&&(shadow?!group&&depth.get(o):scene===world&&camera===prepared&&views.get(o))
    // Both glass passes cover the entire index buffer and use the same
    // instance rows. Keep partial groups and arbitrary overrides untouched.
    const correct=!group?shadow||material===mesh.material:s&&s.pane===mesh&&group.start===0&&
      group.count===g.index?.count&&Array.isArray(mesh.material)&&material===mesh.material[group.materialIndex!]
    if(!s||!correct||s.kept<0||g!==mesh.geometry||s.total!==mesh.count||
      (camera!==eye&&!matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(o.matrixWorld).equals(s.cached))||
      (s.kept>0&&s.uploaded!==s.channel.version))return direct.call(renderer,camera,scene,g,material,o,group)
    if(!s.kept)return
    const attributes=g.attributes
    // WebGLBindingStates looks up geometry fields before object fields.
    // Override the inputs for this draw only, leaving CPU arrays intact.
    g.attributes=mesh===s.body?s.shell:s.glass!
    mesh.count=s.kept
    try{return direct.call(renderer,camera,scene,g,material,o,group)}
    finally{mesh.count=s.total;g.attributes=attributes}
  }
  return control
}

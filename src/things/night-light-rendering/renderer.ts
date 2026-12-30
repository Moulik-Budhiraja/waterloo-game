import {uploadRows} from '../../texture-rows.ts'
import * as T from 'three'
import {halos,headsFor} from '../fog-and-mist/halos.ts'
import type {Physics} from '../../physics.ts'
import {bind,scope} from '../performance-budget/index.ts'
import {Optics,type Obstacle} from './occlusion.ts'
import {coarse,MotionBuffers,motionRows,Neighbourhoods,pack,verifySurvey,width,glowStride,type Field} from './field.ts'
import type {Focus} from './cells.ts'
import {uniforms} from './material.ts'
import {requireLight,type Source} from './photometry.ts'

export const id='night-light-rendering'

export function texture(field:Field){
  const data=new T.DataTexture(field.data,width,field.height,T.RGBAFormat,T.FloatType)
  data.needsUpdate=true
  return data
}

function glow(values:ReturnType<typeof uniforms>){
  const scale={value:1},fog={value:0},limit={value:48}
  const material=new T.ShaderMaterial({
    uniforms:{...values,nightScale:scale,nightFog:fog,fogLimit:limit},
    vertexShader:`
      attribute float fogHalo;
      uniform float fogLimit;
      attribute vec3 tint;
      attribute vec2 controls;
      attribute vec4 aperture;
      uniform float nightSheet;
      uniform float nightGate,nightScale,nightFog;
      varying vec3 energy,skirtEnergy;
      varying float coreScale;
      varying float pixel,depth;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        float z=max(.001,-p.z);
        float ppm=nightScale*projectionMatrix[1][1]/z;
        float size=clamp(.5*ppm,3.,48.);
        size=min(size,fogLimit);
        gl_PointSize=min(fogLimit,size*(1.+2.*fogHalo));
        coreScale=gl_PointSize/size;
        pixel=.5/gl_PointSize;depth=z;
        float gate=mix(1.,nightGate,controls.y);
        vec3 ray=cameraPosition-position;
        float cosine=dot(aperture.xyz,aperture.xyz)>0.?
          dot(aperture.xyz,ray)*inversesqrt(max(dot(ray,ray),1.e-12)):1.;
        // The street draws the face itself. The flight sheet has no lens
        // geometry. Transfer only subpixel area, independently of the halo.
        // Integral of the radial kernel over a diameter D is pi*D²/12.
        float area=aperture.w*ppm*ppm*max(cosine,0.);
        float face=nightSheet*2.*min(area,1.)*12./(3.14159265*size*size);
        energy=(.35*controls.x+face)*gate*tint;
        skirtEnergy=.35*fogHalo*.35*controls.x*gate*tint;

        if(cosine<=0.||p.z>=0.||gate==0.)gl_Position=vec4(0.,0.,2.,1.);
      }`,
    fragmentShader:`
      varying vec3 energy,skirtEnergy;
      varying float coreScale;
      varying float pixel,depth;
      uniform float nightFog;
      float coverage(vec2 p){
        float f=max(0.,1.-4.*dot(p,p));return f*f;
      }
      float filterGlow(vec2 p,vec2 v){
        return .25*(coverage(p+v)+coverage(p-v)+coverage(p+vec2(v.x,-v.y))+coverage(p+vec2(-v.x,v.y)));
      }
      void main(){
        vec2 p=gl_PointCoord-.5,v=vec2(pixel*.5);
        vec3 glow=energy*filterGlow(p*coreScale,v*coreScale)+skirtEnergy*filterGlow(p,v);
        float w=1.;
        #ifndef VIEW_COLUMN
          w*=exp(-nightFog*nightFog*depth*depth);
        #endif
        gl_FragColor=vec4(glow*w,1.);
        #include <colorspace_fragment>
      }`,
    blending:T.AdditiveBlending,transparent:true,depthTest:true,depthWrite:false
  })
  const points=new T.Points(new T.BufferGeometry(),material)
  points.name='Night light lenses'
  points.renderOrder=5
  points.frustumCulled=false
  const viewport=new T.Vector4()
  let measured=false
  points.onBeforeRender=(renderer,scene)=>{
    if(!measured){
      const gl=renderer.getContext()
      limit.value=Math.min(48,gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1])
      measured=true
    }
    scale.value=renderer.getCurrentViewport(viewport).w*.5
    fog.value=scene.fog instanceof T.FogExp2?scene.fog.density:0
  }
  return points
}

// Use the same packed origins, power and squared ranges as the shader.
// A dark lens can still be nearest for a sign or a brake light. Only
// skip surface illumination, leaving lens selection and blockers intact.
function clearRadius(field:Field|undefined,x:number,z:number,day:boolean){
  let radius=512
  if(!field)return radius*radius
  const {samples,data}=field
  for(let i=0;i<16*samples;i+=16){
    const power=data[i+7]
    if(power===0||day&&power>0)continue
    const a=data[i]-x,b=data[i+2]-z
    const range=Math.sqrt(data[i+3])
    const r=data[i+13]<0?Math.max(24,range):range
    // Leave room for arithmetic on both sides of the range test.
    radius=Math.min(radius,Math.sqrt(a*a+b*b)-r-.025-r*.00001)
    if(!(radius>0))return 0
  }
  return radius*radius
}

// Many daylit windows share a district with hundreds of lit room bulbs.
// Bound the nearest powered face of each kind independently. A dark bulb
// can still win a tie, so never filter the actual list of candidates.
function lensRanges(field:Field|undefined,x:number,z:number,out:T.Vector4){
  let bulb=Infinity,window=Infinity,signal=Infinity,sign=Infinity
  if(field){
    const {samples,data}=field
    for(let k=0;k<16*samples;k+=16){
      const code=data[k+15]
      if(code>=0||data[k+7]===0)continue
      const tag=Math.trunc(-code*.5)
      const d=(data[k]-x)**2+(data[k+2]-z)**2
      if(tag===1)bulb=Math.min(bulb,d)
      if(tag===2)window=Math.min(window,d)
      if(tag===3)signal=Math.min(signal,d)
      if(tag===7)sign=Math.min(sign,d)
    }
  }
  // The longest supported lens search is five metres. Keep extra room
  // for highp distance rounding and retain full lookup beyond this area.
  const clear=(d:number)=>Math.max(0,Math.min(512,Math.sqrt(d)-5.05))**2
  out.set(clear(bulb),clear(window),clear(signal),clear(sign))
}

export function renderBinding(scene:T.Scene,physics:Physics,renderer:T.WebGLRenderer,focus?:Focus){
  const optics=new Optics(),neighbours=new Neighbourhoods(),buffers=new MotionBuffers()
  const values=uniforms(),points=glow(values),moving=glow(values)
  let dayRadius=0
  const fixedLenses=new T.Vector4(0,0,0,0)
  let dynamic:Field|undefined,obstacles:readonly Obstacle[]=[]
  let field:Field|undefined,version=0,peak=0,control=false,active=false
  function present(){
    const night=values.nightGate.value>0
    points.visible=active&&!control&&!!field?.glows.length&&(night||field.switchedGlow)
    moving.visible=active&&!control&&!!dynamic?.glows.length&&(night||dynamic.switchedGlow)
    values.nightEnabled.value=active&&!control&&(night||field?.switched||dynamic?.switched)?1:0
  }
  // The built-material shader already uses all 16 fragment samplers on
  // WebGL 2. Append the moving page and upload only that sub-rectangle.
  let packed:Float32Array<ArrayBuffer>=new Float32Array(0)
  function publish(mobile:boolean){
    if(!field)return
    if(dynamic&&field.baseHeight+dynamic.height>16384)coarse(dynamic)
    const used=dynamic?.height??0
    if(field.height+used>16384)coarse(field)
    const height=field.height
    const old=values.nightData.value
    const retired=packed.buffer
    const replace=!mobile||!old||height!==values.motionOffset.value||height+used>old.image.height
    if(replace){
      const rows=Math.min(16384,height+motionRows(used))
      const length=width*rows*4
      const stage=field.data.buffer
      if(!field.data.byteOffset&&field.data.buffer.byteLength===length*4){
        packed=new Float32Array(field.data.buffer)
      }else{
        packed=new Float32Array(length)
        packed.set(field.data)
      }
      if(dynamic)packed.set(dynamic.data,field.data.length)
      // Keep a single CPU backing store for the immutable page and the
      // restoration copy. A moving upload never overwrites its prefix.
      field.data=packed.subarray(0,field.data.length)
      values.motionOffset.value=height
      values.nightData.value=texture({...field,height:rows,data:packed})
      bind(id,values.nightData.value,'pools')
      if(stage!==retired&&stage!==packed.buffer)stage.transfer?.(0)
    }else if(dynamic){
      packed.set(dynamic.data,field.data.length)
      if(active&&!control)uploadRows(renderer,old,height,height+used)
      else old.needsUpdate=true
    }
    if(dynamic){
      if(mobile&&!dynamic.data.byteOffset&&dynamic.data.buffer!==packed.buffer)buffers.spare=dynamic.data
      dynamic.data=packed.subarray(field.data.length,field.data.length+dynamic.data.length)
    }
    // A region change can publish several pages before the next GC. Both
    // views must point to the new page before retiring the previous one.
    // Suspension alone still needs the full page for context restoration.
    if(retired!==packed.buffer&&retired.byteLength)retired.transfer?.(0)
    return replace?old:undefined
  }
  // The meter replays the clock while simulation and CPU readers stay live.
  // Coalesce changed rows for the restorer without packing or uploading them.
  let pendingStatic:readonly Source[]|undefined,pendingMotion:readonly Source[]|undefined
  let matches:ReturnType<typeof verifySurvey>
  function clearances(mobile:boolean){
    if(focus){
      const v=values.nightClear.value
      if(!mobile){
        v.x=Math.fround(focus.x);v.y=Math.fround(focus.z)
        dayRadius=clearRadius(field,v.x,v.y,true)
        lensRanges(field,v.x,v.y,fixedLenses)
      }
      const lenses=values.nightLensClear.value
      lensRanges(dynamic,v.x,v.y,lenses)
      lenses.min(fixedLenses)
      v.w=clearRadius(dynamic,v.x,v.y,false)
      v.z=Math.min(v.w,dayRadius)
    }
  }
  function updateGlass(begin:number,end:number,low:number,high:number){
    const page=values.nightData.value!
    if(!active||control){page.needsUpdate=true;return}
    try{
      if(end>begin)uploadRows(renderer,page,Math.floor(begin/width),Math.ceil(end/width))
      uploadRows(renderer,page,Math.floor(low/(4*width)),Math.ceil(high/(4*width)))
    }catch(error){
      // The next render restores the committed CPU copy after a failed transfer.
      page.needsUpdate=true
      throw error
    }
  }
  function stageBatch(sources:readonly Source[],mobile:boolean):()=>void{
    if(control)return ()=>{
      if(mobile)pendingMotion=sources
      else pendingStatic=sources
    }
    if(!mobile){
      neighbours.clear()
      const patch=field&&matches?.(sources,field)
      if(patch){
        const staged=version
        return ()=>{
          if(version!==staged)return stageBatch(sources,false)()
          patch(updateGlass)
          clearances(false)
          version++
        }
      }
    }
    const next=scope(id,'index',()=>mobile?pack(sources,physics,obstacles,optics,neighbours,buffers):
      pack(sources,physics,undefined,optics,undefined,undefined,focus,dynamic?.height,!!focus))
    const check=!mobile&&focus?verifySurvey(optics):undefined
    const target=mobile?moving:points
    requireLight(next.baseHeight+((mobile?field:dynamic)?.baseHeight??0)<=16384)
    return ()=>{
      if(mobile){
        values.motionGrid.value.fromArray(next.grid)
        values.motionCell.value=next.cell
        values.motionHeaders.value=next.headers
        dynamic=next
      }else{
        values.nightGrid.value.fromArray(next.grid)
        values.nightCell.value=next.cell
        values.nightHeaders.value=next.headers
        field=next
        matches=check
      }
      clearances(mobile)
      const retiredPage=publish(mobile)
      let retiredGeometry:T.BufferGeometry|undefined
      const previous=target.geometry.getAttribute('position')
      if(previous instanceof T.InterleavedBufferAttribute&&previous.data.array.length>=next.glows.length){
        const visible=previous.data.array
        visible.set(next.glows)
        previous.data.needsUpdate=true
        // Point the committed field at the geometry before recycling the
        // staging array. A later pose must not change a pending commit.
        if(mobile&&visible instanceof Float32Array&&visible.buffer instanceof ArrayBuffer&&visible.buffer!==next.glows.buffer){
          buffers.spareGlows=next.glows
          next.glows=new Float32Array(visible.buffer,visible.byteOffset,next.glows.length)
        }
      }else{
        retiredGeometry=target.geometry
        const geometry=target.geometry=new T.BufferGeometry()
        const buffer=new T.InterleavedBuffer(next.glows,glowStride)
        geometry.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0))
        geometry.setAttribute('tint',new T.InterleavedBufferAttribute(buffer,3,3))
        geometry.setAttribute('controls',new T.InterleavedBufferAttribute(buffer,2,6))
        geometry.setAttribute('aperture',new T.InterleavedBufferAttribute(buffer,4,8))
        bind(id,geometry,'glows')
        geometry.boundingSphere=new T.Sphere(new T.Vector3(),Infinity)
      }
      // Only fixed street lamps can have a fog skirt. The moving attribute
      // stays zero for the lifetime of its geometry.
      if(!mobile||!target.geometry.getAttribute('fogHalo'))headsFor(target.geometry,sources,mobile)
      copies[mobile?1:0].geometry=target.geometry
      target.geometry.setDrawRange(0,next.glows.length/glowStride)
      peak=Math.max(peak,(field?.ids.length??0)+(dynamic?.ids.length??0))
      present()
      // Disposal listeners can publish another pose. Retire each resource
      // only after its replacement is installed, then restore the outer
      // page and glow together if a listener replaced them.
      const before=version
      retiredGeometry?.dispose()
      retiredPage?.dispose()
      if(mobile&&version!==before)return stageBatch(sources,true)()
      version++
    }
  }
  const stage=(rows:readonly Source[])=>stageBatch(rows,false)
  const stageMotion=(rows:readonly Source[])=>stageBatch(rows,true)
  function apply(twilight:number){
    values.nightGate.value=twilight
    present()
  }
  function resources(){
    if(!active||!field||control)return
    bind(id,values.nightData.value!,'pools')
    bind(id,moving,'glows')
    bind(id,moving.geometry,'glows')
    bind(id,points,'glows')
    bind(id,points.geometry,'glows')
  }
  // The lens sends each view to a separate target. A second node per
  // batch shares the exact same resident geometry, material and uniforms.
  // Never reparent a street node or dispose resources with the aerial sheet.
  const copies=[points,moving].map(batch=>{
    const copy=new T.Points(batch.geometry,batch.material)
    copy.name=batch.name
    copy.onBeforeRender=batch.onBeforeRender
    copy.renderOrder=batch.renderOrder
    copy.frustumCulled=false
    return copy
  })
  const hook=halos(points,physics,optics)
  let unhook:(()=>void)|undefined
  function view(world:T.Scene,twilight:number,draw:()=>void){
    const gate=values.nightGate.value,sheet=values.nightSheet.value
    const restore=world!==scene?hook(world):undefined
    try{
      apply(twilight)
      values.nightSheet.value=+(world!==scene)
      if(world!==scene)for(const [i,batch] of [points,moving].entries()){
        const copy=copies[i]
        copy.geometry=batch.geometry
        copy.visible=batch.visible
        world.add(copy)
        bind(id,copy,'glows')
      }
      draw()
    }finally{
      restore?.()
      if(world!==scene)for(const copy of copies)copy.removeFromParent()
      values.nightSheet.value=sheet
      apply(gate)
    }
  }
  function resume(){
    active=true
    unhook??=hook(scene)
    for(const {value} of [values.nightData])if(value){
      value.needsUpdate=true
      renderer.initTexture(value)
    }
    scene.add(points,moving)
    resources()
    present()
  }
  function suspend(){
    active=false
    unhook?.();unhook=undefined
    neighbours.clear()
    for(const batch of [points,moving]){
      batch.removeFromParent()
      batch.geometry.dispose()
      batch.material.dispose()
    }
    values.nightData.value?.dispose()
  }
  return {optics,view,stage,stageMotion,obstacles:(list:readonly Obstacle[])=>{obstacles=list},values,apply,resume,suspend,resources,
    ready(){
      if(!active||!values.nightData.value||renderer.getContext().isContextLost())throw Error('Night lighting unavailable')
      renderer.initTexture(values.nightData.value)
    },
    control(){
      control=true
      present()
      return ()=>{
        control=false
        if(pendingStatic)stage(pendingStatic)()
        if(pendingMotion)stageMotion(pendingMotion)()
        pendingStatic=pendingMotion=undefined
        present()
      }
    },
    get peak(){return peak},
    active:()=>[...field?.ids??[],...dynamic?.ids??[]],
    stats(){
      // A shrinking glow batch retains the old interleaved allocation.
      // Avoid counting it twice when it is still the field's own array.
      const allocated=new Set<ArrayBufferView>([packed])
      if(buffers.spare)allocated.add(buffers.spare)
      if(buffers.spareGlows)allocated.add(buffers.spareGlows)
      if(buffers.signals){
        const {data,glows,boxes}=buffers.signals
        allocated.add(data);allocated.add(glows);allocated.add(boxes)
      }
      let bytes=packed.byteLength
      for(const batch of [points,moving]){
        const attribute=batch.geometry.getAttribute('position')
        if(attribute instanceof T.InterleavedBufferAttribute){
          allocated.add(attribute.data.array)
          bytes+=attribute.data.array.byteLength
        }
      }
      for(const f of [field,dynamic])if(f){allocated.add(f.glows);allocated.add(f.data)}
      const cpuCopy=[...new Set([...allocated].map(a=>a.buffer))].reduce((sum,a)=>sum+a.byteLength,0)
      return {version,bindings:+active,samples:(field?.samples??0)+(dynamic?.samples??0),
        barriers:(field?.barriers??0)+(dynamic?.barriers??0),links:(field?.links??0)+(dynamic?.links??0),
        points:((points.visible?field!.glows.length:0)+(moving.visible?dynamic!.glows.length:0))/glowStride,bytes,cpuCopy}
    }
  }
}
export type Rendering=ReturnType<typeof renderBinding>

import * as T from 'three'
import type {Air} from './horizon.ts'
import {sourceVersion} from './things/level-of-detail/clip.ts'

// Projection along gravity, with the same direction and encoding in the
// particle shader, paving shader and the readback used by the survey tests.
export const rainHeight=`
uniform vec2 roofCentre;
uniform sampler2D roofs;
float roofAt(vec2 p){
  vec2 uv=(p-roofCentre)*vec2(1.,-1.)/96.+.5;
  vec2 v=texture2D(roofs,uv).rg;
  return (v.r*255.+v.g)*.75-36.;
}
`

export const shelters=new WeakMap<Air,Shelter>()
export const suns=12

// A surface notice covers the whole city. The height pass only reads
// positions, the original triangle order and poses in this camera's box.
// Keep no strong reference to a tile after it leaves the scene.
function heights(){
  const frustum=new T.Frustum(),projection=new T.Matrix4()
  function snapshot(mesh:T.Mesh,rank:number,parts?:string){
    const g=mesh.geometry,index=g.index,p=g.attributes.position
    const poses=mesh instanceof T.InstancedMesh?mesh.instanceMatrix:undefined
    return {rank,cycle,parts,g,index,indices:index?.array,order:sourceVersion(index),p,points:p.array,
      version:'data' in p?p.data.version:p.version,start:g.drawRange.start,length:g.drawRange.count,
      matrix:mesh.matrixWorld.clone(),poses,instances:poses?.version,count:mesh instanceof T.InstancedMesh?mesh.count:1}
  }
  // Level of detail can repack the same indices as a shop crosses the
  // eye's near plane. The height camera still sees the identical roof.
  // Compare only on a width change and honour edits to either source.
  function sameOrder(old:ReturnType<typeof snapshot>,index:T.BufferAttribute|null){
    const a=old.indices,b=index?.array
    if(old.index===index)return a===b&&old.order===sourceVersion(index)
    if(!old.index||!index||!a||!b||old.index.array!==a||old.order!==sourceVersion(old.index)||
      old.index.itemSize!==1||index.itemSize!==1||old.index.normalized||index.normalized||
      !(a instanceof Uint8Array&&(b instanceof Uint16Array||b instanceof Uint32Array)||
        b instanceof Uint8Array&&(a instanceof Uint16Array||a instanceof Uint32Array))||
      a.length!==b.length||a.length!==old.index.count||b.length!==index.count)return false
    // In a byte index 255 restarts the primitive. In a wider one it is a vertex.
    for(let i=0;i<a.length;i++)if(a[i]!==b[i]||a[i]===255)return false
    old.index=index;old.indices=b;old.order=sourceVersion(index)
    return true
  }
  const previous=new WeakMap<T.Mesh,ReturnType<typeof snapshot>>()
  let camera:T.OrthographicCamera,count=-1,seen=0,cycle=0,same=false,supported=false
  function visit(o:T.Object3D){
    if(!supported||!o.layers.test(camera.layers))return
    if(!(o instanceof T.Mesh)){
      if(o instanceof T.LOD||o instanceof T.Sprite||o instanceof T.Line||o instanceof T.Points)supported=false
      return
    }
    if(o.frustumCulled&&!frustum.intersectsObject(o))return
    const g:T.BufferGeometry=o.geometry,p=g.attributes.position,m=o.material
    // A mesh with several materials draws one range for each visible one.
    const ranges=Array.isArray(m)?g.groups.filter(r=>m[r.materialIndex??0]?.visible):undefined
    const plain=Array.isArray(m)?ranges!.every(r=>m[r.materialIndex??0].allowOverride):m.allowOverride
    // Without positions the height pass draws every vertex at one point.
    // Lawn blades stand themselves up in their own shader, so no roof changes.
    if(!p&&plain)return
    if(!p||!plain||o instanceof T.SkinnedMesh||o instanceof T.BatchedMesh){
      supported=false
      return
    }
    if(Array.isArray(m)?!ranges!.length:!m.visible)return
    const parts=ranges?.map(r=>r.start+'+'+r.count).join()
    const old=previous.get(o),rank=seen++
    if(old&&old.cycle===cycle-1&&old.rank===rank&&old.parts===parts&&old.g===g&&old.p===p&&old.points===p.array&&
      old.version===('data' in p?p.data.version:p.version)&&sameOrder(old,g.index)&&
      old.start===g.drawRange.start&&old.length===g.drawRange.count&&
      old.matrix.equals(o.matrixWorld)&&(!(o instanceof T.InstancedMesh)||
        old.poses===o.instanceMatrix&&old.instances===o.instanceMatrix.version&&old.count===o.count)){
      old.cycle=cycle
      return
    }
    same=false
    previous.set(o,snapshot(o,rank,parts))
  }
  return (scene:T.Scene,groups:Set<T.Object3D>,eye:T.OrthographicCamera)=>{
    camera=eye
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse),
      eye.coordinateSystem,eye.reversedDepth)
    cycle++
    seen=0
    same=supported=true
    if(scene.visible)for(const root of scene.children)if(groups.has(root))root.traverseVisible(visit)
    const match=supported&&same&&seen===count
    count=supported?seen:-1
    return match
  }
}

// Use actual external geometry for precipitation. The glass over a bus
// stop, the gap between two wings and an elevated bridge can share a
// building outline but have completely different exposure to the sky.
export class Shelter {
  target:T.WebGLRenderTarget
  surface:T.WebGLRenderTarget
  filter:T.Mesh<T.PlaneGeometry,T.ShaderMaterial>
  screen=new T.Camera()
  centre:Air['roofCentre']
  camera=new T.OrthographicCamera(-48,48,48,-48,.1,208)
  material=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      varying float elevation;
      void main(){
        vec4 pos=vec4(position,1.);
        #ifdef USE_INSTANCING
          pos=instanceMatrix*pos;
        #endif
        elevation=(modelMatrix*pos).y;
        gl_Position=projectionMatrix*modelViewMatrix*pos;
      }`,
    fragmentShader:`
      varying float elevation;
      void main(){
        float code=clamp((elevation+36.)/.75,0.,255.);
        gl_FragColor=vec4(floor(code)/255.,fract(code),0.,1.);
      }`
  })
  scene:T.Scene
  groups:Set<T.Object3D>
  private dirty=true
  private check=false
  private unchanged=heights()
  // The share of recent sunshine reaching each texel, for tyres and feet.
  // It follows the blue channel of the height map a few frames later.
  sunny:{x:number,z:number,width:number,data:Uint8Array}|null=null
  private relight=false
  private reading=0
  constructor(air:Air,scene:T.Scene,groups:T.Object3D[],mobile:boolean){
    this.scene=scene
    this.groups=new Set(groups)
    const w=mobile?288:448
    const nearest={magFilter:T.NearestFilter,minFilter:T.NearestFilter} as const
    this.surface=new T.WebGLRenderTarget(w,w,nearest)
    this.target=new T.WebGLRenderTarget(w,w,{...nearest,depthBuffer:false})
    // Require at least one continuous two-by-two patch: a single wire
    // can cross several pixels, but it cannot shelter the sidewalk below it.
    this.filter=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms:{heightMap:{value:this.surface.texture},rays:{value:0},sunlight:{value:new Float32Array(4*suns)}},
      depthTest:false,depthWrite:false,
      vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`
        uniform sampler2D heightMap;
        uniform int rays;
        uniform vec4 sunlight[${suns}];
        // March the same heights towards each recorded sun.
        float open(float height){
          ivec2 size=textureSize(heightMap,0);
          float share=0.;
          for(int i=0;i<rays;i++){
            vec4 sun=sunlight[i];
            share+=sun.w;
            for(int j=1;j<=16;j++){
              float t=float(j*(j+3))*.125;
              ivec2 a=ivec2(floor(gl_FragCoord.xy+t*float(size.x)/96.*vec2(sun.x,-sun.z)));
              if(any(lessThan(a,ivec2(0)))||any(greaterThanEqual(a,size)))break;
              vec2 c=texelFetch(heightMap,a,0).rg;
              if(c.r*255.+c.g>height+(t*sun.y+.05)/.75){share-=sun.w;break;}
            }
          }
          return share;
        }
        float level(int i,int j){
          ivec2 t=ivec2(gl_FragCoord.xy)+ivec2(i,j);
          vec2 c=texelFetch(heightMap,clamp(t,ivec2(0),textureSize(heightMap,0)-1),0).rg;
          return c.r*255.+c.g;
        }
        void main(){
          float w=level(-1,0),e=level(1,0),s=level(0,-1),n=level(0,1);
          float left=min(w,max(min(n,level(-1,1)),min(s,level(-1,-1))));
          float right=min(e,max(min(n,level(1,1)),min(s,level(1,-1))));
          float height=min(level(0,0),max(left,right));
          gl_FragColor=vec4(floor(height)/255.,fract(height),rays>0?open(height):0.,1.);
        }`
    }))
    this.filter.frustumCulled=false
    this.camera.up.set(0,0,-1)
    this.centre=air.roofCentre
    air.roofs.value=this.target.texture
    shelters.set(air,this)
  }
  // Rows of a direction towards the sun and its share of the sunshine.
  light(rows:readonly number[]){
    const {rays,sunlight}=this.filter.material.uniforms
    rays.value=rows.length/4
    sunlight.value.set(rows)
    this.relight=rows.length>0
    if(!rows.length){this.reading++;this.sunny=null}
  }
  private shade(renderer:T.WebGLRenderer){
    if(!this.relight)return
    const old=renderer.getRenderTarget()
    try{
      renderer.setRenderTarget(this.target)
      renderer.render(this.filter,this.screen)
      this.relight=false
    }finally{renderer.setRenderTarget(old)}
    this.read(renderer)
  }
  // A capture cannot wait for the asynchronous copy.
  settle(renderer:T.WebGLRenderer){
    this.shade(renderer)
    if(!this.filter.material.uniforms.rays.value)return
    const {x,y:z}=this.centre.value,width=this.target.width,data=new Uint8Array(4*width*width)
    renderer.readRenderTargetPixels(this.target,0,0,width,width,data)
    this.reading++
    this.sunny={x,z,width,data}
  }
  private read(renderer:T.WebGLRenderer){
    if(!this.filter.material.uniforms.rays.value)return
    const {x,y:z}=this.centre.value,width=this.target.width,data=new Uint8Array(4*width*width),ticket=++this.reading
    renderer.readRenderTargetPixelsAsync(this.target,0,0,width,width,data).then(()=>{
      if(ticket===this.reading)this.sunny={x,z,width,data}
    },()=>{/* A lost context keeps the last complete map. */})
    // Three keeps its buffer bound until the copy arrives, and any direct
    // reading of the screen in those frames would come back empty.
    const gl=renderer.getContext() as WebGL2RenderingContext
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
  }
  // Surface notifications can arrive after the roof pass. Keep its centre
  // paired with the last completed texture until we draw the replacement.
  invalidate(surfaceOnly=false){
    if(surfaceOnly)this.check=true
    else this.dirty=true
  }
  update(renderer:T.WebGLRenderer,camera:T.Camera,force=false){
    const {x,z}=camera.position
    if(!force&&!this.dirty&&!this.check&&Math.max(Math.abs(x-this.centre.value.x),Math.abs(z-this.centre.value.y))<13)return this.shade(renderer)
    const X=Math.round(x),Z=Math.round(z)
    const old=renderer.getRenderTarget(),scene=this.scene
    const compare=!force&&!this.dirty&&X===this.centre.value.x&&Z===this.centre.value.y
    // Only shelter roots participate in this pass. Compute their poses
    // once for the comparison and the draw. Let Three manage custom scenes.
    const prepare=scene.matrixWorldAutoUpdate&&scene.matrixAutoUpdate&&
      scene.updateMatrixWorld===T.Object3D.prototype.updateMatrixWorld&&
      scene.updateWorldMatrix===T.Object3D.prototype.updateWorldMatrix
    if(prepare){
      scene.updateWorldMatrix(false,false)
      for(const root of scene.children)if(this.groups.has(root))root.updateMatrixWorld(true)
    }
    if(compare){
      if(!prepare&&scene.matrixWorldAutoUpdate)scene.updateMatrixWorld()
      if(this.unchanged(scene,this.groups,this.camera)){
        this.check=false
        return this.shade(renderer)
      }
    }
    this.check=false
    const hidden=scene.children.filter(o=>o.visible&&!this.groups.has(o))
    const color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
    const shadow=renderer.shadowMap.enabled,background=scene.background,override=scene.overrideMaterial
    this.camera.position.set(X,160,Z)
    this.camera.lookAt(X,0,Z)
    this.dirty=false
    try{
      for(const obj of hidden)obj.visible=false
      renderer.shadowMap.enabled=false
      scene.overrideMaterial=this.material
      scene.background=null
      renderer.setClearColor(0,1)
      renderer.setRenderTarget(this.surface)
      renderer.clear()
      if(prepare)scene.matrixWorldAutoUpdate=false
      try{renderer.render(scene,this.camera)}finally{if(prepare)scene.matrixWorldAutoUpdate=true}
      if(!compare)this.unchanged(scene,this.groups,this.camera)
      renderer.setRenderTarget(this.target)
      renderer.render(this.filter,this.screen)
      this.centre.value.set(X,Z)
      this.relight=false
      if(!force)this.read(renderer)
    }catch(error){
      this.dirty=true
      throw error
    }finally{
      renderer.setRenderTarget(old)
      renderer.setClearColor(color,alpha)
      renderer.shadowMap.enabled=shadow
      scene.overrideMaterial=override
      scene.background=background
      for(const obj of hidden)obj.visible=true
    }
  }
}

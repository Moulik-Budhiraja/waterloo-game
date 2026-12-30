import {Box2,Box3,SkinnedMesh,Matrix4,Vector3,Vector4,WebGLCubeRenderTarget,type CubeCamera,Frustum,Mesh,type Object3D,type PerspectiveCamera,
  type Scene,type WebGLRenderer} from 'three'
import type {Person} from './people.ts'

// When the local lighting field is bound, car paint, glass and train
// windows use it instead of the cube. The lake still samples the cube,
// and the bronze keeps Three's diffuse image-based lighting.
export function streetReaders(statue:Object3D,lake?:Mesh){
  const prism=new Frustum(),matrix=new Matrix4(),bronze:Mesh[]=[]
  statue.traverse(o=>{if(o instanceof Mesh)bronze.push(o)})
  function overlaps(mesh:Mesh){
    if(!mesh.frustumCulled)return true
    mesh.updateWorldMatrix(true,false)
    return prism.intersectsObject(mesh)
  }
  return (eye:PerspectiveCamera,water:boolean)=>{
    eye.updateWorldMatrix(true,false)
    prism.setFromProjectionMatrix(matrix.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse),
      eye.coordinateSystem,eye.reversedDepth)
    if(lake&&water&&overlaps(lake))return true
    for(const part of bronze)if(overlaps(part))return true
    return false
  }
}

// A clock tick alone rarely changes a texel of the sky. A pedestrian
// next to a parked car can cross several texels in that same tick.
const joints=['Hips','Head','HandL','HandR','FootL','FootR']
function pose(){
  return {bounds:new Box3(),points:Array.from({length:joints.length+1},()=>new Vector3()),seen:0,visible:false,helmet:false}
}
type Pose=ReturnType<typeof pose>

// Some carried objects are positioned in world space and can change
// hands without ever becoming children of the character that holds them.
export const reflectedProps=new WeakSet<Object3D>()
export const carriedBy=new WeakMap<Object3D,Person>()

// Save the solid part of the street, including depth, before drawing the
// people. The next small update can reuse those pixels, then redraw people
// and all translucent surfaces in their normal order. A window in front of
// the player must still tint the reflection.
function street(cube:CubeCamera,scene:Scene,roots:Set<Object3D>,prepare?:(mesh:SkinnedMesh)=>void){
  const target=cube.renderTarget,side=target.width
  const saved=new Uint8Array(6)
  let backdrop:WebGLCubeRenderTarget|undefined,deferred=false
  function release(){
    saved.fill(0)
    backdrop?.dispose()
    backdrop=undefined
  }
  target.addEventListener('dispose',release)
  function actor(o:Object3D){
    for(let p:Object3D|null=o;p&&p!==scene;p=p.parent)if(roots.has(p))return true
    return false
  }
  function supported(renderer:WebGLRenderer){
    return renderer.renderLists&&renderer.sortObjects&&!scene.overrideMaterial&&
      target.width===side&&target.height===side&&target.depthBuffer&&!target.depthTexture&&
      !target.samples&&!target.stencilBuffer&&!target.texture.generateMipmaps&&!cube.activeMipmapLevel
  }
  // Three binds the active face for both reading and drawing. Temporarily
  // redirect one end of a same-format copy and leave its state cache intact.
  function copy(renderer:WebGLRenderer,face:number,write:boolean){
    if(renderer.getRenderTarget()!==target||!backdrop)return false
    const gl=renderer.getContext() as WebGL2RenderingContext
    const buffer=(t:WebGLCubeRenderTarget)=>
      (renderer.properties.get(t) as {__webglFramebuffer?:WebGLFramebuffer[]}).__webglFramebuffer?.[face]
    const active=buffer(target),other=buffer(backdrop)
    if(!active||!other||Array.isArray(active)||Array.isArray(other))return false
    const mode=write?gl.DRAW_FRAMEBUFFER:gl.READ_FRAMEBUFFER
    gl.bindFramebuffer(mode,other)
    try{gl.blitFramebuffer(0,0,side,side,0,0,side,side,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)}
    finally{gl.bindFramebuffer(mode,active)}
    return true
  }
  function snapshot(renderer:WebGLRenderer,nearby:boolean,backdropOnly?:()=>void){
    saved.fill(0)
    const ready=!!supported(renderer)
    deferred=ready&&!nearby
    if(!nearby||!ready){
      release()
      if(!nearby&&backdropOnly)return backdropOnly()
      return cube.update(renderer,scene)
    }
    backdrop??=new WebGLCubeRenderTarget(side)
    renderer.initRenderTarget(backdrop)
    const list=renderer.renderLists.get(scene,0),sort=list.sort,tail:typeof list.opaque=[]
    let restore:(()=>void)|undefined
    list.sort=function(a,b){
      restore?.()
      sort.call(this,a,b)
      if(renderer.getRenderTarget()!==target||this.transmissive.length)return
      // A stable partition keeps the original material and depth ordering
      // within each set. The colour and depth buffers are still live at
      // the end of the last stationary draw.
      const face=renderer.getActiveCubeFace(),opaque=this.opaque
      let n=0
      for(const item of opaque){
        if(actor(item.object))tail.push(item)
        else opaque[n++]=item
      }
      if(!n){tail.length=0;return}
      const {object:last,group,material}=opaque[n-1],after=last.onAfterRender
      for(const item of tail)opaque[n++]=item
      tail.length=0
      const own=Object.hasOwn(last,'onAfterRender')
      restore=()=>{
        if(own)last.onAfterRender=after
        else Reflect.deleteProperty(last,'onAfterRender')
        restore=undefined
      }
      last.onAfterRender=function(...args){
        // One mesh can have several materials. Copy only after its last
        // opaque group, even if a preceding group uses the same material.
        if(args[4]!==material||args[5]!==group)return after.apply(this,args)
        restore!()
        after.apply(this,args)
        if(copy(renderer,face,true))saved[face]=1
      }
    }
    const out=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
    const xr=renderer.xr.enabled
    try{cube.update(renderer,scene)}
    catch(error){
      renderer.xr.enabled=xr
      renderer.setRenderTarget(out,face,level)
      throw error
    }
    finally{restore?.();list.sort=sort}
  }
  function draw(renderer:WebGLRenderer,camera:PerspectiveCamera,face:number){
    if(!saved[face]||!supported(renderer)||!copy(renderer,face,false))return renderer.render(scene,camera)
    const auto=renderer.autoClear,background=scene.background
    const list=renderer.renderLists.get(scene,0),sort=list.sort
    list.sort=function(a,b){
      let n=0
      for(const item of this.opaque)if(actor(item.object)){
        // New arrivals can reach a cropped mirror before the main view.
        // Use the same dormant lighting hook as a complete cube capture.
        if(prepare&&item.object instanceof SkinnedMesh&&item.object.material===item.material&&
          !renderer.properties.has(item.material))prepare(item.object)
        this.opaque[n++]=item
      }
      this.opaque.length=n
      sort.call(this,a,b)
    }
    renderer.autoClear=false
    scene.background=null
    try{renderer.render(scene,camera)}
    finally{scene.background=background;renderer.autoClear=auto;list.sort=sort}
  }
  return {snapshot,draw,get deferred(){return deferred}}
}

// The rider, vehicle and boarding passenger are siblings in the scene.
// Check articulated parts too. The stand and passenger can change
// visibility while the motorcycle itself is parked.
function rig(root:Object3D){
  const parts:{node:Object3D,matrix:Matrix4,visible:boolean}[]=[]
  root.traverse(node=>parts.push({node,matrix:new Matrix4(),visible:false}))
  const mesh=root as Mesh
  let geometry=mesh.geometry
  function changed(){
    root.updateWorldMatrix(false,true)
    let dirty=geometry!==mesh.geometry
    geometry=mesh.geometry
    for(const part of parts){
      const {node}=part,matrix=node===root?node.matrixWorld:node.matrix
      if(part.visible===node.visible&&part.matrix.equals(matrix))continue
      part.matrix.copy(matrix)
      part.visible=node.visible
      dirty=true
    }
    return dirty
  }
  return {root,changed,bounds:new Box3(),moving:false,separate:false}
}

export function reflectedPeople(cube:CubeCamera,scene:Scene,actors:Iterable<WeakRef<Person>>,vehicles:readonly Object3D[]=[],
  mounted?:()=>Person|undefined,prepare?:(mesh:SkinnedMesh)=>void){
  const last=new Map<Person,Pose>(),next=pose(),local=new Box3()
  const props=new Map<Object3D,{bounds:Box3,matrix:Matrix4,seen:number}>()
  const carriers=new Set<Person>()
  const rigs=vehicles.map(rig),centre=new Vector3()
  const roots=new Set<Object3D>(),layer=street(cube,scene,roots,prepare)
  const regions=Array.from({length:6},()=>new Box2()),cameras=cube.children as PerspectiveCamera[]
  const target=cube.renderTarget,side=target.width
  const projection=new Matrix4(),inverse=new Matrix4(),crop=new Matrix4()
  const viewport=new Vector4(),scissor=new Vector4()
  let tick=0
  function visible(root:Object3D){
    for(let p:Object3D|null=root;p;p=p.parent){
      if(!p.visible)return false
      if(p===scene)return true
    }
    return false
  }
  function mark(bounds:Box3){
    for(let i=0;i<6;i++){
      const camera=cameras[i]
      const {min,max}=local.copy(bounds).applyMatrix4(camera.matrixWorldInverse)
      const near=Math.max(camera.near,-max.z),far=-min.z
      if(far<near||near>camera.far)continue
      const e=camera.projectionMatrix.elements
      const l=min.x*e[0],r=max.x*e[0],b=min.y*e[5],t=max.y*e[5]
      const x=Math.max(-1,Math.min(l/near,l/far,r/near,r/far))
      const u=Math.min(1,Math.max(l/near,l/far,r/near,r/far))
      const y=Math.max(-1,Math.min(b/near,b/far,t/near,t/far))
      const v=Math.min(1,Math.max(b/near,b/far,t/near,t/far))
      if(x>=u||y>=v)continue
      const rect=regions[i]
      rect.min.x=Math.min(rect.min.x,Math.floor((x+1)*side/2))
      rect.min.y=Math.min(rect.min.y,Math.floor((y+1)*side/2))
      rect.max.x=Math.max(rect.max.x,Math.ceil((u+1)*side/2))
      rect.max.y=Math.max(rect.max.y,Math.ceil((v+1)*side/2))
    }
  }
  function foreground(){
    return last.size>0||props.size>0||rigs.some(rig=>rig.separate&&!rig.bounds.isEmpty())
  }
  function changed(full:boolean){
    ++tick
    roots.clear();carriers.clear()
    for(const box of regions)box.makeEmpty()
    const scheduled=full
    const rider=mounted?.(),rigRadius=side*.16+2
    for(const rig of rigs){
      const {root,bounds,changed}=rig
      root.getWorldPosition(centre)
      // The hose is drawn in world coordinates, unlike the vehicle groups.
      const g=(root as Mesh).geometry
      if(g){
        if(!g.boundingSphere)g.computeBoundingSphere()
        centre.copy(g.boundingSphere!.center).applyMatrix4(root.matrixWorld)
      }
      // The origin is at the tyres or the passenger's feet. Include the
      // whole rig where it straddles the cutoff, including a boarding hand.
      const nearby=visible(root)&&centre.distanceTo(cube.position)<=rigRadius
      if(nearby){
        if(!changed()&&!bounds.isEmpty())continue
      }else if(bounds.isEmpty())continue
      // Leave parked cycles in the saved street. The first motion needs
      // a clean background, then only the old and new regions change.
      if(!scheduled||!bounds.isEmpty()){
        rig.moving=true
        if(!rig.separate)full=true
      }
      if(!full&&!bounds.isEmpty())mark(bounds)
      if(!nearby)bounds.makeEmpty()
      else bounds.setFromObject(root)
      if(!full&&!bounds.isEmpty())mark(bounds)
    }
    for(const rig of rigs){
      if(full){
        rig.separate=rig.moving
        rig.moving=false
      }
      if(rig.separate)roots.add(rig.root)
    }
    for(const prop of scene.children){
      if(!prop.visible||!reflectedProps.has(prop))continue
      roots.add(prop)
      const carrier=carriedBy.get(prop)
      prop.getWorldPosition(centre)
      // Decide range once for the whole person, even if their arm is
      // reaching through the cutoff or they swap hands during the turn.
      if(carrier&&visible(carrier.group)){
        carriers.add(carrier)
        carrier.group.getWorldPosition(centre)
      }
      if(centre.distanceTo(cube.position)>rigRadius)continue
      let prior=props.get(prop)
      if(prior){
        prior.seen=tick
        if(!full&&prior.matrix.equals(prop.matrixWorld))continue
        if(!full&&!prior.bounds.isEmpty())mark(prior.bounds)
      }else props.set(prop,prior={bounds:new Box3(),matrix:new Matrix4(),seen:tick})
      prior.matrix.copy(prop.matrixWorld)
      prior.bounds.setFromObject(prop)
      // Standalone items can still be in the middle of a handoff.
      if(!carrier&&centre.distanceTo(cube.position)>rigRadius-4)prior.bounds.expandByScalar(2)
      if(!full&&!prior.bounds.isEmpty())mark(prior.bounds)
    }
    for(const [prop,prior] of props)if(prior.seen!==tick){
      if(!full&&!prior.bounds.isEmpty())mark(prior.bounds)
      props.delete(prop)
    }
    for(const ref of actors){
      const person=ref.deref()
      if(!person||!visible(person.group))continue
      const {group,model,bones}=person
      roots.add(group)
      const distance=group.getWorldPosition(next.points[0]).distanceTo(cube.position)
      const attached=person===rider||carriers.has(person)
      // At this range a standing figure is about six pixels high.
      // More distant figures are picked up in the next complete capture.
      if(distance>(attached?rigRadius:side*.16))continue
      group.updateWorldMatrix(false,true)
      next.visible=model.visible
      next.helmet=!!bones.Head?.getObjectByName('PlayerHelmet')?.visible
      for(let i=0;i<joints.length;i++){
        const joint=bones[joints[i]]??model
        next.points[i+1].setFromMatrixPosition(joint.matrixWorld)
      }
      let prior=last.get(person)
      if(prior){
        prior.seen=tick
        // A mounted rider has the vehicle's origin. Update both at the
        // same distance and cadence so a wheel cannot outrun the helmet.
        const tolerance=attached?0:(.75*distance/side)**2
        if(!full&&prior.visible===next.visible&&prior.helmet===next.helmet&&
          next.points.every((p,i)=>p.distanceToSquared(prior!.points[i])<=tolerance))continue
        if(!full)mark(prior.bounds)
      }else last.set(person,prior=pose())
      prior.seen=tick
      prior.visible=next.visible
      prior.helmet=next.helmet
      for(let j=0;j<next.points.length;j++)prior.points[j].copy(next.points[j])
      prior.bounds.setFromPoints(prior.points).expandByScalar(.75)
      if(!full)mark(prior.bounds)
    }
    for(const [person,saved] of last)if(saved.seen!==tick){
      if(!full)mark(saved.bounds)
      last.delete(person)
    }
    // The clock may stay still between the first empty capture and the
    // first walker. Save the solid street once when there's a foreground.
    return full||layer.deferred&&foreground()?'full':regions.some(box=>!box.isEmpty())
  }
  // Redraw the old and new footprints with the original scene. This keeps
  // depth, windows, shadows and objects in front of the figure in order.
  // Crop the frustum as well as the pixels so off-axis blocks stay culled.
  function draw(renderer:WebGLRenderer){
    const before=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
    const xr=renderer.xr.enabled,test=target.scissorTest
    viewport.copy(target.viewport)
    scissor.copy(target.scissor)
    try{
      renderer.xr.enabled=false
      target.scissorTest=true
      for(let i=0;i<6;i++){
        const rect=regions[i]
        if(rect.isEmpty())continue
        const {x,y}=rect.min,w=rect.max.x-x,h=rect.max.y-y,camera=cameras[i]
        target.viewport.set(x,y,w,h)
        target.scissor.copy(target.viewport)
        projection.copy(camera.projectionMatrix)
        inverse.copy(camera.projectionMatrixInverse)
        crop.set(side/w,0,0,(side-2*x-w)/w,0,side/h,0,(side-2*y-h)/h,0,0,1,0,0,0,0,1)
        try{
          camera.projectionMatrix.multiplyMatrices(crop,projection)
          camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
          renderer.setRenderTarget(target,i)
          layer.draw(renderer,camera,i)
        }finally{
          camera.projectionMatrix.copy(projection)
          camera.projectionMatrixInverse.copy(inverse)
        }
      }
      target.texture.needsPMREMUpdate=true
    }finally{
      target.viewport.copy(viewport)
      target.scissor.copy(scissor)
      target.scissorTest=test
      renderer.xr.enabled=xr
      renderer.setRenderTarget(before,face,level)
    }
  }
  // All faces of one probe see the same pose. A normal renderer.render
  // walks the whole city again for each camera, including hidden rooms.
  function views(render:()=>void){
    if(!scene.matrixWorldAutoUpdate)return render()
    scene.updateMatrixWorld()
    scene.matrixWorldAutoUpdate=false
    try{render()}finally{scene.matrixWorldAutoUpdate=true}
  }
  return {changed,
    draw:(renderer:WebGLRenderer)=>views(()=>draw(renderer)),
    snapshot:(renderer:WebGLRenderer,backdropOnly?:()=>void)=>views(()=>layer.snapshot(renderer,foreground(),backdropOnly))}
}

import {referenceDraw} from './reference.ts'
import {panels} from './occlusion.ts'
import {BufferAttribute,BufferGeometry,DynamicDrawUsage,FrontSide,LessEqualDepth,Matrix4,Mesh,ShaderMaterial,Sphere,Vector3,
  type Camera,type Group,type MeshLambertMaterial,type Object3D,type Scene,type WebGLRenderer} from 'three'
import {sourceVersion} from './clip.ts'

// The built surface shader discards parts of these posters and lettering.
// Bit 8 marks spans the following camera can fade to reveal the player.
function solid(code:number){
  return Number.isInteger(code)&&code>=0&&code<256&&code!==24&&code!==170&&code!==172
}

// Keep offsets into the original triangles. The same triangle must survive
// the source mesh's sphere test on every turn, even with custom bounds.
function walls(g:BufferGeometry){
  const index=g.index!,a=index.array,p=g.attributes.position as BufferAttribute,v=p.array
  const surface=g.attributes.surface as BufferAttribute,codes=surface.array
  const bounds=g.boundingSphere!.clone(),c=bounds.center,r=bounds.radius-.01
  const faces:number[]=[]
  function inside(i:number){
    const x=v[i]-c.x,y=v[i+1]-c.y,z=v[i+2]-c.z
    return x*x+y*y+z*z<=r*r
  }
  for(let j=0;j+2<a.length;j+=3){
    const i=3*a[j],u=3*a[j+1],w=3*a[j+2]
    const dx=v[u]-v[i],dy=v[u+1]-v[i+1],dz=v[u+2]-v[i+2]
    const ex=v[w]-v[i],ey=v[w+1]-v[i+1],ez=v[w+2]-v[i+2]
    const nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex
    // Squared double area. Smaller details cost more to draw than they hide.
    if(nx*nx+ny*ny+nz*nz<4||!inside(i)||!inside(u)||!inside(w))continue
    if(solid(codes[a[j]])&&solid(codes[a[j+1]])&&solid(codes[a[j+2]]))faces.push(j)
  }
  return {index,a,p,v,surface,codes,bounds,faces:new Uint32Array(faces),
    shape:p.version,order:sourceVersion(index),finish:surface.version}
}
type Source=ReturnType<typeof walls>
type Entry={o:Mesh,g:BufferGeometry,s:Source,start:number,count:number}

function unchanged(s:Source,g:BufferGeometry){
  return s.index===g.index&&s.p===g.attributes.position&&s.surface===g.attributes.surface&&
    s.shape===s.p.version&&s.finish===s.surface.version&&s.order===sourceVersion(g.index)&&
    s.a===s.index.array&&s.v===s.p.array&&s.codes===s.surface.array&&g.boundingSphere?.equals(s.bounds)
}

function eligible(g:BufferGeometry){
  const p=g.attributes.position,t=g.attributes.surface,i=g.index
  return i&&i.count>=300&&i.itemSize===1&&(i.array instanceof Uint16Array||i.array instanceof Uint32Array)&&
    !g.morphAttributes.position&&!g.groups.length&&p instanceof BufferAttribute&&p.array instanceof Float32Array&&
    p.itemSize===3&&!p.normalized&&t instanceof BufferAttribute&&(t.array instanceof Uint8Array||t.array instanceof Uint16Array)&&
    !t.normalized&&t.itemSize===1&&g.drawRange.start>=0&&g.drawRange.start%3===0
}

// Prime depth with a single draw of actual opaque walls. This never replaces
// their material, colour pass, shadows or reflections. Missing a wall only
// reduces early rejection. Keeping one after its source vanishes would hide
// the view, so revalidate every contributing object before every player draw.
export function depthBatch(renderer:WebGLRenderer,world:Scene,eye:Camera,material:MeshLambertMaterial,groups:Group[]){
  const sources=new WeakMap<BufferGeometry,Source>(),entries:Entry[]=[],work:{o:Mesh,d:number}[]=[]
  const identity=new Matrix4(),centre=new Vector3(),anchor=new Vector3(Infinity,0,0)
  const vertices=new Float32Array(16384*9)
  const cover=panels(renderer,world,eye,vertices)
  const positions=new BufferAttribute(vertices,3).setUsage(DynamicDrawUsage)
  const geometry=new BufferGeometry().setAttribute('position',positions)
  const depth=new ShaderMaterial({
    colorWrite:false,
    // Bias away from the lens to allow for different shader precision.
    polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2,
    vertexShader:`void main(){
      vec3 transformed=position;
      #include <project_vertex>
    }`,
    fragmentShader:'void main(){gl_FragColor=vec4(1.);}'
  })
  const mesh=new Mesh(geometry,depth)
  mesh.renderOrder=-Infinity
  mesh.matrixAutoUpdate=mesh.frustumCulled=mesh.visible=false
  mesh.raycast=()=>{}
  mesh.onAfterRender=(r,s,c,g,m)=>{
    if(r===renderer&&s===world&&c===eye&&g===geometry&&m===depth&&mesh.visible)cover.activate()
  }
  const bounds=geometry.boundingSphere=new Sphere()
  geometry.setDrawRange(0,0)
  world.add(mesh)
  function rigid(o:Mesh){
    if(o.material!==material||o.constructor!==Mesh||o.onBeforeRender!==Mesh.prototype.onBeforeRender||
      !eye.layers.test(o.layers)||!o.matrixWorld.equals(identity)||'boundingSphere' in o)return false
    for(let p:Object3D|null=o;p;p=p.parent){
      if(!p.visible||'isLOD' in p)return false
      if(p===world)return true
    }
    return false
  }
  function valid({o,g,s,start,count}:Entry){
    return o.geometry===g&&rigid(o)&&eligible(g)&&unchanged(s,g)&&g.drawRange.start===start&&g.drawRange.count===count
  }
  function gather(o:Object3D){
    if(!(o instanceof Mesh)||!rigid(o)||!eligible(o.geometry))return
    const g:BufferGeometry=o.geometry
    if(!g.boundingSphere)g.computeBoundingSphere()
    const d=g.boundingSphere!.distanceToPoint(centre)
    if(d<180&&g.boundingSphere!.radius>.01)work.push({o,d})
  }
  function rebuild(){
    entries.length=0
    anchor.copy(centre)
    const {x,y,z}=centre
    for(const root of groups)root.traverseVisible(gather)
    work.sort((a,b)=>a.d-b.d)
    let cursor=0,radius=0
    for(const {o} of work){
      const g=o.geometry
      let s=sources.get(g)
      if(!s||!unchanged(s,g))sources.set(g,s=walls(g))
      const {start,count}=g.drawRange,{a,v,faces}=s,base=cursor
      for(let k=0;k<faces.length&&cursor<vertices.length;k++){
        const j=faces[k]
        if(j<start||j+2>=start+count)continue
        const p=a[j]*3,dx=v[p]-x,dy=v[p+1]-y,dz=v[p+2]-z
        if(dx*dx+dy*dy+dz*dz>200*200)continue
        for(let h=j;h<j+3;h++){
          const q=a[h]*3
          vertices[cursor++]=v[q]
          vertices[cursor++]=v[q+1]
          vertices[cursor++]=v[q+2]
        }
      }
      if(cursor>base){
        entries.push({o,g,s,start,count})
        radius=Math.max(radius,s.bounds.center.distanceTo(centre)+s.bounds.radius)
      }
      if(cursor===vertices.length)break
    }
    work.length=0
    bounds.set(centre,radius)
    geometry.setDrawRange(0,cursor/3)
    cover.rebuild(cursor)
    if(cursor){
      positions.clearUpdateRanges();positions.addUpdateRange(0,cursor)
      positions.needsUpdate=true
    }
  }
  const before=world.onBeforeRender,after=world.onAfterRender
  let retry=0
  world.onBeforeRender=function(r,scene,c,g,m,k){
    before.call(this,r,scene,c,g,m,k)
    cover.clear()
    mesh.visible=false
    if(referenceDraw.has(r)||r!==renderer||c!==eye||world.overrideMaterial||r.xr.isPresenting||'isArrayCamera' in c||
      !material.visible||material.transparent||!material.depthWrite||!material.depthTest||material.depthFunc!==LessEqualDepth||
      material.side!==FrontSide||material.wireframe||material.displacementMap||material.alphaTest||material.alphaHash||
      material.polygonOffset||material.stencilWrite||material.clippingPlanes?.length||r.clippingPlanes.length||
      r.capabilities.logarithmicDepthBuffer||r.capabilities.reversedDepthBuffer)return
    centre.setFromMatrixPosition(eye.matrixWorld)
    // Choose by proximity, independent of orientation. A turn needs no upload.
    if(centre.distanceToSquared(anchor)>144||!entries.every(valid)||!entries.length&&--retry<=0){
      rebuild()
      retry=30
    }
    mesh.layers.mask=eye.layers.mask
    mesh.visible=!!entries.length
  }
  world.onAfterRender=function(...args){
    cover.finish()
    mesh.visible=false
    after.apply(this,args)
  }
}

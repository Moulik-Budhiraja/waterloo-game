import {referenceDraw} from './reference.ts'
import {BufferAttribute,DynamicDrawUsage,FrontSide,InstancedMesh,LessEqualDepth,Matrix4,MeshDepthMaterial,Vector4,
  OrthographicCamera,PerspectiveCamera,type BufferGeometry,type Mesh,type WebGLRenderer} from 'three'

type Draw=WebGLRenderer['renderBufferDirect']
type Submit=(renderer:WebGLRenderer,direct:Draw,...args:Parameters<Draw>)=>void
export const facets=new WeakMap<BufferGeometry,Submit>()

// Weather and ambient light track source edits, never a camera's upload.
const uploads=new WeakMap<BufferAttribute,{sent:number,source:number}>()
export function facetVersion(index:BufferAttribute|null){
  const state=index&&uploads.get(index)
  return state&&state.sent===index?.version?state.source:index?.version
}

// A complete vertical rectangle in the original opaque mesh. Require both
// triangles to share the same diagonal and the same winding.
type Panel=[number,number,number,number]
function rectangles(p:Float32Array,a:Uint16Array){
  const out:Panel[]=[]
  for(let i=0;i+5<a.length;i+=3){
    const u=a[i]*3,v=a[i+1]*3,w=a[i+2]*3,k=a[i+5]*3
    const x=p[u],y=p[u+1],z=p[u+2],X=p[w],Y=p[w+1]
    const across=x===p[k]&&y===p[v+1]&&X===p[v]&&Y===p[k+1]
    const up=x===p[v]&&y===p[k+1]&&X===p[k]&&Y===p[v+1]
    if(Math.abs((X-x)*(Y-y))<1||!across&&!up||
      z!==p[v+2]||z!==p[w+2]||z!==p[k+2])continue
    const s=a[i+3]*3,t=a[i+4]*3
    if(x!==p[s]||y!==p[s+1]||z!==p[s+2]||X!==p[t]||Y!==p[t+1]||z!==p[t+2])continue
    out.push([u,v,w,k])
  }
  return out
}

// All three vertices must be inside each projected edge and farther
// away than the farthest corner. Leave room for depth quantization and
// rasterizer edge rounding. A partial cover never qualifies.
function covered(r:Panel,p:Float64Array,a:number,b:number,c:number){
  const depth=Math.min(p[a+2],p[b+2],p[c+2])-.0001
  for(let i=0;i<4;i++){
    const j=r[i],k=r[(i+1)&3],x=p[j],y=p[j+1],u=p[k]-x,v=p[k+1]-y
    const guard=.25*(Math.abs(u)+Math.abs(v)+1)
    if(!(p[j+2]<depth&&u*(p[a+1]-y)-v*(p[a]-x)>guard&&
      u*(p[b+1]-y)-v*(p[b]-x)>guard&&u*(p[c+1]-y)-v*(p[c]-x)>guard))return false
  }
  return true
}

function axis(m:number[],row:number){
  const a=m[row],b=m[row+4],c=m[row+8]
  return !b&&!c?0:!a&&!c?1:!a&&!b?2:-1
}

// Use an original index as the canonical CPU view. Only the element
// array passed to WebGL changes. Every hit test and door pose still sees
// the full source and the same primitive order.
export function rigidFacets(mesh:Mesh){
  const g:BufferGeometry=mesh.geometry,owner=mesh.material
  const position=g.attributes.position
  if(Array.isArray(owner)||!(position instanceof BufferAttribute)||!(position.array instanceof Float32Array)||
    position.itemSize!==3||position.normalized||position.count>=65535)return
  if(!g.index)g.setIndex(new BufferAttribute(Uint16Array.from({length:position.count},(_,i)=>i),1))
  const index=g.index!
  if(!(index.array instanceof Uint16Array)||index.itemSize!==1||index.count%3)return
  const upload={sent:index.version,source:index.version}
  uploads.set(index,upload)
  const p=position.array,source=index.array,packed=new Uint16Array(source.length)
  const view=new Matrix4(),prior=new Matrix4()
  let panels:Panel[]=[],revision=-1,version=-1,count=-1,active=false,cached=false
  const viewport=new Vector4(),screen=new Float64Array(position.count*3)
  let sx=0,sy=0,sz=0,roundoff=0
  function select(ortho:boolean){
    const m=view.elements
    const h=ortho?axis(m,0):-1,v=ortho?axis(m,1):-1
    // Keep uncertain windings. A subpixel triangle can change sign
    // when each vertex snaps to the rasterizer's subpixel grid.
    for(let i=0;i<p.length;i+=3){
      const u=p[i],v=p[i+1],w=p[i+2]
      const z=m[2]*u+m[6]*v+m[10]*w+m[14],d=ortho?1:-z
      screen[i]=(m[0]*u+m[4]*v+m[8]*w+m[12])*sx/d
      screen[i+1]=(m[1]*u+m[5]*v+m[9]*w+m[13])*sy/d
      screen[i+2]=ortho?z*sz:sz/d
    }
    function axisEdge(a:number,b:number){
      const x=p[a]===p[b],y=p[a+1]===p[b+1],z=p[a+2]===p[b+2]
      return (x||!m[0])&&(y||!m[4])&&(z||!m[8])||(x||!m[1])&&(y||!m[5])&&(z||!m[9])
    }
    let cursor=0,changed=false
    for(let i=0;i<source.length;i+=3){
      const a=source[i]*3,b=source[i+1]*3,c=source[i+2]*3
      if(h>=0&&p[a+h]===p[b+h]&&p[a+h]===p[c+h]||v>=0&&p[a+v]===p[b+v]&&p[a+v]===p[c+v])continue
      const u=screen[b]-screen[a],j=screen[b+1]-screen[a+1]
      const U=screen[c]-screen[a],J=screen[c+1]-screen[a+1]
      const area=u*J-j*U
      if(area<0){
        // When a projected edge is exactly horizontal or vertical, snapping
        // can collapse it but cannot reverse the winding.
        const aligned=ortho&&(axisEdge(a,b)||axisEdge(a,c)||axisEdge(b,c))
        const delta=aligned?roundoff:.14
        if(-area>delta*(Math.abs(u)+Math.abs(j)+Math.abs(U)+Math.abs(J)+2*delta))continue
      }
      let blocked=false
      for(const r of panels)if(covered(r,screen,a,b,c)){
        blocked=true;break
      }
      if(blocked)continue
      for(let k=i;k<i+3;k++){
        if(packed[cursor]!==source[k]){changed=true;packed[cursor]=source[k]}
        cursor++
      }
    }
    changed||=cursor!==count
    count=cursor
    return changed
  }
  function dirty(){
    if(upload.sent!==index.version)upload.source=index.version
    index.clearUpdateRanges()
    index.needsUpdate=true
    upload.sent=version=index.version
  }
  let wasOrtho=false,radius=0
  facets.set(g,(renderer,draw,camera,scene,_geometry,material,obj,group)=>{
    const ortho=camera instanceof OrthographicCamera,f=camera.projectionMatrix.elements
    function full(){
      if(active){dirty();active=false;revision=-1;cached=false}
      draw.call(renderer,camera,scene,g,material,obj,group)
    }
    if(referenceDraw.has(renderer)||group||renderer.capabilities?.logarithmicDepthBuffer||renderer.capabilities?.reversedDepthBuffer||
      g.index!==index||index.array!==source||g.attributes.position!==position||position.array!==p||
      g.drawRange.start!==0||g.drawRange.count<index.count||g.morphAttributes.position||
      (obj as Mesh).material!==owner||material!==owner&&!(material instanceof MeshDepthMaterial)||
      material.side!==FrontSide||material.transparent||!material.depthTest||!material.depthWrite||
      material.depthFunc!==LessEqualDepth||material.polygonOffset||material.stencilWrite||material.alphaTest||
      material.alphaHash||material.clippingPlanes?.length||renderer.clippingPlanes?.length||
      'wireframe' in material&&material.wireframe||'displacementMap' in material&&material.displacementMap||
      'isSkinnedMesh' in obj||'isBatchedMesh' in obj||!ortho&&!(camera instanceof PerspectiveCamera)||
      !(f[0]>0&&f[5]>0&&f[10]<0)||f[1]||f[2]||f[3]||f[4]||f[6]||f[7]||
      (ortho?f[8]||f[9]||f[11]!==0||f[15]!==1:f[11]!==-1||f[12]||f[13]||f[15]!==0))return full()
    view.multiplyMatrices(camera.matrixWorldInverse,obj.matrixWorld)
    if(!(view.determinant()>0&&obj.matrixWorld.determinant()>0))return full()
    if(revision!==position.version||version!==index.version){
      revision=position.version;version=index.version;cached=false
      panels=g.attributes.surface?[]:rectangles(p,source)
      radius=0
      for(let i=0;i<p.length;i+=3)radius=Math.max(radius,p[i]*p[i]+p[i+1]*p[i+1]+p[i+2]*p[i+2])
      radius=Math.sqrt(radius)
    }
    const m=view.elements
    let nearest=-m[14]
    if(obj instanceof InstancedMesh){
      if(!ortho||obj.morphTexture||obj.instanceMatrix.itemSize!==16||obj.instanceMatrix.count<obj.count)return full()
      const a=obj.instanceMatrix.array
      for(let i=0;i<16*obj.count;i+=16){
        if(a[i]!==1||a[i+5]!==1||a[i+10]!==1||a[i+15]!==1||
          a[i+1]||a[i+2]||a[i+3]||a[i+4]||a[i+6]||a[i+7]||a[i+8]||a[i+9]||a[i+11])return full()
        nearest=Math.min(nearest,-m[14]-m[2]*a[i+12]-m[6]*a[i+13]-m[10]*a[i+14])
      }
    }
    const near=ortho?(f[14]+1)/f[10]:f[14]/(f[10]-1)
    if(!(nearest>near+.02+radius*Math.hypot(m[2],m[6],m[10])))return full()
    if(!renderer.getCurrentViewport)return full()
    renderer.getCurrentViewport(viewport)
    const px=viewport.z*f[0]/2,py=viewport.w*f[5]/2,pz=ortho?f[10]:f[14]
    const error=Math.max(viewport.z,viewport.w)*2**-20
    if(!cached||wasOrtho!==ortho||!view.equals(prior)||sx!==px||sy!==py||sz!==pz||roundoff!==error){
      sx=px;sy=py;sz=pz;roundoff=error
      const changed=select(ortho)
      prior.copy(view);wasOrtho=ortho;cached=true
      if(changed&&active)dirty()
    }
    if(count===index.count)return full()
    if(!count)return
    if(!active){dirty();active=true}
    const previous=g.drawRange.count,usage=index.usage
    g.drawRange.count=count;index.array=packed;index.setUsage(DynamicDrawUsage)
    try{draw.call(renderer,camera,scene,g,material,obj,group)}
    finally{g.drawRange.count=previous;index.array=source;index.setUsage(usage)}
  })
}

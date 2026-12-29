import {Box3,DepthTexture,Frustum,InstancedMesh,InterleavedBufferAttribute,LessEqualDepth,Matrix4,PerspectiveCamera,
  Plane,UnsignedIntType,Vector3,Vector4,type BufferGeometry,type Camera,type Material,type Mesh,type Object3D,
  type Scene,type Texture,type WebGLRenderer} from 'three'

// Leave the sign bit free for the fully hidden result. In a row of
// shops, the back and side walls can hide an entire floor of displays.
const limit=24
const identity=new Matrix4()
export type Coverage={mask:number,planes:Float64Array}
type Pass={world:Scene,renderer:WebGLRenderer,pose:Matrix4,projection:Matrix4,cover:Coverage}
const live=new WeakMap<Camera,Pass>()
type Frame={depth:Texture,pass:Pass,version:number,full:boolean}
const lastDepth=new WeakMap<Camera,Frame>()
const replay=new WeakMap<Scene,Frame>()

// The solar material pass reads the finished eye depth in its fragment
// shader. It can reuse the same occluded ranges for that attachment only.
export function replayDepth(renderer:WebGLRenderer,world:Scene,camera:Camera,depth:Texture,batch:Scene,draw:()=>void){
  const last=lastDepth.get(camera)
  if(!last||last.depth!==depth||last.pass.world!==world||last.pass.renderer!==renderer)return draw()
  replay.set(batch,last)
  try{draw()}finally{replay.delete(batch)}
}

// Use only opaque walls submitted in this camera's depth pass. A building
// outline cannot prove that a window, doorway or damaged wall is solid.
export function panels(renderer:WebGLRenderer,world:Scene,eye:Camera,p:Float32Array){
  const quads:number[]=[],order=new Int32Array(limit),scores=new Float64Array(limit)
  const planes=new Float64Array(limit*5*4),plane=new Plane(),bounds=new Box3()
  const frustum=new Frustum(),matrix=new Matrix4(),pose=new Matrix4(),projection=new Matrix4()
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),d=new Vector3(),e=new Vector3(),centre=new Vector3()
  let pass:Pass|undefined
  function rebuild(end:number){
    pass=undefined
    quads.length=0
    // Two complete triangles ABC and ACD. Match their common diagonal
    // exactly and require D and C directly above A and B.
    for(let i=0;i+17<end;i+=9){
      if(p[i+1]!==p[i+4]||p[i+7]!==p[i+16]||p[i+7]-p[i+1]<1||
        p[i]!==p[i+15]||p[i+2]!==p[i+17]||p[i+3]!==p[i+6]||p[i+5]!==p[i+8]||
        p[i]!==p[i+9]||p[i+1]!==p[i+10]||p[i+2]!==p[i+11]||
        p[i+6]!==p[i+12]||p[i+7]!==p[i+13]||p[i+8]!==p[i+14])continue
      if((p[i+3]-p[i])**2+(p[i+5]-p[i+2])**2>=4)quads.push(i)
    }
  }
  function choose(camera:PerspectiveCamera){
    pose.copy(camera.matrixWorldInverse)
    projection.copy(camera.projectionMatrix)
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(projection,pose))
    const m=pose.elements,f=projection.elements,near=f[14]/(f[10]-1)
    e.setFromMatrixPosition(camera.matrixWorld)
    // Prefer broad walls near the horizon. This ranking limits the number
    // of tests only. The five plane tests below decide every exclusion.
    scores.fill(.001)
    let n=0
    for(const i of quads){
      const x=p[i],y=p[i+1],z=p[i+2],X=p[i+3],Y=p[i+7],Z=p[i+5]
      const nx=z-Z,nz=X-x,facing=(e.x-x)*nx+(e.z-z)*nz
      if(facing<=0||facing*facing<4*(nx*nx+nz*nz))continue
      const u=(X+x)*.5-e.x,v=(Y+y)*.5-e.y,w=(Z+z)*.5-e.z
      const q=u*u+v*v+w*w,r=Math.sqrt(q)
      const height=Math.min(Y-e.y,.04*r)-Math.max(y-e.y,-.04*r)
      const score=facing*height/(q*r)
      if(!(score>scores[limit-1]))continue
      const nearest=Math.max(x*m[2]+z*m[10],X*m[2]+Z*m[10])+(m[6]>0?Y:y)*m[6]+m[14]
      if(!(nearest< -near-.5))continue
      bounds.min.set(Math.min(x,X),y,Math.min(z,Z));bounds.max.set(Math.max(x,X),Y,Math.max(z,Z))
      if(!frustum.intersectsBox(bounds))continue
      let j=Math.min(n,limit-1)
      while(j>0&&score>scores[j-1]){scores[j]=scores[j-1];order[j]=order[j-1];j--}
      order[j]=i;scores[j]=score
      if(n<limit)n++
    }
    let offset=0
    function write(x:Vector3,y:Vector3,z:Vector3,edge=false){
      plane.setFromCoplanarPoints(x,y,z)
      if(!edge||plane.distanceToPoint(centre)<0)plane.negate()
      plane.normal.toArray(planes,offset)
      planes[offset+3]=(plane.constant-(edge?0:2))*2
      offset+=4
    }
    for(let j=0;j<n;j++){
      const i=order[j]
      a.fromArray(p,i);b.fromArray(p,i+3);c.fromArray(p,i+6);d.fromArray(p,i+15)
      // Leave a 15 cm border inside all four edges and a 2 m gap in
      // depth. Never depend on a shared edge or a depth tie.
      const s=.15/a.distanceTo(b)
      const dx=(b.x-a.x)*s,dz=(b.z-a.z)*s
      a.set(a.x+dx,a.y+.15,a.z+dz);b.set(b.x-dx,b.y+.15,b.z-dz)
      c.set(b.x,c.y-.15,b.z);d.set(a.x,c.y,a.z)
      centre.addVectors(a,c).multiplyScalar(.5)
      write(a,b,c)
      write(e,a,b,true);write(e,b,c,true);write(e,c,d,true);write(e,d,a,true)
    }
    return {renderer,world,pose,projection,cover:{mask:(1<<n)-1,planes}}
  }
  let attachment:Texture|null|undefined
  return {rebuild,clear(){
    live.delete(eye)
    lastDepth.delete(eye)
    attachment=undefined
  },finish(){
    const active=live.get(eye)
    if(active&&attachment&&renderer.getRenderTarget()?.depthTexture===attachment)
      lastDepth.set(eye,{depth:attachment,pass:active,version:attachment.version,full:fullViewport(renderer,attachment)})
    live.delete(eye)
    attachment=undefined
  },activate(){
    // A reflection can reverse the winding or replace the near plane.
    // Only a standard perspective projection supports this proof.
    const f=eye.projectionMatrix.elements
    if(!(eye instanceof PerspectiveCamera)||!(eye.matrixWorld.determinant()>0)||
      !(f[0]>0&&f[5]>0&&f[10]<=-1&&f[14]<0)||f[11]!==-1||
      f[1]||f[2]||f[3]||f[4]||f[6]||f[7]||f[12]||f[13]||f[15])return
    if(!pass||!pose.equals(eye.matrixWorldInverse)||!projection.equals(eye.projectionMatrix))pass=choose(eye)
    if(pass.cover.mask){
      live.set(eye,pass)
      attachment=renderer.getRenderTarget?.()?.depthTexture
    }
  }}
}

// Room vertices are local to a rotated floor. Pull the active wall
// planes into that floor's coordinates, including the doubled constant
// used by the box test. Reuse them for a replay of the same depth.
const rooms=new WeakMap<Mesh,{pose:Matrix4,source?:Coverage,local:Coverage}>()
export function roomShell(mesh:Mesh){
  rooms.set(mesh,{pose:new Matrix4(),local:{mask:0,planes:new Float64Array(limit*20)}})
}
function roomCover(mesh:Mesh,source:Coverage){
  const row=rooms.get(mesh),m=mesh.matrixWorld,e=m.elements
  if(!row)return
  if(row.source===source&&row.pose.equals(m))return row.local
  // Keep the half-metre bounds margin in metres. A scaled, tilted
  // or projected copy can still draw with its regular frustum.
  if(e[1]||e[3]||e[4]||e[6]||e[7]||e[9]||e[11]||e[5]!==1||e[15]!==1||
    e[0]!==e[10]||e[2]!==-e[8]||!(Math.abs(e[0]*e[0]+e[2]*e[2]-1)<1e-8))return
  const {planes:p,mask}=source,out=row.local.planes
  for(let i=0,end=(32-Math.clz32(mask))*20;i<end;i+=4){
    const x=p[i],y=p[i+1],z=p[i+2]
    out[i]=x*e[0]+z*e[2]
    out[i+1]=y
    out[i+2]=x*e[8]+z*e[10]
    out[i+3]=p[i+3]+2*(x*e[12]+y*e[13]+z*e[14])
  }
  row.source=source
  row.pose.copy(m)
  return row.local={mask,planes:out}
}

export function coverage(renderer:WebGLRenderer,scene:Scene,camera:Camera,mesh:Mesh,material:Material){
  let s=live.get(camera)
  if(s){
    if(s.world!==scene||mesh.material!==material)return
  }else{
    if(material.depthTest||material.depthWrite||material.transparent||Array.isArray(mesh.material))return
    const source=replay.get(scene)
    if(!source||source!==lastDepth.get(camera))return
    s=source.pass
    material=mesh.material
  }
  if(s.renderer===renderer&&material.depthTest&&
    material.depthFunc===LessEqualDepth&&!material.polygonOffset&&!material.stencilWrite&&!material.transparent&&
    s.pose.equals(camera.matrixWorldInverse)&&s.projection.equals(camera.projectionMatrix))
    return mesh.matrixWorld.equals(identity)?s.cover:roomCover(mesh,s.cover)
}

// Keep straddling blocks and reject one only if its entire padded box is
// behind a single wall and inside all four rays through the wall edges.
export function occlusion(boxes:Float32Array,b:number,mask:number,p:Float64Array,terminal=false){
  const cx=boxes[b]+boxes[b+3],cy=boxes[b+1]+boxes[b+4],cz=boxes[b+2]+boxes[b+5]
  const rx=boxes[b+3]-boxes[b],ry=boxes[b+4]-boxes[b+1],rz=boxes[b+5]-boxes[b+2]
  let next=0
  while(mask){
    const bit=mask&-mask,start=(31-Math.clz32(bit))*20
    mask^=bit
    let all=1,none=false
    // The side planes usually rule a wall out before its depth plane.
    for(let i=start+16;i>=start;i-=4){
      const x=p[i],y=p[i+1],z=p[i+2],d=p[i+3]
      const dist=x*cx+y*cy+z*cz+d,half=Math.abs(x)*rx+Math.abs(y)*ry+Math.abs(z)*rz
      if(!(dist>(terminal?half:-half))){none=true;break}
      all&=Number(dist>half)
    }
    if(!none){
      if(all)return -1
      next|=bit
    }
  }
  return next
}

// Test the whole window or shelf against one opaque wall. A changed
// display, replacement buffer or different camera keeps its original draw.
// In particular the glass can be visible in a car's reflection.
const contents=new WeakMap<Object3D,()=>Box3|undefined>()
const part=new Box3(),worldBox=new Box3(),transform=new Matrix4(),limits=new Float32Array(6)
function affine(m:Matrix4){
  const e=m.elements
  return e[3]===0&&e[7]===0&&e[11]===0&&e[15]===1
}

export function rigidContents(mesh:Mesh){
  const {geometry:g,material}=mesh,p=g.attributes.position
  if(Array.isArray(material)||g.morphAttributes.position||'isSkinnedMesh' in mesh||'isBatchedMesh' in mesh||
    !p||p.itemSize!==3||p.normalized||!p.count||p.count>=2048)return
  const interleaved=p instanceof InterleavedBufferAttribute?p:undefined
  const source=interleaved?.data??p,offset=interleaved?.offset,stride=interleaved?.data.stride
  // Avoid materialising a packed attribute just to compute a bound.
  const data=Object.getOwnPropertyDescriptor(source,'array')?.value
  if(!(data instanceof Float32Array)||!('version' in source))return
  const positions=source.version,shape=new Box3(),v=new Vector3()
  for(let i=0;i<p.count;i++)shape.expandByPoint(v.fromBufferAttribute(p,i))
  const batch=mesh instanceof InstancedMesh?mesh:undefined,m=batch?.instanceMatrix
  const count=batch?.count,instances=m?.version,poses=m?.array
  const local=m?new Box3():shape
  if(batch&&m){
    if(!count||count>m.count||batch.morphTexture||m.meshPerAttribute!==1||
      m.itemSize!==16||m.normalized||!(poses instanceof Float32Array))return
    for(let i=0;i<count;i++){
      batch.getMatrixAt(i,transform)
      if(!affine(transform))return
      local.union(part.copy(shape).applyMatrix4(transform))
    }
  }
  contents.set(mesh,()=>mesh.geometry===g&&mesh.material===material&&!g.morphAttributes.position&&
    g.attributes.position===p&&source.version===positions&&source.array===data&&p.itemSize===3&&!p.normalized&&
    (!interleaved||interleaved.data===source&&interleaved.data.stride===stride&&interleaved.offset===offset)&&
    !g.attributes.instanceMatrix&&(!batch||!batch.morphTexture&&batch.count===count&&batch.instanceMatrix===m&&
    m.version===instances&&m.array===poses&&m.meshPerAttribute===1&&m.itemSize===16&&!m.normalized)?local:undefined)
}

export function hiddenContents(r:WebGLRenderer,scene:Scene,c:Camera,o:Object3D,g:BufferGeometry,m:Material){
  const pass=live.get(c)
  return !!pass&&pass.world===scene&&behind(r,pass,c,o,g,m)
}
function behind(r:WebGLRenderer,pass:Pass,c:Camera,o:Object3D,g:BufferGeometry,m:Material){
  const current=contents.get(o)
  if(!current||pass.renderer!==r||(o as Mesh).geometry!==g||(o as Mesh).material!==m||
    !m.depthTest||m.depthFunc!==LessEqualDepth||m.polygonOffset||m.stencilWrite||!affine(o.matrixWorld)||
    !pass.pose.equals(c.matrixWorldInverse)||!pass.projection.equals(c.projectionMatrix))return false
  const local=current()
  if(!local)return false
  worldBox.copy(local).applyMatrix4(o.matrixWorld).expandByScalar(.5)
  worldBox.min.toArray(limits)
  worldBox.max.toArray(limits,3)
  return occlusion(limits,0,pass.cover.mask,pass.cover.planes)===-1
}

// The solar pass fetches the corresponding eye-depth texel. Both draws
// need the full viewport and the same pixel grid for this comparison.
const viewport=new Vector4()
function fullViewport(r:WebGLRenderer,d:Texture){
  const t=r.getRenderTarget(),size=d.image as {width:number,height:number}
  if(!(d instanceof DepthTexture)||d.type!==UnsignedIntType||!t||!r.getCurrentViewport||
    !size.width||!size.height||t.width!==size.width||t.height!==size.height||t.scissorTest||r.getScissorTest?.())return false
  r.getCurrentViewport(viewport)
  return viewport.x===0&&viewport.y===0&&viewport.z===size.width&&viewport.w===size.height
}
const a=new Vector3(),b=new Vector3(),d=new Vector3(),normal=new Vector3(),eye=new Vector3()

// Solar discards only beyond terminal + .5*fwidth(z) + 1.2e-7. A pane
// at a grazing angle may be within the tolerance even behind a wall.
// Bound the actual slope of each projected triangle in window depth.
export function hiddenSolarPane(r:WebGLRenderer,scene:Scene,c:Camera,o:Mesh,g:BufferGeometry,m:Material){
  const frame=replay.get(scene)
  if(!frame?.full||frame!==lastDepth.get(c)||frame.depth.version!==frame.version||
    !m.transparent||'isInstancedMesh' in o||
    (m.precision??r.capabilities?.precision)!=='highp'||'wireframe' in m&&m.wireframe||
    'displacementMap' in m&&m.displacementMap||
    !behind(r,frame.pass,c,o,g,m)||r.getRenderTarget()?.samples!==0||!fullViewport(r,frame.depth))return false
  const {pose,projection,cover}=frame.pass,f=projection.elements
  const {width,height}=frame.depth.image as {width:number,height:number}
  const index=g.index,p=g.attributes.position
  if(!index||index.itemSize!==1||index.normalized||index.count%3||index.count>8192||
    index.array instanceof Uint8Array&&p.count>=255||!Number.isInteger(g.drawRange.start)||
    g.drawRange.start%3||g.groups.length)return false
  // A half-pixel shift along either axis moves the ray at unit depth
  // by the corresponding inverse focal length. Include every MSAA sample.
  const view=c.matrixWorld
  if(!affine(view))return false
  const product=transform.multiplyMatrices(pose,view).elements
  for(let i=0;i<16;i++)if(!(Math.abs(product[i]-identity.elements[i])<1e-7))return false
  a.setFromMatrixColumn(view,0).multiplyScalar(1/(width*f[0]))
  b.setFromMatrixColumn(view,1).multiplyScalar(1/(height*f[5]))
  const step=Math.sqrt(a.lengthSq()+b.lengthSq()+2*Math.abs(a.dot(b)))
  part.copy(worldBox).applyMatrix4(pose)
  const far=-part.min.z
  // A two-metre normal gap covers the wall prime's one-pixel polygon
  // offset (two half-pixel steps). Leave extra margin for rounding.
  if(!(part.max.z<-.5&&far*Math.max(a.length(),b.length())<.8))return false
  transform.multiplyMatrices(projection,pose).multiply(o.matrixWorld)
  let slope=0
  for(let i=0;i<index.count;i+=3){
    a.fromBufferAttribute(p,index.getX(i)).applyMatrix4(transform)
    b.fromBufferAttribute(p,index.getX(i+1)).applyMatrix4(transform).sub(a)
    d.fromBufferAttribute(p,index.getX(i+2)).applyMatrix4(transform).sub(a)
    b.x*=width;b.y*=height;d.x*=width;d.y*=height
    normal.crossVectors(b,d)
    const area=Math.abs(normal.z)
    // Keep slivers under 1/8 px. The coordinates above are in half-pixels.
    const edge=Math.max(Math.hypot(b.x,b.y),Math.hypot(d.x,d.y),Math.hypot(b.x-d.x,b.y-d.y))
    if(!(area>.25*edge))return false
    slope=Math.max(slope,(Math.abs(normal.x)+Math.abs(normal.y))/area)
  }
  // Window depth is A - B/d. Scaling every point toward the eye by
  // this factor covers eight times the shader's half-fwidth for edge
  // rounding, plus a guard for 24-bit depth and polygon offset units.
  const scale=1/(1+far*(4*slope+4e-6)/(-.5*f[14]))
  eye.setFromMatrixPosition(view)
  worldBox.min.lerpVectors(eye,worldBox.min,scale)
  worldBox.max.lerpVectors(eye,worldBox.max,scale)
  worldBox.expandByScalar(Math.max(.5,.15+far*step)-.5*scale)
  worldBox.min.toArray(limits)
  worldBox.max.toArray(limits,3)
  return occlusion(limits,0,cover.mask,cover.planes)===-1
}

import {Box3,Frustum,LessEqualDepth,Matrix4,PerspectiveCamera,Plane,Vector3,
  type Camera,type Material,type Mesh,type Scene,type Texture,type WebGLRenderer} from 'three'

const limit=6
const identity=new Matrix4()
export type Coverage={mask:number,planes:Float64Array}
type Pass={world:Scene,renderer:WebGLRenderer,pose:Matrix4,projection:Matrix4,cover:Coverage}
const live=new WeakMap<Camera,Pass>()
type Frame={depth:Texture,pass:Pass}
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
    scores.fill(.005)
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
      lastDepth.set(eye,{depth:attachment,pass:active})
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
    mesh.matrixWorld.equals(identity)&&s.pose.equals(camera.matrixWorldInverse)&&s.projection.equals(camera.projectionMatrix))return s.cover
}

// Keep straddling blocks and reject one only if its entire padded box is
// behind a single wall and inside all four rays through the wall edges.
export function occlusion(boxes:Float32Array,b:number,mask:number,p:Float64Array){
  const cx=boxes[b]+boxes[b+3],cy=boxes[b+1]+boxes[b+4],cz=boxes[b+2]+boxes[b+5]
  const rx=boxes[b+3]-boxes[b],ry=boxes[b+4]-boxes[b+1],rz=boxes[b+5]-boxes[b+2]
  let next=0
  while(mask){
    const bit=mask&-mask,start=(31-Math.clz32(bit))*20
    mask^=bit
    let all=true,none=false
    for(let i=start;i<start+20;i+=4){
      const x=p[i],y=p[i+1],z=p[i+2],d=p[i+3]
      const dist=x*cx+y*cy+z*cz+d,half=Math.abs(x)*rx+Math.abs(y)*ry+Math.abs(z)*rz
      if(!(dist> -half)){none=true;break}
      if(dist<=half)all=false
    }
    if(!none){
      if(all)return -1
      next|=bit
    }
  }
  return next
}

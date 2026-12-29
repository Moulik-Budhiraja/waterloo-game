import {Box3,Matrix4,Mesh,InstancedMesh,Vector3,type Object3D,type BufferAttribute} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
import type {Terrain} from '../../terrain.ts'
import {liveScene} from '../perception/scene.ts'
import type {Environment} from './index.ts'
import {ground,type Point,type Site} from './local.ts'

export type World={terrain:Terrain,groups:Set<Object3D>,grass:Object3D}
export const worlds=new WeakMap<object,World>()
const cell=(n:number)=>Math.floor(n/4)
const key=(x:number,z:number)=>x*100000+z
type Cover={bounds:Box3,world:Matrix4,cells?:ReturnType<typeof index>}
type Patch=Cover&{geometry:number,position:number,index?:number,instances:number,count:number,seen:number,parts?:Cover[]}

// A single batch of bicycles can span an entire street. Index only the
// instances that could cover the sample, and keep their triangle cells
// when a different instance in the same buffer moves.
function separate(m:InstancedMesh,parts:Cover[]=[]){
  const matrix=new Matrix4(),box=m.geometry.boundingBox!
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix)
    matrix.premultiply(m.matrixWorld)
    const p=parts[i]
    if(p?.world.equals(matrix))continue
    if(p){
      p.world.copy(matrix)
      p.bounds.copy(box).applyMatrix4(matrix)
      p.cells=undefined
    }else parts.push({world:matrix.clone(),bounds:box.clone().applyMatrix4(matrix)})
  }
  parts.length=m.count
  return parts
}

// Neighbouring triangles tend to come from the same strip of street or
// building. Index the bounds of small runs first. Only expand exact height
// tests for cells actually visited, instead of copying the whole terrain.
const identity=new Matrix4()
function index(m:Mesh,matrix:Matrix4){
  const cells=new Map<number,number[]>()
  const g=m.geometry,pos=g.attributes.position,indices=g.index
  const a=new Vector3(),b=new Vector3(),c=new Vector3()
  const glass=+(Array.isArray(m.material)?m.material.every(v=>v.transparent):m.material.transparent)
  const end=Math.min(indices?.count??pos.count,g.drawRange.start+g.drawRange.count)
  const transform=!matrix.equals(identity)
  function vertex(v:Vector3,i:number){
    v.fromBufferAttribute(pos,indices?indices.getX(i):i)
    if(transform)v.applyMatrix4(matrix)
  }
  const stride=32*3,start=g.drawRange.start,runs=Math.max(0,Math.ceil((end-start)/stride))
  const bounds=new Int32Array(4*runs)
  let block=0
  for(let i=start;i<end;i+=stride){
    let x=Infinity,z=Infinity,X=-Infinity,Z=-Infinity
    const stop=Math.min(end,i+stride)
    for(let j=i;j<stop;j++){
      const id=indices?indices.getX(j):j
      if(transform)a.fromBufferAttribute(pos,id).applyMatrix4(matrix)
      const u=transform?a.x:pos.getX(id),v=transform?a.z:pos.getZ(id)
      x=Math.min(x,u);z=Math.min(z,v);X=Math.max(X,u);Z=Math.max(Z,v)
    }
    bounds[block++]=cell(x);bounds[block++]=cell(z)
    bounds[block++]=cell(X);bounds[block++]=cell(Z)
  }
  return {get(x:number,z:number){
    const k=key(x,z),saved=cells.get(k)
    if(saved)return saved
    const row:number[]=[]
    for(let j=0;j<bounds.length;j+=4){
      if(x<bounds[j]||z<bounds[j+1]||x>bounds[j+2]||z>bounds[j+3])continue
      const first=start+j/4*stride,stop=Math.min(first+stride,end)
      for(let i=first;i+2<stop;i+=3){
        vertex(a,i);vertex(b,i+1);vertex(c,i+2)
        if(x<cell(Math.min(a.x,b.x,c.x))||x>cell(Math.max(a.x,b.x,c.x))||
           z<cell(Math.min(a.z,b.z,c.z))||z>cell(Math.max(a.z,b.z,c.z)))continue
        const u=b.x-a.x,v=b.z-a.z,w=c.x-a.x,t=c.z-a.z,det=u*t-v*w
        if(Math.abs(det)<1e-9)continue
        row.push(a.x,a.z,a.y,t/det,-w/det,-v/det,u/det,b.y-a.y,c.y-a.y,glass)
      }
    }
    cells.set(k,row)
    return row
  }}
}
export function roofs(groups:Set<Object3D>,ignore?:Object3D){
  const meshes=new Map<Mesh,Patch>()
  let revision=0,pass=0
  function sync(){
    pass++
    // Only sweep for removals when an old mesh went unseen. A child can
    // also be a root, so count it once even if both traversals visit it.
    let unseen=meshes.size
    for(const root of groups){
      root.updateWorldMatrix(true,true)
      root.traverse(m=>{
        if(m===ignore||!(m instanceof Mesh)||!m.geometry.attributes.position)return
        // Compare numeric versions in place. Most meshes do not move, and
        // serializing every world matrix here generates garbage each tick.
        const geometry=m.geometry.id,position=(m.geometry.attributes.position as BufferAttribute).version
        const index=m.geometry.index?.version,instances=m instanceof InstancedMesh?m.instanceMatrix.version:0
        const count=m instanceof InstancedMesh?m.count:0,old=meshes.get(m)
        if(old&&old.seen!==pass)unseen--
        const sameGeometry=old&&old.geometry===geometry&&old.position===position&&old.index===index
        const sameShape=sameGeometry&&old.instances===instances&&old.count===count
        if(sameShape&&old.world.equals(m.matrixWorld)){
          old.seen=pass
          return
        }
        const source=m instanceof InstancedMesh?m:m.geometry
        if(m instanceof InstancedMesh&&old&&!sameGeometry)m.geometry.computeBoundingBox()
        if(!sameShape||!source.boundingBox)source.computeBoundingBox()
        const parts=sameGeometry&&old.parts&&m instanceof InstancedMesh?separate(m,old.parts):undefined
        meshes.set(m,{bounds:source.boundingBox!.clone().applyMatrix4(m.matrixWorld),
          geometry,position,index,instances,count,parts,world:m.matrixWorld.clone(),seen:pass})
        revision++
      })
    }
    if(unseen)meshes.forEach((p,m)=>{
      if(p.seen!==pass){meshes.delete(m);revision++}
    })
    return revision
  }
  function sample({x,y,z}:Point){
    const d=96/448
    const nearby:ReturnType<typeof index>[]=[]
    function overlaps({min,max}:Box3){
      return max.y>y+.35&&x+d>=min.x&&x-d<=max.x&&z+d>=min.z&&z-d<=max.z
    }
    meshes.forEach((p,m)=>{
      if(!overlaps(p.bounds))return
      if(m instanceof InstancedMesh){
        const parts=p.parts??=separate(m)
        for(const q of parts)if(overlaps(q.bounds))nearby.push(q.cells??=index(m,q.world))
      }else nearby.push(p.cells??=index(m,p.world))
    })
    function hit(x:number,z:number){
      let glass=false
      for(const cells of nearby){
        const row=cells.get(cell(x),cell(z))
        for(let i=0;i<row.length;i+=10){
          const dx=x-row[i],dz=z-row[i+1]
          const u=dx*row[i+3]+dz*row[i+4],v=dx*row[i+5]+dz*row[i+6]
          if(u< -1e-8||v< -1e-8||u+v>1.00000001)continue
          const h=row[i+2]+u*row[i+7]+v*row[i+8]
          if(h<=y+.35)continue
          // Any solid cover blocks the sky, even below a glass layer.
          if(!row[i+9])return 2
          glass=true
        }
      }
      return glass?1:0
    }
    const centre=hit(x,z)
    if(centre)for(const a of [-d,d])for(const b of [-d,d]){
      if(hit(x+a,z)&&hit(x,z+b)&&hit(x+a,z+b))return {exposure:'covered' as const,clearSky:centre===1}
    }
    return {exposure:'open' as const,clearSky:true}
  }
  return {sync,sample,evict(){for(const p of meshes.values()){p.cells=undefined;p.parts=undefined}},stop(){meshes.clear()}}
}
export function roomPoint(p:Point,r?:Room):Point{
  if(!r)return {x:p.x,y:p.y,z:p.z}
  return {x:p.x,y:p.y,z:p.z,surface:'room/'+r.l.b.id+'/'+r.level+'/'+Math.floor(2*p.x)+'/'+Math.floor(2*p.z),enclosure:{exposure:'inside'}}
}
const atlases=new WeakMap<object,ImageData>()
function atlas(ctx:Context,r:Room,p:Point){
  const image=ctx.gfx.lights.maps.get(r.l.b.id+'_'+r.level)?.sampler.value.image
  if(!(image instanceof HTMLImageElement))return 0
  let pixels=atlases.get(image)
  if(!pixels){
    const canvas=document.createElement('canvas')
    canvas.width=image.width;canvas.height=image.height
    const g=canvas.getContext('2d')!
    g.drawImage(image,0,0)
    pixels=g.getImageData(0,0,image.width,image.height)
    atlases.set(image,pixels)
  }
  const [x,z]=r.toRoom([p.x,p.z]),[u,v,U,V]=r.bounds
  const i=Math.floor((x-u)/(U-u)*pixels.width),j=Math.floor((z-v)/(V-v)*pixels.height)
  return (pixels.data[(j*pixels.width+i)*4]??0)/255
}
export function geometry(ctx:Context,w:World){
  const roof=roofs(w.groups,w.grass)
  const hits=(a:Point,b:Point)=>liveScene(ctx,ctx.clock.current()).hits(a,b)
  function site(p:Point,s:Environment):Site{
    for(const base of ctx.rooms.live.values())for(const r of base.layers??[base]){
      if(p.y<r.y-.05||p.y>=r.y+r.h)continue
      if(!r.inside(...r.toRoom([p.x,p.z]))&&p.surface!==roomPoint(p,r).surface)continue
      return {exposure:'inside',surface:roomPoint(p,r).surface,light:atlas(ctx,r,p)}
    }
    const {x,y,z}=p
    if(!w.terrain.tiles.has(Math.floor(x/256)+'_'+Math.floor(z/256)))return {exposure:'unknown'}
    const cover=roof.sample(p)
    const [east,up,south]=s.sun
    const height=ctx.ground.at(x,z)
    const shadow=cover.exposure==='open'&&up>0&&y>=height-.1&&
      hits({...p,y:y+.12},{x:x+east*40,y:y+.12+up*40,z:z+south*40}).some(h=>h.kind!=='clear'&&h.kind!=='open')
    return {...cover,shadow,surface:Math.abs(y-height)<=.65?ground(x,z):undefined,
      light:ctx.gfx.air.illumination(x,z)*ctx.gfx.air.twilight.value}
  }
  return {site,hits,version:roof.sync,evict:roof.evict,stop:roof.stop}
}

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
type Patch={bounds:Box3,cells?:Map<number,number[]>,stamp:string}
function stamp(m:Mesh){
  return [m.geometry.id,(m.geometry.attributes.position as BufferAttribute)?.version,m.geometry.index?.version,
    m instanceof InstancedMesh?m.instanceMatrix.version:0,m instanceof InstancedMesh?m.count:0,...m.matrixWorld.elements].join(',')
}
// Compact world-space triangles per horizontal cell. Build a mesh's cells only
// on its first contact, so distant terrain never needs a second full copy.
function index(m:Mesh){
  const cells=new Map<number,number[]>(),g=m.geometry,pos=g.attributes.position
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),matrix=new Matrix4()
  const glass=+(Array.isArray(m.material)?m.material.every(v=>v.transparent):m.material.transparent)
  const end=Math.min(g.index?.count??pos.count,g.drawRange.start+g.drawRange.count)
  function vertex(v:Vector3,i:number){v.fromBufferAttribute(pos,g.index?g.index.getX(i):i).applyMatrix4(matrix)}
  for(let n=0;n<(m instanceof InstancedMesh?m.count:1);n++){
    if(m instanceof InstancedMesh){m.getMatrixAt(n,matrix);matrix.premultiply(m.matrixWorld)}
    else matrix.copy(m.matrixWorld)
    for(let i=g.drawRange.start;i+2<end;i+=3){
      vertex(a,i);vertex(b,i+1);vertex(c,i+2)
      const u=b.x-a.x,v=b.z-a.z,w=c.x-a.x,t=c.z-a.z,det=u*t-v*w
      if(Math.abs(det)<1e-9)continue
      const X=cell(Math.max(a.x,b.x,c.x)),Z=cell(Math.max(a.z,b.z,c.z))
      for(let x=cell(Math.min(a.x,b.x,c.x));x<=X;x++)for(let z=cell(Math.min(a.z,b.z,c.z));z<=Z;z++){
        const k=key(x,z)
        let list=cells.get(k)
        if(!list)cells.set(k,list=[])
        list.push(a.x,a.z,a.y,t/det,-w/det,-v/det,u/det,b.y-a.y,c.y-a.y,glass)
      }
    }
  }
  return cells
}
export function roofs(groups:Set<Object3D>,ignore?:Object3D){
  const meshes=new Map<Mesh,Patch>()
  // A roof may span several cells. Index its padded bounds so all nine
  // coverage probes still see the same candidate meshes at cell seams.
  const d=96/448
  const bins=new Map<number,Mesh[]>()
  const broad=(n:number)=>Math.floor(n/32)
  let revision=0
  function sync(){
    const prior=revision,seen=new Set<Mesh>()
    for(const root of groups){
      root.updateWorldMatrix(true,true)
      root.traverse(m=>{
        if(m===ignore||!(m instanceof Mesh)||!m.geometry.attributes.position)return
        seen.add(m)
        const id=stamp(m)
        if(meshes.get(m)?.stamp===id)return
        const source=m instanceof InstancedMesh?m:m.geometry
        source.computeBoundingBox()
        meshes.set(m,{bounds:source.boundingBox!.clone().applyMatrix4(m.matrixWorld),stamp:id})
        revision++
      })
    }
    for(const m of meshes.keys())if(!seen.has(m)){meshes.delete(m);revision++}
    if(revision!==prior){
      bins.clear()
      for(const [mesh,{bounds:{min,max}}] of meshes){
        for(let i=broad(min.x-d);i<=broad(max.x+d);i++)for(let j=broad(min.z-d);j<=broad(max.z+d);j++){
          const k=key(i,j),list=bins.get(k)
          if(list)list.push(mesh)
          else bins.set(k,[mesh])
        }
      }
    }
    return revision
  }
  function sample({x,y,z}:Point){
    const nearby:Map<number,number[]>[]=[]
    for(const m of bins.get(key(broad(x),broad(z)))??[]){
      const p=meshes.get(m)!
      const {min,max}=p.bounds
      if(max.y<=y+.35||x+d<min.x||x-d>max.x||z+d<min.z||z-d>max.z)continue
      nearby.push(p.cells??=index(m))
    }
    function hit(x:number,z:number){
      let top=-Infinity,opaque=false
      for(const cells of nearby){
        const row=cells.get(key(cell(x),cell(z)))
        if(!row)continue
        for(let i=0;i<row.length;i+=10){
          const dx=x-row[i],dz=z-row[i+1]
          const u=dx*row[i+3]+dz*row[i+4],v=dx*row[i+5]+dz*row[i+6]
          if(u< -1e-8||v< -1e-8||u+v>1.00000001)continue
          const h=row[i+2]+u*row[i+7]+v*row[i+8]
          if(h<=y+.35)continue
          top=Math.max(top,h)
          if(!row[i+9])opaque=true
        }
      }
      return top===-Infinity?0:opaque?2:1
    }
    const centre=hit(x,z)
    if(centre)for(const a of [-d,d])for(const b of [-d,d]){
      if(hit(x+a,z)&&hit(x,z+b)&&hit(x+a,z+b))return {exposure:'covered' as const,clearSky:centre===1}
    }
    return {exposure:'open' as const,clearSky:true}
  }
  return {sync,sample,evict(){for(const p of meshes.values())p.cells=undefined},stop(){meshes.clear();bins.clear()}}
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
  // A line to the sun or a lamp can cross land that is not loaded. No terrain
  // is drawn there, so it blocks nothing until its page arrives.
  const loaded:Context=Object.create(ctx,{ground:{value:Object.create(ctx.ground,{
    at:{value:(x:number,z:number)=>ctx.ground.known(x,z)?ctx.ground.at(x,z):-Infinity}
  })}})
  const hits=(a:Point,b:Point)=>liveScene(loaded,ctx.clock.current()).hits(a,b)
  function site(p:Point):Site{
    for(const base of ctx.rooms.live.values())for(const r of base.layers??[base]){
      if(p.y<r.y-.05||p.y>=r.y+r.h)continue
      if(!r.inside(...r.toRoom([p.x,p.z]))&&p.surface!==roomPoint(p,r).surface)continue
      return {exposure:'inside',surface:roomPoint(p,r).surface,light:atlas(ctx,r,p)}
    }
    const {x,y,z}=p
    if(!w.terrain.tiles.has(Math.floor(x/256)+'_'+Math.floor(z/256)))return {exposure:'unknown'}
    const cover=roof.sample(p)
    const height=ctx.ground.at(x,z)
    return {...cover,surface:Math.abs(y-height)<=.65?ground(x,z):undefined,
      light:ctx.gfx.air.illumination(x,z)*ctx.gfx.air.twilight.value}
  }
  function shadow(p:Point,[east,up,south]:Environment['sun']){
    const {x,y,z}=p
    return up>0&&y>=ctx.ground.at(x,z)-.1&&
      hits({...p,y:y+.12},{x:x+east*40,y:y+.12+up*40,z:z+south*40}).some(h=>h.kind!=='clear'&&h.kind!=='open')
  }
  return {site,shadow,hits,version:roof.sync,evict:roof.evict,stop:roof.stop}
}

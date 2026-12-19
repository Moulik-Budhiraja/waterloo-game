import {Box3,Group,Mesh,MeshStandardMaterial} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {excavation} from '../../excavation.ts'
import {inRing,local} from '../../geo.ts'
import type {Layout} from '../../layout.ts'
import type {Physics,Bounds,Barrier} from '../../physics.ts'
import type {Terrain} from '../../terrain.ts'
import {placement,resolveBungalow} from './placement.ts'
import {finish} from './finish.ts'

const roles=['basement','foundation','main','brick','ceiling','roof','fascia']
const key=placement.municipality+'/'+placement.key,revision=placement.revision

// Only touch cells overlapping this lot. Restore the same stock handles on exit.
function removeOwner(grid:Bounds,l:Layout){
  const removed=new Set<Barrier>()
  for(const [x,z] of l.b.p){
    const cells=grid.grid
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
      const cell=cells.at(x+u*cells.size,z+v*cells.size)
      if(cell)for(let i=cell.length-1;i>=0;i--)if(cell[i].owner===l){
        removed.add(cell[i])
        cell.splice(i,1)
      }
    }
  }
  return ()=>{for(const w of removed){
    const [x,z]=w.a,[a,b]=w.b
    grid.grid.addBox(w,[Math.min(x,a),Math.min(z,b),Math.max(x,a),Math.max(z,b)],w.r+.65)
  }}
}

export class Bungalow {
  static async load(){
    try{
      const {scene}=await new GLTFLoader().loadAsync('/assets/things/house-postwar-bungalow/shell.glb')
      const parts:Mesh[]=[]
      scene.updateMatrixWorld()
      scene.traverse(o=>{
        if(!(o instanceof Mesh))return
        if(!o.geometry.index||!(o.material instanceof MeshStandardMaterial))throw Error('Invalid shell mesh')
        o.geometry.applyMatrix4(o.matrixWorld)
        finish(o.material,o.name)
        parts.push(o)
      })
      if(parts.length!==roles.length||roles.some(name=>!parts.some(o=>o.name===name)))throw Error('Incomplete shell')
      return parts
    }catch(error){return String(error)}
  }
  resource:Mesh[]|string
  phys:Physics
  terrain:Terrain
  constructor(resource:Mesh[]|string,phys:Physics,terrain:Terrain){
    this.resource=resource;this.phys=phys;this.terrain=terrain
  }
  private owner?:Layout
  private undo?:()=>void
  decision?:{event:string,key:string,revision:string,reason?:string}
  description?:ReturnType<typeof resolveBungalow>
  bounds=new Map<string,Box3>()
  counts={parts:0,walls:0,cuts:0}
  missing=false
  bungalowReady(key:string,revision:string){this.decision={event:'ready',key,revision}}
  bungalowFailed(key:string,revision:string,reason:string){this.decision={event:'failed',key,revision,reason}}
  bungalowReleased(key:string,revision:string){this.decision={event:'released',key,revision}}
  owns(l:Layout){return this.owner===l}
  attach(l:Layout,group:Group){
    if(l.b.id!==placement.key)return false
    const {phys,terrain}=this
    const fit=resolveBungalow(placement,l.b,(x,z)=>terrain.ground.at(x,z))
    if(!fit||this.missing||typeof this.resource==='string'){
      this.bungalowFailed(key,revision,!fit?'Changed survey':this.missing?'Missing shell':String(this.resource))
      return false
    }
    const [x,z]=fit.origin,tile=Math.floor(x/256)+'_'+Math.floor(z/256)
    const parts=new Map<string,Box3>()
    try{
      for(const source of this.resource){
        const geometry=source.geometry.clone().translate(x,0,z)
        const mesh=new Mesh(geometry,source.material)
        mesh.name=key+'/'+source.name
        mesh.userData.shell=true
        mesh.castShadow=mesh.receiveShadow=true
        group.add(mesh)
        geometry.computeBoundingBox()
        parts.set(mesh.name,geometry.boundingBox!)
      }
      terrain.setCuts(tile,[excavation(l.b.p)])
    }catch(error){
      for(const o of group.children)if(o instanceof Mesh)o.geometry.dispose()
      group.clear()
      this.bungalowFailed(key,revision,String(error))
      return false
    }
    const restore=removeOwner(phys.walls,l),headers=removeOwner(phys.headers,l)
    for(const e of l.edges){
      for(const [width,base,top] of [[fit.foundation,fit.basement,fit.floor],[fit.wall,fit.floor,fit.plate]]){
        const r=width/2
        phys.walls.line(local(...e.a,e.yaw,0,-r),local(...e.b,e.yaw,0,-r),r,base,top,true,l)
      }
    }
    phys.shellFloor=(a,b,y)=>{
      if(Math.abs(a-x)<8&&Math.abs(b-z)<8&&inRing(a,b,l.b.p))
        return y<fit.floor-.25?fit.basement:fit.floor
    }
    this.undo=()=>{
      terrain.setCuts(tile,[])
      removeOwner(phys.walls,l)
      restore();headers()
      phys.shellFloor=undefined
    }
    this.owner=l;this.description=fit;this.bounds=parts
    this.counts={parts:parts.size,walls:l.edges.length*2,cuts:1}
    return true
  }
  committed(l:Layout){if(this.owns(l))this.bungalowReady(key,revision)}
  release(l:Layout){
    if(!this.owns(l))return
    this.undo?.()
    this.undo=undefined;this.owner=undefined;this.description=undefined
    this.bounds.clear();this.counts={parts:0,walls:0,cuts:0}
    this.bungalowReleased(key,revision)
  }
}

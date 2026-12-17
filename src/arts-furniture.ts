import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {PAINT,STEEL,WOOD,PLASTER} from './mesh.ts'
import {local,type Pt} from './geo.ts'
import {porterPoint,porterYaw} from './porter-plan.ts'
import {pride} from './arts-quad.ts'
import {benches} from './tatham-court.ts'
import type {Barrier} from './physics.ts'
import type {CampusProps} from './site.ts'

// Timber and cast aluminium benches and tables beside the Pride path, from
// tools/campus-bench.py. Positions were read off the spring 2026 and 2025
// aerials in the path's own frame: u across, v along from its north end.
// The 2019 roof photograph gives the finishes and the benches with backs.
// Sources and measurements: tools/world/findings/model-campus-bench/README.md.
export const asset='campus-bench.glb'
export type Model='Backless'|'Backed'|'Table'
export type Finish='yellow'|'silver'
export const size={
  Backless:{w:2.413,d:.584,h:.457},
  Backed:{w:2.413,d:.61,h:.838},
  Table:{w:2.413,d:.889,h:.737}
} as const
// The two outer sitters keep their feet clear of the legs, which stand
// .81 m either side of centre.
export const places=[-.6,0,.6]
const colours:Record<Finish,T.Color>={yellow:new T.Color(0xf2c80f),silver:new T.Color(0xb9bdbf)}
export const spacing=.85 // bench centre to table centre
// [model, finish, u, v, direction the sitter faces across the path]
export type Placed=readonly [Model,Finish,number,number,1|-1]
const set=(u:number,v:number):Placed[]=>[
  ['Table','yellow',u,v,1],['Backless','yellow',u-spacing,v,1],['Backless','yellow',u+spacing,v,-1]]
export const furniture:Placed[]=[
  ['Backed','yellow',-1.63,1.9,1],
  ...set(-2.45,5.4),...set(-2.45,7.84),...set(-2.45,11.6),
  ['Backed','yellow',-3.05,14.5,1],
  ...set(-2.45,17.35),
  ...set(2.45,2.6),...set(2.45,6.65),...set(2.45,11.35),...set(2.45,13.79),
  ['Backless','yellow',1.62,17.4,-1],['Backless','yellow',1.62,19.84,-1],
  ['Backless','silver',5.3,6.6,1],['Backed','silver',5.3,9.04,1],['Backless','silver',5.3,11.48,1],
  ['Backed','silver',5.3,16.2,1]
]
// Mapped benches that the measurements replace. The first marks the paved
// walk, where the 2025 and 2026 aerials show bare pavers. The second is the
// concrete wedge seat. The last two stand for the pair on the strip by Tatham
// Centre: the 2025 and 2026 aerials show bare lawn and path at both points.
const replaced:Pt[]=[[19.2,25.57],[25.33,20.06],[96.42,115.79],[98.81,114.5]]
export function superseded(x:number,z:number,type:string){
  if(type!=='bench')return false
  if(replaced.some(([a,b])=>a===x&&b===z))return true
  return furniture.some(f=>{const [a,b]=plot(f[2],f[3]);return Math.hypot(a-x,b-z)<2.1})
}
export const plot=(u:number,v:number)=>porterPoint(...local(...pride.p,pride.a,u,v))
const across=porterYaw+pride.a

export type Furnishing={id:number,model:Model,finish:Finish,x:number,y:number,z:number,yaw:number,matrix:T.Matrix4,
  present:boolean,timber:boolean,barriers:Barrier[],seats:{x:number,y:number,z:number}[]}
type Pool={mesh:T.InstancedMesh,count:number}
const near=24,range=190
const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3()

export class ArtsFurniture{
  group=new T.Group()
  items:Furnishing[]=[]
  private pools=new Map<string,Pool>()
  private parts=new Map<string,T.BufferGeometry>()
  private last=[Infinity,Infinity]
  private dirty=true
  private site:CampusProps
  private material:T.Material
  constructor(site:CampusProps,material:T.Material){
    this.site=site;this.material=material
    for(const [model,finish,u,v,face] of furniture){
      const beside=furniture.some(q=>q[0]==='Table'&&q[3]===v&&Math.abs(q[2]-u)<1)
      this.place(model,finish,...plot(u,v),across+face*Math.PI/2,beside)
    }
    for(const [model,x,z,yaw] of benches)this.place(model,'yellow',x,z,yaw)
  }
  private place(model:Model,finish:Finish,x:number,z:number,yaw:number,beside=false){
    const {physics:phy,plan}=this.site,{w,d,h}=size[model]
    // Stand on the mean slope under the legs.
    const at=(a:number,b:number)=>plan.terrain.at(...local(x,z,yaw,a,b))
    const l=at(-.81,0),r=at(.81,0),b=at(0,-.2),f=at(0,.2),y=(l+r+b+f)/4
    X.set(Math.cos(yaw)*1.62,r-l,-Math.sin(yaw)*1.62).normalize()
    Z.set(Math.sin(yaw)*.4,f-b,Math.cos(yaw)*.4).normalize()
    Y.crossVectors(Z,X).normalize();Z.crossVectors(X,Y)
    const matrix=new T.Matrix4().makeBasis(X,Y,Z).setPosition(x,y,z)
    const item:Furnishing={id:this.items.length,model,finish,x,y,z,yaw,matrix,present:true,timber:true,barriers:[],seats:[]}
    item.barriers=phy.outdoor.box(x,z,w,d,yaw,y-.1,h+.1,false)
    // Sitters wear a backpack and rest their hands in front. They sit forward
    // of a backrest for the pack, and back from a table edge for the hands.
    if(model!=='Table')for(const k of places){
      const [a,c]=local(x,z,yaw,k,model==='Backed'?.165:beside?-.125:0)
      item.seats.push(this.site.seat(a,y+(r-l)/1.62*k,c,yaw))
    }
    this.items.push(item)
  }
  nearest(x:number,z:number,radius=2){
    let best:Furnishing|undefined
    for(const f of this.items){
      const d=Math.hypot(f.x-x,f.z-z)
      if(f.present&&d<radius){best=f;radius=d}
    }
    return best
  }
  // Remove a piece, or strip its boards. Nobody can sit without boards, and
  // a removed piece no longer blocks the way.
  set(id:number,state:{present?:boolean,timber?:boolean}){
    const f=this.items[id]
    if(!f)return false
    Object.assign(f,state)
    const top=f.y+size[f.model].h,sit=f.present&&f.timber
    for(const b of f.barriers)b.top=f.present?top:-Infinity
    f.seats.forEach((s,i)=>{s.y=sit?f.y+(f.matrix.elements[1]/Math.hypot(f.matrix.elements[0],f.matrix.elements[2]))*places[i]:-1e4})
    this.dirty=true
    return true
  }
  // A loose copy in the same place for knocks or breakage. Each mesh carries
  // its finish, Timber or Frame, for impact sound and debris.
  take(id:number){
    const f=this.items[id]
    if(!f?.present||!this.parts.size)return
    const copy=new T.Group()
    for(const finish of ['Timber','Frame']){
      if(finish==='Timber'&&!f.timber)continue
      const geometry=this.parts.get(f.model+finish+(finish==='Frame'?f.finish:''))!.clone()
      if(finish==='Frame'){
        const c=geometry.attributes.color,k=colours[f.finish]
        for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*k.r,c.getY(i)*k.g,c.getZ(i)*k.b)
      }
      const mesh=new T.Mesh(geometry,this.material)
      mesh.userData.finish=finish;mesh.castShadow=mesh.receiveShadow=true
      copy.add(mesh)
    }
    f.matrix.decompose(copy.position,copy.quaternion,copy.scale)
    this.set(id,{present:false})
    return copy
  }
  async load(url='/assets/'+asset){this.adopt((await new GLTFLoader().loadAsync(url)).scene)}
  adopt(scene:T.Object3D){
    scene.updateMatrixWorld(true)
    for(const model of Object.keys(size) as Model[])for(const far of ['','Far']){
      const timber=scene.getObjectByName(model+'Timber'+far),frame=scene.getObjectByName(model+'Frame'+far)
      if(!timber||!frame)throw Error('Missing furniture part '+model+far)
      this.pool(model+'Timber'+far,bake(timber,WOOD))
      for(const finish of ['yellow','silver'] as const)this.pool(model+'Frame'+finish+far,bake(frame,finish==='silver'?STEEL:PAINT))
    }
    this.dirty=true
  }
  private pool(name:string,geometry:T.BufferGeometry){
    this.parts.set(name,geometry)
    const most=Math.max(1,this.items.filter(f=>name.startsWith(f.model+'Timber')||name.startsWith(f.model+'Frame'+f.finish)).length)
    const mesh=new T.InstancedMesh(geometry,this.material,most)
    mesh.name='Arts '+name;mesh.count=0;mesh.visible=false
    mesh.castShadow=mesh.receiveShadow=true
    this.pools.set(name,{mesh,count:0});this.group.add(mesh)
  }
  private put(name:string,matrix:T.Matrix4,colour?:T.Color){
    const pool=this.pools.get(name)!
    pool.mesh.setMatrixAt(pool.count,matrix)
    if(colour)pool.mesh.setColorAt(pool.count,colour)
    pool.count++
  }
  update(x:number,z:number){
    if(!this.pools.size||!this.dirty&&Math.hypot(x-this.last[0],z-this.last[1])<.75)return
    this.last=[x,z];this.dirty=false
    for(const p of this.pools.values())p.count=0
    for(const f of this.items){
      const d=Math.hypot(f.x-x,f.z-z)
      if(!f.present||d>range)continue
      const far=d<near?'':'Far'
      if(f.timber)this.put(f.model+'Timber'+far,f.matrix)
      this.put(f.model+'Frame'+f.finish+far,f.matrix,colours[f.finish])
    }
    for(const {mesh,count} of this.pools.values()){
      mesh.count=count;mesh.visible=count>0
      if(!count)continue
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
      mesh.computeBoundingSphere()
    }
  }
}
// Weathered boards in the photographs are pewter grey, not stained brown.
const tones:Record<string,[number,number,number]>={Timber:[.46,.435,.4],Frame:[1,1,1],Bolt:[.62,.62,.6],Pad:[.03,.03,.032]}
function bake(root:T.Object3D,surface:number){
  const parts:T.BufferGeometry[]=[]
  root.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    const g=new T.BufferGeometry(),source=o.geometry as T.BufferGeometry,n=source.attributes.position.count
    for(const k of ['position','normal','uv'])g.setAttribute(k,source.attributes[k].clone())
    g.setIndex(source.index!.clone())
    const tone=tones[o.material.name]??[1,1,1],colors=new Float32Array(n*3)
    for(let i=0;i<n;i++)colors.set(tone,i*3)
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    g.setAttribute('surface',new T.BufferAttribute(new Uint8Array(n).fill(o.material.name==='Pad'?PLASTER:surface),1))
    parts.push(g.applyMatrix4(o.matrixWorld))
  })
  return parts.length>1?mergeGeometries(parts):parts[0]
}

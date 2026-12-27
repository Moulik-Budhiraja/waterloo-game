import {boards} from './things/sit-anywhere/bench.ts'
import {edited} from './things/traversal-markup/bridge.ts'
import * as T from 'three'
import {fixtureInstances} from './fixture-surfaces.ts'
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
// Each cast foot stands on its two long edges. Two thin pads end to end
// close the gap to the concrete along all of it: x of the foot, its width,
// z of the two pads and the length of each.
export const feet={
  Backless:{x:.81,w:.172,z:[-.1015,.1015],d:.203},
  Backed:{x:.81,w:.172,z:[-.1288,.1003],d:.229},
  Table:{x:38*.0254,w:.104,z:[-.167,.167],d:.334}
} as const
export const settle=.004 // most a foot may press into the uneven ground grid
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
  ['Backed','silver',5.3,16.2,1],
  // The court north of the walk. One line of shadow along the single bench
  // in spring 2025 means no back. Yellow is inferred.
  ...set(2.4,-6.53),['Backless','yellow',-1.14,-8.81,1]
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
// Two people across the table in the north court, at its south end.
export const courtDiners=([1,-1] as const).map(face=>{
  const [,,u,v]=furniture.find(f=>f[0]==='Backless'&&f[3]===-6.53&&f[4]===face)!,yaw=across+face*Math.PI/2
  const [x,z]=local(...plot(u,v),yaw,-face*places[2],-.125)
  return {x,z,a:yaw+Math.PI}
})

// A piece elsewhere on campus: its place, whether it is a bench drawn up to a
// table, and the top of any slab above the terrain.
export type Piece=readonly [Model,Finish,x:number,z:number,yaw:number,beside:boolean,slab:number]
export type Furnishing={id:number,model:Model,finish:Finish,x:number,y:number,z:number,yaw:number,matrix:T.Matrix4,pads:T.Matrix4[],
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
  private bound=false
  bindDetail(value:boolean){
    if(this.bound!==value){this.bound=value;this.dirty=true}
    this.update(this.last[0],this.last[1])
    return this.pools
  }
  private site:CampusProps
  private material:T.Material
  constructor(site:CampusProps,material:T.Material,pieces?:readonly Piece[]){
    this.site=site;this.material=material
    if(pieces){
      for(const p of pieces)this.place(...p)
      return
    }
    for(const [model,finish,u,v,face] of furniture){
      const beside=furniture.some(q=>q[0]==='Table'&&q[3]===v&&Math.abs(q[2]-u)<1)
      this.place(model,finish,...plot(u,v),across+face*Math.PI/2,beside)
    }
    for(const [model,x,z,yaw] of benches)this.place(model,'yellow',x,z,yaw)
  }
  private place(model:Model,finish:Finish,x:number,z:number,yaw:number,beside=false,slab=0){
    const {physics:phy,plan}=this.site,{w,d,h}=size[model]
    const ground=(x:number,z:number)=>plan.terrain.at(x,z)+slab
    const foot=feet[model]
    // Level the piece on the plane that best fits the ground under its pads,
    // then settle it between the high and low ground along its feet.
    const at=(a:number,b:number)=>ground(...local(x,z,yaw,a,b))
    const under:[number,number,number][]=[]
    for(const s of [-1,1])for(const c of foot.z)for(const i of [-1,1])for(const j of [-1,1]){
      const a=s*foot.x+i*foot.w/2,b=c+j*foot.d/2
      under.push([a,b,at(a,b)])
    }
    const mean=(f:(p:[number,number,number])=>number)=>under.reduce((t,p)=>t+f(p),0)/under.length
    const mb=mean(p=>p[1]),mh=mean(p=>p[2])
    const sa=mean(p=>p[0]*(p[2]-mh))/mean(p=>p[0]**2),sb=mean(p=>(p[1]-mb)*(p[2]-mh))/mean(p=>(p[1]-mb)**2)
    X.set(Math.cos(yaw),sa,-Math.sin(yaw)).normalize()
    Z.set(Math.sin(yaw),sb,Math.cos(yaw)).normalize()
    Y.crossVectors(Z,X).normalize();Z.crossVectors(X,Y)
    const matrix=new T.Matrix4().makeBasis(X,Y,Z).setPosition(x,0,z),v3=new T.Vector3()
    let high=-Infinity,low=Infinity
    for(const s of [-1,1])for(const i of [-1,1])for(let k=0;k<=8;k++){
      v3.set(s*foot.x+i*foot.w/2,0,foot.z[0]-foot.d/2+(foot.z[1]-foot.z[0]+foot.d)*k/8).applyMatrix4(matrix)
      const gap=ground(v3.x,v3.z)-v3.y
      high=Math.max(high,gap);low=Math.min(low,gap)
    }
    const y=Math.max((high+low)/2,high-settle)+.0005
    matrix.setPosition(x,y,z)
    const pads=[-1,1].flatMap(s=>foot.z.map(c=>{
      // Top just inside the casting, underside just below the lowest ground.
      let h=0
      for(const i of [-1,0,1])for(let j=-4;j<=4;j++){
        v3.set(s*foot.x+i*foot.w/2,0,c+j*foot.d/8).applyMatrix4(matrix)
        h=Math.max(h,v3.y-ground(v3.x,v3.z))
      }
      const lift=.0015;h+=lift+.001
      v3.set(s*foot.x,0,c).applyMatrix4(matrix)
      return new T.Matrix4().makeBasis(X.clone().multiplyScalar(foot.w-.006),new T.Vector3(0,h,0),Z.clone().multiplyScalar(foot.d)).setPosition(v3.x,v3.y+lift-h,v3.z)
    }))
    const item:Furnishing={id:this.items.length,model,finish,x,y,z,yaw,matrix,pads,present:true,timber:true,barriers:[],seats:[]}
    item.barriers=phy.outdoor.box(x,z,w,d,yaw,y-.1,h+.1,false)
    // Sitters wear a backpack and rest their hands in front. They sit forward
    // of a backrest for the pack, and back from a table edge for the hands.
    if(model!=='Table')for(const k of places){
      const [a,c]=local(x,z,yaw,k,model==='Backed'?.165:beside?-.125:0)
      const seat=this.site.seat(a,y+X.y/Math.hypot(X.x,X.z)*k,c,yaw)
      item.seats.push(seat)
      if(!beside)boards.set(seat,()=>{
        const hip=this.surface(item.id,k,model==='Backed'?.165:0)
        // Only the front of the full-height walking proxy is empty above
        // the timber. The rear rail, sides and every other piece remain solid.
        const terminal=model==='Backed'?item.barriers.find(({a,b})=>
          [a,b].every(([u,v])=>(u-x)*Math.sin(yaw)+(v-z)*Math.cos(yaw)>d/2-.001)):undefined
        if(hip)return {hip,terminal,timber:true,lip:d/2-(model==='Backed'?.165:0)}
      })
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
  // A point on the boards of a table or seat, for books, food or a hand. u runs
  // along the boards and v across them.
  surface(id:number,u=0,v=0){
    const f=this.items[id]
    if(!f?.present||!f.timber)return
    const {w,d}=size[f.model],h=f.model==='Table'?size.Table.h:size.Backless.h
    if(Math.abs(u)>w/2||Math.abs(v)>d/2)return
    return new T.Vector3(u,h,v).applyMatrix4(f.matrix)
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
    edited(f)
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
  async load(url='/assets/'+asset){
    const {scene}=await new GLTFLoader().loadAsync(url)
    this.adopt(scene)
    return scene
  }
  adopt(scene:T.Object3D){
    scene.updateMatrixWorld(true)
    for(const model of Object.keys(size) as Model[])for(const far of ['','Far']){
      const timber=scene.getObjectByName(model+'Timber'+far),frame=scene.getObjectByName(model+'Frame'+far)
      if(!timber||!frame)throw Error('Missing furniture part '+model+far)
      this.pool(model+'Timber'+far,bake(timber,WOOD))
      for(const finish of ['yellow','silver'] as const)this.pool(model+'Frame'+finish+far,bake(frame,finish==='silver'?STEEL:PAINT))
    }
    this.pool('Pads',padShape())
    this.dirty=true
  }
  private pool(name:string,geometry:T.BufferGeometry){
    this.parts.set(name,geometry)
    const most=Math.max(1,this.items.filter(f=>name.startsWith(f.model+'Timber')||name.startsWith(f.model+'Frame'+f.finish)).length)
    const mesh=fixtureInstances(geometry,this.material,name==='Pads'?this.items.length*4:most)
    mesh.name='Arts '+name;mesh.count=0;mesh.visible=false
    mesh.castShadow=name!=='Pads';mesh.receiveShadow=true
    this.pools.set(name,{mesh,count:0});this.group.add(mesh)
  }
  private put(name:string,matrix:T.Matrix4,colour?:T.Color){
    const pool=this.pools.get(name)!
    pool.mesh.setMatrixAt(pool.count,matrix)
    if(colour){
      pool.mesh.setColorAt(pool.count,colour)
      pool.mesh.instanceColor!.needsUpdate=true
    }
    pool.count++
  }
  update(x:number,z:number){
    if(!this.pools.size||!this.dirty&&(this.bound||Math.hypot(x-this.last[0],z-this.last[1])<.75))return
    this.last=[x,z];this.dirty=false
    for(const p of this.pools.values())p.count=0
    for(const f of this.items){
      const d=Math.hypot(f.x-x,f.z-z)
      if(!f.present||!this.bound&&d>range)continue
      const far=this.bound||d<near?'':'Far'
      if(f.timber)this.put(f.model+'Timber'+far,f.matrix)
      this.put(f.model+'Frame'+f.finish+far,f.matrix,colours[f.finish])
      for(const m of f.pads)this.put('Pads',m)
    }
    for(const {mesh,count} of this.pools.values()){
      mesh.count=count;mesh.visible=count>0
      if(!count)continue
      mesh.instanceMatrix.needsUpdate=true
      mesh.computeBoundingSphere()
    }
  }
}
// Weathered boards in the photographs are pewter grey, not stained brown.
const tones:Record<string,[number,number,number]>={Timber:[.46,.435,.4],Frame:[1,1,1],Bolt:[.62,.62,.6]}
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
    g.setAttribute('surface',new T.BufferAttribute(new Uint8Array(n).fill(surface),1))
    parts.push(g.applyMatrix4(o.matrixWorld))
  })
  return parts.length>1?mergeGeometries(parts):parts[0]
}
// One metre cube without its hidden underside, standing on y=0.
function padShape(){
  const g=new T.BoxGeometry(1,1,1).translate(0,.5,0),n=g.attributes.position.count
  const index=[...g.index!.array];index.splice(18,6) // -y face
  g.setIndex(index);g.clearGroups()
  g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(.1),3))
  g.setAttribute('surface',new T.BufferAttribute(new Uint8Array(n).fill(PLASTER),1))
  return g
}

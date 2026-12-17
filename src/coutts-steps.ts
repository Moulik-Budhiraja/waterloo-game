import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {PLASTER,STEEL} from './mesh.ts'
import {couttsLocal,couttsWorld,couttsYaw} from './coutts-plan.ts'
import type {Grade} from './height.ts'
import type {Barrier} from './physics.ts'
import type {CampusProps} from './site.ts'

// Path 1 East drops from the upper entrance to the Engineering 2 court in three
// short flights, from tools/coutts-steps.py. Plan positions come from the
// city's spring 2026 and August 2023 aerials. Riser heights are estimates.
// See tools/world/findings/sector-1_0-model/README.md.
export const stepsAsset='coutts-steps.glb'
export const riser=.1675,high=4.9
// Plan coordinates of J.R. Coutts. First nosing, last nosing, risers
export const flights=[[-4.63,-2.83,7],[-1.37,.47,7],[1.93,3.47,6]] as const
export const head=-6.05,toe=3.8,lift=.015
export const middle=24.725,half=2.475,cheek=.28
export const railings=[26.2,22.11] as const // lawn side, building side
export const railEnds=[-4.95,3.74] as const,railHeight=.95
const edge=half+cheek
type Knot=readonly [number,number]
const follow=(line:readonly Knot[],u:number)=>{
  let i=1
  while(i<line.length-1&&u>line[i][0])i++
  const [a,h]=line[i-1],[b,k]=line[i],t=Math.max(0,Math.min(1,(u-a)/(b-a)))
  return h+(k-h)*t
}
export const landings=flights.reduce<number[]>((h,[,,n])=>[...h,h.at(-1)!-riser*n],[high])
export const low=landings.at(-1)!
// Feet pass through the middle of every tread and stay level on the landings.
const walk:Knot[]=[[head,high]]
// The earth stays under the inner corner of each tread,
const under:Knot[]=[[head,high-.003],[head+.3,high-.1]]
// and just below the cheeks at each side.
const beside:Knot[]=[[head,high-.003],[head+.3,high-.05]]
flights.forEach(([a,b,n],i)=>{
  const p=(b-a)/(n-1),h=landings[i],k=landings[i+1]
  walk.push([a-p/2,h],[b+p/2,k])
  under.push([a-.35,h-.1],[a,h-riser-.06],[b,k-.06])
  beside.push([a,h-.05],[b-p,k+riser-.05],[b,k-.05])
})
walk.push([toe,low])
under.push([toe-.12,low-.06],[toe-.03,low])
beside.push([toe-.12,low-.05],[toe-.03,low])
export function couttsTread(x:number,z:number){
  if(x<104||x>122||z<-16||z>0)return
  const [u,v]=couttsLocal(x,z)
  if(u<head||u>toe||Math.abs(v-middle)>edge)return
  return follow(walk,u)
}
// No blades of grass on the concrete
export const onCouttsSteps=(x:number,z:number)=>{
  if(x<103||x>123||z<-17||z>1)return false
  const [u,v]=couttsLocal(x,z)
  return u>head-.15&&u<toe+.15&&Math.abs(v-middle)<edge+.15
}
const ease=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
const fade=2.4,reach=[-8,9] as const
const ring=[[reach[0],-1],[reach[1],-1],[reach[1],1],[reach[0],1]].map(([u,s])=>couttsWorld(u,middle+s*(edge+fade)))
export const stepsGrade:Grade={
  box:[Math.min(...ring.map(p=>p[0])),Math.min(...ring.map(p=>p[1])),Math.max(...ring.map(p=>p[0])),Math.max(...ring.map(p=>p[1]))],
  at(x,z,y){
    const [u,v]=couttsLocal(x,z),off=Math.abs(v-middle)-edge
    if(u<=reach[0]||u>=reach[1]||off>=fade)return y
    const w=(1-ease(off/fade))*ease((u-reach[0])/(head-reach[0]))*(1-ease((u-4.4)/(reach[1]-4.4)))
    const side=follow(beside,u)
    // The change of level is buried in the cheek.
    const ground=off<0?side+(follow(under,u)-side)*ease((-off-.05)/.15):side
    return y+(ground-y)*w
  },
  fine(x,z){
    const [u,v]=couttsLocal(x,z)
    return u>head-1.4&&u<toe+1.4&&Math.abs(v-middle)<edge+1.4?20:4
  }
}
const finish:Record<string,number>={Concrete:PLASTER,'Traffic paint':PLASTER,'Dark steel':STEEL}
// One draw. Each vertex keeps its finish for the campus shader.
function merged(model:T.Object3D){
  const out:Record<string,number[]>={position:[],normal:[],color:[],uv:[],surface:[]},index:number[]=[]
  model.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    const g=o.geometry as T.BufferGeometry,start=out.surface.length,kind=finish[(o.material as T.Material).name]
    if(kind===undefined)throw Error('Unknown stair finish '+(o.material as T.Material).name)
    for(let i=0;i<g.attributes.position.count;i++){
      for(const name of ['position','normal','color'] as const){
        const a=g.attributes[name]
        out[name].push(a.getX(i),a.getY(i),a.getZ(i))
      }
      out.uv.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));out.surface.push(kind)
    }
    for(const i of g.index!.array)index.push(start+i)
  })
  const g=new T.BufferGeometry()
  for(const [name,values] of Object.entries(out))g.setAttribute(name,name==='surface'?
    new T.Uint8BufferAttribute(values,1):new T.Float32BufferAttribute(values,name==='uv'?2:3))
  return g.setIndex(index)
}
export const stepsAt=couttsWorld(flights[0][0],middle)
const near=34,far=240
export class CouttsSteps{
  group=new T.Group()
  rails:Barrier[]=[]
  private parts:{mesh:T.Mesh,distant:boolean}[]=[]
  private material:T.Material
  constructor(site:CampusProps,material:T.Material){
    this.material=material
    this.group.position.set(stepsAt[0],high,stepsAt[1]);this.group.rotation.y=couttsYaw
    // Short lengths, so each blocks only at the height it stands.
    const [a,b]=railEnds,n=12
    for(const v of railings)for(let i=0;i<n;i++){
      const u=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n
      this.rails.push(site.physics.outdoor.line(couttsWorld(u,v),couttsWorld(q,v),.03,follow(walk,q)-.1,follow(walk,u)+railHeight+.1,false))
    }
  }
  async load(url='/assets/'+stepsAsset){this.adopt((await new GLTFLoader().loadAsync(url)).scene)}
  adopt(scene:T.Object3D){
    for(const name of ['Stair','Rail'])for(const distant of [false,true]){
      const model=scene.getObjectByName(name+(distant?'_far':''))
      if(!model)throw Error('Missing '+name)
      const mesh=new T.Mesh(merged(model),this.material)
      mesh.name='Coutts '+name.toLowerCase()+(distant?' far':'')
      mesh.castShadow=mesh.receiveShadow=true;mesh.visible=false
      this.parts.push({mesh,distant});this.group.add(mesh)
    }
  }
  update(x:number,z:number){
    const d=Math.hypot(x-stepsAt[0],z-stepsAt[1])
    for(const p of this.parts)p.mesh.visible=d<far&&(d>=near)===p.distant
  }
}

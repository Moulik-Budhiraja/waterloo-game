import type {Sample} from './things/environment-state/local.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {local,random} from './geo.ts'
import {reach} from './gestures.ts'
import {URL_BASE} from './graphics.ts'
import {Person} from './people.ts'
import type {Physics,Walker} from './physics.ts'
import type {CampusProps} from './site.ts'
import type {Conditions} from './weather.ts'

export const yards=[
  {home:219955608,x:630.84,z:-543.13,wash:false},
  {home:220675430,x:-750.41,z:663.96,wash:false},
  {home:221151708,x:-712.19,z:194.16,wash:false},
  {home:219956324,x:499.71,z:-790.25,wash:false},
  {home:219956329,x:449.003,z:-730.939,wash:true}
]
type Yard=typeof yards[number]

export function choreTime(yard:Yard,c:Conditions){
  if(c.month<4||c.month>10||c.celsius<10||c.rain||c.snow||c.storm||c.sky==='Fog'||c.altitude<10)return false
  const weekend=c.dayOfWeek===0||c.dayOfWeek===6
  const pick=random(yard.home+10000*c.year+100*c.month+c.day)
  if(pick()>(weekend?.8:.4))return false
  const start=(weekend?570:900)+Math.floor(pick()*(weekend?510:210))
  return c.minute>=start&&c.minute<start+(yard.wash?30:40)
}

// Straight passes joined by semicircles. The deck leads the operator.
export function pass(yard:Yard,t:number){
  const r=1.25,half=3+Math.PI*r,d=t*.81%(2*half),s=d%half
  const a=Math.max(0,s-3)/r,sign=d<half?1:-1
  const x=yard.x+sign*(Math.min(s,3)-1.5+r*Math.sin(a))
  const z=yard.z-sign*r*Math.cos(a)
  const heading=-Math.PI/2-a+(sign<0?Math.PI:0)
  const [u,v]=local(x,z,heading,0,1.29)
  return {x,z,heading,u,v}
}

// The Blender file keeps the tread, bolts and grip ridges as separate objects.
// Bake their static transforms once to draw just one mesh per finish.
function batchMower(tool:T.Group){
  const parts=new Map<T.Material,T.BufferGeometry[]>()
  tool.updateMatrixWorld()
  tool.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    const list=parts.get(o.material)??[]
    list.push(o.geometry.clone().applyMatrix4(o.matrixWorld))
    parts.set(o.material,list)
  })
  tool.clear()
  for(const [material,list] of parts)tool.add(new T.Mesh(mergeGeometries(list),material))
}

export class YardLife {
  private actors=new Map<Yard,{actor:Person,tool:T.Group}>()
  private loading=new Set<Yard>()
  private scene:T.Scene
  private models:T.Object3D[]
  private floor:(x:number,z:number)=>number
  private cars:CampusProps['cars']
  washTarget?:()=>CampusProps['cars'][number]|undefined
  private get car(){
    if(this.washTarget)return this.washTarget()
    const yard=yards.find(y=>y.wash)!
    return this.cars.find(c=>c.body===2&&Math.hypot(c.x-yard.x,c.z-yard.z)<.01)
  }
  constructor(scene:T.Scene,phys:Physics,models:T.Object3D[],site:CampusProps){
    this.scene=scene
    this.models=models
    this.floor=(x,z)=>phys.plan.terrain.at(x,z)
    this.cars=site.cars
  }
  private async load(yard:Yard){
    this.loading.add(yard)
    try{
      const {scene:tool}=await new GLTFLoader().loadAsync(URL_BASE+(yard.wash?'carwash':'mower')+'.glb')
      if(!yard.wash)batchMower(tool)
      tool.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true})
      const actor=new Person(this.models[yard.wash?4:0],yard.home).resident(['yard',yard.home,undefined,'office',yard.home])
      actor.group.visible=tool.visible=false
      this.scene.add(actor.group,tool)
      this.actors.set(yard,{actor,tool})
    }catch(error){console.warn('Yard prop unavailable',error)}
  }
  update(p:Pick<Walker,'x'|'z'|'elapsed'>,c:Conditions,reserved=false,sample?:Sample,admit?:(id:number,active:boolean)=>boolean){
    for(const yard of yards){
      const near=Math.hypot(p.x-yard.x,p.z-yard.z)<65
      const car=near&&yard.wash?this.car:undefined
      let active=near&&(!yard.wash||!reserved&&car)&&
        choreTime(yard,sample?{...c,...sample('yard',{x:yard.x,z:yard.z,y:this.floor(yard.x,yard.z)})}:c)
      const pair=this.actors.get(yard)
      if(!pair){
        if(active&&!this.loading.has(yard))void this.load(yard)
        continue
      }
      if(!yard.wash&&admit)active=admit(yard.home,!!active)
      const {actor,tool}=pair
      actor.group.visible=tool.visible=!!active
      if(!active)continue
      const t=p.elapsed+yard.home%17
      const pose=(x:number,z:number,heading:number,moving:number)=>{
        actor.pose({x,z,y:this.floor(x,z),heading,moving,phase:t*5.3,elapsed:t,
          grounded:true,running:0,land:0,vy:0},this.floor)
        actor.bones.Spine.rotation.x-=moving?.12:.24
        actor.bones.Head.rotation.x=-.19
      }
      if(yard.wash&&car){
        const {x,z,a}=car,heading=a-Math.PI/2
        const [u,v]=local(x,z,a,-1.34,0)
        pose(u,v,heading,0)
        const [bx,bz]=local(u,v,heading,-.59,0)
        tool.position.set(bx,this.floor(bx,bz),bz)
        tool.rotation.y=heading
        const pad=tool.getObjectByName('Sponge')!
        const dx=.35+.11*Math.cos(t*3.8),dy=1.19+.075*Math.sin(t*3.8)
        pad.position.set(dx+.59,dy+this.floor(u,v)-tool.position.y,-.59-(dy-1.19)*.32)
        pad.rotation.z=.31*Math.sin(t*3.8)
        reach(actor,true,dx,dy,-.52-(dy-1.19)*.32,1)
      }else{
        const {x,z,u,v,heading}=pass(yard,t)
        pose(u,v,heading,.56)
        tool.position.set(x,this.floor(x,z),z)
        tool.rotation.y=heading
        for(const side of [-1,1])reach(actor,side>0,side*.133,.97+tool.position.y-actor.group.position.y,-.30,1)
      }
    }
  }
}

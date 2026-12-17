import type {Motors} from './motors.ts'
import {Group,Color,Mesh,MeshPhongMaterial,MixOperation,DoubleSide,type Object3D} from 'three'
import {Person} from './people.ts'
import {reach} from './gestures.ts'
import {local,smooth} from './geo.ts'
import {roofs,widths,lengths} from './road-contact.ts'
import type {Traffic,Driver} from './traffic.ts'
import type {Walker,Physics} from './physics.ts'
import type {Connections} from './connections.ts'
import type {Car} from './stalls.ts'

export class Cabins {
  group=new Group()
  private pool=new Map<number,Person[]>()
  pulling?:{driver:Driver,start:number,x:number,z:number,y:number}
  private doors=new Map<number,ReturnType<typeof opening>>()
  showDoor(motors:Motors,time:number){
    for(const d of this.doors.values())d.root.visible=false
    if(!this.pulling)return
    const {driver,start}=this.pulling
    let d=this.doors.get(driver.body)
    if(!d){
      d=opening(driver,motors)
      this.doors.set(driver.body,d)
      motors.group.add(d.root)
    }
    const age=time-start
    d.root.matrix.copy(driver.matrix);d.root.matrixWorldNeedsUpdate=true
    d.root.visible=true;d.paint.setHex(driver.coat)
    d.hinge.rotation.y=-1.14*smooth(.04,.34,age)*smooth(1,.81,age)
    return driver
  }
  models:Object3D[]
  constructor(street:Object3D[],student:Object3D){
    this.models=[...street,student]
  }
  nearby(traffic:Traffic,p:Walker,phys:Physics){
    if(this.pulling)return
    for(const d of traffic.visible){
      if(d===traffic.handoff||d.velocity>.85||Math.abs(p.y-d.y)>.63||Math.abs(d.x-p.x)>3||Math.abs(d.z-p.z)>3)continue
      const [u,v]=local(0,0,-d.a,p.x-d.x,p.z-d.z)
      if(u>-.87||u< -2.12||Math.abs(v)>1.1)continue
      const [x,z]=local(d.x,d.z,d.a,-1.7,.39)
      if(phys.blocked(x,d.y+.18,z,.32,1.52)||phys.wet(x,z)||Math.abs(phys.height(x,z)-d.y)>.42)continue
      return {driver:d,start:p.elapsed,x,z,y:phys.height(x,z)}
    }
  }
  start(traffic:Traffic,p:Walker,phys:Physics){
    const q=this.nearby(traffic,p,phys)
    if(!q)return
    this.pulling=q
    q.driver.velocity=0;q.driver.stunned=1.5
    p.heading=q.driver.a-Math.PI/2
  }
  update(traffic:Traffic,p:Walker,city:Connections,avatar:Person,mobile:boolean){
    const q=this.pulling
    if(q){
      const t=p.elapsed-q.start,d=q.driver
      if(!traffic.cars.includes(d)||Math.hypot(q.x-p.x,q.z-p.z)>2||city.out)this.pulling=undefined
      else if(t<1){
        const grip=smooth(0,.26,t)*smooth(1,.72,t)
        avatar.bones.Spine.rotation.x-=.35*grip
        for(const r of [true,false])reach(avatar,r,r?.23:-.22,1.18,-.69+.4*smooth(.27,.87,t),grip)
      }else{
        this.pulling=undefined
        const key='driver/'+d.id
        const car:Car={x:d.x,y:d.y,z:d.z,a:d.a,body:d.body,coat:d.coat,matrix:d.matrix,
          parking:{key,half:widths[d.body],len:lengths[d.body],top:roofs[d.body],walls:[]}}
        const drive=city.drive
        drive.map.add(car,d.x,d.z)
        if(drive.enter(car,p,city.cam)){
          traffic.cars.splice(traffic.cars.indexOf(d),1)
          const i=traffic.visible.indexOf(d)
          if(i>=0)traffic.visible.splice(i,1)
          city.state.access(key,false,city.witnesses())
          city.life.product=undefined
          city.crowd.encounters.strike({id:800000+d.id,x:q.x,z:q.z,y:q.y,a:d.a-Math.PI/2,rank:-12,action:'walk'},p.elapsed,false)
          city.crowd.next=0
          city.motors.update(p.x,p.z)
        }else{
          const row=drive.map.at(d.x,d.z)!
          row.splice(row.indexOf(car),1)
        }
      }
    }
    for(const list of this.pool.values())for(const person of list)person.group.visible=false
    const near=traffic.visible.filter(d=>Math.abs(p.x-d.x)<32&&Math.abs(p.z-d.z)<32)
    const dist=(d:Driver)=>(p.x-d.x)**2+(p.z-d.z)**2
    near.sort((a,b)=>dist(a)-dist(b))
    const show=(car:Car,id?:number,t=0)=>{
      const role=id===undefined?this.models.length-1:city.crowd.outfit({id,action:'walk',x:0,y:0,z:0,a:0,rank:0})
      const look=id===undefined?{palette:-1,scale:1,width:1}:city.crowd.appearance(role,id)
      let list=this.pool.get(role)
      if(!list)this.pool.set(role,list=[])
      let person=list.find(v=>!v.group.visible)
      if(!person){
        person=new Person(this.models[role],look.palette)
        this.group.add(person.group);list.push(person)
      }
      if(id!==undefined)person.outfit(look.palette)
      const k=smooth(.27,.83,t),stand=smooth(.56,.97,t)
      const [x,z]=local(car.x,car.z,car.a,-.374-1.326*k,.04+.35*k)
      const y=car.y+(.12+(roofs[car.body]-1.46)*.79)*(1-stand)
      person.group.visible=true
      person.group.scale.setScalar(.83+(look.scale-.83)*stand)
      person.group.scale.x*=look.width
      person.pose({x,y,z,heading:car.a-Math.PI*.5*k,elapsed:p.elapsed,land:0,moving:0,phase:0,running:0,vy:0,grounded:true},()=>y,false,'seated')
      person.bones.Hips.position.y+=.34*stand
      for(const side of ['L','R']){
        person.bones['Thigh'+side].rotation.x*=1-stand
        person.bones['Shin'+side].rotation.x*=1-stand
        person.bones['Foot'+side].rotation.x*=1-stand
      }
      person.bones.Spine.rotation.z=-.34*Math.sin(k*Math.PI)
      for(const right of [true,false])reach(person,right,right?.17:-.17,1.16,-.59,1-k)
      person.footShade.visible=false
    }
    for(const d of near.slice(0,mobile?5:10))show(d,800000+d.id,this.pulling?.driver===d?p.elapsed-this.pulling.start:0)
    if(city.drive.car)show(city.drive.car)
  }
}

// During an extraction, split the same Blender shell and glazing along the
// driver's door reveals. All other vehicles stay in their instanced batches.
function opening(car:Driver,motors:Motors){
  const root=new Group(),hinge=new Group(),k=car.body
  root.matrixAutoUpdate=false
  hinge.position.set(-widths[k],0,-.92)
  root.add(hinge)
  const belt=[.944,1.089,.972,.917][k]
  const paint=new Color(car.coat)
  for(const leaf of [false,true])for(const glass of [false,true]){
    const geometry=(glass?motors.panes:motors.bins)[k].geometry
    const mat=new MeshPhongMaterial({side:DoubleSide,vertexColors:!glass,transparent:glass,
      opacity:glass?.245:1,depthWrite:!glass,color:glass?0x7190a0:0xffffff,
      envMap:motors.sky.renderTarget.texture,reflectivity:glass?.32:.073,combine:MixOperation})
    mat.customProgramCacheKey=()=>String(leaf)+'/'+glass
    mat.onBeforeCompile=shader=>{
      shader.uniforms.coat={value:paint}
      shader.uniforms.belt={value:belt}
      shader.uniforms.roof={value:roofs[k]-.105}
      shader.vertexShader='varying vec3 panelPos; '+(glass?'':'attribute float _surface; uniform vec3 coat; ')+'\n'+shader.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\npanelPos=position;')
        .replace('#include <color_vertex>','#include <color_vertex>\n'+(glass?'':'if (_surface==1.) vColor.rgb*=coat;'))
      shader.fragmentShader='varying vec3 panelPos; uniform float belt,roof;\n'+shader.fragmentShader
        .replace('#include <clipping_planes_fragment>',`
          vec3 q=panelPos;
          float top=smoothstep(belt,roof,q.y);
          bool door=q.x<-.53 && q.y>.22 && q.y<roof && q.z<.18 && q.z>-.92+.53*top;
          if(${leaf?'!':''}door)discard;
        `)
    }
    const part=new Mesh(geometry,mat)
    if(leaf)part.position.copy(hinge.position).negate()
    ;(leaf?hinge:root).add(part)
  }
  return {root,hinge,paint}
}

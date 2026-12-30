import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Person} from './people.ts'
import {random} from './geo.ts'
import {URL_BASE} from './graphics.ts'
import {alongResidence,residenceAngle} from './west-jerome-residence.ts'
import type {Physics,Walker} from './physics.ts'
import type {Interiors} from './interiors.ts'
import type {Waterloo} from './weather.ts'

type Clock=Pick<Waterloo['value'],'minute'|'dayOfWeek'|'year'|'month'|'day'>
export function partyNight({minute,dayOfWeek,year,month,day}:Clock){
  if(minute>=75&&minute<21*60)return false
  const after=Number(minute<75),night=(dayOfWeek+7-after)%7
  return (night===5||night===6)&&random(Date.UTC(year,month-1,day)/86400000-after)()<.55
}

const half=Math.PI/2
// Along the diagonal residence façade, measured from Ryan Hall.
const sink=[40.371,-4.797+6.946*.198]
const guests=[
  [55,-6.6,-2.0],[56.3,-6.3,.94],[55.6,-7.5,Math.PI],
  [50,-6.6,-half],[51.3,-6.6,half]
]
const floor=()=>0

export class HomeLife {
  private root=new T.Group()
  private dishes=new T.Group()
  private plate?:T.Object3D
  private sponge?:T.Object3D
  private loading=false
  private generation=0
  private people:Person[]=[]
  private models:T.Object3D[]
  private rooms:Interiors

  constructor(scene:T.Scene,_phys:Physics,models:T.Object3D[],rooms:Interiors){
    this.models=models
    this.rooms=rooms
    this.root.name='Ryan and Siegfried Halls'
    this.root.add(this.dishes)
    scene.add(this.root)
  }

  private async load(){
    const generation=++this.generation
    this.loading=true
    try{
      const {scene}=await new GLTFLoader().loadAsync(URL_BASE+'sink.glb')
      if(generation!==this.generation){
        scene.traverse(m=>{if(m instanceof T.Mesh){m.geometry.dispose();for(const mat of [m.material].flat())mat.dispose()}})
        return
      }
      // The community kitchen already has a built-in basin and mixer.
      // Register loose items against its 930.5 mm worktop.
      const items=['Stack_0','Stack_1','Stack_2','Mug','WashPlate','Sponge'].map(k=>scene.getObjectByName(k))
      if(items.some(m=>!m))throw Error('Incomplete dish set')
      this.dishes.add(...items as T.Object3D[])
      this.plate=this.dishes.getObjectByName('WashPlate')
      this.sponge=this.dishes.getObjectByName('Sponge')
    }catch(error){if(generation===this.generation)this.loading=false;console.warn('Could not load kitchen dishes',error)}
  }

  private pose(i:number,x:number,z:number,heading:number,elapsed:number){
    let person=this.people[i]
    if(!person){
      person=this.people[i]=new Person(this.models[i%this.models.length],3+i*3).resident(['residence',JSON.stringify([this.rooms.active!.l.b.id,i]),undefined,'student',this.rooms.active!.l.b.id])
      person.ambient.value=1
      this.root.add(person.group)
    }
    person.group.visible=true
    person.pose({x,y:0,z,heading,elapsed,phase:0,moving:0,running:0,grounded:true,land:0,vy:0},floor,true,i>=4?'talk':'walk')
    return person.bones
  }

  update(p:Walker,time:Clock,admit?:(id:string,active:boolean)=>boolean){
    const room=this.rooms.active
    this.root.visible=false
    if(room?.l.b.ref!=='RSH'||room.level!==1){if(this.loading&&!this.plate){this.generation++;this.loading=false}
      admit?.('RSH',false);return}
    const [x,z]=room.world(...alongResidence(0,0))
    this.root.position.set(x,room.y,z)
    this.root.rotation.y=room.yaw+residenceAngle
    const {x:u,z:v}=this.root.worldToLocal(new T.Vector3(p.x,room.y,p.z))
    const kitchen=Math.hypot(u-sink[0],v-sink[1])<15
    const party=Math.hypot(u-54,v+6)<17&&partyNight(time)
    if(!kitchen||!this.plate||!this.sponge)admit?.('RSH',false)
    if(!kitchen&&!party)return
    this.root.visible=true
    for(const person of this.people)if(person)person.group.visible=false
    this.dishes.visible=kitchen
    if(kitchen&&!this.loading)this.load()
    const t=p.elapsed
    if(kitchen&&this.plate&&this.sponge){
      this.dishes.position.set(sink[0],.0305,sink[1])
      this.dishes.rotation.y=half
      const m=time.minute
      const open=m>=480&&m<510||m>=765&&m<795||m>=1110&&m<1170
      if(admit?admit('RSH',open):open){
        const b=this.pose(0,sink[0]+.68,sink[1],half,t)
        const rub=Math.sin(5*t),lift=.012*Math.sin(2*t)
        b.Spine.rotation.x=.17
        b.Head.rotation.x=-.46
        b.ArmL.rotation.set(.32,0,.215)
        b.ForeL.rotation.set(.61+lift*3,0,.085)
        b.ArmR.rotation.set(.33+.045*Math.cos(5*t),0,-.335+.06*rub)
        b.ForeR.rotation.set(.75+lift*3-.055*Math.cos(5*t),0,-.13)
        this.plate.position.set(-.036,1.022+lift,.212)
        this.sponge.position.set(.015+.031*rub,1.078+lift,.223-.018*Math.cos(5*t))
        this.sponge.rotation.x=Math.PI
      }else{
        this.plate.position.set(.43,.9,.045)
        this.sponge.position.set(.43,.9,.23)
        this.sponge.rotation.x=0
      }
    }
    if(party)guests.forEach(([x,z,a],i)=>{
      const b=this.pose(i+1,x,z,a,t+i*1.74)
      if(i>=3)return
      const beat=t*Math.PI*3.6+i*.55,sway=Math.sin(beat*.5),pulse=Math.cos(beat)
      const bend=.22+.16*pulse
      b.Hips.position.y-=.83*(1-Math.cos(bend))
      b.Hips.rotation.y=.14*sway
      b.Chest.rotation.z=.14*sway
      b.Head.rotation.x=.09*pulse
      for(const side of ['L','R']){
        const s=side==='L'?-1:1
        b['Thigh'+side].rotation.x=bend
        b['Shin'+side].rotation.x=-2*bend
        b['Foot'+side].rotation.x=bend
        b['Arm'+side].rotation.set(.49+s*.21*sway,0,s*(.49+.27*Math.sin(beat*.25+i*s)))
        b['Fore'+side].rotation.x=1.33+s*.33*pulse
      }
    })
  }
}

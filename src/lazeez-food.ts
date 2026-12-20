import * as T from 'three'
import {Batch} from './mesh.ts'
import {lerp,smooth,random} from './geo.ts'
import type {Person} from './people.ts'
import type {Gesture,reach,wrist} from './gestures.ts'

export type ChickenBox='rocks'|'sticks'|'half'
export const sauceLimit=10
export const chickenBox=(kind?:string):kind is ChickenBox=>kind==='rocks'||kind==='sticks'||kind==='half'

type Reach=typeof reach
type Wrist=typeof wrist
const sauce=0xc52917
const carton=0xf0ece1
const chicken=[0xbb7436,0x8d4223,0xc88346,0x9e5f36,0xab713f]
function box(){
  const m=new Batch()
  m.box(0,-.031,0,.195,.008,.138,carton)
  for(const k of [-1,1]){
    m.box(0,-.009,.07*k,.209,.044,.008,carton)
    m.box(.101*k,-.009,0,.009,.044,.145,carton)
    m.box(0,.014,.074*k,.221,.006,.011,0xfff9ea)
    m.box(.105*k,.014,0,.009,.006,.151,0xfff9ea)
    for(let j=-3;j<=3;j++)m.box(j*.025,-.006,.074*k,.009,.029,.003,0xe5decc)
  }
  return m
}

function filling(variant:ChickenBox){
  const m=new Batch(),rand=random(5867)
  for(const k of [-1,1]){
    const rice=variant==='rocks'||variant==='half'&&k===-1
    m.box(k*.048,-.008,0,.094,.031,.134,rice?0xe8d39a:0xd69136)
    if(rice){
      for(let j=0;j<65;j++){
        m.box(k*(.004+rand()*.085),.008,rand()*.124-.062,.008,.005,.003,
          j%4===0?0xc69b4d:0xffedca,0,rand()*3)
      }
    }else{
      for(let j=0;j<15;j++){
        m.box(k*(.015+rand()*.061),.009+rand()*.008,rand()*.089-.045,.009,.008,.068,
          j%3===0?0xd48626:0xf0b557,0,rand()*1.05-.525)
      }
    }
  }
  for(let j=0;j<48;j++){
    const x=(j%8-3.5)*.018+rand()*.003,z=(Math.floor(j/8)-2.5)*.018
    m.box(x,.015+.007*rand(),z,.017+rand()*.014,.014,.013,chicken[j%5],0,-.15+.62*rand())
  }
  // The broad white garlic zigzag goes on before the hot sauce.
  for(let i=0;i<11;i++)m.tube([-.082+i*.015,.029,i%2?.052:-.052],[-.067+i*.015,.029,i%2?-.052:.052],.006,.006,0xfff7df,6)
  return m
}
function bottle(){
  const m=new Batch()
  m.post(0,.043,0,.145,.029,sauce,12,.027)
  m.post(0,.029,0,.018,.022,0xcc3824,12,.029)
  m.post(0,.019,0,.011,.025,0x372b20,12)
  m.post(0,-.016,0,.036,.003,0xe8c8b7,8,.011)
  m.post(0,.079,0,.044,.0295,0xf1d9b2,12)
  m.tube([0,-.015,0],[0,-.039,0],.0024,.0024,sauce,5)
  return m
}
function fork(){
  const m=new Batch()
  m.box(0,0,0,.013,.006,.132,0xf4efe4)
  m.box(0,0,-.061,.025,.006,.023,0xf9f6ed)
  for(let j=0;j<4;j++)m.box(.007*(j-1.5),0,-.085,.003,.004,.027,0xf9f6ed)
  return m
}
const lineZ=(i:number)=>.0105*(i-4.5)
const mouth=new T.Vector3(),grip=new T.Vector3(),tip=new T.Vector3(),angle=new T.Euler()
export class TakeoutBox extends T.Mesh {
  supportHeight?:(actor:Person,x:number,z:number)=>number|undefined
  food:T.Mesh
  sauce:T.Mesh
  pouring:T.Mesh
  bottle:T.Mesh
  fork:T.Mesh
  bite:T.Mesh
  perLine:number
  constructor(variant:ChickenBox){
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.57})
    super(box().geometry(),mat)
    this.name=variant
    this.castShadow=this.receiveShadow=true
    this.food=filling(variant).mesh(mat)
    this.add(this.food)
    const lines=new Batch()
    for(let i=0;i<sauceLimit;i++){
      const z=lineZ(i)
      lines.tube([-.083,.035,z-.004],[.082,.035,z+.004],.0038,.0038,sauce,7)
    }
    this.sauce=lines.mesh(mat)
    this.perLine=lines.indices.length/sauceLimit
    this.food.add(this.sauce)
    const stroke=new Batch()
    stroke.tube([0,0,0],[.165,0,.008],.0038,.0038,sauce,7)
    this.pouring=stroke.mesh(mat)
    this.food.add(this.pouring)
    this.bottle=bottle().mesh(mat)
    this.fork=fork().mesh(mat)
    this.add(this.bottle,this.fork)
    const bite=new Batch()
    bite.box(0,.01,-.079,.031,.02,.022,chicken[2])
    bite.box(.006,.018,-.081,.013,.007,.025,0xffecce)
    this.bite=bite.mesh(mat)
    this.fork.add(this.bite)
  }
  animate(actor:Person,gesture:Gesture|undefined,t:number,seated:boolean,lines:number,portions:number,
          hold:Reach,rotate:Wrist){
    const take=gesture==='collect',spice=gesture==='season',eat=gesture==='eat'
    const up=eat?smooth(.163,.607,t)*(1-smooth(.906,1.376,t)):0
    const k=take?smooth(0,.221,t):1
    const dip=take?smooth(0,.181,t)*(1-smooth(.273,.642,t)):0
    const place=seated?-.282:0
    const left=hold(actor,false,-.191,1.109+place+.039*up+.043*dip,-.369-.169*dip,k)
    this.position.set(left.x+.103,left.y+.042,left.z-.025)
    rotate(actor,false,1.591,-1.053,k)
    const bottom=this.supportHeight?.(actor,this.position.x,this.position.z)
    if(bottom!==undefined)this.position.y=bottom+.035
    const {x,y,z}=this.position
    actor.bones.Head.rotation.x-=.162*up+(spice?.193:0)
    this.scale.setScalar(take?smooth(.118,.325,t):1)
    const fraction=(portions-(eat?smooth(.077,.284,t):0))/4
    this.food.scale.set(.414+.586*fraction,.632+.368*fraction,.63+.37*fraction)
    this.food.visible=fraction>.025
    const pressing=spice?smooth(.145,.608,t):1
    this.sauce.geometry.setDrawRange(0,this.perLine*Math.max(0,lines-(pressing<1?1:0)))
    this.pouring.visible=pressing>0&&pressing<1
    this.pouring.position.set(-.083,.035,lineZ(lines-1)-.004)
    this.pouring.scale.set(pressing,1,pressing)
    this.fork.visible=!spice
    this.bottle.visible=spice
    this.bite.visible=eat&&t>.118&&t<.834
    if(spice){
      const u=lerp(-.083,.082,pressing),v=lineZ(lines-1)+.004*(pressing*2-1)
      const raise=.114*(1-smooth(.03,.151,t)+smooth(.61,.812,t))
      this.bottle.position.set(u,.074+raise,v)
      this.bottle.scale.setScalar(smooth(0,.112,t)*(1-smooth(.652,.815,t)))
      hold(actor,true,x+u+.091,y+.183+raise,z+v+.063,k)
      rotate(actor,true,1.38,.697,k)
    }else{
      // Follow the lower lip on the actual head joint. A fixed world-space
      // endpoint misses when seated, leaning over the tray or turning.
      const rest=eat?1-smooth(0,.125,t)+smooth(.906,1.406,t):1
      actor.group.worldToLocal(actor.bones.Head.localToWorld(mouth.set(0,.079,-.119)))
      this.fork.rotation.set(lerp(-.563,.342,up),lerp(.864,2.4,up),0,'YXZ')
      tip.set(0,.01,-.079).applyQuaternion(this.fork.quaternion)
      const pitch=1.341,yaw=.616+.388*up
      grip.set(-.019,-.081,-.009).applyEuler(angle.set(pitch,yaw,0,'YXZ'))
      const hand=hold(actor,true,
        lerp(x+.004+.067*rest,mouth.x,up)-tip.x-grip.x,
        lerp(y+.032+.063*rest,mouth.y,up)-tip.y-grip.y,
        lerp(z-.018-.018*rest,mouth.z,up)-tip.z-grip.z,k)
      this.fork.position.copy(hand).add(grip).sub(this.position)
      rotate(actor,true,pitch,yaw,k)
    }
  }
}

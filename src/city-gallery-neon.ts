import {surface} from './things/reach-and-press/surfaces.ts'
import {animated} from './things/night-light-rendering/anchors.ts'
import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {Batch,LIGHT,STEEL,PLASTER,type V} from './mesh.ts'
import type {Room} from './room.ts'
import {U,V as depth} from './city-gallery-plan.ts'

const pi=Math.PI,tau=pi*2,dark=0x24222b,purple=0x371e45,porcelain=0xfff1d9
const colours=[[0x4fdef9,0xff764d,0xf64798],[0xffca4a,0x3697ff,0xda61ce],[0x8bef97,0xe9793d,0x5bd3ff]]
const mix=(a:number,b:number,t:number)=>a+(b-a)*t

// Open-ended bent tubes return into ceramic insulators in the panel.
// The spill is a soft, additive strip on the backboard, following each
// tube separately. A visitor can change the three glass circuits.
function lightwork(r:Room,x:number,z:number){
  const m=r.m,centre=2.051,width=8.387
  const nodes:T.MeshBasicMaterial[]=[]
  for(let n=0;n<3;n++){
    const core=new Batch(),fringe=new Batch()
    const curve=(t:number):V=>{
      const a=t*tau+n*2.133
      return [mix(-3.68,3.68,t),.417*Math.sin(3*a+.462*n)+.525*Math.cos(1.656*a+.75*n),.154+n*.052]
    }
    const count=112
    for(let j=0;j<=count;j++){
      const t=j/count,[u,y,v]=curve(t),a=curve(t-.0007),b=curve(t+.0007)
      if(j){
        const c=curve((j-1)/count)
        core.tube(c,[u,y,v],.021,.021,0xffffff,6,0,false)
        if(j%14===0){
          m.tube([x+u,centre+y,z+.08],[x+u,centre+y,z+v],.019,.019,0x918990,6,STEEL)
          m.box(x+u,centre+y,z+v-.027,.068,.049,.078,0xe9e1dd)
        }
      }
      if(j===count||!j){
        m.tube([x+u,centre+y,z+.082],[x+u,centre+y,z+v],.044,.041,porcelain,10,PLASTER)
        m.box(x+u,centre+y,z+.073,.137,.149,.069,dark,STEEL)
      }
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
      for(const [i,w] of [-.282,-.113,-.058,0,.058,.113,.282].entries()){
        const glow=Math.exp(-Math.abs(w)*15.27)
        fringe.add([u-Math.sin(angle)*w,y+Math.cos(angle)*w,.09],[0,0,1],new T.Color(glow,glow,glow),0,w,t)
        if(i&&j){
          const p=7*j+i
          fringe.indices.push(p-8,p-1,p-7,p-7,p-1,p)
        }
      }
    }
    for(const glow of [false,true]){
      const material=new T.MeshBasicMaterial({
        color:colours[0][n],vertexColors:true,toneMapped:false,transparent:glow,opacity:glow?.75:1,
        blending:glow?T.AdditiveBlending:T.NormalBlending,depthWrite:!glow,side:T.DoubleSide
      })
      const obj=(glow?fringe:core).mesh(material,false)
      animated.set(obj,glow?'spill':'neon')
      obj.name=(glow?'Neon spill ':'Glass circuit ')+(n+1)
      obj.position.set(x,centre,z)
      r.group.add(obj)
      r.cleanup.push(()=>material.dispose())
      nodes.push(material)
    }
  }
  const stand=x+width*.36
  m.post(stand,.011,z+.827,.066,.24,dark,16)
  m.post(stand,.069,z+.827,.928,.041,dark,11)
  m.box(stand,.954,z+.827,.39,.145,.29,dark,STEEL)
  m.post(stand,1.034,z+.827,.037,.069,0xffb152,15,.056,LIGHT)
  r.block(stand,z+.827,.435,.394,0,1.065,false)
  const [px,pz]=r.world(stand,z+1.479)
  let start=0,target=0,time=1
  const control=r.activity.interact(px,r.y,pz,words('city-gallery-neon.action.change-the-neon-colours'),note=>{
    if(time<1)return
    start=target;target=(target+1)%colours.length;time=0
    note(144,.025,.055,0)
    note(321,.021,.282,.035)
  },1.941,'push',r.yaw+pi)
  surface(r,control,stand,1.071,z+.827,0,.112,.112,{flat:true,guard:()=>time>=1})
  r.activity.animate(dt=>{
    if(time>=1)return
    time=Math.min(1,time+dt*1.237)
    const t=time*time*(3-2*time)
    nodes.forEach((material,j)=>{
      const n=Math.floor(j/2)
      material.color.set(colours[start][n]).lerp(new T.Color(colours[target][n]),t)
    })
  })
}

// A second low partition carries a loop of hand-bent glass and casts
// a warm line on the polished concrete beneath it.
function coil(r:Room,x:number,z:number,k:number){
  const m=r.m
  const height=1.87
  m.box(x,height,z,2.42,3.743,.194,dark)
  m.box(x,height,z+.111,2.173,2.91,.044,k?0x192330:purple)
  for(const sign of [-1,1]){
    const p=(t:number):V=>{
      const angle=t*tau
      const a=.592*Math.cos(angle+.297*Math.sin(3*angle))
      const b=1.153*Math.sin(angle*2+.083*sign)
      return [x+sign*(a+.214),height+b,z+.193+.03*sign]
    }
    for(let j=0;j<54;j++)m.tube(p(j/54),p((j+1)/54),.017,.017,sign===1?(k?0xfba039:0xfa4598):0x48c6f7,6,LIGHT,false)
    m.box(x+.837*sign,.061,z,.129,.119,.847,ink,STEEL)
  }
  r.block(x,z,2.42,.372,0,3.742)
  m.box(x,.235,z+.144,2.213,.022,.038,k?0xf7a142:0xde63d1,LIGHT)
}
const ink=0x353335
export function neonExhibition(r:Room){
  const x=U(2606),z=depth(581),m=r.m
  m.box(x,1.892,z,8.387,3.778,.154,dark,PLASTER)
  m.box(x,.074,z,8.45,.128,.334,ink,STEEL)
  for(const t of [-1,1]){
    m.box(x+4.181*t,1.899,z,.041,3.787,.158,ink,STEEL)
    m.box(x+3.764*t,.076,z,.176,.133,.806,ink,STEEL)
  }
  r.block(x,z,8.424,.338,0,3.782)
  lightwork(r,x,z)
  r.label('NEON CANADA',x,2.269,z-.085,5.269,1.109,pi,dark,0xf474ab)
  r.label('The Art of Electrified Glass',x,1.425,z-.085,4.813,.385,pi,dark,0x7ed3dd)
  for(const side of [-1,1]){
    m.box(x+side*3.622,1.889,z-.111,.031,2.883,.034,side<0?0xf474ab:0x78d6eb,LIGHT)
  }
  m.box(U(2596),1.923,depth(836),5.568,3.837,.147,0x2b383b)
  r.label('NEON CANADA',U(2596),2.363,depth(833),4.171,.783,pi,0x2b383b,0xf4d9a6)
  r.label('The Art of Electrified Glass',U(2596),1.713,depth(833),3.822,.327,pi,0x2b383b,porcelain)
  coil(r,U(2928),depth(535),1)
  coil(r,U(2272),depth(538),0)
}

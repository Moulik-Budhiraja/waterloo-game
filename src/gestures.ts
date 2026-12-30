import {owns} from './things/character-animation/layers.ts'
import * as T from 'three'
import {TakeoutBox,chickenBox} from './lazeez-food.ts'
import {deliveryGrip,driveGrip} from './park-cricket-plan.ts'
import {tossGrip} from './park-plan.ts'
import {shuffleCue,shuffleStroke} from './west-lawn-cue.ts'
import {hockeyPose,hockeyStick} from './city-wmrc-stick.ts'
import {poolStroke} from './west-cue.ts'
import {handleY,gripReach} from './west-foosball.ts'
import {Batch} from './mesh.ts'
import {lerp,clamp,smooth} from './geo.ts'
import type {ActionPoint,Motion} from './actions.ts'
import type {Person} from './people.ts'

type Product=NonNullable<ActionPoint['product']>
export type Gesture=Motion|'eat'|'collect'|'season'
type Tool=Product|'shuffle'|'hockey'|'willow'|'bat'|'racket'|'paddle'
const pi=Math.PI
function item(kind:Tool){
  if(chickenBox(kind))return new TakeoutBox(kind)
  const m=new Batch()
  if(kind==='shuffle')shuffleCue(m)
  else if(kind==='hockey')hockeyStick(m)
  else if(kind==='coffee'){
    m.post(0,-.072,0,.141,.039,0xfbf0d8,24,.052)
    m.post(0,-.037,0,.069,.046,0xbd8752,24,.051)
    m.post(0,.057,0,.012,.056,0x2a292b,24,.057)
    m.post(0,.069,0,.009,.054,0x393636,24,.048)
    for(const a of [0,pi]){
      m.frame(0,0,0,a,()=>{
        m.tube([0,0,.048],[0,0,.051],.019,.019,0x355a3b,16)
        m.tube([-.012,.004,.052],[.013,-.005,.052],.002,.002,0xeae4d7,8)
      })
    }
  }else if(kind==='drink'){
    m.post(0,-.107,0,.177,.039,0x719ba7,24)
    m.post(0,.07,0,.045,.039,0x9dbcce,24,.021)
    m.post(0,.112,0,.023,.022,0x222939,24)
    m.post(0,-.056,0,.062,.04,0x335080,24)
    m.post(0,-.011,0,.006,.041,0xeaf5f7,24)
  }else if(kind==='tea'){
    m.post(0,-.092,0,.166,.038,0xdbb184,24,.054)
    for(let i=0;i<27;i++){
      const x=.038*Math.sin(i*1.378),z=.038*Math.cos(i*1.378)
      m.post(x,-.089+i%3*.011,z,.013,.006,0x432921,6)
    }
    m.post(0,.074,0,.007,.056,0xf8efe5,24)
    m.tube([-.006,.079,0],[.011,.159,-.004],.007,.006,0x914a3c,9)
  }else if(kind==='cone'){
    m.post(0,-.102,0,.161,.005,0xe7a34a,20,.058)
    for(let i=0;i<7;i++){
      const y=-.077+i*.021,r=.014+i*.00694
      m.post(0,y,0,.003,r+.002,0xbb7435,18,r+.003)
    }
    m.post(0,.054,0,.012,.062,0xf2b557,22)
    for(const [y,r,c] of [[.092,.063,0xfbc7b7],[.167,.052,0xffedbf]]){
      for(let j=0;j<8;j++){
        const a=pi*j/8,b=pi*(j+1)/8
        m.post(0,y-r*Math.cos(a),0,r*(Math.cos(a)-Math.cos(b)),r*Math.sin(a),c,19,r*Math.sin(b))
      }
    }
  }else if(kind==='burger'){
    m.post(0,-.051,0,.036,.061,0xdd9139,19,.067)
    m.post(0,-.016,0,.025,.071,0x723326,18)
    m.box(0,.01,0,.117,.007,.117,0xffbf37)
    m.post(0,.013,0,.009,.078,0x659334,9)
    m.post(0,.02,0,.009,.061,0xc43820,17)
    m.post(0,.028,0,.023,.071,0xe6a048,23,.063)
    m.post(0,.051,0,.017,.063,0xd59041,23,.038)
    for(let i=0;i<14;i++)m.post(.04*Math.sin(i*3),.066,.027*Math.cos(i*.68),.003,.0026,0xffedce,6)
  }else if(kind==='bowl'){
    m.post(0,-.065,0,.089,.057,0xe8dbcc,24,.092)
    m.post(0,.018,0,.012,.095,0xa93328,24)
    m.post(0,.029,0,.004,.092,0xf5edd5,22)
    for(let i=0;i<48;i++)m.box(.069*Math.cos(i*3.21),.036,.05*Math.sin(i*4.124),.02,.009,.017,[0x795637,0xd7a859,0xa13a27,0x74923d][i%4])
    for(const i of [-1,1])m.tube([.021,.011,0],[.059+i*.011,.139,.056],.0025,.003,0xe6bd82,5)
  }else if(kind==='pizza'){
    const cut:[number,number][]=[[-.074,.064],[.076,.064],[.00,-.148]]
    m.slab(cut,0,0xf4b646);m.slab(cut,-.009,0xcd7931,0,[],true)
    m.tube([-.074,.009,.064],[.076,.009,.064],.013,.013,0xd78033,9)
    for(let i=0;i<6;i++)m.post(.032*Math.sin(i*2.54),.001,.036-i*.024,.004,.012,0xb32e22,12)
  }else if(kind==='meal'){
    m.post(0,-.08,0,.169,.044,0xd8994d,19,.046)
    m.post(0,-.084,0,.117,.046,0xede6db,21,.05)
    m.post(0,-.004,0,.022,.051,0xb03623,21)
    for(let i=0;i<16;i++){
      const x=.029*Math.cos(i*1.61),z=.022*Math.sin(i*1.28)
      m.box(x,.091,z,.017,.012+i%3*.004,.024,[0x78983f,0x874122,0xdbc493,0xcd563a][i%4])
    }
  }else if(kind==='snack'){
    m.post(0,-.034,0,.041,.063,0xb87836,16)
    m.post(0,.006,0,.011,.064,0xe7b461,20,.053)
    for(let i=0;i<9;i++)m.post(.04*Math.sin(i*2.17),.016,.036*Math.sin(i*1.83),.004,.008,0x573220,7)
  }else if(kind==='willow'){
    m.post(0,-.277,0,.374,.017,0x682c25,12)
    m.post(0,.078,0,.024,.021,0x344857,12)
    for(let i=0;i<14;i++)m.post(0,-.191+i*.019,0,.004,.018,0x9a4b38,12)
    m.box(0,-.511,0,.108,.573,.042,0xe1ae70)
    m.box(0,-.791,0,.103,.029,.04,0xdeceaf)
    m.box(0,-.51,.027,.047,.555,.022,0xc5915d)
    for(const s of [-1,1]){
      m.box(0,-.386,.042*s,.079,.212,.011,0x922f2d)
      m.box(0,-.421,.048*s,.079,.049,.009,0xf3ddab)
    }
  }else if(kind==='paddle'){
    m.tube([.055,0,0],[-.123,0,0],.016,.014,0xab8055,12)
    m.tube([-.17,0,-.009],[-.17,0,.009],.084,.084,0xd79c68,24)
    for(const s of [-1,1])m.tube([-.17,0,.009*s],[-.17,0,.012*s],.082,.082,s===1?0xcd342e:0x282626,24)
  }else{
    const bat=kind==='bat'
    m.tube([.071,0,0],[-.226,0,0],.016,.016,bat?0x463631:0x253248,14)
    m.tube([.07,0,0],[.087,0,0],.026,.022,0x934526,16)
    if(bat){
      m.tube([-.207,0,0],[-.48,0,0],.016,.036,0xbd7740,14)
      m.tube([-.48,0,0],[-.734,0,0],.036,.034,0xefd1a1,24)
      m.tube([-.57,0,0],[-.596,0,0],.036,.036,0x3c3029,24)
    }else{
      const center=-.469,face=(a:number):[number,number,number]=>[center+.176*Math.cos(a),.135*Math.sin(a),0]
      for(const v of [-1,1])m.tube([-.213,0,0],face(v*.66),.017,.009,0xe76b48,12)
      for(let i=0;i<32;i++)m.tube(face(i*pi/16),face((i+1)*pi/16),.01,.01,i>6&&i<26?0xbf4433:0x313947,10)
      for(let i=-5;i<=5;i++){
        const s=i/5.7,c=Math.sqrt(1-s*s)
        m.tube([center+s*.176,-.135*c,0],[center+s*.176,.135*c,0],.0012,.0012,0xeeefdf,4)
        m.tube([center-.176*c,.135*s,0],[center+.176*c,.135*s,0],.0012,.0012,0xeeefdf,4)
      }
    }
  }
  const mesh=m.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.63}))
  mesh.name=kind
  return mesh
}

const blend=(t:number,a:number,b:number,d:number,e:number)=>smooth(a,b,t)*(1-smooth(d,e,t))
export function wave(actor:Person,t:number){
  if(actor.body?.controlled)return
  const u=blend(t,0,.24,1.29,1.62)
  if(u<=0)return
  const {ArmR:a,ForeR:f,HandR:h,Head}=actor.bones
  a.rotation.z=lerp(a.rotation.z,.977+.106*Math.cos(11*t),u)
  a.rotation.x=lerp(a.rotation.x,.4,u)
  f.rotation.z=lerp(f.rotation.z,1.66+.329*Math.sin(11*t),u)
  f.rotation.x=lerp(f.rotation.x,.63,u)
  h.rotation.z+=u*(.32+.147*Math.sin(11*t-.46))
  Head.rotation.z+=.13*u
}

const P=new T.Vector3(),H=new T.Vector3(),E=new T.Vector3(),V=new T.Vector3(),Q=new T.Quaternion()
function aim(b:T.Bone,child:T.Bone,point:T.Vector3,k:number){
  b.getWorldPosition(V)
  b.parent!.getWorldQuaternion(Q).invert()
  V.subVectors(point,V).applyQuaternion(Q).normalize()
  Q.setFromUnitVectors(P.copy(child.position).normalize(),V)
  b.quaternion.slerp(Q,k)
}
export function wrist(actor:Person,right:boolean,pitch:number,yaw:number,k=1){
  if(owns(actor.body,right?'HandR':'HandL'))return
  const bone=right?actor.bones.HandR:actor.bones.HandL
  const q=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0,'YXZ'))
  actor.group.getWorldQuaternion(Q).multiply(q)
  bone.quaternion.slerp(bone.parent!.getWorldQuaternion(q).invert().multiply(Q),k)
}
export function reach(actor:Person,right:boolean,x:number,y:number,z:number,k:number,elbowDrop=.55,elbowOut=.49,layer?:import('./things/character-animation/layers.ts').Layer){
  const b=actor.bones,side=right?'R':'L',a=b['Arm'+side],f=b['Fore'+side],h=b['Hand'+side]
  const reserved=layer&&!layer.ended&&layer.body===actor.body&&layer.mask['Arm'+side]&&!layer.body.controlled
  if(!reserved&&owns(actor.body,'Arm'+side))return actor.group.worldToLocal(h.getWorldPosition(V))
  actor.group.localToWorld(H.set(x,y,z))
  const S=a.getWorldPosition(new T.Vector3())
  const length=f.position.length(),r=h.position.length()
  const d=clamp(S.distanceTo(H),Math.abs(length-r)+.001,length+r-.004)
  const u=(length*length-r*r+d*d)/(2*d)
  const line=H.clone().sub(S).normalize()
  actor.group.localToWorld(E.set(right?elbowOut:-elbowOut,y-elbowDrop,z+.286)).sub(S)
  E.addScaledVector(line,-E.dot(line)).normalize().multiplyScalar(Math.sqrt(Math.max(0,length*length-u*u)))
  E.addScaledVector(line,u).add(S)
  aim(a,f,E,k);aim(f,h,H,k)
  h.quaternion.slerp(Q.identity(),k)
  return actor.group.worldToLocal(h.getWorldPosition(V))
}

export class Gestures{
  plate=false
  prepareGrip?:()=>void
  projectGrip?:(actor:Person,product:Product)=>boolean
  models=new Map<Tool,T.Mesh>()
  held?:T.Mesh
  model(name:Tool){
    if(!this.models.has(name))this.models.set(name,item(name))
    return this.models.get(name)!
  }
  grab(actor:Person,name:Tool){
    const obj=this.model(name)
    if(!obj.parent)actor.group.add(obj)
    obj.visible=actor.model.visible
    this.held=obj
    return obj
  }
  // Both wrists approach opposite sides of the same point in world space.
  present(actor:Person,point:T.Vector3,k:number,object?:T.Mesh){
    const local=actor.group.worldToLocal(point.clone())
    const grip=reach(actor,true,local.x+.074,local.y-.026,local.z+.089,k).clone()
    wrist(actor,true,1.513,.12,k)
    grip.add(new T.Vector3(-.074,.026,-.089))
    if(object)object.position.copy(grip)
    return actor.group.localToWorld(grip)
  }
  pose(actor:Person,action:Gesture|undefined,t:number,carry?:Product,seated=false,lines=0,portions=4){
    if(actor.body?.controlled)return
    if(this.held)this.held.visible=false
    const b=actor.bones
    // Life runs after the arm solver. Only reset wrists free of a pose layer.
    for(const key of ['HandL','HandR'])if(!owns(actor.body,key)){
      b[key].rotation.x=0;b[key].rotation.y=0
    }
    if(action==='wave')wave(actor,t)
    if(action==='pool')poolStroke(actor,t,reach,wrist)
    if(action==='shuffle'){
      const s=shuffleStroke(actor,t,reach,wrist),cue=this.grab(actor,'shuffle')
      cue.position.set(s.x,s.y,s.z)
      cue.rotation.set(s.pitch,0,0)
      cue.scale.setScalar(s.k)
    }
    if(action==='slapshot'){
      const s=hockeyPose(actor,t,reach,wrist),stick=this.grab(actor,'hockey')
      stick.position.set(s.x,s.y,s.z)
      stick.rotation.set(s.pitch,0,0)
      stick.scale.setScalar(s.k)
    }
    if(action==='foosball'){
      const k=blend(t,0,.16,.556,.847)
      b.Hips.position.y-=(.022+.035*k)*k
      for(const side of ['L','R']){
        b['Thigh'+side].rotation.x+=.297*k
        b['Shin'+side].rotation.x-=.601*k
        b['Foot'+side].rotation.x+=.304*k
      }
      b.Spine.rotation.x-=.316*k
      b.Head.rotation.x-=.153*k
      for(const right of [false,true]){
        reach(actor,right,right?.15:-.15,handleY,gripReach,k)
        wrist(actor,right,1.365,right?.084:-.084,k)
      }
      b.HandR.rotation.y+=k*(.643*smooth(.05,.203,t)-1.281*smooth(.216,.284,t)+.632*smooth(.359,.594,t))
    }
    if(action==='rub'){
      const k=blend(t,0,.419,1.078,1.47)
      b.Chest.rotation.y+=.117*k
      b.Head.rotation.y-=.094*k
      b.Head.rotation.x-=.083*k
      reach(actor,true,.224+.058*Math.sin(t*18.55),1.533+.011*Math.cos(12*t),-.473,k)
      wrist(actor,true,1.374,-.324,k)
    }
    if(action==='push'){
      const k=blend(t,0,.177,.337,.66),extension=smooth(.091,.375,t)
      b.Spine.rotation.x-=.134*extension*k
      b.Chest.rotation.y+=.193*extension*k
      b.Head.rotation.y-=.128*extension*k
      b.ArmL.rotation.x-=.279*extension*k
      b.ArmL.rotation.z-=.132*k
      reach(actor,true,.28,1.27,-.49+.236*(smooth(.091,.375,.25)-extension),k)
      wrist(actor,true,1.66,-.202,k)
    }
    if(action==='press'){
      // Fingers on a low wall plate, about .86 m above the floor.
      const k=blend(t,0,.2,.45,.74),extension=smooth(.14,.3,t)*(1-smooth(.43,.56,t))
      b.Spine.rotation.x-=.17*k
      b.Chest.rotation.y+=.1*extension*k
      b.Head.rotation.x-=.14*k
      reach(actor,true,.276,.85,-.219-.04*extension,k)
      wrist(actor,true,1.5,0,k)
    }
    if(action==='curl'){
      const k=blend(t,0,.235,.647,1.331)
      const slide=smooth(0,.41,t)*k
      b.Hips.position.y-=.532*k
      b.Hips.position.z=-.093*slide
      b.Spine.rotation.x-=.976*k
      b.Head.rotation.x+=.853*k
      b.ThighL.rotation.x+=1.716*k
      b.ShinL.rotation.x-=2.064*k
      b.FootL.rotation.x+=.335*k
      b.ThighR.rotation.x-=.565*k
      b.ShinR.rotation.x-=.987*k
      b.FootR.rotation.x+=.412*k
      b.ArmL.rotation.z-=1.132*k
      actor.shadow[1].visible=k<.1
      reach(actor,true,.238,.163,-.42-.153*slide,k)
      wrist(actor,true,1.326,.077,k)
    }
    if(action==='kick'){
      const prep=blend(t,0,.085,.113,.264),hit=blend(t,.122,.339,.394,.772)
      b.Hips.rotation.y-=.18*prep-.21*hit
      b.Spine.rotation.x-=.13*prep+.082*hit
      b.Chest.rotation.y+=.307*prep-.327*hit
      b.ThighR.rotation.x+=1.17*hit-.434*prep
      b.ShinR.rotation.x-=1.04*prep+.197*hit
      b.FootR.rotation.x-=.38*hit
      b.ArmL.rotation.z-=.73*hit+.35*prep
      b.ArmR.rotation.z+=.57*hit+.25*prep
      b.ArmR.rotation.x+=.25*prep-.551*hit
      b.ArmL.rotation.x+=.383*hit-.453*prep
      actor.shadow[1].visible=hit+prep<.25
    }
    if(action==='deliver'){
      const k=blend(t,0,.157,.716,1.129)
      const up=blend(t,.081,.274,.326,.51),over=blend(t,.411,.659,.785,1.129)
      b.Hips.rotation.y+=(.188*up-.277*over)*k
      b.Chest.rotation.y+=(.326*up-.266*over)*k
      b.Head.rotation.y-=.308*up-.468*over
      b.Spine.rotation.x-=.414*over+.075*up
      b.ShinR.rotation.x-=.613*over
      b.ThighR.rotation.x-=.303*over
      b.ArmL.rotation.z-=.426*k
      b.ArmL.rotation.x+=1.907*up-.677*over
      reach(actor,true,...deliveryGrip(t),k)
      wrist(actor,true,1.416+2.233*up-.514*over,-.054,k)
      actor.shadow[1].visible=over<.13
    }
    if(action==='drive'){
      const k=blend(t,0,.195,1.347,1.705),follow=smooth(.727,1.302,t)
      const lean=blend(t,.135,.763,1.109,1.467),rotate=k*(.432-.968*follow)
      b.Hips.rotation.y+=.543*rotate
      b.Chest.rotation.y+=.431*rotate
      b.Head.rotation.y-=.726*rotate
      b.Head.rotation.x-=.287*lean
      b.Spine.rotation.x-=.287*lean
      b.Hips.position.y-=.101*lean
      for(const side of ['L','R']){
        b['Thigh'+side].rotation.x+=.43*lean
        b['Shin'+side].rotation.x-=.873*lean
        b['Foot'+side].rotation.x+=.435*lean
      }
      const tool=this.grab(actor,'willow')
      const edge=driveGrip(t)
      for(const right of [false,true]){
        const grip=driveGrip(t,right?.103:.006)
        reach(actor,right,grip.x+(right?.039:-.036),grip.y,grip.z+.041,k)
        wrist(actor,right,1.518+edge.pitch*.449,right?-.827:1.031,k)
      }
      tool.position.set(edge.x,edge.y,edge.z)
      tool.rotation.set(edge.pitch,0,edge.roll,'ZXY')
      tool.scale.setScalar(k)
      return
    }
    if(action==='toss'){
      const wind=blend(t,0,.104,.116,.246),release=blend(t,.091,.25,.3,.551)
      const k=blend(t,0,.117,.495,.895),follow=blend(t,.247,.423,.468,.872)
      b.Hips.rotation.y+=.18*wind-.165*follow
      b.Chest.rotation.y+=.37*wind-.16*release-.18*follow
      b.Head.rotation.y-=.426*wind-.277*follow
      b.Head.rotation.x+=.197*release
      b.Spine.rotation.x+=.132*wind-.226*follow
      b.ArmL.rotation.z-=.632*k
      b.ArmL.rotation.x+=.92*wind-.32*release-.531*follow
      reach(actor,true,...tossGrip(t),k)
      wrist(actor,true,1.495+1.233*wind-.514*follow,-.07,k)
    }
    if(action==='throw'){
      const up=blend(t,.025,.247,.398,.837),dip=blend(t,0,.11,.133,.231)
      const k=blend(t,0,.135,.387,.845)
      b.Hips.position.y-=.171*dip
      b.ThighR.rotation.x+=.616*dip;b.ThighL.rotation.x+=.616*dip
      b.ShinR.rotation.x-=1.25*dip;b.ShinL.rotation.x-=1.25*dip
      b.FootR.rotation.x+=.63*dip;b.FootL.rotation.x+=.63*dip
      b.Spine.rotation.x-=.101*dip
      b.Head.rotation.x+=.53*up
      for(const side of [-1,1])reach(actor,side>0,.116*side,.82+1.023*up,-.374,k)
    }
    if(action==='swing'){
      const k=blend(t,0,.09,.527,.884),twist=(smooth(.045,.459,t)-.5)*2
      b.Hips.rotation.y-=twist*.316*k
      b.Spine.rotation.y-=twist*.369*k
      b.Chest.rotation.y-=twist*.289*k
      b.Spine.rotation.x-=.18*k
      b.Head.rotation.y+=.675*twist*k
      b.Head.rotation.x-=.26*k
      b.ArmR.rotation.z+=.57*k
      const tool=this.grab(actor,this.paddle?'paddle':this.racket?'racket':'bat')
      const grip=reach(actor,false,-.266+.36*twist,.947+.28*Math.abs(twist),-.493+.171*twist*twist,k)
      wrist(actor,false,1.286,-.11,k)
      tool.position.copy(grip)
      tool.position.z-=.084
      tool.rotation.set(.106,lerp(-1.516,1.498,smooth(.071,.444,t)),.028-.528*twist*twist,'YXZ')
      tool.scale.setScalar(smooth(0,.097,t)*(1-smooth(.594,.798,t)))
      return
    }
    if(action==='piano'){
      const k=blend(t,0,.203,2.24,2.65)
      b.Spine.rotation.x-=.086*k
      b.Head.rotation.x-=.154*k
      b.Chest.rotation.z+=.043*k*Math.sin(t*3)
      for(const side of [-1,1]){
        const strike=Math.max(0,Math.cos(2*pi*t/(side===1?.232:.928)))
        reach(actor,side>0,.187*side+.072*Math.sin(t*.91+side*2.47),.81+.042*(1-strike),-.373+.023*Math.cos(t*1.82),k)
        wrist(actor,side>0,1.22+.136*(1-strike),.03*side,k)
      }
    }
    // A plated meal shares the existing left-hand support and right fork.
    // Its serving owner supplies the dish and cuts once its model is ready.
    if(this.plate&&carry&&(!action||action==='collect'||action==='eat')){
      const dish=this.grab(actor,'half') as TakeoutBox
      dish.animate(actor,action,t,seated,0,portions,reach,wrist)
      return
    }
    if(carry&&this.projectGrip?.(actor,carry))return
    if(chickenBox(carry)&&(!action||action==='collect'||action==='eat'||action==='season')){
      const box=this.grab(actor,carry) as TakeoutBox
      box.animate(actor,action,t,seated,lines,portions,reach,wrist)
      return
    }
    if(carry&&(!action||action==='collect'||action==='eat')){
      const cup=carry==='coffee'||carry==='drink'||carry==='tea',lift=action!=='eat'?0:!seated?blend(t,.08,.57,.994,1.462):
        cup?smooth(0,.28,t)*(1-smooth(.88,1.48,t)):smooth(0,.2,t)*(1-smooth(.2,.6,t))
      const tilt=seated&&cup?lift*(1-smooth(.28,.88,t)):lift
      const pickup=action==='collect'?blend(t,0,.178,.253,.64):0
      const cone=carry==='cone'
      const h=(seated?-.389:0)-(cone?.131*lift:0)
      const obj=this.grab(actor,carry)
      b.Head.rotation.x+=lift*(cup?.171:-.159)
      const k=action==='collect'?smooth(0,.213,t):1
      const grip=reach(actor,true,.263-.15*lift,1.076+h+lift*(cup?.459:.47)+.083*pickup,-.307-.247*pickup+.204*lift,k)
      wrist(actor,true,1.513+.181*lift,.12,k)
      obj.position.copy(grip)
      obj.position.x-=.074
      obj.position.z-=.089
      obj.position.y+=.026
      obj.rotation.set(tilt*(cone?.414:cup?.776:.502),0,.141*lift)
      obj.scale.setScalar(action==='collect'?smooth(.159,.324,t):1)
    }
  }
  paddle=false
  racket=false
}


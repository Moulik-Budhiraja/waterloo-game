import {Matrix4,Quaternion,Vector3,type BufferGeometry} from 'three'
import type {Person} from '../../people.ts'
import {fitContact} from '../character-animation/hands.ts'
import {smooth} from '../../geo.ts'
import {skin} from '../melee-punching/skin.ts'
import type {Point} from '../interaction-arbitration/geometry.ts'
import {at,facing,type Cursor,type Patch} from './patch.ts'

const hover=.085,lean=.72,half=.2
export type Wish=Readonly<{patch:Patch,over:Cursor,strike?:Readonly<{at:Cursor,weight:number}>}>
// Half a fist in from every edge, so the whole hand stays over its own patch and in reach.
const inside=({u,v}:Cursor)=>({u:Math.max(half,Math.min(1-half,u)),v:Math.max(half,Math.min(1-half,v))})
// The skin of a knocking hand follows the cursor above the wood and comes down with the stroke.
// Nothing here decides when a knock counts. It reports how close the hand came.
export function createHand(person:Person,side:'L'|'R',level:string,clear:(a:Point,b:Point)=>boolean){
  const spot=new Vector3()
  let raised=0,wish:Wish|undefined,stroke=0,lowest:{shape:BufferGeometry,point:Vector3}|undefined
  // Only the player's model can close a hand. The left one is its first shape.
  const finger=+(side==='R')
  const fist=()=>{const m=skin(person);return m?.morphTargetInfluences?.length===2?m.morphTargetInfluences:undefined}
  // Fighting closes the same hands, so this only ever opens the one it closed.
  function open(){
    const shape=wish&&fist()
    wish=undefined
    if(shape)shape[finger]=0
  }
  // The part of the hand that meets the wood first, in the hand's own space.
  function touching(turn:Quaternion,up:Vector3){
    const mesh=skin(person)!,g=mesh.geometry
    if(lowest?.shape===g)return lowest.point
    const j=mesh.skeleton.bones.indexOf(person.body!.bones['Hand'+side] as typeof mesh.skeleton.bones[number])
    const bind=new Matrix4().multiplyMatrices(mesh.skeleton.boneInverses[j],mesh.bindMatrix)
    const {position,skinIndex,skinWeight}=g.attributes,closed=fist()&&g.morphAttributes.position?.[finger]
    const down=up.clone().applyQuaternion(turn.clone().invert()),v=new Vector3(),d=new Vector3(),point=new Vector3()
    let least=Infinity
    for(let i=0;i<position.count;i++){
      let share=0
      for(let k=0;k<4;k++)if(skinIndex.getComponent(i,k)===j)share+=skinWeight.getComponent(i,k)
      if(share<.5)continue
      v.fromBufferAttribute(position,i)
      if(closed)v.add(d.fromBufferAttribute(closed,i))
      const height=v.applyMatrix4(bind).dot(down)
      if(height<least){least=height;point.copy(v)}
    }
    lowest={shape:g,point}
    return point
  }
  return {
    get raised(){return raised},
    draw(dt:number,next?:Wish){
      if(next){
        const over=inside(next.over),p=at(next.patch,over.u,over.v),n=facing(next.patch)
        const goal=new Vector3(p.x+n.x*hover,p.y+n.y*hover,p.z+n.z*hover)
        if(raised)spot.lerp(goal,1-Math.exp(-dt*14));else spot.copy(goal)
        wish=next
      }
      // A contact is always made by a hand that is fully there.
      raised=next?.strike&&next.strike.weight>=1?1:Math.max(0,Math.min(1,raised+(next?dt:-dt)/.2))
      if(!raised||!wish||!person.body){open();return}
      const {patch,strike}=wish,n=facing(patch),up=new Vector3(n.x,n.y,n.z),goal=spot.clone()
      const mark=strike&&inside(strike.at),p=mark&&at(patch,mark.u,mark.v)
      if(next&&strike&&p)goal.lerp(new Vector3(p.x,p.y,p.z),strike.weight)
      const away=new Vector3(patch.away.x,patch.away.y,patch.away.z).normalize()
      // Fingers point forward and down, palm under, thumb toward the body.
      const fingers=away.clone().multiplyScalar(Math.cos(lean)).addScaledVector(up,-Math.sin(lean))
      const palm=up.clone().multiplyScalar(-Math.cos(lean)).addScaledVector(away,-Math.sin(lean))
      const x=palm.multiplyScalar(side==='R'?-1:1),y=fingers.negate(),z=x.clone().cross(y)
      const frame=new Matrix4().makeBasis(x,y,z),turn=new Quaternion().setFromRotationMatrix(frame)
      // The rig aims its knuckle socket, which is inside the hand. Aim the skin instead.
      const [,...socket]=person.body.description.sockets['knuckle'+side]
      const offset=touching(turn,up).clone().sub(new Vector3(...socket)).multiply(person.body.bones['Hand'+side].getWorldScale(new Vector3()))
      frame.setPosition(goal.sub(offset.clone().applyQuaternion(turn)))
      const weight=smooth(0,1,raised)
      const fit=fitContact(person.body,{side,socket:'knuckle',level,object:'counter',part:'top',revision:++stroke,frame,
        sweep:(a,b)=>clear(a,b)?undefined:0},weight)
      const shape=fist()
      if(shape)shape[finger]=weight
      if(!next||!p)return
      if(!fit.actual||fit.status!=='fit')return {gap:Infinity,status:fit.status,point:undefined}
      const off=offset.applyMatrix4(fit.actual).sub(new Vector3(p.x,p.y,p.z)),gap=off.dot(up)
      return {gap:off.addScaledVector(up,-gap).length()>.005?Infinity:gap,status:fit.status,point:p}
    },
    drop(){
      raised=0;open()
    }
  }
}
export type Hand=ReturnType<typeof createHand>

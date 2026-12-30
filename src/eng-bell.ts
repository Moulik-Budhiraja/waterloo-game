import {label as words} from './things/localized-text-system/city.ts'
import {Group,MeshLambertMaterial,Vector3} from 'three'
import {local} from './geo.ts'
import {Batch,STEEL} from './mesh.ts'
import type {Room} from './room.ts'

// A brief local dial tone and keypad sounds. The cord joins the bottom
// of the receiver to its fixed loop even while it rises off the hook.
export function receiver(r:Room,x:number,z:number,a:number,u=-.128,v=.237,h=1.316){
  const ink=0x1a1d20
  const g=new Group(),material=new MeshLambertMaterial({vertexColors:true})
  g.position.set(x,0,z)
  g.rotation.y=a
  r.group.add(g)
  r.cleanup.push(()=>material.dispose())
  const phone=new Batch(),wire=new Batch()
  phone.box(0,0,0,.064,.32,.062,ink,STEEL)
  for(const s of [-1,1]){
    phone.box(0,s*.153,.017,.104,.09,.113,ink,STEEL)
    phone.tube([0,s*.153,.066],[0,s*.153,.089],.06,.053,ink,11,STEEL)
  }
  wire.post(0,0,0,1,.009,0x4e5554,5,.009,STEEL)
  const handset=phone.mesh(material,true),cord=wire.mesh(material,true)
  g.add(handset,cord)
  handset.name='Payphone receiver'
  cord.position.set(u-.035,.929,v+.099)
  const vertical=new Vector3(0,1,0),d=new Vector3()
  const move=(t:number)=>{
    const lift=t*t*(3-2*t)
    handset.position.set(u-.096*lift,h+.217*lift,v+.427*lift)
    handset.rotation.set(-.262*lift,-.771*lift,.311*lift)
    d.set(0,-.162,0).applyQuaternion(handset.quaternion).add(handset.position).sub(cord.position)
    cord.scale.y=d.length()
    cord.quaternion.setFromUnitVectors(vertical,d.normalize())
  }
  move(0)
  r.m.tube([u-.035,.929,v+.099],[u+.276,1.189,v+.004],.009,.009,0x505556,6,STEEL)
  const [p,q]=r.world(...local(x,z,a,0,.558))
  let t=4
  const available=()=>t>=2.8
  const point=r.activity.interact(p,r.y,q,words('eng-bell.action.try-the-payphone'),play=>{
    if(!available())return
    t=0
    for(const f of [350,440])play(f,.022,.651,.184)
    for(const [i,f] of [1336,1209,1477].entries()){
      play(770,.026,.151,.816+i*.228)
      play(f,.019,.151,.816+i*.228)
    }
    for(const f of [440,480])play(f,.017,.688,1.728)
    play(156,.026,.11,2.747)
  },1.585)
  point.available=available
  r.activity.animate(dt=>{
    if(available())return
    t=Math.min(2.8,t+dt)
    move(Math.min(1,t/.336,(2.8-t)/.356))
  })
}

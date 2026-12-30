import {surface} from './things/reach-and-press/surfaces.ts'
import {roomMount,slider} from './things/door-handling/mounts.ts'
import {label as words,relabel} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {Batch,STEEL} from './mesh.ts'
import {ink,ivory,half} from './furniture.ts'
import type {Room} from './room.ts'

const steel=new T.MeshStandardMaterial({vertexColors:true,roughness:.53,metalness:.26})
const glass=new T.MeshStandardMaterial({color:0xa6c1c1,transparent:true,opacity:.22,depthWrite:false,roughness:.22})
const approved=new T.MeshBasicMaterial({color:0x49e9a5}),standby=new T.MeshBasicMaterial({color:0xe59e38})

// Lot X has a short vestibule before the controlled inner door. During
// visiting hours a visitor can signal the desk directly. On approach the
// attendant also releases the pair, as the outer automatic door does.
// The return direction is free and the sensor keeps the leaves apart.
export function visitorDoor(r:Room){
  const {m}=r,x=-44.507,z=28.064
  r.divider(x,z-.198,4.541,half,ivory,-.198,true)
  r.label('EXIT',x+.178,2.727,z,1.072,.264,half,0x19563a,ivory)
  r.label('VISITOR ENTRY',x-.17,2.727,z,1.799,.265,-half)
  m.box(x-.126,1.211,z-1.115,.101,.439,.248,ink,STEEL)
  m.box(x-.183,1.231,z-1.115,.018,.374,.217,0xaaaaa5,STEEL)
  m.box(x-.212,1.159,z-1.115,.038,.103,.103,ink)
  m.box(x-.234,1.159,z-1.115,.022,.078,.078,0xb2ae9e,STEEL)
  for(let i=0;i<5;i++)m.box(x-.195,1.279+i*.017,z-1.115,.013,.009,.137,ink)
  r.label('CALL',x-.198,1.546,z-1.114,.492,.163,-half)
  const led=new T.Mesh(new T.BoxGeometry(.018,.039,.119),standby)
  led.position.set(x-.205,1.393,z-1.115)
  led.name='Optometry visitor signal'
  r.group.add(led)
  const leaves=[-1,1].map(s=>{
    const section=new Batch()
    for(const a of [-1,1])section.box(0,1.154,.35*a,.065,2.297,.055,0x60696b)
    for(const h of [.068,1.017,2.287])section.box(0,h,0,.068,.105,.714,0x60696b)
    for(let i=0;i<3;i++)section.box(0,1.232+i*.105,0,.019,.038,.673,0xe3e3df)
    const gate=section.mesh(steel,false)
    gate.add(new T.Mesh(new T.BoxGeometry(.012,2.233,.682),glass))
    gate.name='Optometry vestibule leaf'
    gate.position.set(x+.133,0,z+s*.388)
    gate.children[0].position.y=1.161
    r.group.add(gate)
    return gate
  })
  const mount=slider(roomMount(r,x+.133,z,-half,0,1.552,2.33,'visitor','slide',
    (l,i)=>{leaves[i].position.z=z+(i?1:-1)*(.388+.798*l.q)}),2,.798)
  mount.pane=i=>leaves[i].children[0]
  const [X,Z]=r.world(x-.618,z-1.115)
  let held=0,t=0,buzzer=-1
  const label=words('optometry-entry.action.call')
  const control=r.activity.interact(X,r.y,Z,label,play=>{
    if(buzzer>0)return
    play(554,.027,.107,0)
    play(440,.026,.177,.142)
    play(783,.023,.18,.513)
    relabel(control,words('optometry-entry.action.calling-the-desk'))
    buzzer=.496
  },1.723,'push',r.yaw+half)
  surface(r,control,x-.245,1.159,z-1.115,-half,.078,.078,{guard:()=>buzzer<=0})
  r.activity.animate((dt,p)=>{
    const [u,v]=r.toRoom([p.x,p.z])
    const inside=Math.abs(p.y-r.y)<1.36&&Math.abs(v-z)<1.582
    const leaving=inside&&u>=x&&u<x+2.76
    const arriving=inside&&u<x&&u>x-2.11
    if(buzzer>0){
      buzzer-=dt
      if(buzzer<=0){held=6;mount.call=mount.live}
    }
    if(arriving||leaving)held=Math.max(held,2.01)
    else held=Math.max(0,held-dt)
    const released=mount.live?mount.leaves.some(leaf=>leaf.q>0):held>0
    if(buzzer<=0)relabel(control,released?words('optometry-entry.action.released'):label)
    led.material=released?approved:standby
    if(mount.live)return
    // At running speed or after a paused frame the sensor precedes
    // the doorway, so a player can never stand in a closing panel.
    t=held?Math.min(1,t+dt*2.61):Math.max(0,t-dt*1.43)
    if(inside)t=Math.max(t,Math.min(1,(1.716-Math.abs(u-x))*1.153))
    const opening=t*t*(3-2*t)
    for(let i=0;i<2;i++)leaves[i].position.z=z+(i?1:-1)*(.388+.798*opening)
  })
}

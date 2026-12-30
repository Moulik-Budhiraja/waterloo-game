import {machine} from './things/reach-and-press/surfaces.ts'
import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {type Reference as BoardField} from './things/localized-text-system/index.ts'
import * as T from 'three'
import {Batch,LIGHT} from './mesh.ts'
import {bounds,segments,smooth,local} from './geo.ts'
import {cream,iron,pi} from './west-shell.ts'
import type {Room} from './room.ts'

const aluminum=0x989c9e
const paper=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})

// The wall unit, control point and moving tray use one frame. Fit
// each building on the same sheet, including offset campus grids.
export function copier(r:Room,x:number,z:number,label:string|BoardField=boardText('city.counter.print-an-mkv-map'),yaw=0){
  const {m}=r
  m.frame(x,0,z,yaw,()=>{
    m.box(0,.508,0,.846,1.014,.754,0xdcdcd7)
    m.box(0,.134,0,.863,.146,.771,iron)
    for(let i=0;i<3;i++){
      m.box(0,.257+i*.169,.389,.818,.162,.029,cream)
      m.box(0,.286+i*.169,.408,.351,.038,.016,0x717571)
    }
    m.box(0,.837,.381,.781,.228,.036,iron)
    m.box(0,.747,.516,.406,.034,.334,0x5d6464)
    m.box(0,1.045,-.011,.858,.194,.699,iron)
    m.box(0,1.192,-.022,.865,.112,.721,cream)
    m.box(-.082,1.318,-.014,.596,.152,.507,0xdfddce)
    m.box(.381,1.096,.414,.298,.296,.127,iron)
    m.face(.381,1.121,.483,.224,.163,0x93c5d7,LIGHT)
    m.box(.388,1.015,.487,.061,.029,.013,0x4dba7e,LIGHT)
    r.label('PRINT',0,1.789,-.376,.804,.252,0,iron,cream)
  })
  r.block(x,z,.908,.924,yaw,1.431)
  const page=new Batch()
  page.box(0,0,0,.302,.004,.211,0xfffef7)
  page.horizontal(-.034,.0026,-.081,.189,.012,0xe1ad33)
  const [left,north,right,south]=bounds(r.outer)
  const cx=(left+right)/2,cz=(north+south)/2
  const unit=Math.min(.264/(right-left),.117/(south-north))
  for(const [a,b,w,yaw] of segments(r.outer,true)){
    page.horizontal(((a[0]+b[0])/2-cx)*unit,.003,((a[1]+b[1])/2-cz)*unit-.012,unit*w,.0021,iron,0,yaw)
  }
  for(const d of r.l.doors){
    const [u,v]=r.toRoom([d.x,d.z])
    page.horizontal((u-cx)*unit,.0035,(v-cz)*unit-.012,.007,.007,0xdd6658)
  }
  for(let i=0;i<3;i++)page.horizontal(-.053,.0028,.061+i*.009,.149-i*.019,.003,aluminum)
  const card=page.mesh(paper,false)
  const sheet=(d:number,t:number)=>{
    const [X,Z]=local(x,z,yaw,0,d)
    card.position.set(X,t,Z)
  }
  sheet(.237,.811)
  card.rotation.y=yaw
  card.name='Community centre printout'
  card.visible=false
  r.group.add(card)
  const [a,b]=r.world(...local(x,z,yaw,-.247,1.087))
  let elapsed=-1
  const control=r.activity.interact(a,r.y,b,label,note=>{
    if(elapsed>=0)return
    elapsed=0
    note(698,.028,.113,0)
    for(let i=0;i<7;i++)note(113+i%2*13,.023,.129,.339+i*.158)
    note(1051,.021,.129,1.572)
  },1.552,'push',r.yaw+yaw+pi)
  machine(r,control,x,z,yaw,.388,1.015,.4935,.061,.029,{guard:()=>elapsed<0})
  r.activity.animate(dt=>{
    if(elapsed<0)return
    elapsed+=dt
    const t=smooth(.314,1.622,elapsed)
    card.visible=t>0&&elapsed<3.33
    sheet(.232+.344*t,.843-.069*t)
    if(elapsed>=3.33)elapsed=-1
  })
}

import {Mesh,MeshStandardMaterial,SphereGeometry} from 'three'
import {local,clamp,wrap} from './geo.ts'
import {SLATS,STEEL,WOOD} from './mesh.ts'
import {half,ink,ivory,oak} from './furniture.ts'
import type {Room} from './room.ts'

const contact=.251,gravity=9.81
const top=.785,release=.951,v=1.559
const initial=Math.sqrt(v*v+2*gravity*(release-top))
const first=(initial-v)/gravity
const bounce=initial*.874
const second=first+2*bounce/gravity
const speed=4.712,loss=.936

// Ball coordinates relative to the table, from a serve at the right end.
// At each collision the normal velocity reflects, losing a fraction of
// its energy. The second bounce clears the end line before the ball drops.
export function serveAt(t:number,aim:number){
  const u=t-contact
  if(u<0)return [1.528,release-u*(1.163+gravity*u*.5),.412]
  const flight=Math.min(u,first)+loss*Math.min(Math.max(0,u-first),second-first)+loss*loss*Math.max(0,u-second)
  const x=1.528-speed*Math.cos(aim)*flight,z=.412-speed*Math.sin(aim)*flight
  if(u<first)return [x,release-u*(v+gravity*u*.5),z]
  const s=u-(u<second?first:second),up=u<second?bounce:bounce*.874
  return [x,top+s*(up-gravity*s*.5),z]
}

export function pingPong(r:Room,x:number,z:number,a=0){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,.726,0,2.741,.067,1.525,0x24587f)
    m.horizontal(0,.765,0,2.742,.016,ivory)
    for(const k of [-1,1]){
      m.horizontal(0,.765,k*.747,2.741,.021,ivory)
      m.horizontal(k*1.36,.765,0,.019,1.521,ivory)
      m.box(0,.636,k*.651,2.422,.078,.044,ink,STEEL)
      for(const j of [-1,1])m.box(j*1.139,.344,k*.649,.046,.688,.046,ink,STEEL)
      m.box(0,.827,k*.802,.044,.229,.057,ink)
      m.post(k*1.015,.767,-k*.589,.025,.087,k===1?0xbf493c:0x272628,16)
      m.box(k*1.138,.779,-k*.589,.142,.021,.046,oak,WOOD)
    }
    m.box(0,.837,0,.018,.151,1.576,0x323c47,SLATS)
    m.box(0,.913,0,.022,.016,1.595,ivory)
  })
  r.block(x,z,2.755,1.604,a,.824,false)
  let ball:Mesh<SphereGeometry,MeshStandardMaterial>|undefined,age=0,side=1,aim=0
  for(const s of [-1,1]){
    const [u,v]=r.world(...local(x,z,a,2.092*s,0)),yaw=r.yaw+a-s*half
    r.activity.interact(u,r.y,v,'Serve at table tennis',(note,heading)=>{
      if(!ball){
        ball=new Mesh(new SphereGeometry(.021,14,10),new MeshStandardMaterial({color:0xffaa31,roughness:.57,emissive:0x563002}))
        ball.castShadow=true
        r.group.add(ball)
        const {geometry,material}=ball
        r.cleanup.push(()=>{geometry.dispose();material.dispose()})
      }
      aim=.154+clamp(wrap((heading??yaw)-yaw-Math.PI)*.412,-.191,.191)
      ball.visible=true;side=s;age=0
      note(674,.047,.043,contact)
      note(983,.054,.051,contact+first)
      note(916,.042,.046,contact+second)
    },1.589,'swing',yaw)
  }
  r.activity.animate(dt=>{
    if(!ball?.visible)return
    const [X,Y,Z]=serveAt(age+=dt,aim)
    if(Y<.032||X< -3.38){ball.visible=false;return}
    const [u,v]=local(x,z,a,X*side,Z*side)
    ball.position.set(u,Y,v)
  })
}

import {ref} from './things/localized-text-system/index.ts'
import {fixed,english} from './things/localized-text-system/screen.ts'
import {Mesh,MeshStandardMaterial,SphereGeometry,type Group,type Object3D} from 'three'
import {local,clamp,smooth,wrap} from './geo.ts'
import {SLATS,STEEL,WOOD,type Batch} from './mesh.ts'
import {half,ink,ivory,oak} from './furniture.ts'
import {Gestures} from './gestures.ts'
import {Person,contact as shadow} from './people.ts'
import {contact,Rally} from './rally.ts'
import type {Activity,PlayNote} from './actions.ts'
import type {Room} from './room.ts'
import type {CampusProps} from './site.ts'
import {porterPoint,porterYaw} from './porter-plan.ts'
export {serveAt} from './rally.ts'

// The same partner can join the player at any of the indoor tables or
// outside in the Arts Quad. Keep one skinned actor across room changes.
let partner:Person|undefined
const hands=new Gestures()
hands.paddle=true
export function practicePartner(source:Object3D){partner=new Person(source,5).resident(['eng-ping','E7/partner',undefined,'student'])}

function table(m:Batch,concrete:boolean){
  m.box(0,.726,0,2.741,.067,1.525,concrete?0x568bc1:0x24587f)
  m.horizontal(0,.765,0,2.742,.016,ivory)
  for(const k of [-1,1]){
    m.horizontal(0,.765,k*.747,2.741,.021,ivory)
    m.horizontal(k*1.36,.765,0,.019,1.521,ivory)
    if(concrete){
      m.box(k*.823,.305,0,.343,.814,1.094,0xb5b3a8)
      m.box(0,.397,k*.389,1.573,.087,.065,ink,STEEL)
    }else{
      m.box(0,.636,k*.651,2.422,.078,.044,ink,STEEL)
      for(const j of [-1,1])m.box(j*1.139,.344,k*.649,.046,.688,.046,ink,STEEL)
    }
    m.box(0,.827,k*.802,.044,.229,.057,ink)
    if(!concrete){
      m.post(k*1.015,.767,-k*.589,.025,.087,k===1?0xbf493c:0x272628,16)
      m.box(k*1.138,.779,-k*.589,.142,.021,.046,oak,WOOD)
    }
  }
  m.box(0,.837,0,.018,.151,1.576,0x323c47,SLATS)
  m.box(0,.913,0,.022,.016,1.595,ivory)
}

function training(activity:Activity,group:Group,x:number,y:number,z:number,a:number,
    // Table centre in the parent's space, then in world space.
    X:number,Y:number,Z:number,A:number,dispose?:(fn:()=>void)=>void){
  const game=new Rally()
  let ball:Mesh<SphereGeometry,MeshStandardMaterial>|undefined
  let dot:ReturnType<typeof shadow>|undefined
  let side=1,playing=false,across=0,from=0
  let sound:PlayNote
  function stop(){
    playing=false
    if(ball)ball.visible=false
    if(dot)dot.visible=false
    if(partner?.group.parent===group)group.remove(partner.group)
  }
  for(const s of [-1,1]){
    const [u,v]=local(X,Z,A,2.092*s,0),yaw=A-s*half
    const serve=fixed('interaction.sport.serve')
    const q=activity.interact(u,Y,v,english(serve),(note,heading)=>{
      const turn=wrap((heading??yaw+Math.PI)-yaw-Math.PI)
      if(playing){
        if(side===s)game.returnBall(-.209+1.12*turn+.196*Math.cos(game.hits*2.31))
        return
      }
      if(!ball){
        ball=new Mesh(new SphereGeometry(.023,14,10),new MeshStandardMaterial({color:0xffa42d,roughness:.57,emissive:0x773503}))
        ball.name='Table tennis ball'
        ball.castShadow=true;group.add(ball)
        if(typeof document!=='undefined'){
          dot=shadow(.158,.158);group.add(dot)
        }
        const item=ball
        dispose?.(()=>{
          if(playing)stop()
          dot?.geometry.dispose()
          item.geometry.dispose();item.material.dispose()
        })
      }
      side=s;playing=true;ball.visible=true;sound=note
      if(partner)group.add(partner.group)
      game.begin(.154+clamp(turn*.412,-.191,.191))
      across=from=0
    },1.589,'swing',yaw)
    q.repeat=true
    q.racket=true
    const text=()=>playing?s===side&&game.playable?(game.hits?ref('interaction.sport.return',{count:game.hits}):fixed('interaction.sport.back')):undefined:
      game.best?ref('interaction.sport.best',{count:game.best}):serve
    q.volley={
      table:{x:X,y:Y+1.075,z:Z},text,hint:()=>{const field=text();return field&&english(field)},
      offset:()=>playing?game.remaining-contact:0
    }
  }
  activity.animate((dt,p)=>{
    if(!playing||!ball)return
    const [sx,sz]=local(X,Z,A,side*2.092,0)
    if(Math.hypot(sx-p.x,p.y-Y,sz-p.z)>.609){stop();return}
    game.advance(dt,event=>{
      if(event==='bounce')sound(967,.049,.033,0)
      if(event==='return')sound(728,.051,.047,0)
      if(event==='bat'){
        from=across
        sound(614,.059,.048,0)
      }
      if(event==='miss'&&game.hits>0)sound(386,.043,.116,.019)
    })
    if(game.done){stop();return}
    const [dx,dy,dz]=game.ball,[u,v]=local(x,z,a,dx*side,dz*side)
    ball.position.set(u,y+dy,v)
    if(dot){
      dot.visible=Math.abs(dx)<1.374&&Math.abs(dz)<.758
      dot.position.set(u,y+.768,v)
      dot.scale.setScalar(.711+.63*Math.max(0,dy-.76))
    }
    if(!partner)return
    if(!game.incoming&&!game.missed){
      const f=smooth(.024,game.leg.duration-.084,game.age)
      across=from+f*(game.leg.end[2]+.412-from)
    }
    const [cx,cz]=local(x,z,a,-2.092*side,side*across)
    const t=contact+(game.incoming?game.age:-game.remaining)
    const step=game.incoming?0:Math.min(1,Math.abs(from-across)*6,Math.abs(game.leg.end[2]+.412-across)*6)
    partner.pose({x:cx,y,z:cz,heading:a-side*half,grounded:true,moving:step*.53,running:0,
      land:0,vy:0,elapsed:p.elapsed,phase:p.elapsed*14},()=>y)
    hands.pose(partner,'swing',clamp(t,.105,.872))
  })
}

export function pingPong(r:Room,x:number,z:number,a=0){
  r.m.frame(x,0,z,a,()=>table(r.m,false))
  r.block(x,z,2.755,1.604,a,.824,false)
  const [u,v]=r.world(x,z)
  training(r.activity,r.group,x,0,z,a,u,r.y,v,r.yaw+a,fn=>r.cleanup.push(fn))
}

// Two blue parallel tables lie on the west side of the circuit inlay.
export const quadGames=[[-25.224,44.823,.882],[-22.763,47.012,.875]]
export function quadTennis(site:CampusProps){
  for(const [u,v,r] of quadGames){
    const [x,z]=porterPoint(u,v)
    const a=porterYaw+r,y=site.plan.terrain.at(x,z)
    site.add(x,z,m=>m.frame(x,y,z,a,()=>table(m,true)))
    site.physics.outdoor.box(x,z,2.765,1.607,a,y-.19,1.048,false)
    training(site,site.group,x,y,z,a,x,y,z,a)
  }
}

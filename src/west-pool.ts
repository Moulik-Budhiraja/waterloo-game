import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {Batch,STEEL,WOOD,UPHOLSTERY} from './mesh.ts'
import {local,smooth} from './geo.ts'
import type {Room} from './room.ts'
import {aimCue,cueAngle,shoulder,stance,strike,tipStroke,tipY,whiteZ} from './west-cue.ts'
import {cream,iron,pi,trim} from './west-shell.ts'

// WPA equipment specifications for the eight-foot table (playing bed and
// cushion noses). The centre of a ball stops one radius short of a cushion.
const X=.5842,Z=1.1684,R=.028575,D=R*2
// Break a little off-centre. The drill uses a white on the centre line.
const spot=(exercise:boolean)=>exercise?0:-.051
const palette=[0xfff8e4,0xf5bb2b,0x2346b1,0xd42425,0x7a397f,0xe7841b,0x1a7d4a,0x821630,0x181718]
type Ball={x:number,z:number,vx:number,vz:number,rollX:number,rollZ:number,rx:number,rz:number,fall:number,number:number}
const ball=(number:number,x:number,z:number):Ball=>({number,x,z,vx:0,vz:0,rollX:0,rollZ:0,rx:0,rz:0,fall:0})
const timestep=1/360
function drag(b:Ball){
  // Tangential speed at the cloth. For a solid sphere I = 2mr²/5, so
  // sliding friction changes the rim speed 2.5 times as fast as the centre.
  const ux=b.vx-b.rollX,uz=b.vz-b.rollZ,slip=Math.hypot(ux,uz)
  if(slip>.000001){
    const impulse=Math.min(1/3.5,.2*9.81*timestep/slip)
    b.vx-=ux*impulse;b.vz-=uz*impulse
    b.rollX+=2.5*ux*impulse;b.rollZ+=2.5*uz*impulse
  }else{
    const speed=Math.hypot(b.vx,b.vz)
    const f=Math.max(0,1-.014*9.81*timestep/Math.max(.0001,speed))
    b.vx*=f;b.vz*=f
    b.rollX=b.vx;b.rollZ=b.vz
  }
  b.rx+=b.rollZ*timestep/R;b.rz-=b.rollX*timestep/R
}
// Resolve simultaneous contacts together. In a straight break the apex
// touches both balls of the second row at the exact same instant. Applying
// two independent impacts in array order sends the rack to one side.
type Contact={a:Ball,b:Ball,nx:number,nz:number,exit:number,impulse:number}
function roll(balls:Ball[],dt:number){
  let clash=0
  const contacts:Contact[]=[]
  for(let iteration=0;dt>1e-10;iteration++){
    let first=dt
    contacts.length=0
    if(iteration<48)for(let i=1;i<balls.length;i++){
      const a=balls[i]
      if(a.fall)continue
      for(let j=0;j<i;j++){
        const b=balls[j]
        if(b.fall)continue
        const dx=b.x-a.x,dz=b.z-a.z,vx=a.vx-b.vx,vz=a.vz-b.vz
        const toward=dx*vx+dz*vz
        if(toward<=1e-9)continue
        const gap=dx*dx+dz*dz-D*D
        if(gap>2*toward*first)continue
        const discriminant=toward*toward-gap*(vx*vx+vz*vz)
        if(discriminant<=0)continue
        const time=Math.max(0,gap/(toward+Math.sqrt(discriminant)))
        if(time>first+1e-9)continue
        if(time<first-1e-9)contacts.length=0
        first=Math.min(first,time)
        const u=dx-time*vx,v=dz-time*vz,length=Math.hypot(u,v),nx=u/length,nz=v/length
        contacts.push({a,b,nx,nz,exit:.944*(nx*vx+nz*vz),impulse:0})
      }
    }
    for(const b of balls)if(!b.fall){b.x+=first*b.vx;b.z+=first*b.vz}
    dt-=first
    if(!contacts.length)break
    const passes=contacts.length===1?1:12
    for(let n=0;n<passes;n++)for(const hit of contacts){
      const {a,b,nx,nz}=hit
      const approach=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz
      const push=Math.max(-hit.impulse,(hit.exit+approach)*.5)
      hit.impulse+=push
      a.vx-=push*nx;a.vz-=push*nz
      b.vx+=push*nx;b.vz+=push*nz
      clash=Math.max(clash,hit.impulse)
    }
  }
  return clash
}

export class Billiards{
  balls:Ball[]=[]
  progress=0
  dt=0
  mode=0
  hand=1
  reset(exercise=false){
    this.mode=+exercise
    this.progress=this.dt=0
    this.balls=[ball(0,spot(exercise),whiteZ)]
    if(exercise){
      // Cut the yellow into one corner. Mirror the problem after a pot.
      const z=.127
      let x=0
      for(let j=0;j<6;j++)x=D*(X-x)/Math.hypot(X-x,Z-z)
      this.balls.push(ball(1,x*this.hand,z))
    }else{
      const order=[1,11,6,9,8,3,4,10,5,13,14,2,15,12,7]
      for(let row=0,j=0;row<5;row++)for(let col=0;col<=row;col++){
        const spacing=D+.00011
        this.balls.push(ball(order[j++],(col-row*.5)*spacing,Z*.5+row*spacing*Math.sqrt(.75)))
      }
    }
  }
  hit(angle:number){
    const speed=this.mode?2.28:9.4
    const cue=this.balls[0]
    cue.vx=speed*Math.sin(angle);cue.vz=speed*Math.cos(angle)
  }
  advance(seconds:number,sound?:(frequency:number,volume:number)=>void){
    this.dt+=seconds
    let clash=0,rail=0,pots=0
    while(this.dt+1e-10>=timestep){
      this.dt-=timestep;this.progress+=timestep
      clash=Math.max(clash,roll(this.balls,timestep))
      for(const b of this.balls){
        if(b.fall){b.fall+=timestep;continue}
        const x=Math.abs(b.x),z=Math.abs(b.z)
        if(x>X-.063&&Math.hypot(x-X,Math.min(z,Math.abs(z-Z)))<.0571){
          b.fall=timestep;pots++
          if(this.mode&&b.number)this.hand*=-1
          continue
        }
        if(x>X-R){
          b.x=Math.sign(b.x)*(X-R)
          b.vx=-Math.sign(b.x)*Math.abs(b.vx)*.784
          rail=Math.max(rail,Math.abs(b.vx))
        }
        if(z>Z-R){
          b.z=Math.sign(b.z)*(Z-R)
          b.vz=-Math.sign(b.z)*Math.abs(b.vz)*.784
          rail=Math.max(rail,Math.abs(b.vz))
        }
        drag(b)
      }
    }
    if(pots)sound?.(249,.091)
    if(clash>.32)sound?.(1358,.014*Math.min(5,clash))
    if(rail>.47)sound?.(608,.01*Math.min(5,rail))
  }
}

const sphere=new T.SphereGeometry(R,14,10)
const colour=new T.MeshStandardMaterial({roughness:.32})
const stripe=new T.MeshStandardMaterial({roughness:.32})
stripe.onBeforeCompile=shader=>{
  shader.vertexShader='varying float band;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n band=normal.y;')
  shader.fragmentShader='varying float band;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.956,.924,.826),smoothstep(.47,.54,abs(band)));')
}
const handle=new T.MeshStandardMaterial({vertexColors:true})
const matrix=new T.Matrix4(),angle=new T.Euler(),scale=new T.Vector3()
function cue(){
  const m=new Batch()
  const stick=(u:number,v:number,c:number)=>m.tube([0,.113*u,-u],[0,.113*v,-v],.006+u*.007,.006+v*.007,c,9)
  stick(0,.019,0x4e697c);stick(.019,.07,cream);stick(.07,.846,0xe7c283)
  stick(.846,.931,0x693824);stick(.931,.949,cream);stick(.949,1.386,0x372b29)
  stick(1.386,1.409,cream);stick(1.409,1.452,0x272022)
  return m.mesh(handle,false)
}

export function poolTable(r:Room,x:number,z:number,yaw:number,exercise=false,felt=0x277454){
  const m=r.m,dark=0x201d1f
  m.frame(x,0,z,yaw,()=>{
    m.box(0,.581,0,1.407,.344,2.545,dark,WOOD)
    m.box(0,.443,0,1.426,.039,2.566,trim,STEEL)
    m.box(0,.756,0,X*2,.034,Z*2,felt,UPHOLSTERY)
    for(const s of [-1,1]){
      m.box(0,.767,s*(Z+.069),1.131,.096,.137,dark,WOOD)
      m.box(0,.789,s*(Z+.026),1.057,.043,.053,felt,UPHOLSTERY)
      m.box(0,.729,s*(Z+.139),1.192,.037,.015,cream,STEEL)
      for(let j=-1;j<=1;j++)m.post(j*.292,.814,s*(Z+.091),.005,.009,cream,6)
      for(const t of [-1,1]){
        m.box(s*.511,.219,t*.941,.258,.408,.331,dark,WOOD)
        m.post(s*.511,0,t*.941,.037,.138,trim,12)
        m.box(s*(X+.069),.766,t*X,.138,.098,1.087,dark,WOOD)
        m.box(s*(X+.028),.788,t*X,.054,.044,1.044,felt,UPHOLSTERY)
        m.box(s*(X+.144),.728,t*X,.014,.037,1.115,cream,STEEL)
        m.box(s*(X+.054),.69,t*(Z+.046),.162,.224,.169,trim,STEEL)
        for(let j=-1;j<=1;j++)m.post(s*(X+.091),.814,t*X+j*.292,.005,.009,cream,6)
      }
      for(const t of [-1,0,1]){
        m.post(s*X,.708,t*Z,.089,.071,dark,14)
        m.post(s*X,.797,t*Z,.005,.063,0x060508,14)
      }
    }
  })
  r.block(x,z,2*X+.271,2*Z+.277,yaw,.835,false)
  const race=new Billiards()
  race.reset(exercise)
  const group=new T.Group()
  group.position.set(x,0,z);group.rotation.y=yaw
  const solids=new T.InstancedMesh(sphere,colour,exercise?2:9)
  const stripes=new T.InstancedMesh(sphere,stripe,exercise?0:7)
  for(const set of [solids,stripes]){
    set.userData.shared=true
    set.castShadow=true
    set.frustumCulled=false
    if(set.count)group.add(set)
  }
  const stick=cue()
  stick.name='Pool cue'
  group.add(stick)
  r.group.add(group)
  const paint=()=>{
    for(const b of race.balls){
      const set=b.number>8?stripes:solids,n=b.number>8?b.number-9:b.number
      set.setColorAt(n,new T.Color(palette[b.number>8?b.number-8:b.number]))
      matrix.makeRotationFromEuler(angle.set(b.rx,.551*b.number,b.rz))
      if(b.fall)matrix.scale(scale.setScalar(1-smooth(.013,.143,b.fall)))
      matrix.setPosition(b.x,tipY-Math.min(.192,b.fall*b.fall*4.91),b.z)
      set.setMatrixAt(n,matrix)
    }
    solids.instanceMatrix.needsUpdate=true
    stripes.instanceMatrix.needsUpdate=true
  }
  let t=-1,direction=0,sound:undefined|((frequency:number,volume:number)=>void)
  stick.visible=false;paint()
  const p=r.world(...local(x,z,yaw,shoulder+spot(exercise),-stance)),face=r.yaw+yaw
  r.activity.interact(p[0],r.y,p[1],exercise?words('west-pool.action.sink-the-yellow'):words('west-pool.action.break-the-rack'),(note,heading)=>{
    race.reset(exercise)
    direction=cueAngle(face+pi,heading??face+pi,exercise)
    aimCue(direction)
    t=0;paint()
    sound=(freq,vol)=>note(freq,vol,.074,0)
  },1.511,'pool',face)
  r.activity.animate(dt=>{
    if(t<0)return
    const before=t
    t+=dt
    stick.visible=t<.936
    if(stick.visible){
      const u=tipStroke(t)-R
      stick.rotation.y=direction
      stick.position.set(spot(exercise)+Math.sin(direction)*u,tipY-.113*(u+R),whiteZ+Math.cos(direction)*u)
      stick.scale.setScalar(smooth(.091,.231,t)*(1-smooth(.746,.936,t)))
    }
    if(t>=strike){
      if(before<strike){
        race.hit(direction);sound?.(929,.063)
      }
      race.advance(t-Math.max(before,strike),sound)
      paint()
    }
    if(t>12||t>1&&race.balls.every(b=>b.fall?b.fall>.211:b.vx===0&&b.vz===0)){
      t=-1;sound=undefined
      // The drill is set up again for the next shot. A broken rack stays as it lies.
      if(exercise){race.reset(true);paint()}
    }
  })
}

import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import type {Room} from './room.ts'
import type {PlayNote} from './actions.ts'
import {Batch,STEEL,WOOD} from './mesh.ts'
import {local,clamp,wrap,smooth} from './geo.ts'
import {pi,trim} from './west-shell.ts'

const length=.613,width=.339,ballRadius=.0174,goal=.106
const step=1/360,contact=.25,field=.834,handle=.928,grip=.567,stance=.861
const positions=[[-.525,1,0],[-.375,2,.232],[-.075,5,.121],[.225,3,.196]]
const attack=.225
const colour=[0xaa3023,0xf0cf72]
const neutral=0x1b2726
const forward=(t:number)=>-.662*smooth(.06,.212,t)+1.324*smooth(.212,.288,t)-.662*smooth(.364,.59,t)
const keeper=(t:number)=>.062*Math.sin(4.46*t)
const finish=2.24
export const handleY=handle,gripReach=grip-stance

// A shot starts at the middle striker's toe. Solve in the shooter's frame,
// then rotate the entire play through a half-turn for the opposite side.
export class TableSoccer{
  x=attack+.011+ballRadius
  z=0
  vx=0
  vz=0
  elapsed=0
  scored=0
  age=0
  aim=0
  hits=0
  private ticks=0
  private note?:PlayNote
  constructor(heading=0,note?:PlayNote){
    this.note=note
    this.aim=clamp(wrap(heading)*.679,-.558,.558)
  }
  advance(dt:number){
    this.elapsed=Math.min(finish,this.elapsed+dt)
    while((this.ticks+1)*step<=this.elapsed+1e-9){
      this.ticks++
      this.age=this.ticks*step
      if(this.scored||this.age<contact)continue
      if(this.ticks===90){
        this.vx=2.342
        this.vz=this.vx*this.aim
        this.note?.(286,.049,.076,0)
      }
      this.integrate()
    }
  }
  private integrate(){
    const r=ballRadius
    this.x+=this.vx*step
    this.z+=this.vz*step
    if(Math.abs(this.z)>width-r){
      const s=Math.sign(this.z)
      this.z=s*(width-r)
      this.vz=-s*Math.abs(this.vz)*.79
      this.knock()
    }
    if(Math.abs(this.x)>length-r){
      const s=Math.sign(this.x)
      if(Math.abs(this.z)<goal-r){
        if(Math.abs(this.x)>length+r){
          this.scored=s
          this.note?.(739,.056,.172,0)
          this.note?.(932,.064,.217,.108)
          this.note?.(1108,.058,.26,.176)
          return
        }
      }else{
        this.x=s*(length-r)
        this.vx=-s*Math.abs(this.vx)*.76
        this.knock()
      }
    }
    for(const s of [-1,1])for(const [u,n,pitch] of positions){
      const k=s===1&&u===attack
      if(k&&this.age<.341)continue
      const angle=k?forward(this.age):0
      if(Math.abs(angle)>.584)continue
      const x=s*(u+.077*Math.sin(angle))
      if(Math.abs(x-this.x)>.036)continue
      const shift=n===1?-s*keeper(this.age):0
      for(let i=0;i<n;i++){
        const z=(i-(n-1)*.5)*pitch+shift
        const dx=this.x-x,dz=this.z-z,d=Math.hypot(dx,dz)
        const reach=r+.015
        if(d>=reach||d<.0001)continue
        const ax=dx/d,az=dz/d
        const speed=this.vx*ax+this.vz*az
        this.x=x+reach*ax;this.z=z+reach*az
        if(speed<0){
          this.vx-=1.689*speed*ax
          this.vz-=1.689*speed*az
          this.knock()
        }
      }
    }
    const v=Math.hypot(this.vx,this.vz)
    const drag=v===0?0:Math.max(0,1-.552*step/v)
    this.vx*=drag;this.vz*=drag
  }
  private knock(){
    if(this.hits++<7&&Math.hypot(this.vx,this.vz)>.27)this.note?.(177+this.hits*19,.031,.064,0)
  }
}

function box(m:Batch){
  const stain=0x7f402b
  m.box(0,.62,0,1.451,.368,.756,stain,WOOD)
  m.box(0,field-.018,0,1.276,.037,.718,0x267048)
  m.horizontal(0,field+.002,0,.009,.679,0xe0e5cb)
  for(let i=0;i<26;i++){
    const a=(i+.5)*pi/13
    m.horizontal(.119*Math.sin(a),field+.003,.119*Math.cos(a),.03,.009,0xe0e5cb,a)
  }
  for(const k of [-1,1]){
    m.box(0,.872,k*.371,1.469,.207,.064,stain,WOOD)
    m.box(0,.977,k*.371,1.47,.018,.077,neutral)
    m.box(k*.665,.872,0,.099,.201,.735,stain,WOOD)
    m.box(k*.612,.869,0,.009,.069,.212,neutral)
    m.box(k*.668,.977,0,.103,.016,.734,neutral)
    m.tube([k*.665,1.022,-.274],[k*.665,1.022,.274],.005,.005,trim,6,STEEL)
    m.horizontal(k*.466,field+.003,0,.007,.354,0xf8edd4)
    for(const j of [-1,1]){
      m.post(k*.665,.979,j*.274,.059,.014,trim,7,.014,STEEL)
      m.box(k*.621,.219,j*.281,.114,.448,.115,stain,WOOD)
      m.post(k*.621,0,j*.281,.049,.063,neutral,8)
      m.horizontal(k*.539,field+.003,j*.176,.147,.007,0xf8edd4)
    }
  }
}
function rod(m:Batch,n:number,pitch:number,c:number){
  m.tube([0,0,-.531],[0,0,.637],.009,.009,trim,8,STEEL)
  m.tube([0,0,grip-.073],[0,0,grip+.073],.021,.022,neutral,9)
  for(let i=0;i<5;i++)m.tube([0,0,grip-.063+i*.03],[0,0,grip-.057+i*.03],.023,.023,c,9)
  for(const k of [-1,1])m.tube([0,0,.307*k],[0,0,.327*k],.022,.022,neutral,9)
  for(let j=0;j<n;j++){
    const z=(j-(n-1)*.5)*pitch
    m.box(0,.006,z,.031,.064,.041,c)
    m.post(0,.036,z,.032,.016,neutral,7)
    m.box(0,-.046,z,.027,.046,.024,neutral)
    m.box(0,-.075,z,.022,.026,.031,c)
    m.box(.017,.021,z,.004,.018,.02,0xf6edd1)
  }
}

export function foosball(r:Room,x:number,z:number,a=0){
  r.m.frame(x,0,z,a,()=>box(r.m))
  r.block(x,z,1.467,.991,a,1.026,false)
  const pieces=new T.Group()
  pieces.position.set(x,0,z);pieces.rotation.y=a
  r.group.add(pieces)
  const colourMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.76})
  const ball=new T.Mesh(new T.SphereGeometry(ballRadius,14,11),
    new T.MeshStandardMaterial({color:0xfefcea,emissive:0x565540}))
  ball.name='Foosball'
  pieces.add(ball)
  const handles:T.Mesh[][]=[[],[]]
  const score=[0,0]
  const pegs:T.Mesh[][]=[[],[]]
  let shot=new TableSoccer(),side=1,active=false
  for(const [id,k] of [1,-1].entries()){
    for(const [u,n,pitch] of positions){
      const batch=new Batch()
      rod(batch,n,pitch,colour[id])
      const shaft=batch.mesh(colourMat,false)
      shaft.name=n===3?'Foosball striker':'Foosball rod'
      shaft.position.set(k*u,handle,0)
      shaft.rotation.order='YXZ'
      shaft.rotation.y=k>0?0:pi
      handles[id].push(shaft)
      pieces.add(shaft)
    }
    for(let j=0;j<5;j++){
      const peg=new Batch()
      peg.box(0,0,0,.032,.036,.029,colour[id])
      const bead=peg.mesh(colourMat,false)
      pieces.add(bead)
      pegs[id].push(bead)
    }
    const p=r.world(...local(x,z,a,.075*k,stance*k))
    const yaw=a+r.yaw+(k>0?pi:0)
    r.activity.interact(p[0],r.y,p[1],words('west-foosball.action.shoot-at-foosball'),(note,heading)=>{
      const straight=yaw+pi
      side=k;active=true
      shot=new TableSoccer((heading??straight)-straight,note)
      draw()
    },1.283,'foosball',yaw)
  }
  function draw(){
    for(const [id,k] of [1,-1].entries()){
      const [keeperRod,,,striker]=handles[id]
      keeperRod.position.z=-k*keeper(shot.age)
      striker.rotation.z=k===side?forward(shot.age):0
      for(let j=0;j<5;j++)pegs[id][j].position.set(k*.665,1.022,k*((j<score[id]?.102:-.24)+j*.033))
    }
    ball.position.set(side*shot.x,field+ballRadius,side*shot.z)
    ball.visible=!shot.scored
  }
  draw()
  r.activity.animate(dt=>{
    if(!active)return
    const before=shot.scored
    shot.advance(dt)
    if(!before&&shot.scored){
      const i=shot.scored*side>0?0:1
      // Five goals win, on either side, and the next one starts another game.
      if(score.includes(5))score.fill(0)
      score[i]++
    }
    draw()
    if(shot.age>=finish-step)active=false
  })
  r.cleanup.push(()=>{colourMat.dispose();ball.material.dispose()})
}

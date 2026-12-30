import {copy as bookCopy} from './things/localized-text-system/screen.ts'
import {display} from './things/localized-text-system/displays.ts'
import * as T from 'three'
import {bounds,lerp,smooth,random,type Ring} from './geo.ts'
import {guides,refreshGuides,type Guide,type Reading} from './field-guides.ts'
import {wrist,reach} from './gestures.ts'
import type {Person} from './people.ts'
import type {Chase} from './camera.ts'
import type {Campus} from './data.ts'

const half=.203,height=.276,angle=.858
const centre=new T.Vector3(),eye=new T.Vector3(),target=new T.Quaternion()
const left=new T.Vector3(),right=new T.Vector3()

function paper(campus:Campus,id:number,n:number,side:number){
  const page=document.createElement('canvas')
  page.width=512;page.height=696
  const texture=new T.CanvasTexture(page)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  function print(){
    refreshGuides()
    paintPage(page,campus,guides[id],n,side)
    texture.needsUpdate=true
  }
  display(texture,print)
  print()
  return texture
}
function paintPage(page:HTMLCanvasElement,campus:Campus,book:Guide,n:number,side:number){
  const g=page.getContext('2d')!,ink='#262a28',red='#aa492d',quiet='#605944'
  g.fillStyle='#fffae6';g.fillRect(0,0,512,696)
  const rnd=random(32414+n)
  for(let i=0;i<26000;i++){
    g.fillStyle=i%2?'rgba(85,66,44,.078)':'rgba(255,255,255,.16)'
    g.fillRect(rnd()*512,rnd()*696,rnd()*2.33,1.2)
  }
  function write(text:string,x:number,y:number,font:string,c=ink,align:CanvasTextAlign='left',width=435){
    g.textAlign=align;g.fillStyle=c;g.font=font
    g.fillText(text,x,y,width)
  }
  function line(x:number,y:number,u:number,v:number,width=1,c=quiet){
    g.lineWidth=width;g.strokeStyle=c
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
  }
  write(side>0?bookCopy('display.panel.brand'):book.title.toUpperCase(),256,58,'bold 21px sans-serif',book.colour,'center')
  line(46,78,466,78)
  const [heading,at,place,copy]=book.pages[n]
  if(side<0){
    write('0'+(n+1),49,158,'italic 52px Georgia, serif',red)
    write(heading,47,223,'bold 43px Georgia, serif',ink,'left',420)
    const font='31px Georgia, serif'
    g.font=font
    let row='',y=287
    for(const s of copy.split(' ')){
      const next=(row?row+' ':'')+s
      if(g.measureText(next).width>414){write(row,49,y,font);y+=41;row=s}
      else row=next
    }
    write(row,49,y,font)
  }else{
    const [x,z]=at
    const scale=1.383
    const trace=(p:Ring,close=false)=>{
      const [a,b,c,d]=bounds(p)
      if(a>x+151||c<x-151||b>z+151||d<z-151)return false
      g.beginPath()
      for(let i=0;i<p.length;i++)i?g.lineTo(...p[i]):g.moveTo(...p[i])
      if(close)g.closePath()
      return true
    }
    g.save()
    g.translate(256,328)
    g.beginPath();g.arc(0,0,208,0,2*Math.PI);g.clip()
    g.fillStyle='#eae5ce';g.fillRect(-215,-215,430,430)
    g.scale(scale,scale);g.translate(-x,-z)
    for(const a of campus.areas){
      if(!['water','wood','pitch','grass','park'].includes(a.type)||!trace(a.p,true))continue
      g.fillStyle=a.type==='water'?'#90bdd3':'#c3d2af';g.fill()
    }
    for(const s of campus.streets){
      if(!['stream','foot','road','service','bike','rail','steps'].includes(s.type)||!trace(s.p))continue
      g.lineWidth=s.type==='rail'?1:Math.max(1.3,s.w)
      g.strokeStyle=s.type==='stream'?'#86b4c5':s.type==='rail'?'#84836e':'#fffcef'
      g.stroke()
    }
    for(const b of campus.blocks)if(trace(b.p,true)){
      g.fillStyle='#73867a'
      g.fill()
      for(const h of b.holes||[])if(trace(h,true)){g.fillStyle='#f1ead9';g.fill()}
    }
    g.restore()
    g.strokeStyle=quiet;g.lineWidth=1.5
    g.beginPath();g.arc(256,328,208,0,Math.PI*2);g.stroke()
    for(const [r,c] of [[19,red],[11,'#fff9e0'],[6,red]] as const){
      g.beginPath();g.arc(256,328,r,0,Math.PI*2);g.fillStyle=c;g.fill()
    }
    write(bookCopy('display.panel.north'),63,137,'bold 20px sans-serif')
    line(63,150,63,183,2)
    line(63,147,58,161,3)
    line(63,147,68,161,3)
    write(place,256,584,'italic 32px Georgia, serif',book.colour,'center',417)
  }
  write(String(2*n+(side<0?1:2)),256,654,'24px Georgia, serif',quiet,'center')
  const shade=g.createLinearGradient(side<0?512:0,0,side<0?432:80,0)
  shade.addColorStop(0,'rgba(68,53,29,.37)')
  shade.addColorStop(.23,'rgba(68,53,29,.12)')
  shade.addColorStop(1,'rgba(68,53,29,0)')
  g.fillStyle=shade;g.fillRect(0,0,512,696)
}

function leaf(){
  const page=new T.Mesh(new T.PlaneGeometry(half,height,24,5),new T.MeshBasicMaterial({side:T.DoubleSide}))
  page.frustumCulled=false
  return page
}
// Move the page around its binding. The edge follows the reader's fingers
// and the middle of the sheet curls just behind it.
function bend(page:ReturnType<typeof leaf>,map:T.Texture,turn:number,lift=false){
  if(!lift&&page.material.map===map)return
  page.material.map=map
  const p=page.geometry.attributes.position,uv=page.geometry.attributes.uv
  for(let i=0;i<p.count;i++){
    const d=turn>.5?1-uv.getX(i):uv.getX(i),v=uv.getY(i)
    const t=turn*Math.PI-.336*Math.sin(turn*Math.PI)*(1.094-d)*(v+.418)
    const x=half*d*Math.cos(t),z=half*d*Math.sin(t)
    p.setXYZ(i,x,(v-.5)*height,z+.009*Math.sin(Math.PI*d)+d*.0083+(lift?.002:0))
  }
  p.needsUpdate=true
}

export class PocketBook {
  group=new T.Group()
  cover=new T.MeshStandardMaterial({roughness:.815})
  a=leaf();b=leaf();curl=leaf()
  id=-1
  printed:T.Texture[]=[]
  constructor(){
    const box=(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material)=>{
      const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m)
      mesh.position.set(x,y,z)
      this.group.add(mesh)
    }
    const edge=new T.MeshStandardMaterial({color:0xddd6bd})
    for(const s of [-1,1]){
      box(s*half/2,0,-.016,half+.009,height+.01,.006,this.cover)
      box(s*half/2,0,-.006,half-.001,height-.001,.017,edge)
      for(let k=0;k<3;k++)
        box(s*half/2,0,-.01+k*.005,half,height+.001,.001,new T.MeshStandardMaterial({color:0xb8ac90}))
    }
    box(0,0,-.014,.018,height+.01,.018,this.cover)
    box(.094,-.11,-.009,.012,.112,.002,new T.MeshStandardMaterial({color:0x982e19}))
    this.group.add(this.a,this.b,this.curl)
  }
  draw(book:Reading,actor:Person,campus:Campus,cam:Chase,t:number,seated:boolean){
    if(!this.group.parent)actor.group.add(this.group)
    const title=guides[book.id]
    if(this.id!==book.id){
      this.id=book.id
      this.cover.color.set(title.colour)
      for(const p of this.printed)p.dispose()
      this.printed=[]
    }
    const get=(i:number)=>this.printed[i]??=paper(campus,book.id,i>>1,i%2?1:-1)
    const since=book.opened===undefined?0:t-book.opened
    const reading=book.opened!==undefined
    const show=smooth(.036,.438,since)
    const tilt=reading?smooth(.02,.45,since):0
    const held=reading||actor.model.visible
    if(show>.57){
      actor.model.visible=true
      actor.reading.value=1
    }
    this.group.visible=held
    if(!held)return
    const pickup=smooth(.08,.418,t-book.held)
    const turn=reading?smooth(.02,.756,t-book.turn):1
    const active=book.spread>0&&turn<1
    const first=2*book.spread
    bend(this.a,get(first-(active?2:0)),1)
    bend(this.b,get(first+1),0)
    this.curl.visible=active
    if(active)bend(this.curl,get(first-(turn>.5?0:1)),turn,true)
    const z=-(.338+.032*tilt),y=(seated?.852:1.136)+.109*tilt
    const lift=active?Math.sin(Math.PI*turn):0
    this.group.position.set(.019,y,z)
    this.group.rotation.set(-angle-.137*(1-tilt),0,.028*(1-tilt))
    this.group.scale.setScalar(pickup)
    const reachHand=(pos:T.Vector3,side:number,advance:number)=>{
      const s=side<0?-1:1
      const x=.205*side+.018
      const y0=y-.061+.158*advance
      const z0=z+.143-.085*advance
      pos.copy(reach(actor,s>0,x+s*.034,y0,z0,pickup))
      wrist(actor,s>0,1.61,s*.11,pickup)
    }
    if(!actor.body?.controlled)actor.bones.Head.rotation.x-=.291
    reachHand(left,-1,0)
    reachHand(right,active?Math.cos(Math.PI*turn)*.849+smooth(.689,1,turn)*1.849:1,lift)
    if(!reading)return
    const camera=cam.camera
    // Approach the pages from just over the shoulder. Keep the player's
    // orbit and wheel setting intact for when they put the book down.
    actor.group.localToWorld(centre.set(.019,y,z))
    actor.group.localToWorld(eye.set(.019,y+.425*Math.sin(angle),z+.425*Math.cos(angle)))
    const old=target.copy(camera.quaternion)
    const from=camera.position.clone()
    camera.position.copy(eye)
    camera.lookAt(centre)
    camera.position.lerpVectors(from,eye,show)
    camera.quaternion.slerp(old,1-show)
    const span=Math.max(.411,.447/camera.aspect)
    camera.fov=lerp(camera.fov,Math.atan2(span,.85)*360/Math.PI,show)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
}

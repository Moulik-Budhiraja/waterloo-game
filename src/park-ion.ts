import {Batch,STEEL,PAINT,LIGHT,type V} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import type {CampusProps} from './site.ts'
import type {Station} from './rail-line.ts'
import {local,smooth} from './geo.ts'

// The platforms on the two one-way downtown loops are not shared.
// Route 301 calls at sixteen stops in each direction.
export const ionStops=[
  'Conestoga','Northfield','Research and Technology','University of Waterloo','Laurier – Waterloo Park',
  ['Willis Way','Waterloo Public Square'],'Allen','Grand River Hospital','Central Station',
  ['Victoria Park','Kitchener City Hall'],['Queen','Frederick'],'Kitchener Market','Borden','Mill','Block Line','Fairway'
].map(s=>typeof s==='string'?[s,s]:s)
export function stopList(south:boolean){
  const stops=ionStops.map(a=>a[south?0:1])
  return south?stops:stops.reverse()
}
const navy=0x184f87,paper=0xeae9de,ink=0x2d3b48,green=0x2e7049

// Stand in front of the panel looking towards its +Z face.
export function routeBoard(m:Batch,gfx:Graphics,park:boolean){
  m.box(0,1.393,.088,1.218,1.716,.019,paper)
  gfx.poster.sign(m,'301   ION light rail',0,2.154,.108,1.201,.179,0,navy,0xf3f4ed)
  const here=park?4:3
  for(const way of [0,1]){
    const x=way?.066:-.528
    const terminus=way?'Conestoga':'Fairway'
    gfx.poster.sign(m,'To '+terminus,x+.207,1.974,.114,.542,.098,0,ink,paper)
    const height=1.823
    const y=(i:number)=>height-i*.071
    m.box(x,1.303,.102,.016,1.095,.013,navy)
    for(let j=0;j<ionStops.length;j++){
      const i=way?15-j:j
      const title=ionStops[i][way]
      const w=Math.min(.449,title.length*.021+.057)
      const bg=i===here?green:paper
      if(i===here)m.box(x+.213,y(j),.111,.564,.072,.011,green)
      m.box(x,y(j),.124,.032,.032,.009,i===here?paper:navy)
      m.box(x,y(j),.13,.013,.013,.003,i===here?green:paper)
      gfx.poster.sign(m,title,x+.042+w*.5,y(j),.119,w,.053,0,bg,i===here?paper:ink)
    }
  }
  m.box(0,.689,.106,1.119,.015,.009,green)
  gfx.poster.sign(m,park?'Laurier – Waterloo Park   6005 / 6119':'University of Waterloo   6004 / 6120',
    0,.606,.108,1.108,.087,0,green,paper)
}

// Blue and white multi-modal placards on the two approach ramps. Facing
// the island from the opposite end exchanges the directions of the signs.
export function directionBoard(m:Batch,gfx:Graphics,towardSouth:boolean){
  if(towardSouth)m.box(0,2.81,0,2.646,.587,.104,0x232a31,STEEL)
  for(const side of [-1,1]){
    const south=towardSouth?side>0:side<0
    const x=side*.66
    gfx.poster.sign(m,south?'To Fairway':'To Conestoga',x,2.692,.059,1.169,.17,0,0x232a31,0xefeee8)
    gfx.poster.sign(m,'ION',x,2.921,.058,.316,.142,0,0xe8e7df,0x1c548d,'rail')
    const u=x+side*.438
    m.box(u,2.939,.063,.196,.032,.015,paper)
    m.tri([u-.032*side,2.939-.087*side,.074],[u+.105*side,2.939,.074],[u-.032*side,2.939+.087*side,.074],paper)
  }
}

export function insideRoute(m:Batch,gfx:Graphics,side:number,south:boolean){
  const c=side*1.141
  m.frame(0,2.513,c,side<0?0:Math.PI,()=>{
    m.box(0,0,0,2.977,.17,.014,paper)
    const axis=-side*(south?1:-1)
    const stops=stopList(south)
    for(let j=0;j<stops.length;j++){
      const x=axis*(j-7.5)*.18
      m.box(x,0,.009,.184,.011,.005,navy)
      m.box(x,0,.015,.026,.026,.006,j===0||j===15?green:navy)
      m.box(x,0,.02,.011,.011,.006,paper)
      const title=stops[j]
      gfx.poster.sign(m,title,x,j%2?.045:-.046,.012,Math.min(.296,.016*title.length),.052,0,paper,ink)
    }
  })
}

export function readers(s:Station):[number,number,number][]{
  return [[-s.half+11.071,.191,-Math.PI*.5],[s.half-13.14,.214,Math.PI*.5]]
}
// The head of the EasyGO post tilts up to face a person entering the
// island. The rim, screen, target and illuminated ring share that plane.
const readerFace=(x:number,y:number,h=0):V=>[x,1.27+.8*y+.6*h,.166-.6*y+.8*h]
function lamp(m:Batch,green:boolean){
  const h=green?.013:.01
  m.tube(readerFace(0,0,h-.002),readerFace(0,0,h),.047,.047,green?0x28fc73:0x90bd83,18,green?LIGHT:PAINT)
}
export function validator(m:Batch,gfx:Graphics){
  const steel=0xbfc5c2
  m.post(0,-.016,0,.09,.15,ink,16,.136,STEEL)
  m.post(0,.044,0,1.132,.112,steel,20,.112,STEEL)
  m.post(0,1.142,0,.029,.116,ink,20,.116,STEEL)
  for(let i=0;i<24;i++){
    const theta=i*Math.PI/12
    const edge=(a:number)=>readerFace(.155*Math.cos(a),.069+.194*Math.sin(a))
    const stem=(a:number):V=>[.114*Math.cos(a),1.171,-.114*Math.sin(a)]
    const a=edge(theta),b=edge(theta+Math.PI/12)
    m.quad(stem(theta),stem(theta+Math.PI/12),b,a,steel,STEEL)
    m.tri(readerFace(0,.069),a,b,steel,STEEL)
  }
  function plate(w:number,b:number,t:number,h:number,c:number){
    m.quad(readerFace(-w,b,h),readerFace(w,b,h),readerFace(w,t,h),readerFace(-w,t,h),c)
  }
  plate(.102,-.071,.205,.004,0x314f99)
  plate(.076,.067,.181,.006,0x1a2d46)
  plate(.071,.073,.174,.008,0xb6c6b9)
  for(let j=0;j<3;j++)plate(.053-j*.011,.097+j*.022,.103+j*.022,.01,ink)
  lamp(m,false)
  m.tube(readerFace(0,0,.014),readerFace(0,0,.016),.033,.033,paper,16)
  plate(.016,-.011,.011,.018,navy)
  m.box(0,1.079,.112,.057,.015,.008,0x232927)
  gfx.poster.sign(m,'EasyGO',0,.991,.115,.13,.038,0,steel,ink)
  m.post(.383,-.132,0,1.25,.021,ink,8)
  m.box(.383,.776,0,.395,.688,.045,ink)
  m.box(.383,.776,.026,.376,.667,.011,paper)
  for(const [text,y] of [['Pay before',1.058],['you board',.974]] as const){
    gfx.poster.sign(m,text,.383,y,.033,.376,.086,0,0x398342,paper)
  }
  for(const [i,text] of ['EasyGO fare card','Tap to pay','Tickets and passes','Carry proof of payment'].entries()){
    gfx.poster.sign(m,text,.383,.856-i*.105,.034,.348,.058,0,paper,ink)
  }
}

export function payment(site:CampusProps,s:Station){
  for(const [u,v,a] of readers(s)){
    const [cx,cz]=s.world(u,v),yaw=s.theta+a,y=s.deck(u)
    const [x,z]=local(cx,cz,yaw,-.28,.824)
    const m=new Batch(),c=new Batch()
    lamp(m,true)
    c.box(0,0,0,.086,.054,.002,0xe3e7df)
    c.box(0,.014,.002,.085,.022,.002,0x27845b)
    c.box(.01,-.012,.002,.054,.013,.002,navy)
    const light=m.mesh(site.gfx.walls),card=c.mesh(site.gfx.walls)
    light.position.set(cx,y,cz);light.rotation.y=yaw
    card.rotation.set(-.6435,yaw,0,'YXZ')
    light.visible=card.visible=false
    site.group.add(card,light)
    let time=2
    site.interact(x,y,z,'Tap EasyGO card',note=>{
      time=0
      note?.(790,.056,.135,.337)
    },1.57,'push',yaw+Math.PI)
    site.animate(dt=>{
      if(time>1.664)return
      time+=dt
      light.visible=time>.327&&time<1.648
      card.visible=time>.148&&time<.443
      if(card.visible){
        const advance=.236*(1-smooth(.091,.375,time))
        const [X,Z]=local(cx,cz,yaw,0,.188+advance)
        card.position.set(X,y+1.279,Z)
      }
    })
  }
}

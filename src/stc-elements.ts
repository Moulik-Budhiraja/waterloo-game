import {label as words,relabel} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {half,silver,ink,ivory} from './furniture.ts'
import {LIGHT,PAINT,STEEL,STONE} from './mesh.ts'
import type {Room} from './room.ts'

const wall=-166.392,face=wall-.356
const copper=0xb97547,cream=0xece5d7
const material=new T.MeshBasicMaterial({vertexColors:true})
function closeUp(r:Room,u:number,seconds=8){
  const [x,z]=r.world(face-.053,u)
  return {x,z,y:r.y+1.247,yaw:r.yaw-half,width:1.247,height:1.116,seconds}
}
// Prominent visible lines in nm from the NIST strong-line tables.
export const spectra=[
  [[410.17,0x823dff],[434.05,0x5f52ff],[486.13,0x00c1ff],[656.28,0xff2415]],
  [[447.15,0x405aff],[501.57,0x00db96],[587.56,0xffde00],[667.82,0xff3016],[706.52,0xd32a23]]
]

// Hexagonal display boxes along the discovery timeline outside 0060.
function display(r:Room,z:number,title:string){
  const {m}=r
  m.frame(wall,1.247,z,-half,()=>{
    m.tube([0,0,0],[0,0,.338],.626,.626,ink,6,PAINT)
    m.tube([0,0,.334],[0,0,.35],.601,.601,ivory,6,PAINT)
    m.box(0,-.336,.354,.482,.026,.019,ink)
    for(let i=0;i<4;i++)m.box(0,-.39-i*.024,.355,.362-.032*i,.009,.017,0x787778)
  })
  r.label(title,face-.012,1.575,z,.567,.094,-half,cream,ink)
  r.block(wall-.157,z,1.155,.368,-half,1.87)
  return r.world(face-.222,z)
}

function lamp(r:Room,z:number,x:number,y:number,w:number,h:number,colour:number,name:string){
  const box=new T.BoxGeometry(w,h,.015)
  const c=new T.Color(colour)
  const colors=Array.from({length:box.attributes.position.count},()=>[c.r,c.g,c.b])
  box.setAttribute('color',new T.Float32BufferAttribute(colors.flat(),3))
  const light=new T.Mesh(box,material)
  light.rotation.y=-half
  light.position.set(face-.052,y,z+x)
  light.visible=false;light.name=name
  r.group.add(light)
  r.cleanup.push(()=>box.dispose())
  return light
}

function native(r:Room,z:number){
  const p=display(r,z,'Native elements')
  const colours=[copper,0xb1b6b9,0xf5d439],labels=['copper','silver','sulfur']
  const lights=colours.map((colour,i)=>{
    const x=(i-1)*.311
    r.m.frame(face,1.255,z+x,-half,()=>{
      r.m.tube([0,0,-.035],[0,0,.012],.142,.142,ink,20,STEEL)
      for(let n=0;n<9;n++){
        const a=n*2.399,d=.036*Math.sqrt(n)
        r.m.tube([0,0,.009],[d*Math.cos(a),d*Math.sin(a),.017+.045*(n%3)*.5],.05,.049,colour,5,i===2?STONE:STEEL)
      }
    })
    r.label(['Cu','Ag','S'][i],face-.02,1.052,z+x,.152,.082,-half,ivory,ink)
    return lamp(r,z,x,.981,.193,.019,colour,'Native element '+labels[i])
  })
  let chosen=0,elapsed=0
  const action=r.activity.interact(p[0],r.y,p[1],words('stc-elements.action.touch-copper'),note=>{
    lights.forEach((l,i)=>l.visible=i===chosen)
    note([523,659,392][chosen],.052,.362,0)
    elapsed=8
    chosen=(chosen+1)%3
    relabel(action,words((['stc-elements.action.touch-copper','stc-elements.action.silver','stc-elements.action.sulfur'] as const)[chosen]))
  },1.783)
  action.repeat=true
  action.inspect=closeUp(r,z)
  r.activity.animate(dt=>{
    if(elapsed>0&&(elapsed-=dt)<=0)lights.forEach(l=>l.visible=false)
  })
}

function battery(r:Room,z:number){
  const p=display(r,z,'Voltaic pile')
  r.m.frame(face,1.23,z,-half,()=>{
    for(let j=0;j<14;j++)r.m.post(-.167,-.253+j*.033,.022,.028,.102,j%2?copper:silver,12,.102,STEEL)
    r.m.box(.15,.01,.003,.265,.47,.041,0x45474a,PAINT)
    r.m.tube([-.17,.205,.079],[.132,.272,.071],.009,.009,0x9b3d2e)
    r.m.tube([-.17,-.247,.078],[.132,-.21,.065],.009,.009,ink)
  })
  const lights=Array.from({length:7},(_,i)=>lamp(r,z,.151,1.062+.058*i,.197,.038,i>4?0xffc72f:0x83e5c0,'Voltaic cell'))
  let t=8
  const action=r.activity.interact(p[0],r.y,p[1],words('stc-elements.action.test-the-voltaic-pile'),note=>{
    t=0
    for(let j=0;j<4;j++)note(329.63*Math.pow(2,j/6),.038,.21,.133*j)
  },1.743)
  action.repeat=true
  action.inspect=closeUp(r,z)
  r.activity.animate(dt=>{
    if(t>=8)return
    t+=dt
    const active=Math.min(7,1+Math.floor(t*12),Math.ceil(8-t))
    lights.forEach((l,i)=>l.visible=i<active)
  })
}

function spectrum(r:Room,z:number){
  const p=display(r,z,'Spectrometer')
  r.m.frame(face,1.24,z,-half,()=>{
    r.m.box(0,0,0,.933,.307,.058,0x171821,PAINT)
    for(let i=0;i<7;i++)r.m.box(-.321+i*.107,-.188,.01,.007,.027,.013,ink)
    r.m.box(0,.205,.036,.342,.045,.088,0x38383c,STEEL)
    r.m.box(0,.205,.081,.307,.017,.014,0xc9d8e5,LIGHT)
  })
  for(const [i,s] of ['400','500','600','700 nm'].entries())r.label(s,face-.021,.991,z-.321+i*.214,.148,.047,-half,ivory,ink)
  const lights=spectra.map((lines,i)=>lines.map(([nm,color])=>lamp(r,z,(nm-550)*.00214,1.24,.016,.253,color,i?'He line':'H line')))
  let next=0,t=0
  const action=r.activity.interact(p[0],r.y,p[1],words('stc-elements.action.view-hydrogen-spectrum'),note=>{
    lights.forEach((set,i)=>set.forEach(l=>l.visible=i===next))
    note(next?783.99:587.33,.032,.28,0)
    t=21
    next=1-next
    relabel(action,next?words('stc-elements.action.view-helium-spectrum'):words('stc-elements.action.view-hydrogen-spectrum'))
  },1.769)
  action.repeat=true
  action.inspect=closeUp(r,z,12)
  r.activity.animate(dt=>{
    if(t>0&&(t-=dt)<=0)lights.forEach(set=>set.forEach(l=>l.visible=false))
  })
}

export function elements(r:Room){
  for(const i of [0,1])r.label('STC discovery wall '+i,wall,1.702,122.973+(i+.5)*7.652,7.654,3.3,-half,0x121213,ivory,'art')
  r.m.box(wall+.054,1.686,130.627,.091,3.362,15.314,0x1d1b1f,PAINT)
  r.wall([wall,122.976],[wall,138.276],.04,3.341)
  for(let j=0;j<7;j++)r.m.box(wall-.069,3.031,124.023+j*2.112,.247,.061,.877,0xddd9ce,LIGHT)
  native(r,124.592)
  battery(r,128.147)
  spectrum(r,132.924)
}

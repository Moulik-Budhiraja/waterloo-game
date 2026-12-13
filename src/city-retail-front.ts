import {local} from './geo.ts'
import {GLASS,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,type Batch} from './mesh.ts'
import type {Layout,Edge} from './layout.ts'
import type {Signs} from './graphics.ts'
import type {Physics} from './physics.ts'
import type {Tenant} from './shops-plan.ts'
import {streetGlass} from './shops-arcade.ts'
import {PHILLIP_SHELL,PETRO_TIMS} from './city-retail-plan.ts'

const red=0xd22924,white=0xf4f3ec,yellow=0xffd32a,steel=0x929799,blue=0x265382
const ink=0x25282b,wall=0xe7e6df
function stationTrim(m:Batch,signs:Signs,w:number,h:number,t:Tenant,edge:number){
  const shell=t.id===PHILLIP_SHELL
  const tim=(x:number,y:number,width:number,height:number)=>signs.sign(m,'Tim Hortons',x,y,.108,width,height,0,wall,0xbd1423,'shop')
  const height=shell?.159:.442
  m.box(0,h-height/2,.039,w+.127,height,.26,red,PAINT)
  if(shell)m.box(0,h-.261,.05,w+.128,.202,.257,yellow)
  if(edge===0)return
  m.face(0,(h-.3)*.5,.023,w,h+.3,wall,PANEL)
  const n=Math.max(2,Math.round(w/1.13))
  for(let j=0;j<=n;j++)m.box((j/n-.5)*w,h*.48,.036,.016,h*.963,.028,0xbcbcb7)
  m.box(0,h-1.371,.04,w,.018,.039,0xb8b9b7)
  if(shell){
    if(edge===3)signs.sign(m,'Shell',0,h-.964,.082,2.517,.929,0,white,red,'shop')
    return
  }
  if(edge===1){
    // West elevation faces the short row of customer parking spaces.
    tim(-1.966,h-1.035,3.22,.806)
    const x=1.163
    m.box(x,1.119,.073,1.074,2.309,.108,steel,STEEL)
    m.face(x,1.28,.136,.936,1.835,0x4f656e,GLASS)
    m.box(x,1.23,.153,.977,.046,.05,steel)
    signs.sign(m,'Convenience Store',x,h-1.019,.114,1.981,.761,0,blue,white,'shop')
  }else if(edge===4){
    tim(0,h-.91,1.974,.57)
  }else if(edge===3){
    const x=-1.839
    m.box(x,1.525,.051,2.183,1.326,.179,ink,STEEL)
    for(const s of [-1,1])m.face(x+.524*s,1.525,.153,.956,1.147,0x475863,GLASS)
    m.box(x,.822,.134,2.278,.105,.649,steel)
    m.box(x,2.531,.263,2.661,.144,1.056,red,PAINT)
    tim(x,3.111,2.241,.573)
  }
}

function gasFront(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs,t:Tenant){
  const shell=t.id===PHILLIP_SHELL,{h}=l.b,w=e.length
  for(const [index,q] of l.edges.entries()){
    const [x,z]=local(0,0,-e.yaw,q.x-e.x,q.z-e.z)
    m.frame(x,0,z,q.yaw-e.yaw,()=>stationTrim(m,signs,q.length,h,t,index))
  }
  streetGlass(m,windows,e,t,steel,shell?1.487:2.407,shell?1.657:1.741)
  m.box(0,(h+2.627)/2,-.047,w,h-2.626,.168,wall,PLASTER)
  m.box(0,-.093,.631,w,.207,1.451,0xbab6a7,STONE)
  if(shell){
    m.box(0,2.713,.36,w+.032,.117,.879,white)
    m.box(0,3.111,.768,w,.846,.117,white)
    m.box(0,2.726,.776,w,.113,.129,red)
    m.box(0,3.503,.774,w,.131,.123,yellow)
    signs.sign(m,'Shell',-3.602,3.109,.844,1.877,.609,0,white,red,'shop')
    signs.sign(m,t.sign,-.449,3.114,.844,1.733,.627,0,white,red,'shop')
  }else{
    signs.sign(m,'Tim Hortons',-2.078,3.135,.084,3.136,.757,0,wall,0xbe1423,'shop')
    signs.sign(m,'PETRO-CANADA',4.761,3.158,.079,1.008,.83,0,white,red,'shop')
  }
  stationSteps(l,e,t,undefined,m)
}

function stationSteps(l:Layout,e:Edge,t:Tenant,phys?:Physics,m?:Batch){
  const shell=t.id===PHILLIP_SHELL,base=l.b.base
  const obstacle=(x:number,z:number,w:number,h:number,d:number)=>{
    phys?.outdoor.box(...local(e.x,e.z,e.yaw,x,z),w,d,e.yaw,base-.155,h+.155)
  }
  for(const u of shell?[-4.87,-1.888,1.13,4.546]:[-6.912,-3.997,2.042,5.279,7.083]){
    obstacle(u,.987,.162,.926,.162)
    m?.post(u,-.17,.987,1.067,.089,shell?yellow:steel,10,.087,STEEL)
  }
  const x=shell?4.435:6.49
  obstacle(x,.412,1.563,1.513,.67)
  if(m){
    m.box(x,.727,.412,1.561,1.591,.659,white,SLATS)
    m.box(x,1.447,.758,1.563,.168,.061,shell?red:blue)
    m.box(x,.735,.758,1.328,1.124,.06,steel,SLATS)
  }
}

export function streetProps(phys:Physics,l:Layout,e:Edge,t:Tenant){
  if(t.id===PHILLIP_SHELL||t.id===PETRO_TIMS)stationSteps(l,e,t,phys)
}
export function streetFront(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs,t:Tenant){
  if(t.id===PHILLIP_SHELL||t.id===PETRO_TIMS)return gasFront(m,windows,l,e,signs,t)
}

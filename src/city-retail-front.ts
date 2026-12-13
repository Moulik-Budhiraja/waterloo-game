import {albertShop,DEPOT} from './city-albert-plan.ts'
import {albertShopFront} from './city-albert-front.ts'
import {depotColumns} from './city-albert-towers.ts'
import type {Activity} from './actions.ts'
import {marketPosts} from './city-university-front.ts'
import {local} from './geo.ts'
import {BRICK,GLASS,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,type Batch} from './mesh.ts'
import type {Layout,Edge} from './layout.ts'
import type {Signs} from './graphics.ts'
import type {Physics} from './physics.ts'
import type {Tenant} from './shops-plan.ts'
import {COURT} from './city-linden-plan.ts'
import {lindenGlass} from './city-linden-front.ts'
import {lesterUnit} from './city-lester-plan.ts'
import {lesterFront} from './city-lester-front.ts'
import {streetGlass} from './shops-arcade.ts'
import {PHILLIP_SHELL,PETRO_TIMS,unitAtIcon} from './city-retail-plan.ts'
import {squareSupports} from './city-store-walls.ts'
import {HEYTEA,HOOLAND,KEN,MYUNG,PARCEL,TAHINI,squareUnit} from './city-square-plan.ts'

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

const pi=Math.PI,black=0x262628,fascia=0x333235,pearl=0xe1ded1

// Square black posts with cream brick plinths carry the projecting
// second-floor slab. Do not repeat a post at a party line.
function iconPosts(l:Layout,e:Edge,n:number,m?:Batch,physics?:Physics){
  const positions=[[],[.176,.973],[.037],[.965],[.929],[.758],[.053],[.044],[.962],[.046,.937]]
  const depth=n===1||n===2||n>=8?1.971:1.743
  for(const f of positions[n]){
    const x=(f-.5)*e.length
    physics?.outdoor.box(...local(e.x,e.z,e.yaw,x,depth),.423,.466,e.yaw,l.b.base-.174,6.578,true)
    if(!m)continue
    m.box(x,3.475,depth,.316,5.727,.342,black,STEEL)
    m.box(x,.318,depth,.414,1.118,.447,pearl,BRICK)
    m.box(x,.897,depth,.433,.074,.475,pearl,STONE)
    m.box(x,2.337,depth+.194,.173,.352,.061,0x131619,STEEL)
  }
  if(!m)return
  m.box(0,6.354,depth*.5,e.length+.021,.267,depth+.669,pearl,STONE)
  m.box(0,6.282,depth+.307,e.length+.029,.152,.104,0xb1ac9f,STEEL)
  const count=Math.ceil(e.length/2.44)
  for(let j=0;j<count;j++){
    const x=e.length*((j+.5)/count-.5)
    m.box(x,6.181,depth*.598,.164,.073,.169,0xede8d2)
  }
}

function iconFront(m:Batch,windows:Batch,l:Layout,e:Edge,t:Tenant,signs:Signs,n:number){
  const w=e.length,u=e.door!.t-w/2
  streetGlass(m,windows,e,t,black)
  iconPosts(l,e,n,m)
  m.box(0,3.379,.014,w,1.557,.127,fascia,SLATS)
  m.box(0,3.93,.014,w,.441,.154,black,STEEL)
  m.box(0,2.67,.077,w,.121,.116,black,STEEL)
  m.box(0,-.133,.54,w,.262,1.269,0xaba69d,STONE)
  for(const side of [-1,1]){
    const x=(w*.5-.094)*side
    m.box(x,1.992,.093,.187,4.335,.312,black,STEEL)
    if(n===3&&side===1||n===7&&side===-1)
      m.box(x,1.938,.116,.241,4.423,.469,0x706664,BRICK)
  }
  const width=[0,5.566,3.532,2.336,4.559,3.558,5.137,5.891,5.19,4.052][n]
  const x=n===3?1.339:n===4?.241:n===2?.075:0
  const h=n===4?.963:n===3?1.047:.896,y=n===4?3.191:3.255
  m.box(x,y,.148,width+.124,h+.084,.191,black,STEEL)
  signs.sign(m,t.sign,x,y,.256,width,h,0,t.back,t.ink,'shop')
  const id=n===8?'108':String(n).padStart(2,'0')
  signs.sign(m,id,u,2.397,.144,.276,.146,0,black,white)
  if(n===3){
    m.box(u-1.042,1.327,.146,.531,2.628,.113,black)
    for(const [j,char] of [...'辻利茶舗'].entries())signs.sign(m,char,u-1.042,1.79-j*.337,.209,.351,.341,0,black,white)
  }
  if(n===2||n===4||n===9){
    const pos=n===4?u-.989:u+1.031
    m.box(pos,1.953,.141,.651,.343,.061,black)
    signs.sign(m,'OPEN',pos,1.953,.181,.592,.277,0,black,0xff5850)
  }
  if(n===4){
    signs.sign(m,t.sign+' menu 0',-.802,1.721,.157,2.351,1.192,0,red,white,'art')
    m.face(-.802,1.721,.143,2.348,1.192,0xe6e3dd,0,pi)
  }
  if(n===8){
    const post=u+1.128
    for(const s of [-1,1])m.box(post,1.793+s*.487,.257,.116,.144,.574,black,STEEL)
    for(let i=0;i<11;i++)m.post(post,1.361+.081*i,.462,.081,.102,[red,white,blue,white][i%4],12)
    for(const y of [1.279,2.248])m.post(post,y,.462,.088,.138,silverPole,12,.138,STEEL)
  }
}
const silverPole=0xb6babc

function squareFront(m:Batch,windows:Batch,l:Layout,e:Edge,t:Tenant,signs:Signs){
  const {id}=t,w=e.length,h=l.b.h,d=e.door!,door=d.t-w*.5
  const aluminum=0xb6b9b7
  streetGlass(m,windows,e,t,aluminum)
  m.box(0,-.529,.036,w,1.064,.294,0x908d86,STONE)
  m.box(0,(h+2.583)*.5,-.021,w,h-2.583,.152,0x404747,STEEL)
  m.face(0,(h+2.654)*.5,.064,w-.068,h-2.77,0x698184,GLASS)
  const bays=Math.max(2,Math.round(w/1.619))
  for(let i=0;i<=bays;i++){
    const x=(i/bays-.5)*w
    m.box(x,(h+2.596)*.5,.079,.067,h-2.596,.158,aluminum,STEEL)
  }
  m.box(0,h-.148,.079,w,.231,.152,aluminum,SLATS)
  m.box(0,3.516,.074,w,.078,.123,aluminum,STEEL)
  for(const s of [-1,1])m.box((w*.5-.067)*s,1.987,.043,.129,4.233,.204,aluminum,STEEL)
  const name=(x:number,width:number,height:number)=>{
    m.box(x,3.053,.171,width+.056,height+.043,.135,t.back)
    signs.sign(m,t.sign,x,3.053,.244,width,height,0,t.back,t.ink,'shop')
  }
  if(id===KEN){
    m.tube([door,3.091,.121],[door,3.091,.258],.581,.581,0x141923,30)
    signs.sign(m,t.sign,door,3.091,.262,1.111,1.111,0,t.back,t.ink,'shop')
    const x=door+2.197
    m.box(x,1.482,.127,1.448,2.978,.122,0x91a4a8)
    m.box(x,3.263,.114,1.456,.592,.209,0x53565a,SLATS)
    m.box(door-1.563,1.734,.158,.861,.377,.134,black)
    signs.sign(m,'OPEN',door-1.563,1.733,.232,.796,.32,0,black,0xf8686d)
  }else if(id===TAHINI){
    name(door-.379,3.584,.893)
    m.box(door-1.806,1.211,.142,1.428,2.438,.109,0x87969f)
    m.box(door-1.806,2.981,.096,1.419,.541,.206,0x969790,SLATS)
    signs.sign(m,'OPEN',door+1.492,2.347,.207,.731,.252,0,black,white)
    signs.sign(m,t.sign+' menu 0',door+1.361,1.919,.179,1.227,.723,0,red,white,'art')
  }else if(id===PARCEL){
    name(door-.913,2.912,.836)
    m.box(-1.901,1.557,.148,1.974,1.862,.074,white)
    for(const [i,text] of ['PACKING','SHIPPING','PRINTING'].entries()){
      signs.sign(m,text,-1.901,1.996-i*.46,.198,1.733,.335,0,white,t.back)
    }
  }else{
    name(id===MYUNG?-.945:id===HEYTEA?.763:0,id===MYUNG?4.738:id===HEYTEA?3.036:4.197,.881)
    const x=door<0?w*.5-1.638:-w*.5+1.638
    signs.sign(m,t.sign+' menu 0',x,1.658,.196,1.871,.981,0,black,white,'art')
    m.face(x,1.658,.173,1.895,1.005,0xe4e1d5,0,pi)
  }
}

export function streetProps(phys:Physics,l:Layout,e:Edge,t:Tenant,site?:Activity){
  if(e===l.edges[l.doors[0].edge])marketPosts(t.id,phys.plan,undefined,phys,site)
  if(t.id===PHILLIP_SHELL||t.id===PETRO_TIMS)stationSteps(l,e,t,phys)
  if(t.id===DEPOT)depotColumns(phys)
  if(squareUnit(t.id))squareSupports(phys,t.id)
  const n=unitAtIcon(t.id)
  if(n)iconPosts(l,e,n,undefined,phys)
}
export function streetFront(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs,t:Tenant){
  if(t.id===PHILLIP_SHELL||t.id===PETRO_TIMS)return gasFront(m,windows,l,e,signs,t)
  if(albertShop(t.id))return albertShopFront(m,windows,l,e,t,signs)
  if(t.id===COURT)return lindenGlass(m,windows,l,e,signs)
  if(lesterUnit(t.id))return lesterFront(m,windows,l,e,t,signs)
  if(squareUnit(t.id))return squareFront(m,windows,l,e,t,signs)
  const n=unitAtIcon(t.id)
  if(n)return iconFront(m,windows,l,e,t,signs,n)
}

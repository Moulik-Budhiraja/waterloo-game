import {local,type Pt} from './geo.ts'
import {CARPET,LIGHT,SLATS,STEEL,TILE,WOOD} from './mesh.ts'
import {half,pi,trim,iron,cream} from './west-shell.ts'
import {deskLine,locked,partition} from './west-college.ts'
import {commonRoom,notice,panelLights,softSeat,vend,writingBoard} from './west-furnish.ts'
import {oval} from './west-grebel-lobby.ts'
import {projector} from './west-grebel-rooms.ts'
import type {Room} from './room.ts'

const linen=0xe5dfd3,wall=0xd7cbbd,teal=0x3f827f,green=0x49614c
const charcoal=0x474445,desk=0xd4a475
// The desks in the tour are arranged in pairs on either side of the
// projector, with the lectern off to one side. Keep the teaching wall
// and both side aisles clear as the room width changes.
export function renClass(r:Room,name:string,x:number,z:number,a:number,w:number,d:number,
  rows=4,places=3,side=1,fold=false,linked=false){
  const {m}=r,at=(u:number,v:number)=>local(x,z,a,u,v)
  const width=Math.min(4.339,w*.417),pitch=(d-3.708)/(rows-1)
  const spread=Math.min(w*.226,(w-2.35-.664*places)/2)
  const centre=at(0,d/2)
  r.zone(name,...centre,w,d,a)
  r.divider(...at(0,d),w,a,linen,side*(w*.5-1.369),false,r.h,name)
  if(fold)m.horizontal(centre[0],.011,centre[1],w-.147,d-.168,0x87817d,CARPET,a)
  const paired=d<9&&places===3
  const groups=paired?[-w*.312,0,w*.312]:[-spread,spread]
  for(let i=0;i<rows;i++)for(const u of groups){
    const c=fold?0xe3c8a4:desk,v=2.047+i*pitch
    const line=()=>deskLine(r,...at(u,v),a,paired?2:places,.664,c,charcoal)
    if(linked)r.row(line)
    else line()
  }
  projector(r,at(0,.241),a,width,at(w*.333,1.029))
  for(const k of [-1,1]){
    writingBoard(r,...at(k*w*.353,.169),w*.228,a)
    const [u,v]=at(k*(w*.5-.242),.222)
    m.box(u,2.436,v,.224,.383,.211,iron,SLATS,a)
  }
  for(let i=0;i<rows;i++)for(const k of [-1,1]){
    const [u,v]=at(k*w*.257,(i+.5)*d/rows)
    m.box(u,r.h-.146,v,2.883,.096,.338,trim,STEEL,a)
    m.box(u,r.h-.219,v,2.806,.057,.241,0xfff4da,LIGHT,a)
  }
}

export function renOffices(r:Room,origin:Pt,a:number,w:number,n:number,title:string,c=linen){
  const {m}=r,s=w/n
  r.divider(...origin,w,a,c,NaN,true,r.h)
  for(let j=0;j<n;j++){
    const u=(j-(n-1)/2)*s
    const anchor=local(...origin,a,u-s*.188,.141)
    locked(r,...anchor,a,j===0?title:'',0xb37f50)
    const p=local(...origin,a,u+s*.108,.117)
    m.frame(p[0],0,p[1],a,()=>{
      m.box(0,1.456,0,.383,.231,.073,iron)
      m.face(0,1.491,.042,.306,.058,cream)
      m.face(0,1.421,.042,.168,.026,cream)
    })
    const table=local(...origin,a,u,-1.688)
    r.prop('workstation',...table,a+pi,.012)
    if(j%3===1)r.patron('study',...local(...table,a,0,-.648),a)
  }
}
function foyer(r:Room){
  const {m}=r
  r.zone('Academic Centre',-7.801,-12.918,8.492,26.748)
  r.zone('Academic Centre entrance',-7.811,-28.626,8.99,2.644)
  m.horizontal(-8.197,.007,-13.223,4.168,31.444,0x8a8780,TILE)
  for(const k of [-1,1])m.horizontal(-8.197+k*2.204,.008,-13.223,.201,31.444,cream,TILE)
  // A lounge and the vending alcove are across the hall from Lusi Wong.
  for(const z of [-13.064,-11.94,-10.808,-5.101,-3.944,-2.793])
    softSeat(r,-12.198,z,half,0x474445,1.039)
  vend(r,-12.204,-15.727,half)
  notice(r,-12.774,-3.924,2.713,half,'Student Experience')
  m.box(-11.578,.73,-6.039,1.828,.066,.749,0xb99a7b,WOOD)
  m.box(-11.578,.389,-6.039,.082,.679,.072,iron,STEEL)
  m.box(-11.578,.065,-6.039,1.236,.049,.444,trim,STEEL)
  r.block(-11.578,-6.039,1.824,.748,0,.764,false)
  r.plant(-11.954,-1.423)
  for(const x of [-10.492,-5.342])for(const z of [-24.186,-20.548,-16.477,-12.441,-8.513,-4.594,-.661])
    m.post(x,r.h-.061,z,.039,.132,0xfff6db,8,.141,LIGHT)
  r.label('ACADEMIC CENTRE',-5.084,2.556,-22.128,2.953,.298,pi,green)
  m.box(-5.084,2.57,-22.083,3.313,.422,.086,green)
  for(const k of [-1,1])m.box(-5.084+k*1.432,2.734,-22.081,.016,.202,.018,trim,STEEL)
  renOffices(r,[-12.897,-21.106],half,13.861,4,'ACADEMIC CENTRE')
  partition(r,[-23.473,-27.998],[-12.892,-27.998],wall)
  commonRoom(r,-13.434,-30.163,pi,0x788579,false)
  for(const k of [-1,1])softSeat(r,-16.172,-30.128+1.117*k,half,0x917151)
  r.plant(-17.608,-31.898)
  panelLights(r,-12.139,-28.643,5,1,3.304,0)
  panelLights(r,-6.934,-22.147,2,2,3.321,2.766)
  panelLights(r,4.383,-3.221,5,1,3.317,0)
  notice(r,3.217,-4.849,2.378,0,'Lusi Wong Library')
}
function third(r:Room){
  const {m}=r
  const split=-5.344,top=-13.15
  partition(r,[split,-.735],[split,top],linen)
  renClass(r,'REN 3106',(-18.563+split)/2,-.735,pi,split+18.563,12.415,5,4,-1,true)
  renClass(r,'REN 3107',(7.849+split)/2,-.735,pi,7.849-split,12.415,5,4,1,true)
  for(let i=0;i<23;i++)m.box(split,-.006+r.h/2,-12.874+i*.536,.236,r.h,.038,0xb9b4a8)
  renOffices(r,[-13.484,-21.614],0,18.517,5,'Faculty')
  partition(r,[-4.216,-21.607],[-4.216,-27.891])
  renOffices(r,[-16.787,-17.962],half,7.316,2,'Academic Centre')
  commonRoom(r,3.797,-18.189,0,teal)
  for(const v of [-17.022,-15.986])softSeat(r,6.952,v,-half,0xc48a45)
  r.plant(6.937,-20.537)
  r.plant(-15.384,-20.894)
  notice(r,-8.583,-21.503,3.679,0,'Faculty offices')
  panelLights(r,-4.501,-14.676,7,1,3.497,0)
  panelLights(r,-4.646,-19.931,7,1,3.547,0)
  r.zone('Academic Centre',-5.116,-17.341,25.631,8.626)
}
function upper(r:Room){
  // The glazed overlook bridges the two classroom doors. REN 2107
  // is the end nearest the approach to the chapel lift.
  partition(r,[-9.621,-14.169],[-9.621,-3.113],linen)
  partition(r,[-5.226,-14.169],[-5.226,-3.113],linen)
  r.divider(7.849,-8.641,11.056,half,linen,NaN,true,r.h)
  partition(r,[-18.563,-14.169],[-9.621,-14.169],linen)
  partition(r,[-5.226,-14.169],[7.849,-14.169],linen)
  renClass(r,'REN 2107',-14.092,-14.169,0,8.942,11.056,4,3)
  renClass(r,'REN 2106',1.311,-14.169,0,13.075,11.056,4,3,-1)
  r.divider(-12.419,-18.92,9.502,half,linen,.223,true,r.h,'REN 2101')
  partition(r,[-20.864,-23.672],[-12.419,-23.672],linen)
  oval(r,-16.465,-18.891,2.881,5.715,10)
  writingBoard(r,-16.659,-23.53,4.858,0)
  panelLights(r,-16.347,-18.906,2,3,3.913,2.876)
  r.zone('REN 2101',-16.642,-18.826,8.329,9.485)
  notice(r,-9.491,-8.489,3.142,half,'Academic Centre')
  notice(r,-5.357,-5.412,2.682,-half,'Renison')
  notice(r,-16.339,-23.816,3.217,pi,'Academic Centre')
  for(const z of [-16.043,-17.074,-18.105])softSeat(r,6.965,z,-half,0x887c68)
  r.plant(6.661,-20.204)
  for(const x of [-18.527,-16.938])softSeat(r,x,-26.963,0,0x648d8b)
  panelLights(r,-12.493,-25.612,6,1,3.339,0)
  panelLights(r,-1.984,-20.417,5,2,3.364,2.717)
  panelLights(r,-10.973,-11.683,1,4,0,3.462)
  panelLights(r,-5.773,-1.888,7,1,3.432,0)
  r.zone('Lecture rooms',-8.288,-1.227,21.631,3.811)
}
function renLowerLab(r:Room){
  // The academic basement extends below the reading bay. A cross hall
  // alongside the lift connects study spaces to the language lab.
  const {m}=r
  partition(r,[1.987,-15.419],[1.987,-.735],linen)
  renOffices(r,[4.189,-8.046],half,14.739,4,'Staff')
  partition(r,[1.987,-15.419],[4.189,-15.419],linen)
  const x=13.126,z=-10.728
  r.divider(8.176,z,16.093,-half,linen,-3.116,true,r.h,'Language Lab')
  partition(r,[8.176,-18.766],[8.176,-19.265],linen)
  partition(r,[8.176,-2.683],[8.176,-1.734],linen)
  r.carpet(x,-10.499,9.641,17.276,0x78807a)
  r.zone('Language lab',x,-10.499,9.853,17.385)
  for(const s of [-1,1])for(let j=0;j<6;j++){
    const v=-15.224+j*2.232
    for(const t of [-.5,.5])r.bench('workstation',x+s*2.315+t*1.336,v,0)
  }
  projector(r,[13.203,-19.067],0,4.298,[16.688,-18.074])
  panelLights(r,x,-10.546,3,6,3.144,2.942)
  panelLights(r,6.229,-10.378,1,5,0,3.473)
  for(const x of [1.977,3.107,4.233,5.355])softSeat(r,x,-20.637,0,teal)
  panelLights(r,3.831,-18.741,2,1,3.429,0)
  m.box(3.076,2.517,-16.821,2.413,.406,.104,green)
  r.label('LANGUAGE LAB',3.077,2.528,-16.751,2.211,.264,0,green)
  for(const x of [2.272,3.958])m.post(x,2.604,-16.828,r.h-2.604,.019,trim,6)
}
function basement(r:Room){
  // The basement passage reaches REN 0901 and the ELI through the
  // narrower return behind the atrium switchback.
  renOffices(r,[-10.287,-24.348],0,13.038,4,'Office')
  partition(r,[-3.768,-24.348],[-3.768,-27.891])
  partition(r,[-12.134,-14.169],[-12.134,-5.476])
  partition(r,[-18.563,-5.476],[-12.134,-5.476])
  r.divider(-15.348,-14.169,6.429,pi,linen,1.992,true,r.h,'REN 0103')
  r.carpet(-15.336,-9.78,6.133,8.254,0x686f64)
  for(let j=0;j<3;j++)for(const k of [-1,1]){
    const x=-15.367+1.414*k,z=-11.974+2.134*j
    r.m.horizontal(x,.025,z,1.084,1.833,j%2?0x555e54:0x6d7164,CARPET)
    for(const s of [-1,1])r.m.horizontal(x+.448*s,.028,z,.04,1.755,0xbaad87)
  }
  for(const x of [-15.958,-13.377])softSeat(r,x,-14.94,pi,0x46576b)
  r.m.box(-14.686,.437,-14.904,1.329,.094,.759,iron)
  for(const k of [-1,1])r.m.box(-14.686+.57*k,.196,-14.904,.065,.382,.712,iron)
  r.block(-14.686,-14.904,1.342,.768,0,.485,false)
  panelLights(r,-15.317,-9.762,2,2,3.129,4.379)
  r.zone('Multi-faith prayer space',-15.28,-9.693,6.241,8.626)
  renOffices(r,[-18.563,-18.355],half,8.372,3,'Office')
  partition(r,[-18.563,-14.169],[-20.864,-14.169])
  partition(r,[-18.563,-22.541],[-20.864,-22.541])
  partition(r,[-5.147,-.735],[-5.147,-15.419])
  r.divider(-1.588,-15.419,7.136,pi,wall,1.129,false,r.h,'Study')
  for(let j=0;j<3;j++)for(const k of [-1,1])deskLine(r,-1.624+k*1.522,-5.811-j*2.143,0,3)
  writingBoard(r,-1.508,-.872,3.815,pi)
  commonRoom(r,-1.527,-3.315,0,teal,false)
  r.zone('Rees Community Space',-1.607,-8.156,7.089,14.534)
  renLowerLab(r)
  vend(r,-5.624,-12.862,-half)
  notice(r,-12.021,-9.921,3.218,half,'Renison')
  r.plant(-5.788,-1.668)
  panelLights(r,-22.005,-34.356,1,4,0,3.215,r.h-.786)
  panelLights(r,-10.619,-19.301,5,3,3.229,3.087)
  panelLights(r,-8.794,-9.991,2,4,3.491,3.66)
  panelLights(r,-1.627,-8.526,2,4,3.371,3.21)
}
export function renAcademic(r:Room){
  if(r.level===0)basement(r)
  if(r.level===1)foyer(r)
  if(r.level===2)upper(r)
  if(r.level===3)third(r)
}

import {patioSeat} from './things/restaurant-seating/groups.ts'
import {BOARD,BRICK,LIGHT,SLATS,STEEL,STONE,WOOD,type Batch} from './mesh.ts'
import type {Layout,Edge} from './layout.ts'
import type {Signs} from './graphics.ts'
import type {Physics} from './physics.ts'
import type {CampusProps} from './site.ts'
import {local} from './geo.ts'
import {CHUNG,NURI,PIZZA,SHINWA,SUBWAY,east,eastBay,eastFace,eastYaw} from './plaza.ts'
import {cateringVan} from './plaza-van.ts'

const dark=0x342c29,siding=0xb9a692,cream=0xc9b8a7,edge=0xddc9ad,stone=0xb9ad9f
const postDepth=2.842-eastFace
const soffit=10.659,top=12.086
const wok=39606023,home=39606021,dentist=39606020,dessert=39606018

// Sign centre in the storefront frame, absolute height, distance from
// origin, exposed width and height. Light boxes project beyond the boards.
const panels:Record<number,number[]>={
  [CHUNG]:[-33.642,11.363,3.346,4.446,1.401],
  [PIZZA]:[-29.218,11.319,3.749,4.255,1.278],
  [SHINWA]:[-22.408,11.325,3.438,6.019,.891],
  [SUBWAY]:[-12.684,11.371,3.398,9.83,1.366],
  [NURI]:[-3.017,11.244,3.443,7.118,1.186],
  [wok]:[5.613,11.178,3.324,4.792,.832],
  [home]:[12.393,11.173,3.365,3.962,.847],
  [dentist]:[16.943,11.317,3.621,4.603,1.333],
  [dessert]:[21.867,11.336,3.445,4.817,1.228]
}

const posts:Record<number,number[]>={
  [CHUNG]:[-35.621],[PIZZA]:[-31.399,-26.851],[SHINWA]:[-22.281,-17.722],
  [SUBWAY]:[-13.15,-7.562],[NURI]:[-3.047,1.354],[wok]:[5.737],
  [home]:[10.104,14.633],[dentist]:[18.944],[dessert]:[]
}

function post(m:Batch,x:number,h:number,tray:boolean,w=.312){
  const z=postDepth
  m.box(x,h/2,z,w,h+.015,.319,cream,SLATS)
  for(const s of [-1,1]){
    m.box(x+s*(w/2-.017),h/2,z,.042,h+.012,.349,edge)
    m.box(x+s*(w/2+.009),h/2,z-.148,.032,h,.026,edge)
  }
  const n=Math.round(h/.109)
  for(let j=1;j<n;j++)m.box(x,j*h/n,z+.16,w-.081,.009,.015,0x907f6d)
  m.box(x,.067,z,w+.051,.147,.372,0x7e7265,STONE)
  if(!tray)return
  // Standing pizza ledges wrap the two supports. The braces are under
  // the rim and the centre of the post stays visible above the tray.
  m.box(x,1.123,z,.729,.089,.729,0xbcab89,BOARD)
  m.box(x,1.17,z,.758,.044,.757,0xe5d4b1)
  m.box(x,1.195,z,.742,.018,.746,0xffebcf)
  for(let i=0;i<4;i++)m.frame(x,0,z,i*Math.PI/2,()=>{
    m.tube([0,.907,.173],[0,1.13,.326],.026,.033,cream,6)
    m.box(0,1.138,.362,.736,.068,.017,0xdcccb5)
  })
}

export function eastObstacles(phys:Physics,l:Layout,e:Edge){
  const {id,base}=l.b,bay=eastBay(id)!
  const centre=(bay.left+bay.right)/2
  for(const x of posts[id]){
    const width=id===PIZZA?.752:id===home&&x<11?.683:.339
    const p=local(e.x,e.z,e.yaw,x-centre,postDepth)
    phys.outdoor.box(...p,width,id===PIZZA?.752:.341,e.yaw,base-.113,soffit-base+.15,true)
  }
  if(id===dentist)phys.outdoor.box(...east(18.97,9.092),.234,.237,eastYaw,base-.231,6.989,true)
}

export function eastCover(m:Batch,l:Layout,e:Edge,signs:Signs,name:string,bg:number,fg:number){
  const {base,id}=l.b,{left,right}=eastBay(id)!,x0=(right+left)/2
  const w=e.length,deep=3.157-eastFace,h=soffit-base,y=top-base
  // The box sign on D Spot terminates at the right angle. At that corner
  // the Xiang fascia takes over in the perpendicular plane.
  const span=id===dessert?24.788-left:w,u=(span-w)/2
  m.box(0,(l.b.h+h-.052)/2,-.026,w,l.b.h-h+.202,.18,0x8c7156,BRICK)
  m.box(0,h-.04,.016,w,.118,.209,0x342b25)
  m.box(0,h+.07,deep*.5-.019,w,.141,deep+.137,id===NURI?0xc79b69:cream,BOARD)
  if(id===NURI){
    for(let j=1;j<18;j++)m.box(0,h-.003,deep*j/18,w,.007,.008,0x8e6e4c)
  }
  m.box(u,(y+h)/2,deep-.132,span,y-h,.283,siding,SLATS)
  for(let j=0;j<12;j++){
    const yy=h+(j+.5)*(y-h)/12
    m.box(u,yy,deep+.016,span,(y-h)/12-.006,.053,0xc7b5a1,BOARD)
    m.box(u,yy-.057,deep+.034,span,.01,.025,0x766451)
  }
  m.box(u,h+.029,deep+.016,span,.065,.121,edge)
  m.box(u,y-.016,deep+.041,span,.098,.159,0x95826a)
  m.box(u,y+.037,deep+.134,span,.052,.186,0x513f37)
  m.box(u,y+.07,deep+.146,span,.029,.092,0x3d3229)
  const n=Math.max(2,Math.round(w/1.488))
  const d=3.423-eastFace
  m.box(0,-.112,d/2,w,.248,d,stone,STONE)
  m.box(0,-.092,d,w,.207,.154,0xbaae9f,STONE)
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    m.box(x,.012,d/2,.009,.006,d,0x968876)
    if(j%2)continue
    m.post(x,h-.004,1.686,.019,.109,0x716759,12)
    m.post(x,h-.009,1.686,.012,.089,0xffedc1,12,.089,LIGHT)
  }
  if(id===CHUNG){
    m.box(-w*.5+.058,(h+y)/2,deep*.5,.135,y-h,deep+.046,siding,SLATS)
    m.box(-w*.5+.154,h/2,.003,.289,h,.22,0x946e58,BRICK)
  }
  for(const x of posts[id])post(m,x-x0,h,id===PIZZA,id===home&&x<11?.641:.312)
  const [u0,Y,V,W,H]=panels[id]
  const x=u0-x0,v=V-eastFace,t=Y-base,frame=id===SHINWA?0x414d6c:id===PIZZA?0xe2b428:id===CHUNG?0xe1dbd0:id===NURI?0x90897a:dark
  if(id===SUBWAY){
    signs.sign(m,name,x,t,v,W*.542,H*.91,0,bg,fg,'art')
    return
  }
  const thickness=Math.max(.079,v-deep-.046)
  m.box(x,t,v-thickness/2-.021,W+.093,H+.082,thickness,frame)
  m.box(x,t,v-.027,W+.034,H+.041,.039,bg)
  signs.sign(m,name,x,t,v,W,H,0,bg,fg,'shop')
  if(id===NURI){
    for(const side of [-1,1]){
      m.box(x+side*(W*.5+.015),t,v-.016,.048,H+.072,.087,0xbcbfbe,STEEL)
      m.box(x,t+side*(H*.5+.011),v-.016,W+.073,.053,.092,0xb8b7b4,STEEL)
    }
  }
  if(id===PIZZA){
    // The real cabinet is deeper than the rest and bears an opening-hours
    // panel on its right-hand return.
    m.box(x+W/2+.043,t,v-.264,.012,H*.753,.349,0xf0ba26)
    signs.sign(m,'OPEN LATE',x+W/2+.055,t,v-.287,.364,.359,Math.PI/2,0xffefcb,0xbf261d)
  }
  if(id===SHINWA){
    const a=-18.343-x0,b=11.156-base
    m.box(a,b,deep+.082,.629,.906,.056,0xbdbbb3)
    signs.sign(m,'University Shops Plaza',a,b,deep+.117,.604,.885,0,0xf2eee4,0x131517,'shop','PARKING ONLY')
  }
}

export const hexTables=[[-34.131,5.135,.483],[-31.083,5.158,.574],[-34.217,8.061,.487],[-31.047,8.109,.532]]
function sixSided(m:Batch){
  const base=0x282c2d,board=0xbf8954
  for(let j=-4;j<=4;j++)m.box(0,.79,j*.122,1.362-Math.abs(j)*.142,.061,.116,board,WOOD)
  for(let j=0;j<3;j++)m.frame(0,0,0,j*2*Math.PI/3,()=>{
    for(const s of [-1,1]){
      m.tube([s*.266,.025,.776],[s*.266,.758,.194],.042,.039,base,6,STEEL)
      m.tube([s*.247,.026,.239],[s*.259,.42,.681],.04,.039,base,6,STEEL)
      m.box(s*.263,.387,.677,.075,.065,.609,base,STEEL)
      m.box(s*.263,.73,.312,.066,.083,.486,base,STEEL)
    }
    for(let i=-1;i<=1;i++)m.box(0,.443,.834+i*.108,1.103+i*.081,.061,.101,board,WOOD)
    m.box(0,.049,.763,.619,.069,.082,base,STEEL)
  })
}
function plazaLamp(site:CampusProps){
  // The twin returns by the planting bed identify the mast at 2.5 m
  // above grade. Three camera rays locate the top of the luminaire.
  const [x,z]=east(-54.922,-.13),y=site.plan.terrain.at(x,z),top=19.982
  site.physics.outdoor.circle(x,z,.144,y-.067,top-y+.116)
  site.gfx.air?.add(x,top-.221,z,17.7,.88,true)
  site.add(x,z,m=>m.frame(x,y,z,eastYaw,()=>{
    const gray=0x342f30,h=top-y
    m.post(0,-.166,0,.526,.224,0x908c85,10,.212,STONE)
    m.post(0,.332,0,.118,.198,gray,10,.158)
    m.post(0,.434,0,h-.434,.091,gray,9,.059,STEEL)
    m.box(0,h-.127,.226,.115,.117,.528,gray,STEEL)
    m.box(0,h-.126,.626,.421,.122,.648,gray,STEEL)
    m.box(0,h-.195,.699,.334,.024,.447,0xffeec9,LIGHT)
    m.box(0,h-.036,.622,.299,.063,.422,0x453d36,STEEL)
  }))
}
export function pizzaPatio(site:CampusProps){
  plazaLamp(site)
  cateringVan(site)
  const [px,pz]=east(15.59,4.278),py=site.plan.terrain.at(px,pz)
  site.physics.outdoor.circle(px,pz,.049,py-.072,1.742)
  site.add(px,pz,m=>m.frame(px,py,pz,eastYaw,()=>{
    m.post(0,-.022,0,.121,.069,0x403b31,8)
    m.tube([0,.03,0],[-.064,1.558,0],.022,.02,0xa6a5a0,8,STEEL)
    m.box(-.062,1.544,.025,.261,.422,.023,0xa6abad,STEEL)
    site.gfx.poster.sign(m,'Plaza permit',-.062,1.544,.043,.245,.398,0,0xffffff,0x222222,'art')
  }))
  for(const [u,v,a] of hexTables){
    const [x,z]=east(u,v),yaw=eastYaw+a,y=site.plan.terrain.at(x,z)
    site.add(x,z,m=>m.frame(x,y,z,yaw,()=>sixSided(m)))
    site.physics.outdoor.circle(x,z,1.026,y-.084,.901,false)
    for(let k=0;k<3;k++)for(const side of [-1,1]){
      const angle=yaw+k*2*Math.PI/3
      const [sx,sz]=local(x,z,angle,side*.239,.836)
      patioSeat(site,'pizza',x,z,yaw,site.seat(sx,y,sz,angle+Math.PI))
    }
  }
}

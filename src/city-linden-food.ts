import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {type Reference as BoardField} from './things/localized-text-system/index.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {BOARD,GLASS,LIGHT,PAINT,PANEL,SLATS,STEEL,STONE,TILE,WOOD,type Batch} from './mesh.ts'
import {half,pi,ivory,silver} from './furniture.ts'
import {white,black} from './shoproom.ts'
import {service,banquette,dining} from './foodrow.ts'
import {pans,spits} from './takeout.ts'
import {teaCup} from './tea.ts'
import {local} from './geo.ts'
import {wall} from './city-icon-service.ts'
import {printed,teaMachines} from './city-counter.ts'
import {cafeTable} from './city-bistro.ts'
import type {Product} from './actions.ts'
import type {Room} from './room.ts'
import {surface} from './things/reach-and-press/surfaces.ts'

const lime=0xb7be3e,olive=0x98a535,charcoal=0x272623,orange=0xe46427,cream=0xffefd6
const brands={
  1:['Song’s Lamian',0x432c21,cream,boardText('city.counter.get-hand-pulled-noodles'),'bowl'],
  2:['嘿 · 鐵板堂',0xca5518,white,boardText('city.counter.order-teppan-beef-rice'),'meal'],
  5:['Lily Turkish Cuisine',0xead9b9,0x69281b,boardText('city.counter.order-a-gyro-wrap'),'meal'],
  6:['YANG YUM',0x282224,white,boardText('city.counter.get-a-yang-yum-box'),'meal'],
  7:['Foodie Fruitie',charcoal,cream,boardText('city.counter.order-a-salmon-roll'),'meal']
} satisfies Record<number,[string,number,number,BoardField,Product]>

function kitchen(m:Batch,n:keyof typeof brands,x:number,w:number){
  const z=-2.225
  if(n===5)spits(m,x,.982,z,2)
  else if(n===6){
    for(const u of [-.622,0,.622]){
      m.box(x+u,1.288,z,.596,.596,.582,silver,STEEL)
      m.box(x+u,1.544,z,.506,.131,.495,charcoal)
      m.box(x+u,1.583,z,.483,.079,.454,0xaa753b)
      m.box(x+u,1.706,z+.287,.065,.226,.061,silver,STEEL)
      m.box(x+u,1.784,z+.428,.076,.077,.336,n%2?charcoal:0xab2c29)
    }
  }else if(n===7){
    m.box(x,1.197,z,.869,.426,.579,0xc3b698,WOOD)
    for(let i=0;i<3;i++){
      m.box(x+.918,1.148+.226*i,z,.924,.205,.551,black)
      m.box(x+.918,1.174+.226*i,z+.284,.649,.109,.041,0x5a6767,GLASS)
    }
  }else{
    for(const u of [-.581,0,.581]){
      m.post(x+u,.979,z,.073,.267,charcoal,12)
      m.post(x+u,1.051,z,n===1?.343:.146,.213,silver,14,.243,STEEL)
      m.post(x+u,n===1?1.382:1.192,z,.029,.217,0x60361e,14)
      m.tube([x+u,1.169,z],[x+u+.182,1.544,z-.077],.017,.021,black,5)
      for(const s of [-1,1])m.box(x+u+s*.242,n===1?1.308:1.131,z,.081,.039,.171,charcoal)
    }
  }
  for(let j=0;j<6;j++){
    const h=1.013+.048*j
    m.post(w*.348,h,z,.074,.127,ivory,12,.161)
  }
  m.box(x,2.121,z,w*.651,.282,1.107,0xb1aca7,STEEL)
  m.box(x,2.378,z-.119,w*.53,.261,.809,silver,STEEL)
  m.box(x,1.991,z+.371,w*.572,.061,.143,0xfff6d9,LIGHT)
}

function stall(r:Room,n:keyof typeof brands,x:number,z:number,w:number,a:number){
  const {m}=r,[sign,back,ink,serviceName,product]=brands[n]
  const till=-w*.341,display=w*.177,height=n===7?3.423:3.189
  service(r,x,z,w,a,n===2?orange:n===6?0x9b2621:n===7?0x56402d:back,white)
  service(r,...local(x,z,a,0,-2.226),w,a,0x969798,silver)
  m.frame(x,0,z,a,()=>{
    m.box(0,r.h*.5,-2.749,w,r.h,.159,n===6?0x9d241e:cream,TILE)
    m.box(0,(r.h+height)*.5,0,w,r.h-height,.315,white,PANEL)
    m.box(0,height-.388,.132,w,.801,.533,back,BOARD)
    m.box(0,height-.801,.341,w,.037,.078,0xffecc7,LIGHT)
    r.label(sign,0,height-.389,.416,Math.min(3.281,w-.274),.714,0,back,ink,'shop')
    kitchen(m,n,-.421,w)
    if(n===6){
      for(let j=0;j<6;j++){
        const u=display+(j%3-1)*.373,v=-.157+.264*Math.floor(j/3)
        m.post(u,.981,v,.169,.099,white,9,.133)
        m.post(u,1.146,v,.034,.114,0xbe7633,9,.108)
        m.box(u,1.088,v+.118,.101,.062,.022,0xb73e22)
      }
    }else if(n===5||n===7){
      pans(m,display,1.039,0,w*.449,5)
      m.box(display,1.537,.044,w*.458,.046,.627,silver,STEEL)
      for(const s of [-1,1])m.box(display+s*w*.228,1.264,.281,.041,.568,.046,silver,STEEL)
      r.glass.quad(m.world(display-w*.225,1.097,.316),m.world(display+w*.225,1.097,.316),
        m.world(display+w*.225,1.532,.316),m.world(display-w*.225,1.532,.316),0x879a97,0)
    }else{
      for(let j=0;j<3;j++){
        const u=display+.399*(j-1)
        for(let i=0;i<4;i++)m.post(u,.981+.031*i,0,.123,.099,ivory,10,.164)
        for(let k=0;k<2;k++)m.box(u,1.206,-.043+.027*k,.318,.013,.017,charcoal)
      }
    }
    r.label(sign,0,.542,.409,Math.min(1.872,w*.532),.527,0,back,ink,'shop')
  })
  const boardW=Math.min(1.376,w/3-.089),menu=local(x,z,a,0,-1.038)
  printed(r,{sign},...menu,a,boardW,2.226)
  for(const side of [-1,1]){
    const p=local(x,z,a,side*boardW,-1.041)
    m.post(p[0],2.371,p[1],r.h-2.371,.027,silver,7)
  }
  r.prop('register',...local(x,z,a,till,.082),a,.983,.809)
  r.patron('counter',...local(x,z,a,till+.09,-.993),a+.061)
  r.counter(serviceName,...local(x,z,a,till,.521),product)
  r.block(...local(x,z,a,0,-2.749),w,.155,a,r.h)
  r.zone(n===2?'Hey Chefz':sign,...local(x,z,a,0,-.283),w,5.434,a)
}

// An open front with a curved fluted counter and a banquette running
// along the opposite wall, as in the interior photographs of suite 3.
function coco(r:Room){
  const {m}=r,coffee=0x624433,edge=0xb79468
  wall(r,[.098,-3.933],[10.109,-3.933],orange)
  wall(r,[.098,2.151],[10.109,2.151],white)
  m.box(.289,3.074,-.911,.492,1.203,5.923,edge,SLATS)
  r.label('CoCo',.031,3.051,-.936,2.909,.996,-half,0x342920,white,'shop')
  m.box(8.674,1.849,-.87,.159,3.691,5.897,orange,BOARD)
  r.block(8.674,-.87,.161,5.897,0,r.h)
  r.carpet(4.391,-.899,8.384,5.898,0x694d39,0,WOOD)
  service(r,4.145,-1.867,5.736,0,edge,ivory)
  service(r,1.011,-2.986,1.64,-half,edge,ivory)
  m.post(1.321,.006,-2.235,.917,.669,edge,24,.667,SLATS)
  m.post(1.321,.908,-2.235,.081,.722,ivory,27,.722,STONE)
  r.block(1.326,-2.234,1.292,1.291,0,.986)
  r.prop('register',1.273,-1.917,-.814,.992,.822)
  r.patron('counter',1.817,-2.683,-.517)
  const order=r.counter(words('city-linden-food.counter.get-pearl-milk-tea'),1.081,-1.482,'tea')
  // The round end of the counter has no square of worktop to find.
  surface(r,order,1.133,.989,-1.644,-.309,.12,.12,{flat:true})
  r.counter(words('city-linden-food.counter.pick-up-mango-tea'),5.613,-1.423,'drink')
  for(const u of [1.816,2.877,3.938])m.post(u,2.184,-2.101,1.507,.018,black,7)
  printed(r,{sign:'CoCo'},2.877,-2.094,0,1.061,2.187)
  service(r,5.371,-3.451,4.928,0,0x64595b,white)
  teaMachines(m,5.34,-3.441,4.71)
  r.glass.face(4.734,1.275,-1.569,3.824,.594,0x84adb8)
  for(const x of [2.819,4.734,6.649])m.box(x,1.283,-1.566,.032,.597,.039,silver,STEEL)
  for(const i of [-1,0,1])teaCup(m,5.572+.261*i,.986,-1.841,i===0?orange:coffee,true)
  banquette(r,4.831,1.668,6.844,pi,coffee,coffee)
  for(let i=0;i<4;i++)cafeTable(r,2.29+1.701*i,1.051,0,'tea',2,i===1?2:0,1)
  m.box(4.673,1.895,2.033,1.471,3.531,.098,coffee,TILE)
  r.label('CoCo',4.683,2.271,1.972,1.338,.623,pi,coffee,cream,'shop')
  for(const x of [1.831,3.205,6.083,7.662]){
    r.lamp(x,.939,0xffe3be,.149,2.292)
    m.box(x,2.081,2.052,1.277,1.448,.083,x>4?0xe3742d:0xc3794e,BOARD)
    r.label(x>4?'FRUIT TEA':'MILK TEA',x,1.871,1.996,1.111,.231,pi,coffee,white)
    m.face(x,2.327,1.987,.427,.486,x>4?0xf7d485:0xe3b67b,GLASS,pi)
  }
  r.zone('CoCo Fresh Tea & Juice',4.279,-.97,8.601,5.882)
}

export function groundFood(r:Room){
  const {m}=r
  wall(r,[.071,6.792],[7.119,6.792])
  wall(r,[.071,11.324],[7.115,11.324])
  for(const z of [2.239,6.798,11.214])r.column(.101,z,white,.202)
  stall(r,1,.618,9.04,4.244,-half)
  stall(r,2,.618,4.455,4.283,-half)
  coco(r)
  wall(r,[-10.126,-15.353],[10.111,-15.353])
  wall(r,[1.327,-4.277],[10.111,-4.277])
  wall(r,[-10.127,-4.277],[-6.196,-4.277])
  wall(r,[1.327,-9.891],[10.111,-9.891])
  wall(r,[-10.126,-9.891],[-6.196,-9.891])
  stall(r,5,1.522,-7.074,5.28,-half)
  stall(r,6,-6.297,-7.074,5.28,half)
  for(const x of [-7.891,2.908])wall(r,[x,-15.372],[x,-9.903])
  for(let i=0;i<4;i++){
    const x=-6.949+2.797*i
    dining(r,x,-13.696,half,'diner',4,[0,3,0,1][i])
    r.lamp(x,-13.693,0xffedbd,.286,2.292)
  }
  for(let i=0;i<3;i++)dining(r,-2.316,-9.985+2.371*i,half,'diner',4,i===2?3:0)
  for(const x of [-9.239,-7.027])dining(r,x,7.086,0,'diner',2)
  for(const z of [7.096,9.498])dining(r,-3.685,z,half,'diner',2)
  m.box(-2.347,2.861,-15.207,4.039,.602,.149,0x473a31)
  r.label('LINDEN SQUARE',-2.347,2.861,-15.124,3.156,.54,0,0x473a31,white,'shop')
  r.zone('Linden Square',-2.314,-10.314,10.241,9.936)
}

function balcony(r:Room,x:number,z:number,radius:number){
  const {m}=r
  // The curved green fascias continue below the mezzanine edge into the hall.
  m.post(x,-.387,z,1.448,radius,olive,26,radius,PAINT)
  m.post(x,-.398,z,.026,radius-.064,white,26,radius-.064,PANEL)
  m.post(x,1.049,z,.047,radius+.011,charcoal,26)
  r.block(x,z,radius*1.755,radius*1.849,0,1.084)
}

export function foodie(r:Room){
  const {m}=r
  wall(r,[-10.127,-7.752],[-1.711,-7.752],charcoal)
  wall(r,[7.641,-7.752],[10.127,-7.752],charcoal)
  wall(r,[4.047,-5.386],[10.127,-5.386],charcoal)
  wall(r,[4.047,1.866],[10.127,1.866],charcoal)
  stall(r,7,4.291,-1.759,6.897,-half)
  r.counter(words('city-linden-food.counter.get-lemon-tea'),3.782,-.163,'tea')
  for(const x of [-8.913,-6.783,-4.653,-2.523,-.393,1.737]){
    cafeTable(r,x,-5.771,0,'fruitie',4,x===-4.653?7:0)
    r.lamp(x,-5.771,0xffefc2,.221,2.388)
  }
  m.box(-5.777,2.213,-7.578,6.369,.906,.182,charcoal)
  r.label('Foodie Fruitie',-5.777,2.207,-7.473,3.649,.862,0,charcoal,white,'shop')
  banquette(r,6.584,4.651,4.57,-half,lime,lime,0xb8966a)
  for(let j=0;j<2;j++)cafeTable(r,5.969,3.442+2.401*j,-half,'fruitie',4,j===1?3:0,-1)
  for(let j=0;j<3;j++)cafeTable(r,1.256,2.801+2.411*j,half,'fruitie',4,j===1?5:0)
  for(let i=0;i<3;i++)cafeTable(r,-4.967+2.259*i,12.568,0,'fruitie',4,i?0:3)
  for(const [x,z] of [[-.429,6.311],[-.429,1.616],[3.987,4.393],[3.987,8.214],[-4.731,12.748],[-.148,12.748]]){
    r.lamp(x,z,0xffefbf,.314,2.796)
  }
  m.box(.512,3.224,4.362,.519,.612,9.774,lime,BOARD)
  m.box(-2.568,3.224,9.731,6.681,.612,.589,lime,BOARD)
  for(let j=0;j<5;j++)m.box(.307,2.906,.362+2*j,.083,.046,.197,0xffe6ad,LIGHT)
  balcony(r,-.511,.784,.913)
  balcony(r,-.373,8.935,.866)
  r.label('Foodie Fruitie',-.717,.521,5.39,3.441,.957,-half,0x1d2119,white,'shop')
  m.box(-.626,.514,5.39,.154,1.056,3.547,charcoal)
  r.zone('Foodie Fruitie',1.061,1.766,18.529,17.024)
}

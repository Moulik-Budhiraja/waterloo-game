import {label as words} from './things/localized-text-system/city.ts'
import {BRICK,STEEL,WOOD,LIGHT,PAINT} from './mesh.ts'
import {glassPanel} from './eng-glazing.ts'
import {half,ivory,pi} from './furniture.ts'
import type {Room} from './room.ts'
import {machine} from './things/reach-and-press/surfaces.ts'

const oak=0x98623b,blue=0x284795,metal=0xbcc1bf,ink=0x201f21
// B1 160, two doors on the public side and a glazed east return.
// The Science Society photographs show a self-service hot drinks table
// along the brick wall and a cash desk next to the wire snack rack.
export function scienceCoffee(r:Room){
  const {m}=r
  r.zone('Science Coffee & Donut Shop',-126.968,105.632,6.849,3.268)
  const side={frame:0x66675f,tint:0x839695,head:2.294}
  glassPanel(r,-123.38,103.946,-123.38,107.322,side)
  glassPanel(r,-123.38,107.322,-125.36,107.322,side)
  for(const z of [105.107,106.261])m.box(-123.38,r.h/2,z,.082,r.h,.051,metal,STEEL)
  for(const [x,z,w,a] of [[-126.89,103.982,6.911,0],[-128.51,107.236,3.621,pi]]){
    m.face(x,r.h/2,z,w,r.h,0xb2916a,BRICK,a)
  }
  r.label('Science C&D',-126.133,2.646,107.42,1.458,.292,0,blue,ivory)
  r.label('Science C&D',-130.514,2.674,105.609,1.493,.274,-half,blue,ivory)
  r.label('Coffee & Donuts',-125.254,2.225,104.012,1.641,.318,0,blue,ivory)
  function table(x:number,z:number,w:number,d:number){
    m.box(x,.842,z,w,.083,d,oak,WOOD)
    for(const a of [-1,1])for(const b of [-1,1])m.box(x+(w/2-.075)*a,.4,z+(d/2-.066)*b,.055,.81,.055,ink,STEEL)
    r.block(x,z,w,d,0,.885)
  }
  table(-128.128,104.383,4.213,.764)
  m.box(-124.782,.449,104.369,2.367,.893,.699,blue,PAINT)
  m.box(-124.782,.926,104.369,2.415,.067,.75,0xd6cdc0)
  for(let j=0;j<4;j++){
    const x=-125.661+j*.578
    m.box(x,.473,104.731,.554,.836,.043,0x354fa4,PAINT)
    m.box(x+.195,.696,104.769,.018,.141,.043,metal,STEEL)
  }
  r.block(-124.785,104.376,2.358,.766,0,.936)
  m.frame(-129.69,.88,104.364,0,()=>{
    m.box(0,.408,-.13,.57,.812,.363,ink)
    m.box(0,.04,0,.562,.068,.56,metal,STEEL)
    m.box(0,.649,.104,.57,.322,.369,ink)
    m.box(.122,.32,.043,.292,.533,.051,metal,STEEL)
    m.box(-.158,.349,.22,.233,.691,.106,ink)
    m.box(-.158,.458,.278,.177,.293,.014,0x854529)
    m.post(.101,.434,.177,.061,.027,ink)
    m.box(.144,.622,.294,.218,.04,.021,0x9be46a,LIGHT)
    m.post(.224,.544,.326,.022,.016,0xe53a25)
    r.label('BUNN',0,.766,.296,.151,.055,0,ink,ivory)
  })
  for(let j=0;j<7;j++){
    const x=-129.131+j*.372
    m.post(x,.889,104.323,.362,.14,j%2?0xebede7:metal,14,.137,STEEL)
    m.post(x,.965,104.322,.181,.142,[0xd56a30,0x2b7358,ink,0x799227][j%4],14)
    m.post(x,1.239,104.323,.104,.154,ink,12,.118)
    m.box(x,1.255,104.458,.044,.056,.25,ink)
    m.tube([x,1.381,104.386],[x,1.335,104.182],.018,.018,ink)
  }
  for(let j=0;j<3;j++)m.post(-126.653+j*.165,.889,104.219,.553-j*.098,.067,ivory,9,.071)
  r.counter(words('science-coffee.counter.pour-a-science-c-d-coffee'),-128.411,104.875,'coffee')
  table(-125.001,105.904,.774,2.447)
  r.prop('register',-125.112,105.418,-half,.893)
  r.patron('staff',-124.116,105.537,-half)
  for(let j=0;j<4;j++){
    m.post(-125.104+.08*(j%2),.889,105.945+j*.123,.257,.052,0x4a99a3,8,.059)
    m.post(-125.104+.08*(j%2),1.137,105.945+j*.123,.026,.063,metal)
  }
  for(const z of [104.916,106.338])for(const x of [-125.361,-124.67])m.box(x,1.864,z,.021,1.987,.021,metal)
  m.box(-125.361,1.751,105.634,.046,.313,1.441,ink,PAINT)
  r.glass.face(-125.367,1.931,105.628,1.422,1.376,0x849a9b,0,-half)
  m.frame(-125.111,0,106.811,-half,()=>{
    for(const side of [-1,1])m.box(side*.344,1.298,0,.018,.874,.025,ink)
    for(let i=0;i<4;i++){
      const y=.921+i*.214
      m.box(0,y,0,.722,.019,.466,ink,STEEL)
      for(let j=0;j<5;j++)m.box((j-2)*.133,y+.097,.015,.12,.174,.195,[0x4692c4,0xcc4134,0xe4a635,0x80a03e,0xef802b,0x4b2580][(j+2*i)%6],PAINT)
      for(const h of [.024,.089])m.box(0,y+h,.187,.715,.009,.009,ink)
    }
  })
  // The packets sit behind two wires, so the hand goes to the shelf's edge.
  machine(r,r.counter(words('science-coffee.counter.pick-a-snack'),-125.566,106.715,'snack'),-125.111,106.811,-half,0,1.135,.233,.12,.019)
  for(let i=0;i<3;i++){
    m.box(-128.572+i*.557,1.854,104.014,.41,.511,.015,[0xd8ca9e,0xbfdbba,0xc2cad3][i])
    for(let j=0;j<5;j++)m.box(-128.572+i*.557,1.972-j*.053,104.023,.243+j%2*.057,.01,.005,ink)
  }
}

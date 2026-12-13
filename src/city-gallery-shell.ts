import {galleryPlaza} from './city-gallery-plaza.ts'
import type {Graphics} from './graphics.ts'
import type {Layout} from './layout.ts'
import {BRICK,GLASS,LIGHT,PLASTER,ROOF,SLATS,STEEL,STONE,WOOD,type Batch} from './mesh.ts'
import type {Pt} from './geo.ts'
import {galleryBase,galleryDoor,galleryOrigin,galleryOutline,galleryYaw,plate,U,V} from './city-gallery-plan.ts'
import {exhibitionHalls} from './city-gallery-halls.ts'

const brick=0xa9563e,iron=0x403839,timber=0xae6335,bronze=0x523c33,limestone=0xc1bcb0
const roof=8.54,officeFloor=4.122

// Endpoints in the drawing, dimensions and elevations in metres.
// Every glazed bay has an exterior and interior view through the same pane.
export class Envelope {
  m:Batch
  glass:Batch
  near:boolean
  constructor(m:Batch,glass:Batch,near:boolean){this.m=m;this.glass=glass;this.near=near}
  span(a:Pt,b:Pt,fn:(w:number)=>void){
    const x=U((a[0]+b[0])*.5),z=V((a[1]+b[1])*.5)
    const angle=Math.atan2(a[1]-b[1],b[0]-a[0])
    const w=.027708*Math.hypot(b[0]-a[0],b[1]-a[1])
    this.m.frame(x,0,z,angle,()=>this.glass.frame(x,0,z,angle,()=>fn(w)))
  }
  wall(a:Pt,b:Pt,top=roof,base=-3.183,col=brick,kind=BRICK,d=.278){
    this.span(a,b,w=>this.m.box(0,(base+top)*.5,0,w+.017,top-base,d,col,kind))
  }
  bay(a:Pt,b:Pt,sill:number,head:number,cols:number,rows:number[],col=timber,opaque=false){
    this.span(a,b,w=>{
      const {m,near}=this,y=(head+sill)*.5,h=head-sill
      if(opaque)m.face(0,y,0,w,h,0x344045,GLASS)
      else this.glass.face(0,y,0,w,h,0x93acaf)
      for(let i=0;i<=cols;i++){
        const x=w*(i/cols-.5)
        m.box(x,y,0,.115,h+.028,.187,col,WOOD)
        if(near)m.box(x,y,.101,.063,h+.052,.026,bronze,STEEL)
      }
      for(const Y of [sill,...rows,head]){
        m.box(0,Y,0,w,.105,.184,col,WOOD)
        if(near)m.box(0,Y,.102,w+.063,.065,.034,bronze,STEEL)
      }
    })
  }
}

function office(e:Envelope){
  const {m,near}=e
  const south:Pt=[854,1198],back:Pt=[936,905]
  e.wall(south,back)
  e.wall(back,[1193,905])
  e.wall(south,[1513,1194])
  // The back of the kiln block stays solid. Flues and the recessed grille
  // at the south parapet are conspicuous from across the rail crossing.
  e.wall(south,[1032,1197],roof,7.482,0x644d42,SLATS,.322)
  for(const x of [1016,1047]){
    m.post(U(x),roof-.12,V(881),2.123,.308,0x707372,15,.308,STEEL)
    m.post(U(x),roof+1.913,V(881),.114,.337,0x3a3c3c,15)
  }
  m.slab(plate([south,back,[2910,905],[2910,1194],[1513,1194]]),roof-.095,0xbab7ad,ROOF)
  m.box(U(1924),roof-.078,V(1194),54.869,.165,.27,brick,BRICK)
  m.box(U(1922),roof+.014,V(1194),54.986,.06,.344,0x895f50,STEEL)
  // Five paired windows in the offices, with a narrow light at the stairs.
  e.wall([1513,1194],[2910,1194],5.161,2.98)
  e.wall([1513,1194],[2910,1194],roof,6.525)
  let last=1513
  for(const x of [1438,1567,1697,1826,1956,2085]){
    const lo=x===1438?x-17:x-42,hi=x===1438?x+17:x+42
    if(lo<last){
      e.wall([lo-1,1194],[hi+1,1194],6.6,5.081,bronze,STEEL,.342)
    }else e.wall([last,1194],[lo,1194],6.525,5.161)
    e.bay([lo,1201],[hi,1201],5.161,6.525,1,[],timber,true)
    if(x!==1438)m.box(U(x+14),5.839,V(1201),.09,1.399,.235,bronze,STEEL)
    m.box(U(x),5.084,V(1203),(hi-lo)*.027708+.175,.069,.292,bronze,STEEL)
    last=Math.max(hi,last)
  }
  e.wall([last,1194],[2910,1194],6.525,5.161)
  // North projecting glazed bay faces the tower. The second floor stops
  // short, leaving this section of the shop open to the high window.
  e.wall([2910,905],[2910,939])
  e.wall([2910,1172],[2910,1194])
  e.wall([2910,939],[2910,1172],.812)
  e.wall([2910,939],[2910,1172],roof,5.678)
  e.bay([2918,1172],[2918,939],.812,5.678,3,[3.892,4.292])
  for(const v of [939,1172])m.box(U(2912),3.245,V(v),.475,4.914,.166,bronze,STEEL)
  m.box(U(2916),5.751,V(1056),.699,.068,6.755,0xb9bdba,STEEL)
  m.box(U(2916),.815,V(1056),.516,.099,6.647,bronze,STEEL)
  if(near){
    m.box(U(2917),5.78,V(1055),.028,.276,6.639,bronze,STEEL)
    m.box(U(2906),6.504,V(1199),.592,2.678,.067,0x433b33)
    for(let i=0;i<3;i++)m.post(U(2906),5.576+i*.67,V(1202),.42,.145,i===1?0xe0b856:0xddd8ca,13,.108)
  }
  // Deck and continuous rear brick wall above the public floor.
  m.slab(plate([[1169,907],[2822,907],[2822,1192],[864,1192],[942,907]]),officeFloor,0x9a8f7b,STONE)
  e.wall([1192,905],[2910,905],roof,officeFloor)
  e.wall([2820,904],[2820,1194],roof,officeFloor-.167,limestone,STONE)
  e.wall([2820,905],[2910,905],officeFloor)
  e.wall([2755,1194],[2910,1194],3.035)
  // Between this row of brick piers the shop windows face the vestibule.
  for(const [a,b] of [[1513,1650],[1794,1841],[2042,2214],[2305,2347],[2434,2475],[2563,2600],[2693,2755]])
    e.wall([a,1194],[b,1194],3.035)
  for(const [a,b] of [[1650,1794],[2214,2305],[2347,2434],[2475,2563],[2600,2693]]){
    e.bay([a,1194],[b,1194],.058,2.98,2,[2.284])
    e.wall([a,1194],[b,1194],.058)
  }
}

function vestibule(e:Envelope,gfx:Graphics){
  const {m,near}=e,d=galleryDoor
  const a=1890-d.w*.5/.027708,b=1890+d.w*.5/.027708
  for(const [x,y] of [[1513,a],[b,2755]]){
    e.bay([x,1274],[y,1274],.118,2.851,Math.round((y-x)/64),[2.228])
    e.wall([x,1274],[y,1274],.127,-1.056,bronze,STEEL,.192)
  }
  e.bay([a,1274],[b,1274],d.h+.072,2.851,1,[])
  for(const x of [1513,2755])e.bay([x,1194],[x,1274],.043,2.851,1,[2.228])
  m.box(U(2134),2.954,V(1235),34.745,.19,2.427,0x97724e,WOOD)
  m.box(U(2134),3.062,V(1238),34.913,.077,2.634,0x8e9696,STEEL)
  if(!near)return
  for(let x=1530;x<2755;x+=64.5){
    m.box(U(x),2.817,V(1234),.085,.083,2.082,0x805334,WOOD)
    if(x%129<65)m.post(U(x),2.79,V(1232),.08,.061,0xffe4b4,9,.06,LIGHT)
  }
  gfx.poster.sign(m,'CANADIAN CLAY AND GLASS GALLERY',d.u,2.636,.105,2.576,.235,0,bronze,0xf1e4ca)
  gfx.poster.sign(m,'EXIT',d.u,2.596,-.119,.58,.248,Math.PI,0x17654e,0xffffff)
  for(const u of [d.u-1.279,d.u+1.279]){
    m.box(u,1.015,.137,.165,.202,.048,0x2a566d)
    m.face(u,1.015,.164,.092,.102,0xe4e2d5)
  }
}

export function gallerySkin(m:Batch,glass:Batch,l:Layout,gfx:Graphics,near:boolean){
  const [x,z]=galleryOrigin
  m.frame(x,galleryBase,z,galleryYaw,()=>glass.frame(x,galleryBase,z,galleryYaw,()=>{
    const shell=new Envelope(m,glass,near)
    office(shell)
    vestibule(shell,gfx)
    exhibitionHalls(shell)
    galleryPlaza(m,gfx,near)
    if(!near)m.slab(galleryOutline,-.041,0xaba094,PLASTER)
  }))
}

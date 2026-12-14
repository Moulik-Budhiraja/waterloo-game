import {half,pi,ink,ivory} from './furniture.ts'
import {lerp,type Pt} from './geo.ts'
import {presentation} from './lecture.ts'
import {WHITEBOARD,BRICK,CARPET,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,UPHOLSTERY,WOOD} from './mesh.ts'
import type {Room} from './room.ts'

const center=99.384
const brick=0xb2977a,frame=0x52504d,rail=0x2b2c2e,wheat=0xd6b57f,slate=0x58617c,orange=0xb24b35
const top=6.997

// Each brick bay returns approximately 20 cm at the next pilaster.
// The sawtooth jogs continue behind the sound absorbing panels.
function lining(r:Room,s:number,apron:number){
  const m=r.m
  const points:Pt[]=[[-154.063,94.418],[-153.921,93.96],[-153.531,93.406],
    [-152.995,93.02],[-152.48,92.807],[-150.949,92.371],[-149.093,92.171],
    [-147.178,92.109],[-145.226,92.104],[-143.267,92.134],[-141.293,92.104],[-139.265,92.12]]
  for(let i=1;i<points.length;i++){
    const [x0,z0]=points[i-1],[x1,z1]=points[i]
    const mid=(x0+x1)*.5,z=center+s*(center-(z0+z1)*.5)
    const d=Math.hypot(x1-x0,z1-z0)
    const turn=Math.atan2(s*(z1-z0),x1-x0)+(s>0?pi:0)
    const lo=i<6?apron-.009:0
    const span=top-lo
    m.frame(mid,lo,z,turn,()=>{
      m.face(0,span*.5,.044,d+.018,span,brick,BRICK)
      m.box(0,.048,.086,d+.025,.101,.071,rail,STEEL)
      if(i<6)return
      m.box(-s*(d-.159)*.5,span*.5,.123,.158,span,.207,brick,BRICK)
      if(i===6){
        if(s===1){
          m.box(0,3.874,.163,.352,.369,.064,frame,STEEL)
          m.face(0,3.874,.197,.333,.341,ivory)
          m.tube([0,3.874,.202],[.023,3.999,.202],.007,.007,ink,5)
          m.tube([0,3.874,.202],[-.066,3.829,.202],.009,.009,ink,5)
        }
        return
      }
      const w=d*.617
      m.box(0,5.244,.106,w+.052,2.489,.101,frame,STEEL)
      for(let j=0;j<4;j++){
        const tone=i===8?slate:i===10?orange:(i%4<2?j%3!==0:j%3===0)?slate:orange
        m.box(0,4.337+j*.607,.181,w,.598,.059,tone,UPHOLSTERY)
      }
      if(i===7){
        m.box(0,3.827,.133,.216,.111,.167,0x998975,STEEL)
        m.box(0,3.879,.177,.302,.052,.184,ivory,PAINT)
      }
    })
  }
  const z=center+s*6.684
  m.frame(-151.909,apron,z,s>0?pi+.265:-.265,()=>{
    m.box(0,.436,.054,1.429,.872,.169,0xb4a68c,STEEL)
    for(const y of [.128,.748]){
      m.box(0,y,.141,1.344,.129,.018,frame,SLATS)
      for(let i=-12;i<=12;i++)m.box(i*.055,y,.157,.011,.134,.021,0x998768,STEEL)
    }
  })
  // A sloping perforated guard follows the seat bank. The separate
  // handrail on the brick wall follows the descending passage.
  const edge=center+s*5.661,a=-150.505,b=-143.397
  const rise=(x:number)=>apron+.051+.247*(x-a)
  const toe=(x:number)=>x<=-149.755?apron:apron*(b-x)/(b+149.755)
  // The space beneath the seats is enclosed. Each cheek meets the
  // ramp at the bottom and the sloping steel sill at the top.
  for(const pair of [[a,-149.755],[-149.755,b]]){
    const [u,v]=s>0?pair:pair.reverse()
    const z=edge-.036*s
    m.quad([u,toe(u)-.026,z],[v,toe(v)-.026,z],[v,rise(v)+.073,z],[u,rise(u)+.073,z],0xb1a58f,PLASTER)
    m.quad([u,toe(u),edge],[v,toe(v),edge],[v,toe(v)+.087,edge],[u,toe(u)+.087,edge],frame,STEEL)
  }
  for(const h of [.074,.957,1.044]){
    const radius=h>1?.041:.024
    m.tube([a,rise(a)+h,edge],[b,rise(b)+h,edge],radius,radius,h>1?wheat:rail,7,h>1?WOOD:STEEL)
  }
  for(let j=0;j<=99;j++){
    const x=lerp(a,b,j/99)
    m.box(x,rise(x)+.493,edge,j%11===0?.047:.017,.939,.032,rail,STEEL)
    if(j%11===0){
      const floor=toe(x)
      m.box(x,(floor+rise(x))*.5,edge,.059,rise(x)-floor+.032,.056,rail,STEEL)
      m.box(x,rise(x)+.967,edge,.046,.124,.044,rail,STEEL)
    }
  }
  for(let j=1;j<=11;j++){
    const h=.082+.074*j
    m.tube([a,rise(a)+h,edge],[b,rise(b)+h,edge],.008,.008,rail,4,STEEL)
  }
  r.barriers.line(r.world(a,edge),r.world(b,edge),.053,r.y,r.y+4.334,false,r.l)
}

function lighting(r:Room){
  const m=r.m
  m.box(-145.589,top+.053,center,16.96,.106,14.594,0xe8e6df,PANEL)
  for(let i=-12;i<=12;i++){
    m.box(-145.584,top-.004,center+i*.603,16.784,.013,.018,0xa69f95,STEEL)
  }
  for(let j=0;j<15;j++){
    const x=-154.021+j*1.198
    m.box(x,top-.006,center,.015,.013,14.596,0xa69f95,STEEL)
    if(j>=14)continue
    for(let i=-5;i<=5;i++){
      const z=center+i*1.221
      if((i+j)%3===0&&Math.abs(i)<5){
        m.box(x+.618,top-.023,z,1.141,.044,.539,0xb9b7ab,STEEL)
        for(const s of [-1,1])m.box(x+.618,top-.047,z+s*.116,1.099,.027,.213,0xfffbef,LIGHT)
      }else if((i+j*2)%5===0)m.box(x+.618,top-.021,z,.587,.052,.564,0x8c8983,SLATS)
    }
  }
  m.box(-144.173,top-.053,center,.128,.125,14.483,frame,STEEL)
  m.box(-141.786,top-.357,center,.739,.397,.664,ivory,PAINT)
  m.box(-141.786,top-.109,center,.079,.23,.079,ink,STEEL)
  m.post(-141.787,top-.566,center,.041,.125,0x22252a)
}

function consoleDesk(r:Room,apron:number){
  const m=r.m
  m.frame(-152.602,apron,96.336,half,()=>{
    m.box(0,.451,0,2.77,.901,.742,0x443530,WOOD)
    m.box(0,.941,0,2.828,.055,.774,0xe5d5b2,WOOD)
    for(let i=-1;i<2;i++){
      m.box(.916*i,.487,.387,.902,.812,.019,0x523d35,WOOD)
      m.box(.916*i-.339,.728,.413,.023,.078,.023,frame,STEEL)
    }
    m.box(-1.998,.449,0,1.194,.902,.811,0xd1d1cb,STEEL)
    m.box(-1.998,.942,0,1.229,.078,.826,wheat,WOOD)
    m.box(-1.998,1.058,.382,1.219,.174,.058,wheat,WOOD)
    for(const q of [-1.551,-1.064]){
      m.post(q,.984,.216,.418,.021,0x348875,8,.017,STEEL)
      m.tube([q,1.394,.216],[q,1.438,-.206],.018,.018,0x398477,7,STEEL)
      m.box(q,1.438,-.216,.143,.057,.116,0x657b76,STEEL)
    }
    m.box(.677,1.124,-.051,.082,.291,.063,rail,STEEL)
    m.box(.677,1.273,.044,.597,.332,.058,rail,STEEL)
    m.face(.677,1.277,.009,.551,.284,0x457383,PAINT,pi)
    for(const q of [-3.128,-4.171]){
      m.box(q,.737,-.026,1.036,.045,.645,0xe4d3af,WOOD)
      for(const i of [-1,1])m.box(q+i*.461,.369,-.025,.046,.733,.543,rail,STEEL)
    }
    for(const t of [-1,0,1]){
      const y=.773,z=.078
      m.tube([-4.378+t*.138,y,z+Math.abs(t)*.079],[-4.378,1.045,z],.011,.011,rail,6,STEEL)
    }
    m.post(-4.378,1.028,.078,.125,.043,rail,10,.049,STEEL)
  })
  const barrier=(a:number,b:number,x:number,depth:number)=>{
    r.barriers.line(r.world(x,a),r.world(x,b),depth,r.y+apron,r.y+apron+1.193,false,r.l)
  }
  barrier(95.033,98.915,-152.602,.378)
  barrier(99.017,100.945,-152.628,.327)
  r.patron('stand',-153.302,96.624,half,apron)
  // The instructor's high-backed office chair has its own caster
  // base. The pedestal and its five spokes pivot around the centre.
  m.frame(-153.433,apron,103.263,2.128,()=>{
    for(let i=0;i<5;i++)m.frame(0,0,0,i*2*pi/5,()=>{
      m.tube([0,.141,0],[0,.073,.284],.034,.022,rail,6,STEEL)
      m.tube([-.036,.042,.281],[.036,.042,.281],.041,.041,ink,8,PAINT)
    })
    m.post(0,.094,0,.31,.049,rail,8,.038,STEEL)
    m.box(0,.399,0,.453,.086,.426,rail,PAINT)
    m.box(0,.453,.017,.474,.076,.443,0x28262d,UPHOLSTERY)
    m.box(0,.724,-.23,.421,.392,.082,0x242123,UPHOLSTERY)
    m.box(0,.923,-.236,.376,.056,.079,ink,UPHOLSTERY)
    m.box(0,.791,-.271,.081,.643,.051,rail,STEEL)
    m.tube([-.151,1.096,-.258],[.151,1.096,-.258],.085,.085,ink,10,UPHOLSTERY)
    for(const s of [-1,1]){
      m.box(s*.247,.506,0,.048,.299,.09,rail,PAINT)
      m.box(s*.247,.658,.047,.07,.049,.256,ink,PAINT)
    }
  })
  r.seat(-153.433,103.263,2.128,apron)
  m.frame(-153.537,apron,104.858,.78,()=>{
    m.box(0,.285,0,.336,.568,.324,0xb7c9d0,PAINT)
    m.box(0,.571,0,.37,.044,.351,ink,PAINT)
    m.box(0,.473,.166,.235,.192,.029,0x28332d,PAINT)
    m.box(0,.302,.168,.101,.115,.027,0x253331,PAINT)
  })
  barrier(104.781,104.938,-153.537,.162)
  m.box(-152.779,apron+.963,105.939,.141,.216,.161,ink,PAINT)
  m.face(-152.77,apron+.97,105.853,.09,.138,0xb7d3d4,PAINT,pi)
}

export function rostrum(r:Room,apron:number,sideY:(x:number)=>number){
  const m=r.m
  const stage:Pt[]=[
    [-154.303,94.424],[-154.303,104.358],[-153.514,105.539],[-150.846,106.423],
    [-149.72,105.636],[-149.314,104.919],[-148.793,101.381],[-148.793,97.328],
    [-149.314,93.891],[-149.72,93.135],[-150.846,92.332],[-153.514,93.228]
  ]
  const carpet=0xb0a99d
  m.slab(stage,apron,carpet,CARPET)
  m.box(-149.625,apron-.053,center,1.584,.103,11.256,carpet,CARPET)
  for(const s of [-1,1]){
    const z=center+s*6.397,a=-149.755,b=-143.456
    m.quad([a,apron,z+.787],[b,.004,z+.787],[b,.004,z-.787],[a,apron,z-.787],carpet,CARPET)
    m.box(-150.298,apron-.065,z,1.123,.132,1.474,carpet,CARPET)
    for(const y of [.119,.882]){
      const edge=center+s*6.935
      m.tube([a,y+apron,edge],[b,y,edge],.032,.032,ink,9,STEEL)
      for(let j=0;j<=4;j++){
        const x=lerp(a,b,j/4)
        if(y<.4)m.box(x,sideY(x)+.479,edge,.038,.95,.038,ink,STEEL)
      }
    }
    lining(r,s,apron)
  }
  // The projected image occupies the unpainted wall above the boards.
  m.box(-154.154,top/2,center,.247,top,9.688,0xe6e4e0,PLASTER)
  m.frame(-154.018,apron,center,half,()=>{
    m.box(0,1.584,.029,9.404,1.258,.06,frame,STEEL)
    for(let j=0;j<4;j++)m.box(2.348*(j-1.5),1.584,.076,2.341,1.224,.039,0xe8e7de,WHITEBOARD)
    m.box(0,.975,.143,9.447,.046,.124,0xa2a8a9,STEEL)
    m.box(0,2.226,.123,9.416,.059,.211,0xfff8eb,LIGHT)
    m.box(0,.043,.017,9.563,.085,.056,rail,STEEL)
    for(const i of [-2,-1,1,2]){
      m.box(i*1.72,1.013,.168,.172,.033,.061,frame,PAINT)
      m.box(i*1.875,.33,.038,.083,.138,.033,stoneColor,STEEL)
    }
  })
  presentation(r,-154.058,center,half,5.319,5.342,2.763,[-151.969,97.951],apron)
  r.screens.at(-1)!.owner='B1 271'
  consoleDesk(r,apron)
  lighting(r)
}
const stoneColor=0xb2a89c

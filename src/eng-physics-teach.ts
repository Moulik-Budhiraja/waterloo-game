import {physicsActive} from './eng-physics-active.ts'
import type {TeachingSpace} from './data.ts'
import {half,pi,ink,ivory} from './furniture.ts'
import {inRing,local,type Pt,type Ring} from './geo.ts'
import {BRICK,WOOD,STEEL,PAINT,CARPET,SLATS,PLASTER,LIGHT,WHITEBOARD,UPHOLSTERY,type V} from './mesh.ts'
import {roll,wallClock,tileCeiling,avDesk} from './eng-instruction.ts'
import {physics313} from './eng-physics-flat.ts'
import type {Room} from './room.ts'

const top=0xe2dfd7,walnut=0x734832,dado=0x514641,steel=0x454848
const centre=-58.809,high=4.384
const wall=0x755443,white=0xe9e6de

// PHY-01 has four treads at each back exit. The side panorama shows
// the radiators stepping up behind the continuous carpet. Estimate the
// total change from five six-inch risers, with a flat front apron.
function lectureHeight(z:number){
  return .009+.762*Math.min(1,Math.max(0,(183.471-z)/10.449))
}

// Room 145 occupies the entire rounded wing north of the foyer. Its
// soffit is higher than the ceiling in the passage leading up to it.
export function physicsCeiling(r:Room,slab:Ring,voids:Ring[]){
  const {m,h}=r
  if(r.level!==1){
    m.slab(slab,h,0xe4dfd1,PLASTER,voids,true)
    return
  }
  const rest=[...slab.slice(0,4),...slab.slice(18)]
  m.slab(rest,h,0xe8e6df,PLASTER,voids,true)
  const hall=slab.slice(3,19)
  m.slab(hall,high,0x272a30,PLASTER,[],true)
  m.slab(hall,.005,0x806849,CARPET)
  const point=(x:number,z:number):V=>[x,lectureHeight(z),z]
  for(const [a,b] of [[173.022,183.471],[172.29,173.022]]){
    m.quad(point(-66.393,b),point(-51.218,b),point(-51.218,a),point(-66.393,a),0x806849,CARPET)
  }
  r.decks.push((x,z)=>z>=172.29&&inRing(x,z,hall)?lectureHeight(z):undefined)
  m.box(centre,(high+h)/2,186.827,12.566,high-h,.147,wall,BRICK)
}

// The original brick lining stands proud of the shell. Three slightly
// overlapping bays along each flank turn the front into a shallow fan.
function brick(r:Room,a:Pt,b:Pt,radiator=false){
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
  const w=Math.hypot(a[0]-b[0],a[1]-b[1]),yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
  r.m.frame(x,0,z,yaw,()=>{
    r.m.box(0,high/2,0,w+.032,high,.149,wall,BRICK)
    r.m.box(0,.063,0,w+.032,.126,.179,dado,PAINT)
    if(!radiator)return
    const y=lectureHeight(z)
    for(const side of [-1,1]){
      r.m.box(0,y+.254,side*.161,w-.237,.741,.175,0xe1d9ca,PAINT)
      r.m.box(0,y+.548,side*.25,w-.303,.092,.021,0xa19e95,SLATS)
      r.m.box(0,y+.634,side*.161,w-.207,.036,.206,0xeee8dc,STEEL)
    }
  })
  r.wall(a,b,radiator?.225:.075,high)
}

function lining(r:Room){
  for(const sign of [-1,1]){
    const p=(u:number,z:number):Pt=>[centre+sign*u,z]
    const steps:Ring=[p(2.326,172.614),p(4.189,172.997),p(4.343,172.507),p(5.001,172.622),p(4.912,173.127),p(7.214,173.62)]
    for(let k=1;k<steps.length;k++)brick(r,steps[k-1],steps[k])
    for(let i=0;i<3;i++){
      const z=173.576+i*2.924
      brick(r,p(7.227,z),p(6.907,z+2.966),true)
      if(i<2)brick(r,p(6.906,z+2.924),p(7.235,z+2.924))
    }
    brick(r,p(7.17,182.24),p(5.528,185.624))
    brick(r,p(5.522,185.615),p(5.47,185.775))
  }
  brick(r,[-61.198,172.614],[-56.419,172.614])
  brick(r,[-54.936,185.637],[-62.654,185.637])
  r.m.box(centre,high-.298,185.736,11.231,.623,.166,wall,BRICK)
  for(const x of [-63.465,-54.147]){
    r.m.box(x,2.917,185.817,1.93,1.464,.175,wall,BRICK)
    r.label('PHY 145',x,2.473,185.91,.917,.241,0,dado,ivory)
  }
  // ICT tour, south wall between the two blue entry doors.
  r.m.box(centre,1.814,185.514,7.384,2.213,.111,walnut,WOOD)
  r.m.box(centre,1.814,185.445,7.205,2.088,.032,white,WHITEBOARD)
  r.m.box(centre,1.823,185.423,.052,2.099,.033,walnut,WOOD)
  r.m.box(centre,.735,185.395,7.309,.045,.157,walnut,WOOD)
  for(const x of [-63.465,-54.147]){
    for(const s of [-1,1])r.m.box(x+s*.883,1.083,185.631,.085,2.166,.153,0x296778,PAINT)
    r.m.box(x,2.221,185.611,1.847,.102,.184,0x357485,PAINT)
    r.m.box(x,2.384,185.523,.313,.197,.103,0x48886f,PAINT)
    r.m.box(x,2.384,185.469,.184,.034,.019,0xe8ffff,LIGHT)
  }
  wallClock(r,centre+.234,185.319,pi,3.135)
  // Three flush panels form the storage wall at the north end.
  r.m.box(centre,1.428,172.733,4.721,2.856,.089,white,PAINT)
  for(const x of [-1.771,-.561,.561,1.771])r.m.box(centre+x,1.389,172.783,.019,2.776,.019,0xc4c1bb)
  for(let j=0;j<11;j++)r.m.box(centre,1.279+j*.108,172.786,1.089,.009,.013,0xcfcfc8)
  r.m.box(centre,3.011,172.701,5.241,.311,.439,white,PAINT)
  for(const s of [-1,1]){
    r.m.box(centre+s*1.133,1.745,172.833,.086,.098,.087,steel,STEEL)
    r.m.frame(centre+s*3.229,.771,172.863,-s*.202,()=>{
      r.m.box(0,1.326,0,1.674,2.652,.231,0xe1dfd9,PAINT)
      r.m.box(0,1.068,.119,1.162,2.136,.04,0x96918b,PAINT)
      r.m.box(0,1.042,.145,1.077,2.084,.03,white,PAINT)
      r.m.box(-s*.461,1.015,.192,.118,.042,.059,steel,STEEL)
      r.m.box(0,2.306,.174,.315,.163,.074,0x397b67,STEEL)
      r.m.box(0,2.306,.215,.166,.034,.014,0xe8ffff,LIGHT)
    })
  }
  r.m.box(-55.606,2.341,172.887,1.202,.861,.084,walnut,WOOD,-.174)
  r.m.face(-55.616,2.341,172.943,1.103,.763,0x453f35,0,-.174)
}

function openCeiling(r:Room){
  const {m}=r
  for(let i=-5;i<=5;i++){
    const x=centre+i*1.149
    m.box(x,4.166,178.647,.116,.362,9.828,0x1f2329,PAINT)
    m.box(x,3.989,178.647,.169,.067,9.831,0x151921,STEEL)
    if(i%2===0){
      const end=Math.abs(i)===4?184.304:185.455
      m.tube([x,3.834,173.854],[x,3.834,end],.122,.122,0x393c41,12,STEEL)
      for(let j=0;j<3;j++){
        const z=174.512+j*3.45
        m.tube([x,3.836,z],[x,3.836,z+.086],.138,.138,0x56575b,12,STEEL)
        m.post(x,3.637,z+1.091,.197,.255,0x21252b,14,.206,STEEL)
        m.post(x,3.596,z+1.091,.047,.312,0x3c4144,14,.312,STEEL)
        m.post(x,3.583,z+1.091,.014,.271,ink,14,.271,SLATS)
      }
    }else{
      const length=Math.abs(i)===5?8.116:10.298
      const z=178.925
      for(const side of [-1,1])m.box(x,3.696,z+side*(length*.5-.361),.014,.804,.014,0xbcc2c2,STEEL)
      m.box(x,3.383,z,.127,.092,length,0x282b35,PAINT)
      m.box(x,3.329,z,.097,.027,length-.054,0xedf7ff,LIGHT)
    }
  }
  for(const z of [174.018,184.271]){
    m.box(centre,3.451,z,10.412,.116,.188,0x272a2f,PAINT)
    m.box(centre,3.386,z,10.32,.038,.076,0xf0faff,LIGHT)
  }
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const x=centre+s*6.988,z=174.117+j*2.929
    m.box(x,2.556,z,.227,.344,.316,0x47433f,STEEL)
    m.box(x-s*.124,2.57,z,.029,.284,.227,0xfff9ea,LIGHT)
  }
}

function wood150(r:Room){
  const {m}=r
  for(const s of [-1,1])for(const x of [-78.986,-75.321,-71.656]){
    const z=198.658+s*4.283
    m.frame(x,0,z,s<0?0:pi,()=>{
      m.box(0,1.334,0,3.221,2.668,.061,0x995d2e,WOOD)
      m.box(0,.064,.051,3.251,.128,.034,0x4b3024)
      for(let i=-7;i<=7;i++)m.box(i*.095,1.349,.048,.062,2.446,.054,0xb98850,WOOD)
      m.box(-1.844,1.532,.029,.426,3.038,.156,white,PLASTER)
      m.box(-1.365,2.274,.094,.247,.337,.123,0x554333,STEEL)
      m.box(-1.365,2.274,.164,.168,.246,.031,0xffebcc,LIGHT)
      m.box(0,2.781,0,3.199,.382,.019,0x74a69f,PAINT)
      m.box(0,2.607,.015,3.251,.042,.083,walnut,WOOD)
    })
  }
  m.box(-80.742,1.699,198.307,.096,1.526,6.171,0xa98b6b,WOOD)
  m.box(-80.682,1.699,198.307,.028,1.445,6.082,white,WHITEBOARD)
  m.box(-80.659,.928,198.307,.132,.052,6.182,walnut,WOOD)
  wallClock(r,-70.021,198.675,-half)
  m.box(-71.372,.731,201.155,.679,.075,1.769,top,PAINT)
  m.box(-71.375,.344,201.155,.555,.689,1.731,0x80817d,PAINT)
  r.block(-71.375,201.155,.634,1.778,0,.773)
}
// White powered desktops and grey swivel chairs photographed in the
// department's "Blast from the Past". The front row controls the radius.
function place(r:Room,name:string,x:number,z:number,a:number,pitch:number,power:boolean,leg:boolean){
  const {m}=r
  const y=name==='PHY 145'?lectureHeight(z):0
  r.prop('swivel',x,z,a,y,1,name)
  if(r.rnd()<.105)r.patron('study',x,z,a,y)
  else r.seat(x,z,a,y)
  m.frame(x,y,z,a,()=>{
    m.box(0,.716,-.188,.439,.411,.118,0xcdcdca,PAINT)
    m.box(0,.91,-.187,.39,.048,.112,0xcdcdca,PAINT)
    for(let j=0;j<3;j++)m.box(0,.562+j*.024,-.127,.213,.008,.012,0x54575f,PAINT)
    m.box(0,.475,.019,.421,.042,.419,0x65483c,UPHOLSTERY)
    m.box(0,.703,.483,pitch+.018,.04,.442,0x555658,PAINT)
    m.box(0,.743,.483,pitch+.038,.049,.463,top,PAINT)
    if(leg){
      const d=y-((name==='PHY 145')?lectureHeight(z+.47):0)
      m.box(0,.357-d/2,.451,.063,.705+d,.142,steel,STEEL)
      m.box(0,.032-d,.46,.092,.064,.425,steel,STEEL)
    }
    if(power){
      m.box(0,.769,.613,.153,.007,.093,0x757373,STEEL)
      for(const s of [-1,1])m.box(s*.029,.776,.614,.015,.006,.036,ink,STEEL)
    }
  })
  if(power&&r.rnd()<.091)r.prop('laptop',...local(x,z,a,0,.436),a,y+.771,.757)
}

function fixed(r:Room,space:TeachingSpace){
  const {id,box,capacity}=space
  const [l,t,u,v]=box,large=id==='145',x=large?centre:(l+u)/2,z=(t+v)/2
  const name='PHY '+id
  r.zone(name,x,z,u-l,v-t)
  if(large){
    lining(r)
    openCeiling(r)
    roll(r,name,centre,185.248,pi,4.322,1.795,2.104,3.934,[-60.616,184.816])
    avDesk(r,-61.391,184.514,pi,1.704)
    r.m.box(-59.986,.427,184.517,1.081,.806,.639,0xb2afa6,PAINT)
    r.m.box(-59.986,.849,184.517,1.112,.061,.691,top,PAINT)
    r.block(-59.986,184.517,1.091,.622,0,.879)
  }else{
    r.carpet(x,z,u-l,v-t,0x726057)
    tileCeiling(r,box,3.037)
    wood150(r)
    roll(r,name,-80.508,198.711,half,3.447,1.778,1.758,3.037,[-80.139,196.436])
    avDesk(r,-79.332,196.139,half,1.392)
    r.label(name,u+.226,2.536,195.623,.949,.246,half,dado,ivory)
  }
  // 145 faces the pair of blue lobby doors. The rows curve back around
  // the centre aisle. A narrow final table in 150 leaves a wheelchair bay.
  const ranks=large?[13,14,14,14,14,14,14,12]:[10,10,10,10,10,10,3]
  if(ranks.reduce((sum,n)=>sum+n,0)!==capacity)throw Error('Unexpected capacity of '+name)
  for(const [j,n] of ranks.entries()){
    const radius=20.542+j*1.126,pitch=large?.715:.634
    for(const side of large?[-1,1]:[0]){
      const count=side<0?Math.floor(n*.5):side>0?Math.ceil(n*.5):n
      let prev:Pt|undefined
      r.row(()=>{
        for(let i=0;i<count;i++){
          const off=side*(.609+(i+.5)*pitch),angle=off/radius
          const [U,V]=large?[centre+Math.sin(angle)*radius,182.636-Math.cos(angle)*radius+20.542]:
            [j===6?-70.997:-77.757+j*1.033,(j===6?197.153:198.64)+(i-(n-1)/2)*pitch]
          const a=large?-angle:-half
          place(r,name,U,V,a,pitch,i%2===0,i%2===0||i===count-1)
          const position=local(U,V,a,0,.182)
          r.wall(prev||position,position,.349,.928+(large?lectureHeight(V):0),false)
          prev=position
        }
      },large?[centre,182.636-j*1.126]:undefined)
    }
  }
}

export function physicsClasses(r:Room){
  for(const space of r.plan.data.assembly?.['PHY-'+r.level]?.[4]||[]){
    if(space.layout==='FTSC')fixed(r,space)
    else if(space.layout==='ALC')physicsActive(r,space)
    else physics313(r,space)
  }
}

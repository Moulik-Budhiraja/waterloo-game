import {clamp,lerp,inRing,type Pt,type Ring} from './geo.ts'
import {CARPET,LIGHT,PAINT,PLASTER,SLATS,STEEL,STONE,WOOD} from './mesh.ts'
import {ink,ivory,half,pi} from './furniture.ts'
import {raked,type Bank} from './raked.ts'
import {projection} from './theatre.ts'
import type {Room} from './room.ts'

const name='B1 271',centre=99.384,front=-149.14,rear=-138.541,aisle=3.116
const rise=4.157,apron=1.412
const finish=0xb4956b,lining=0x946947,cloth=0x545452
// The side entrances are on Biology 1's ground floor. The return
// slopes down to the doors from either end of the stage. Room 168
// fits below the back of the seating, with its own hall entrance.
export const theatreVoid:Ring=[
  [-154.27,94.419],[-154.27,104.377],[-153.535,105.654],[-150.917,106.474],
  [-145.512,106.885],[-139.247,106.915],[-139.247,102.132],[-137.435,102.132],
  [-137.435,96.636],[-139.247,96.636],[-139.247,91.854],[-145.512,91.896],
  [-150.917,92.296],[-153.535,93.114]
]
export const inHall=(x:number,z:number)=>inRing(x,z,theatreVoid)
const sideY=(x:number)=>apron*clamp((-143.456-x)/6.299,0,1)
const slope=(x:number)=>apron+(rise-apron)*clamp((x-front)/(rear-front),0,1)
const under=(x:number,z:number)=>x>=-144.842&&x< -136.14&&Math.abs(z-centre)<5.78
const ceiling=(x:number)=>clamp(slope(x)-.287,2.19,3.941)

function segment(line:Ring,near:number,far:number){
  const mid=(z:number):Pt=>{
    for(let i=1;i<line.length;i++){
      const p=line[i-1],q=line[i]
      if(q[1]<=z&&p[1]>=z)return [lerp(p[0],q[0],(z-p[1])/(q[1]-p[1])),z]
    }
    return [z>centre?line[0][0]:line.at(-1)![0],z]
  }
  return [mid(far),...line.filter(p=>p[1]>near+.012&&p[1]<far-.012),mid(near)]
}

function seating(r:Room,base:number){
  const rows=r.plan.data.assembly?.['B1-2']?.[3]?.[0]
  if(!rows||rows.length!==14)throw Error('Missing B1 271 seating tiers')
  const start=aisle+.553,end=aisle-.553
  // Two closely spaced curves bound a single riser. The two short
  // curves at the back reach only the middle seating bank.
  const marks=rows.filter((_,i)=>i!==9)
  const style={chair:'al-tablet',scale:.963,front:.64,ranks:11.64,floor:cloth,floorKind:CARPET}
  const banks:Bank[]=[{...style,contours:marks.map(line=>segment(line,centre-end,centre+end))}]
  for(const sign of [-1,1]){
    const contours=marks.slice(0,11).map((line,i)=>{
      const outer=i<8?5.615:Math.min(7.189,line[0][1]-centre,centre-line.at(-1)![1])
      return sign<0?segment(line,centre-outer,centre-start):segment(line,centre+start,centre+outer)
    })
    banks.push({...style,contours})
  }
  const aisles=[-1,1].map(s=>({from:[front,centre+s*aisle] as Pt,to:[rear,centre+s*aisle] as Pt,width:1.118,steps:22}))
  raked(r,{lower:1,base:base+apron,rise:rise-apron,banks,aisles,name,capacity:207,
    underpass:([x,z])=>base+(x> -144.961?slope(x)-.16:Math.abs(z-centre)>5.511&&x> -143.91?2.314:0)})
  // Room 168 is directly under both aisles. The projected footprints
  // coincide, so offer two surfaces and pick the nearer one in height.
  if(r.level===1)for(const s of [-1,1]){
    const z=centre+s*aisle
    r.stairs.push({bottom:r.world(-144.82,z),top:r.world(-137.743,z),width:1.218,y:base,rise:0,landing:0,lower:1,level:1})
  }
}

function rostrum(r:Room){
  const m=r.m
  const stage:Ring=[
    [-154.303,94.424],[-154.303,104.358],[-153.514,105.539],[-150.846,106.423],
    [-149.72,105.636],[-149.314,104.919],[-148.793,101.381],[-148.793,97.328],
    [-149.314,93.891],[-149.72,93.135],[-150.846,92.332],[-153.514,93.228]
  ]
  m.slab(stage,apron,0xbc966a,WOOD)
  m.box(-149.625,apron-.053,centre,1.584,.103,11.256,0xc09b6d,WOOD)
  for(const s of [-1,1]){
    // The long down arrow is plotted inside the two narrow side passages.
    const z=centre+s*6.397,a=-149.755,b=-143.456
    m.quad([a,apron,z+.787],[b,.004,z+.787],[b,.004,z-.787],[a,apron,z-.787],0x9c8774,CARPET)
    m.box(-150.298,apron-.065,z,1.123,.132,1.474,0xc19d72,WOOD)
    for(const y of [.119,.882]){
      const edge=centre+s*6.935
      m.tube([a,y+apron,edge],[b,y,edge],.032,.032,ink,9,STEEL)
      for(let j=0;j<=4;j++){
        const x=lerp(a,b,j/4)
        if(y<.4)m.box(x,sideY(x)+.479,edge,.038,.95,.038,ink,STEEL)
      }
    }
    const near=centre+s*5.657
    m.box(-147.049,1.206,near,4.873,2.421,.116,lining,SLATS)
    r.barriers.line(r.world(-149.48,near),r.world(-144.697,near),.053,r.y,r.y+2.563,false,r.l)
    for(const j of [0,1,2,3,4,5,6]){
      const x=-152.027+j*1.831,Z=centre+s*(7.104+j*.049)
      m.box(x,4.474,Z,1.862,5.096,.171,j%2?0xa17550:lining,WOOD,s*.102)
      m.box(x-.917,4.476,Z,.035,5.122,.19,ink,STEEL,s*.102)
    }
  }
  m.box(-154.144,3.969,centre,.224,7.755,9.643,finish,SLATS)
  projection(r,-153.942,centre,half,6.492,4.735,3.355,'',[-152.122,102.894],apron)
  r.screens.at(-1)!.owner=name
  for(const s of [-1,1]){
    m.box(-153.813,2.314,centre+s*1.997,.145,1.283,3.972,0x354644,PAINT)
    m.box(-153.719,1.664,centre+s*1.997,.161,.051,4.012,ivory,PAINT)
  }
  m.frame(-152.474,apron,102.987,half,()=>{
    m.box(0,.51,0,1.144,1.016,.698,lining,WOOD)
    m.box(0,1.04,0,1.207,.064,.736,ink)
    m.box(.145,1.198,0,.416,.251,.047,ink)
    m.face(.145,1.199,-.026,.388,.217,0xb4cdd7,LIGHT,pi)
    m.tube([-.423,1.055,0],[-.41,1.446,-.158],.013,.013,ink)
  })
  r.barriers.line(r.world(-152.474,102.65),r.world(-152.474,103.357),.364,r.y+apron,r.y+apron+1.22,false,r.l)
  r.patron('stand',-153.203,102.958,half,apron)
  for(let j=0;j<7;j++){
    const x=-152.882+j*2.215,y=7.703
    m.box(x,y,centre,1.835,.134,11.455,0xeee9db,PLASTER)
    for(const z of [95.034,97.965,100.822,103.735]){
      m.box(x+.817,y-.077,z,.157,.097,2.337,0x37393a,STEEL)
      m.box(x+.815,y-.132,z,.098,.018,2.272,0xfff1d4,LIGHT)
    }
  }
  m.box(-141.786,7.357,centre,.739,.397,.664,ivory,PAINT)
  m.box(-141.786,7.56,centre,.079,.476,.079,ink,STEEL)
  m.post(-141.787,7.151,centre,.041,.125,0x22252a)
}

export function biologyHall(r:Room){
  const {level:n,m}=r
  if(n>2)return
  const base=r.y-(n-1)*rise
  seating(r,base)
  r.zone(name,-145.443,centre,17.91,14.628)
  if(n===2)return
  const old=r.headroom
  r.headroom=(x,z)=>inHall(x,z)?7.69:old(x,z)
  r.decks.push((x,z)=>{
    if(!inHall(x,z)||under(x,z))return
    if(Math.abs(z-centre)>5.605)return x< -149.755?apron:sideY(x)
    return x<front?apron:slope(x)
  })
  // The ceiling slopes above the numbered ground-floor lab. It must
  // terminate below the treads, rather than cutting through the theatre.
  const a=-144.836,b=-138.57
  m.quad([a,ceiling(a),93.628],[b,ceiling(b),93.628],[b,ceiling(b),105.138],[a,ceiling(a),105.138],0xc5c1b8,PLASTER)
  m.box(-137.346,3.842,centre,2.45,.149,11.55,0xc7c4ba,PLASTER)
  rostrum(r)
}

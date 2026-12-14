import {half,ivory,ink,pi} from './furniture.ts'
import {type Pt,type Ring} from './geo.ts'
import {LIGHT,STEEL,WOOD,SLATS,PLASTER,CARPET,PAINT} from './mesh.ts'
import type {Room} from './room.ts'
import {raked,type Bank} from './raked.ts'
import {optGrade,optSection} from './optometry-plan.ts'
import {optScreen} from './optometry-teaching.ts'

const name='OPT 1129'
const north=37.622,south=51.291,centre=44.46
const toe=-39.284,pitch=1.567,bankEnd=toe+pitch*10,landing=-20.376
export const annexCut:Ring=[[-44.634,north],[bankEnd,north],[bankEnd,south],[-44.634,south]]
export const annexCounts=[9,14,14,14,14,14,14,14,14,14]
const base=optGrade+.025,span=10.588,width=1.381,trim=0x6c6c72
const bank:Bank={
  contours:Array.from({length:11},(_,i)=>[[-39.284+pitch*i,centre-span/2],[-39.284+pitch*i,centre+span/2]]),
  trim:0xeaeae8,floor:0x8f8780,floorKind:CARPET,chair:'chair-opt-1129',scale:.982,front:0,ranks:9,
  fixed:annexCounts.map((count,j)=>Array.from({length:count},(_,i)=>[toe+pitch*(j+.631),centre+(i-(count-1)/2)*span/14,-half])),
  desktop:(m,y,seats)=>{
    const x=seats[0][0]-.476,depth=seats.length*span/14
    m.box(x,y+.742,centre,.52,.045,depth,0xeeeae2,PLASTER)
    m.box(x-.202,y+.496,centre,.029,.437,depth-.019,0xafb1ab,SLATS)
    m.box(x-.214,y+.682,centre,.052,.049,depth,0xc7c6bd,STEEL)
    for(let j=-depth*.5+.072;j<=depth*.501;j+=depth/Math.ceil(seats.length*.5)){
      m.box(x,y+.391,centre+j,.068,.712,.058,0x7b8081,STEEL)
      m.box(x,y+.035,centre+j,.461,.052,.065,0x7b8081,STEEL)
    }
  }
}
// Both aisles connect the lower teaching entry to the upper pair of
// doors. Ten table runs, the front one shortened at both ends, are
// visible across the lower and upper floor captures.
function annexBank(r:Room){
  const aisles=[centre-span/2-width/2,centre+span/2+width/2].map(v=>({
    from:[toe,v] as Pt,to:[bankEnd,v] as Pt,width,steps:20,carpet:0x969394,open:true
  }))
  raked(r,{name,lower:1,upper:2,base,rise:optSection[1],capacity:135,banks:[bank],aisles,underpass:()=>base-.239})
  if(r.level===1){
    // A solid stair skirt prevents a second entrance through the
    // projection of the rear row from the lower corridor.
    r.divider(-26.061,44.457,south-north,half,0xdbdad2,NaN,false,2.772)
    return
  }
  for(const v of [north+.165,south-.143]){
    r.m.box((bankEnd+landing)/2,-.102,v,landing-bankEnd,.189,.381,trim,CARPET)
    r.wall([-44.688,v],[bankEnd-.01,v])
  }
}
function hallPanels(r:Room){
  const {m,level:n}=r
  if(n===1){
    const x=-35.37,w=18.327
    r.divider(x,north,w,0,0xe5e2dd,-40.593-x,false,r.h,'OPT 1129')
    m.box(-40.61,2.654,north-.159,1.109,.302,.076,ink,STEEL)
    r.label(name,-40.61,2.654,north-.201,1.056,.261,pi,ink,ivory)
    r.label('EXIT',-40.61,2.673,north+.164,.807,.225,0,0x912d2d,ivory)
    r.divider(-35.421,south,18.529,0,0xe6e0d7,NaN,true)
  }else{
    r.divider(-32.466,north,24.336,0,0x706f78)
    r.divider(-32.466,south,24.336,0,0xdee0df,NaN,true)
    for(const s of [-1,1]){
      const v=centre+s*3.386
      r.divider(landing,v,6.812,half,trim,-s*1.567)
      const z=v+s*1.567
      r.label(name,landing+.119,2.682,z,1.046,.274,half,ink,ivory)
      r.label('EXIT',landing-.114,2.677,z,.725,.219,-half,0x8c292c,ivory)
      m.box(landing-.097,1.817,centre+s*1.586,.142,1.312,2.315,0x353846,STEEL)
      m.box(landing-.178,1.824,centre+s*1.586,.052,1.204,2.188,0x4b6066,PAINT)
      m.box(landing-.211,1.743,centre+s*1.586,.042,.048,2.211,ivory,STEEL)
    }
  }
}
function stage(r:Room){
  const {m}=r
  const h=optSection[2]-.209
  m.horizontal(-41.792,.012,centre,5.512,13.418,0x99948b,CARPET)
  for(let j=0;j<10;j++)for(let k=0;k<6;k++){
    m.box(-43.478,k*1.214+.59,centre+(j-4.5)*.959,.172,1.203,.945,0xb36f36,WOOD)
  }
  optScreen(r,name,[-43.167,centre-.458],half,5.558,3.422,4.091,[-42.285,47.847])
  m.box(-43.321,2.289,centre+.413,.103,1.527,6.433,0xdcdcd1,PLASTER)
  m.box(-43.259,1.495,centre+.413,.142,.046,6.448,trim,STEEL)
  for(const s of [-1,1]){
    m.box(-43.389,3.591,centre+6.495*s,2.324,7.187,.183,0xe5e1d9,PLASTER)
    m.box(-40.641,3.692,centre+5.993*s,.369,.808,.44,ink,STEEL)
  }
  for(let j=0;j<4;j++){
    const v=centre+(j-1.5)*3.02
    for(let k=0;k<4;k++){
      m.box(-41.404+k*5.302,h-.064,v,2.521,.095,.548,0xb0ada3,STEEL)
      for(const s of [-1,1])m.box(-41.404+k*5.302,h-.113,v+s*.142,2.408,.027,.106,0xfffbea,LIGHT)
    }
  }
  for(let j=0;j<3;j++){
    m.box(-42.662,.486,centre+j*.74,.58,.074,.573,trim,CARPET)
    m.post(-42.662,.041,centre+j*.74,.436,.042,0x727375,7)
  }
}
export function optAnnex(r:Room){
  r.zone(name,-32.419,centre,24.44,south-north)
  hallPanels(r)
  annexBank(r)
  if(r.level===1)stage(r)
}

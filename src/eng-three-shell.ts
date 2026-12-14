import {BRICK,ROOF,SLATS,STEEL,type Batch} from './mesh.ts'
import {aperture} from './aperture.ts'
import {distSq,type Ring} from './geo.ts'
import {edgeFrame,type Edge,type Layout,type Plan} from './layout.ts'
import {openings} from './joints.ts'
import {earthLocal} from './eng-east-plan.ts'
import {crossingStair,e3Office,offices,overpass,three,topOffice} from './eng-three-plan.ts'
import {facing,industrialBay,northLobby,northWall,parapet,rim,westRamp} from './eng-three-facing.ts'
import {facadeOpenings} from './eng-windows.ts'

const lowWest=10.035,lowEast=9.726,lowNorth=9.168,officeWing=13.734
const hall=0xb18f70,gravel=0x7f7b74
const {grade}=three,third=three.outline(3)
type Facing=ReturnType<typeof facing>

// Long room walls are solid on the plan, with widely spaced full-bay
// openings and narrower service doors. Keep the wide openings as glazed
// panels. Only the ones facing a vehicle approach get overhead shutters.
function sheds(f:Facing,plan:Plan,e:Edge,i:number){
  const {length:w}=e
  const top=i<=4?offices:i<=24?lowWest:i===25?12.3:i<28?lowEast:i<=31?11.113:i<=33?8.853:i<=35?11.113:i<=38?lowEast:lowNorth
  const assembly=plan.data.assembly?.['E3-2']
  const bays=i===25?[[5.793,11.241]]:[2,4,20,21,24,38].includes(i)?[]:facadeOpenings(assembly,e,.193,1.657)
  let start=0
  for(const [l,u] of bays){
    const left=Math.max(.235,l),right=Math.min(w-.235,u)
    if(right-left<1.237)continue
    f.panel(start,left,-.549,top,hall)
    const shutter=[12,16,17,18,34,36].includes(i)&&u-l<5.6
    industrialBay(f,left,right,top,shutter)
    start=right
  }
  f.panel(start,w,-.549,top,hall)
  if(f.detail&&i>4)f.m.box(w/2,top,.049,w+.121,.165,.24,rim,STEEL)
}

function slabEdge(m:Batch,p:Ring,y:number){
  for(const e of edgeFrame(p))m.box(e.x,y+.117,e.z,e.length+.099,.275,.199,rim,STEEL,e.yaw)
  m.slab(p,y,gravel,ROOF)
}

function roofs(m:Batch,detail:boolean){
  // The north entrance has a full-height floor and a half. At its
  // southern edge the single-storey roof splits around the stair tower.
  const west:Ring=[...grade.slice(5,25),[91.174,153.963],[95.012,153.963],
    [95.012,109.359],...third.slice(5,10).reverse()]
  const east:Ring=[[95.012,109.359],[95.012,153.963],[108.58,153.963],
    [108.58,152.92],[116.976,152.92],[116.976,112.941],[107.958,112.941],[107.958,109.359]]
  const northeast:Ring=[[104.073,104.074],[109.564,104.074],...grade.slice(41,49)]
  const south:Ring=[[62.684,76.291],...third.slice(1,10),crossingStair[0],[104.073,104.074],[104.073,76.291]]
  m.slab(west,lowWest,gravel,ROOF)
  m.slab(east,lowEast,0x746e68,ROOF)
  m.slab(northeast,lowNorth,0x736e66,ROOF)
  m.box(95.011,(lowWest+lowEast)/2,131.661,.148,lowWest-lowEast+.041,44.619,hall,BRICK)
  slabEdge(m,south,officeWing)
  slabEdge(m,crossingStair,three.roof)
  slabEdge(m,e3Office,parapet)
  // Roof elevations are medians of the 2018 laser strips. The north
  // equipment deck and wind-tunnel sheds rise well above the main shops.
  const box=(a:number,b:number,c:number,d:number,y:number,t:number,colour=hall,finish=BRICK)=>{
    const x=(a+b)/2,z=(c+d)/2,w=b-a,h=d-c
    m.box(x,(y+t)*.5,z,w,t-y,h,colour,finish)
    m.box(x,t-.039,z,w+.208,.114,h+.208,rim,STEEL)
    m.box(x,t+.009,z,w-.143,.074,h-.143,gravel,ROOF)
  }
  box(9.024,18.674,152.527,179.616,lowWest,14.633)
  box(18.674,31.197,152.527,166.214,lowWest,16.896)
  box(18.674,31.197,166.214,179.616,lowWest,11.311)
  box(31.197,58.371,161.988,179.616,lowWest,11.325)
  box(36.774,63.374,131.059,153.361,lowWest,13.555)
  box(58.12,104.661,112.627,122.466,lowEast,10.553)
  box(21.559,28.143,112.869,118.734,lowWest,12.483)
  box(91.174,108.58,153.963,169.454,lowEast,12.306)
  box(112.994,121.388,142.264,152.92,lowEast,15.764)
  // The overhang above 2129D is wider than the ground footprint.
  // It keeps the loading apron under the roof, clear to the east.
  box(116.977,121.408,112.939,129.107,9.418,9.754)
  box(112.837,119.113,123.221,126.814,9.809,12.635,0xbabdb8,SLATS)
  box(114.359,135.648,149.498,159.894,lowEast,11.118)
  box(116.975,125.509,131.213,149.498,lowEast,11.11)
  box(125.509,129.575,136.517,149.498,8.677,8.853)
  box(75.973,94.567,75.83,86.217,officeWing,19.023,0x9b9791,SLATS)
  if(!detail)return
  const fan=(x:number,z:number,y:number,d:number)=>{
    m.post(x,y,z,.326,d*.492,0x9e9e98,12)
    m.post(x,y+.327,z,.098,d*.453,0x4c5052,12)
    m.post(x,y+.427,z,.089,d*.103,rim,8)
    for(let j=0;j<4;j++)m.box(x,y+.47,z,d*.857,.055,.091,0x8c9290,STEEL,j*Math.PI*.25)
  }
  for(const x of [81.41,85.498,89.586])for(const z of [78.858,82.716])fan(x,z,19.089,3.497)
  box(89.766,97.052,71.147,73.828,parapet,19.242,0x999a94,SLATS)
  for(const z of [170.114,174.558,178.009])box(19.955,25.112,z-1.278,z+1.271,11.349,14.235,0xbcbdb6,SLATS)
  for(const [x,z,y] of [[72.935,67.936,parapet],[84.895,68.226,parapet],[69.632,94.853,officeWing],[52.49,99.356,lowWest],
    [62.433,126.391,lowWest],[80.409,136.718,lowWest],[89.579,124.389,lowWest],[126.445,155.868,11.169]]){
    m.post(x,y,z,1.127,.242,rim,10)
    m.post(x,y+1.101,z,.231,.355,0x777673,10)
  }
  for(const x of [113.338,115.469,117.607,119.748])fan(x,115.741,10.974,1.935)
  box(112.284,120.788,114.536,116.907,9.808,11.032,0x999a94,SLATS)
}

export function engineeringThreeSkin(m:Batch,g:Batch,l:Layout,plan:Plan,detail:boolean){
  const doors=[1,2,3,4].flatMap(n=>openings(l,n))
  const wall=(e:Edge,build:(f:Facing,w:number)=>void)=>{
    const m0=m.indices.length,g0=g.indices.length
    m.frame(e.a[0],0,e.a[1],e.yaw,()=>build(facing(m,g,e.yaw+l.yaw,detail,e.length),e.length))
    for(const d of doors){
      if(distSq(...earthLocal(d.x,d.z),e.a,e.b)>.003)continue
      aperture(m,m0,d,.479,2.804)
      aperture(g,g0,d,.479,2.804)
    }
  }
  m.frame(l.origin[0],0,l.origin[1],l.yaw,()=>{
    for(const [i,e] of edgeFrame(grade).entries())wall(e,(f,w)=>{
      if(i>=1&&i<=47)return sheds(f,plan,e,i)
      if(i===51)return northWall(f,w)
      if(i===53)return northLobby(f)
      if(i===0){
        westRamp(f)
        f.panel(0,w,offices,topOffice)
        f.panel(0,18.879,topOffice,parapet)
        f.panel(18.879,w,topOffice,officeWing)
      }else if(i===48){
        f.panel(0,w,-.538,parapet)
      }else if(i===49){
        f.panel(0,w,-.538,offices)
        f.bank(0,w,1,offices,topOffice)
        f.bank(0,w,1,topOffice,parapet)
      }else f.panel(0,w,-.538,parapet)
    })
    const south=edgeFrame(e3Office)[1]
    wall(south,(f,w)=>{
      f.panel(3.586,w,-.539,offices)
      f.bank(0,w,10,topOffice,parapet)
    })
    for(const [i,e] of edgeFrame(third).entries()){
      if(i<1||i>12)continue
      wall(e,(f,w)=>{
        if(i===12){
          f.panel(0,27.783,offices,officeWing)
        }else if(i===4){
          f.panel(0,8.739,offices,officeWing)
          f.bank(8.739,w,3,offices,officeWing)
        }else if(i===9||i===10||i===11){
          f.panel(0,w,offices-.071,overpass)
        }else if(i===7)f.bank(0,w,7,offices,officeWing)
        else f.panel(0,w,offices,officeWing)
      })
    }
    for(const [i,e] of edgeFrame(crossingStair).entries()){
      wall(e,(f,w)=>{
        const start=i===0||i===3?officeWing:overpass
        f.panel(0,w,start,three.roof,0xa9a297,SLATS)
        if(detail)for(let j=1;j<w;j++)f.post(j,start,three.roof,.027,0x867f75)
      })
    }
    roofs(m,detail)
  })
}

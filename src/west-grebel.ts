import {boxRing,bounds,clamp,inRing,local,segments,type Pt,type Ring} from './geo.ts'
import {CARPET,PANEL,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {flight,guard,returnStair} from './stairs.ts'
import {half,iron,pi,trim} from './west-shell.ts'
import {frame} from './health-structure.ts'
import {partition} from './west-college.ts'
import {gOne,gOutline,gThree,gFour,gLounge,gChapel,gGallery,gHigh,gProjection,gWing,gElev,gLevels,
  gAcademic as wing,gHallSill} from './west-grebel-plan.ts'
import {lowerMusic} from './west-grebel-rooms.ts'
import {peace} from './west-grebel-peace.ts'
import {grebelResidence} from './west-grebel-res.ts'
import {chapel} from './west-grebel-chapel.ts'
import {grebelLibrary} from './west-grebel-library.ts'
import {grebelDining} from './west-grebel-dining.ts'
import {grebelGames} from './west-grebel-games.ts'
import {academicLobby,grebelLobby} from './west-grebel-lobby.ts'
import type {Room} from './room.ts'

const levels=[gOne,gOutline,gThree,gFour]
const limestone=0xd3c8b4
const cpa=1.172,landing=7.632,stairLeft=21.174,rampLeft=23.534
const void3=boxRing(21.091,3.826,3.992,7.264,0)
const void4=boxRing((stairLeft+rampLeft)*.5,3.981,rampLeft-stairLeft,7.067,0)
const highWing:Ring=[...gProjection,...gHigh.slice(0,4),[30.802,landing]]
const circulation=[
  {x:25.824,z:-6.248,a:-half,w:1.393,run:2.813,pad:1.452,start:1,end:4},
  {x:38.329,z:5.191,a:half,w:1.363,run:2.984,pad:1.451,start:1,end:4,raised:true},
  {x:16.584,z:.349,a:pi,w:1.399,run:3.271,pad:1.441,start:1,end:4},
  {x:-36.677,z:-6.846,a:pi,w:1.406,run:3.391,pad:1.467,start:2,end:3}
]
const openings=(level:number)=>{
  const holes=circulation.filter(s=>level>s.start&&level<=s.end).map(s=>{
    const len=s.run+s.pad+.053
    return boxRing(...local(s.x,s.z,s.a,0,-len*.5),2*s.w+.073,len,s.a)
  })
  if(level===3)holes.push(void3)
  if(level===4)holes.push(void4)
  return holes
}
function bridgeGuard(r:Room,edge:Ring,closed=false){
  for(const [a,,d,t] of segments(edge,closed)){
    const [x,z]=local(...a,t,d/2,0)
    guard(r,x,0,z,d,t)
    r.m.box(x,-.081,z,d+.012,.165,.128,0x8f9695,STEEL,t)
  }
}
function circulationCore(r:Room){
  const n=r.level
  const above=openings(n+1),headroom=r.headroom
  r.headroom=(u,v)=>above.some(p=>inRing(u,v,p))?Math.max(r.h+3.613,headroom(u,v)):headroom(u,v)
  r.elevator(25.834,-3.203,-half,false,gLevels,'Academic wing')
  if(n===2||n===3)r.elevator(-40.963,-6.774,pi,false,[2,3],'Chapel')
  for(const {x,z,a,w,run,pad,start,end,raised} of circulation){
    if(n<start||n>end)continue
    const tower=()=>{
      for(let k=start;k<end;k++)returnStair(r,x,z,a,w,run,pad,
        gElev[k+1]-gElev[k]+(raised&&k===3?cpa:0),k,!raised)
      const point=(x0:number)=>local(x,z,a,x0,0)
      if(n===start)partition(r,point(0),point(w),0x937363)
      if(n===end){
        const [x1,z1]=point(-w*.5)
        guard(r,x1,0,z1,w,a,trim,.086)
      }
    }
    if(raised&&n===4)frame(r,cpa,0,tower)
    else tower()
  }
}

// The two surveyed thresholds are at different heights. Approximate
// the unmeasured interior transition within the entrance corridor.
function musicEntry(r:Room):Ring{
  const left=9.817,right=13.793,from=8.117,pad=13.505,end=14.786
  const at=(v:number)=>(gHallSill-gElev[1])*clamp((v-from)/(pad-from),0,1)
  const m=r.m
  m.frame(32.514,0,-10.381,pi/4,()=>{
    for(const [a,b] of [[from,pad],[pad,end]]){
      m.quad([left,at(b),b],[right,at(b),b],[right,at(a),a],[left,at(a),a],
        a===from?limestone:0x727271,a===from?TILE:CARPET,[0,0,right-left,b-a])
    }
    for(const side of [-1,1]){
      const edge=side===-1?left:right,u=edge-.135*side
      m.box(edge,at(pad)/2,(from+end)/2,.112,-at(pad),end-from,limestone,STONE)
      m.tube([u,.917,from],[u,at(pad)+.917,pad],.022,.022,iron,8,STEEL)
      for(const v of [from,from+1.825,pad-1.825,pad]){
        const h=at(v)+.846
        m.tube([u,h+.069,v],[u,h,v],.014,.014,iron,6,STEEL)
        m.tube([u,h,v],[edge,h,v],.014,.014,iron,6,STEEL)
      }
    }
  })
  r.decks.push((x,z)=>{
    const [u,v]=local(0,0,-pi/4,x-32.514,z+10.381)
    if(u>=left&&u<=right&&v>=from&&v<=end+.397)return at(v)
  })
  const pivot=gOne.indexOf(gWing[1])
  return [...gOne.slice(0,pivot),wing(left,end),wing(left,from),wing(right,from),wing(right,end),...gOne.slice(pivot+1)]
}

function plates(r:Room){
  const n=r.level,m=r.m
  r.outer=levels[n-1]
  r.bounds=bounds(r.outer)
  r.floorVoids=openings(n)
  r.h=gElev[n+1]-gElev[n]-.177
  m.slab(n===1?musicEntry(r):r.outer,0,n<3?limestone:0x8f8c82,n<3?TILE:CARPET,r.floorVoids)
  if(n===1){
    // The music floor ends below the dining room. Close its service
    // basement at the survey line where the outside wall moves uphill.
    for(let i=0;i<4;i++)partition(r,gOne[i],gOne[i+1])
    m.slab(gOne,r.h,0xeeeae3,PANEL,openings(2),true)
    return
  }
  if(n===2){
    const soffit:Ring=[...gOutline.slice(0,31),...gGallery,[18.956,-9.869],...gOutline.slice(35)]
    m.slab(soffit,r.h,0xece7df,PANEL,openings(3),true)
    const open:Ring=[...gGallery,...gOutline.slice(32,35).reverse()]
    const ceiling=13.786-r.y
    m.slab(open,ceiling,0xdbd5c8,WOOD,[],true)
    r.headroom=(u,v)=>inRing(u,v,open)?ceiling:inRing(u,v,void3)?6.173:r.h
    return
  }
  // The lobby setbacks are only at ground level. Protect the edge of
  // the upper cantilever across the full curve, including its short facets.
  for(const [a,b] of segments([...gProjection,gWing[0]]))r.wall(a,b,.104,6.114)
  if(n===3){
    m.slab(gFour,r.h,0xeeeae4,PANEL,openings(4),true)
    const library:Ring=[...gWing,...gGallery.slice(0,2),...gHigh.slice(1,4).reverse()]
    const h=12.195-r.y
    m.slab(library,h,0xdad5ca,PANEL,[],true)
    r.headroom=(u,v)=>inRing(u,v,library)?h:inRing(u,v,gChapel)?5.336:inRing(u,v,void4)?7.97:r.h
    bridgeGuard(r,void3,true)
    bridgeGuard(r,gGallery)
    partition(r,[18.956,-5.957],[18.956,-6.724])
    partition(r,[18.956,-6.724],[-34.832,-6.724])
    partition(r,[-34.832,-6.724],[-34.832,-11.387])
    partition(r,[-34.832,-11.387],[-29.787,-13.077])
    return
  }
  const low=r.h
  const core:Ring=[[-67.716,-6.724],[-67.716,7.632],[18.956,7.632],[18.956,-6.724]]
  const vaulted=boxRing(gLounge,4.414,7.097,6.163,0)
  m.slab(core,low,0xf0ebe2,PANEL,[vaulted],true)
  r.h=16.129-r.y
  // The gallery turns under the lower roof above the atrium. End
  // the taller office ceiling at the step and return its vertical face.
  const rim:Ring=[[30.802,-6.591],[24.694,-6.591],[24.694,1.455],[18.956,1.455]]
  const top:Ring=[...gProjection,...gHigh.slice(0,4),...rim]
  const link:Ring=[...rim,...gHigh.slice(4).reverse()],lower=13.881-r.y
  m.slab(top,r.h,0xe8e6dc,PANEL,[],true)
  m.slab(link,lower,0xe8e6dc,PANEL,[],true)
  for(const [a,,d,t] of segments(rim)){
    const [x,z]=local(...a,t,d*.5,0)
    m.box(x,(lower+r.h)*.5,z,d+.022,r.h-lower,.122,0xe8e6dc,PANEL,t)
  }
  r.headroom=(u,v)=>u<18.956?inRing(u,v,vaulted)?3.472:low:inRing(u,v,link)?lower:r.h
  partition(r,[-43.976,-6.724],[18.956,-6.724],0xeae4da,0,low)
  partition(r,[18.956,-6.724],[18.956,-2.289],0xeae4da,0,lower)
  bridgeGuard(r,gHigh.slice(4))
  bridgeGuard(r,void4,true)
  for(const [a,b] of segments(gHigh.slice(0,4)))partition(r,a,b)
  partition(r,gHigh[3],rim[0])
  partition(r,rim[0],gHigh[4],0xeae4da,0,lower)
}

// The Centre for Peace Advancement is above the residence bridge. The
// short flight and the sloping route beside the skylight share a landing.
function galleryRise(r:Room){
  const {m}=r,x=20.058,begin=4.673
  const raisedWell=openings(4)[1]
  m.slab(highWing,cpa,0x9d978e,CARPET,[raisedWell])
  r.decks.push((u,v)=>{
    if(v>=landing||u>=30.802&&v>=-1.719)return cpa
    if(u>=rampLeft&&u<=25.787)return cpa*clamp((v+1.659)/(landing+1.659),0,1)
    if(u>=18.956&&u<=stairLeft)return cpa*clamp((v-begin)/(landing-begin),0,1)
  })
  flight(r,{from:[x,begin],to:[x,landing],lower:4,level:4,rise:cpa,width:2.029,y:0,steps:4,landing:0,timber:true})
  const a=-1.659,w=25.787
  r.stairs.push({bottom:r.world((rampLeft+w)/2,a),top:r.world((rampLeft+w)/2,landing),
    lower:4,level:4,width:w-rampLeft,landing:0,y:r.y,rise:cpa})
  m.quad([rampLeft,cpa,landing],[w,cpa,landing],[w,.004,a],[rampLeft,.004,a],0xb8ac93,STONE)
  for(const x of [rampLeft,w]){
    const left:Pt=[x,a],right:Pt=[x,landing]
    r.wall(left,right,.046,2.243)
    m.tube([x,.981,a],[x,cpa+.981,landing],.027,.027,iron,8,STEEL)
    for(let i=0;i<7;i++)m.post(x,cpa*i/6,a+(landing-a)*i/6,.981,.019,iron,7,.019,STEEL)
  }
  for(const [l,h] of [[stairLeft,rampLeft],[w,30.802]])
    m.box((l+h)*.5,cpa*.5,landing,h-l,cpa,.089,0xab9c87,STONE)
  partition(r,[w,-1.719],[30.802,-1.719])
  partition(r,[w,-1.719],[w,landing])
  partition(r,[w,landing],[30.802,landing])
  partition(r,[30.802,-1.719],[30.802,landing])
  r.zone('Centre for Peace Advancement',21.989,9.349,5.871,2.975)
}

export function grebelInterior(r:Room){
  plates(r)
  circulationCore(r)
  if(r.level===1)lowerMusic(r)
  if(r.level===2){grebelLobby(r);academicLobby(r);grebelGames(r);grebelDining(r)}
  if(r.level===3){grebelLibrary(r);chapel(r)}
  if(r.level===4){galleryRise(r);frame(r,cpa,0,()=>peace(r,cpa))}
  if(r.level>=3)grebelResidence(r)
}

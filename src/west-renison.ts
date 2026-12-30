import {boxRing,bounds,inRing,local,segments,type Ring} from './geo.ts'
import {CARPET,PANEL,STEEL,TILE} from './mesh.ts'
import {guard,returnStair} from './stairs.ts'
import {half,pi,trim} from './west-shell.ts'
import {partition} from './west-college.ts'
import {renOutline,renLevels,renY,upper,institute,northWest,luxtonNorth,dorm,west,bede,linkSouth,south,
  annex,founderTop,porch,linkNorth,library,tower,atrium,eliBack} from './west-renison-plan.ts'
import {lowerLobby,lobbyDeck} from './west-renison-atrium.ts'
import {founders} from './west-renison-founders.ts'
import {luxton} from './west-renison-luxton.ts'
import {renLink} from './west-renison-link.ts'
import {stBede} from './west-renison-chapel.ts'
import {eli} from './west-renison-eli.ts'
import {renAcademic} from './west-renison-academic.ts'
import {renLibrary,ministry} from './west-renison-library.ts'
import {servery} from './west-renison-pantry.ts'
import {renDining,galleryRail} from './west-renison-dining.ts'
import type {Room} from './room.ts'

// The two oldest residence blocks are lower than the adjacent classroom
// floors. Their private upper rooms terminate at the joint with Luxton and
// Founders. The Link corridor continues to the chapel over the Great Hall.
const lower:Ring=[...institute,...northWest,...luxtonNorth,...dorm,...west,[-16.132,8.253],[-16.132,-.735],
  ...library,[7.849,-21.364],...tower,[-20.817,-27.891],[-20.817,-40.844],...eliBack]
const second:Ring=[...institute,...northWest,...luxtonNorth,[-54.598,2.758],[-48.577,2.758],west[2],[-16.132,8.253],...bede,
  ...linkSouth,...south,[48.996,37.268],founderTop[0],founderTop[6],...porch,...linkNorth,[-3.108,19.037],
  [-2.779,19.037],[-2.779,-.735],...library,[7.849,-21.364],...tower,...atrium,...eliBack]
const floors=[lower,renOutline,second,upper]
const wells=[
  boxRing(-11.3015,-35.582,14.229,9.776,0),
  boxRing(-7.062,-14.7375,2.634,10.031,0),
  boxRing(-10.997,12.737,9.82,19.188,0),
  boxRing(13.0415,-10.4935,9.989,17.133,0)
]
const circulation=[
  {x:-1.862,z:-22.434,a:0,w:1.437,run:3.509,pad:1.463,first:0,last:3},
  {x:-46.155,z:-46.732,a:0,w:1.461,run:3.304,pad:1.492,first:0,last:2},
  {x:-42.746,z:-1.309,a:half,w:1.411,run:3.048,pad:1.452,first:0,last:2},
  {x:60.729,z:1.568,a:0,w:1.347,run:3.331,pad:1.432,first:0,last:1},
  {x:-12.267,z:24.17,a:pi,w:1.321,run:2.535,pad:1.269,first:1,last:2},
  {x:37.596,z:35.177,a:-half,w:1.378,run:3.126,pad:1.495,first:1,last:2}
]
const holes=(n:number)=>{
  const cut=circulation.filter(s=>s.first<n&&s.last>=n).map(s=>{
    const d=s.run+s.pad+.071
    return boxRing(...local(s.x,s.z,s.a,0,-d/2),2*s.w+.074,d,s.a)
  })
  if(n===2)cut.push(...wells)
  return cut
}
function stairs(r:Room){
  const n=r.level,above=holes(n+1),headroom=r.headroom
  r.headroom=(x,z)=>above.some(p=>inRing(x,z,p))?r.h+3.19:headroom(x,z)
  r.elevator(-1.936,-17.464,-half,false,renLevels,'Academic Centre')
  if(n<3){
    r.elevator(-33.145,-43.632,pi,false,[0,1,2],'English Language Institute',1.41,0,{x:1.1})
    r.elevator(-39.864,3.217,pi,false,[0,1,2],'Luxton')
  }
  if(n<2)r.elevator(67.744,-1.203,0,false,[0,1],'East Side')
  if(n===1||n===2){
    // This shaft ends at the lower soffit on the original hall side.
    const height=r.h
    r.h=Math.min(height,12.927-r.y)
    r.elevator(-8.794,27.213,0,false,[1,2],'Chapel')
    r.h=height
    r.elevator(34.689,32.618,pi,false,[1,2],'Founders')
  }
  for(const {x,z,a,w,run,pad,first,last} of circulation){
    if(n<first||n>last)continue
    for(let k=first;k<last;k++)returnStair(r,x,z,a,w,run,pad,renY[k+1]-renY[k],k,x===-12.267)
    if(n===first)partition(r,[x,z],local(x,z,a,w,0))
    if(n===last){
      const [u,v]=local(x,z,a,-w*.5,0)
      guard(r,u,0,v,w,a,trim,.088)
    }
  }
}
function plates(r:Room){
  const {level:n,m}=r
  r.outer=floors[n]
  r.bounds=bounds(r.outer)
  r.h=renY[n+1]-renY[n]-.181
  r.floorVoids=holes(n)
  m.slab(n===1?lobbyDeck(r.outer):r.outer,0,n===3?0x99938c:0xd4caba,n===3?CARPET:TILE,r.floorVoids)
  const close=(p:Ring,h=r.h)=>{
    for(const [a,b] of segments(p))partition(r,a,b,undefined,undefined,h)
  }
  if(n===0){
    // Only the main level crosses the low connecting bridge. The east
    // basement has its own return stair and lift at the end of that wing.
    const inside=r.inside.bind(r)
    r.inside=(x,z,pad=0)=>x>50
      ? x>59.072+pad&&x<69.371-pad&&z> -3.511+pad&&z<35.023-pad
      : inside(x,z,pad)
    r.bounds=bounds([...lower,...annex])
    m.slab(annex,0,0xbeb5a6,TILE)
    const eastCut=holes(1).filter(p=>p[0][0]>50)
    m.slab(annex,r.h,0xeee9df,PANEL,eastCut,true)
    partition(r,[59.072,24.512],[59.072,30.923])
    close(lower.slice(21,25))
    close([tower[2],[-20.817,-27.891],[-20.817,-40.844],eliBack[0]])
    const returnPassage=boxRing(-21.986,-34.327,2.432,12.754,0)
    m.slab(returnPassage,r.h-.674,0xe6e6df,PANEL,[],true)
    r.headroom=(x,z)=>inRing(x,z,returnPassage)?r.h-.674:r.h
  }
  if(n===1)lowerLobby(r)
  if(n===2){
    for(const p of wells)for(const [a,,d,t] of segments(p,true)){
      if(p===wells[2]&&Math.abs(a[0]+6.087)<.003&&d>18){galleryRail(r);continue}
      const [x,z]=local(...a,t,d/2,0)
      if(p===wells[3]&&x>8.055)continue
      guard(r,x,0,z,d,t)
      m.box(x,-.079,z,d+.019,.158,.104,0x9b9b99,STEEL,t)
    }
    close([luxtonNorth[3],[-54.598,2.758],[-48.577,2.758],west[2]])
    close([[-16.132,8.253],bede[0]],12.951-r.y)
    close([linkNorth[2],[-3.108,19.037],[-2.779,19.037],[-2.779,5.073]],12.951-r.y)
    close([[48.996,37.268],founderTop[0],founderTop[6]])
    // The original hall is lower than the adjacent Link. Keep its soffit
    // at the limestone cornice. The chapel vault rises above this plate.
    const nave:Ring=[...bede,[-5.385,29.198]]
    const hall:Ring=[[-16.132,2.879],bede[0],[-5.385,29.198],bede[7],linkSouth[0],[-2.511,22.527],
      ...linkNorth,[-3.108,19.037],[-2.779,19.037],[-2.779,2.879]]
    const north:Ring=[...second.slice(0,18),[-16.132,8.253],hall[0],hall.at(-1)!,...second.slice(48)]
    const east:Ring=[...second.slice(27,43),[-2.511,22.527]]
    const height=12.927-r.y,eastY=13.191-r.y
    m.slab(north,r.h,0xf0ece4,PANEL,holes(3),true)
    m.slab(east,eastY,0xeae6de,PANEL,[],true)
    m.slab(hall,height,0xe9e4dc,PANEL,[],true)
    m.slab(nave,16.136-r.y,0xece7df,PANEL,[],true)
    r.headroom=(x,z)=>inRing(x,z,nave)?16.136-r.y:inRing(x,z,hall)?height:inRing(x,z,east)?eastY:r.h
    return
  }
  if(n===3){
    close([tower[2],[-23.473,-27.891],northWest[0]])
    close([northWest[3],[-18.563,-.735],library[0],library.at(-1)!])
  }
  m.slab(r.outer,r.h,0xeee9df,PANEL,holes(n+1).filter(p=>n!==0||p[0][0]<50),true)
}
export function renInterior(r:Room){
  plates(r)
  stairs(r)
  renAcademic(r)
  eli(r)
  luxton(r)
  stBede(r)
  renLink(r)
  founders(r)
  if(r.level===1){renDining(r);servery(r);renLibrary(r);ministry(r)}
}

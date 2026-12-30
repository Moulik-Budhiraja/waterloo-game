import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {X,Z,P,piRing,piRise,unit,piGarden,deckCentre} from './perimeter-plan.ts'
import {inTheatre,theatre,theatreCut} from './perimeter-theatre.ts'
import {CARPET,PLASTER,TILE,STEEL,LIGHT,BOARD,SLATS,WOOD} from './mesh.ts'
import {half,pi,ink,espresso} from './furniture.ts'
import {flight,guard,radialCut,radialStair,returnStair} from './stairs.ts'
import {cafeRow,softSeat,panelLights,pendant,writingBoard} from './west-furnish.ts'
import {inRing,local,segments,type Pt,type Ring} from './geo.ts'
import type {Room} from './room.ts'

const alabaster=0xeeeae4,concrete=0xb6b4b0,anthracite=0x333436,aluminium=0x9ba1a3
const terracotta=0xb42820,scarlet=0xd33b29,cedar=0xaf7a4f
const rect=(x:number,z:number,u:number,v:number)=>piRing([[x,z],[u,z],[u,v],[x,v]])
const hall=rect(310,251,488,307),dining=rect(444.6,114.1,513,158.3)
const east={x:X(703),z:Z(189.57),width:1.502,run:8.136,land:1.735}
const library={x:X(383),z:Z(354.5),start:.29,sweep:pi*1.534,width:1.332,radius:1.134,rise:piRise,lower:1,steps:29}
const turn=(u:number,v:number)=>local(east.x,east.z,-half,u,v)
const cut:Ring=[[east.width,0],[east.width,-east.run-east.land],[-east.width,-east.run-east.land],[-east.width,0]].map(([x,z])=>turn(x,z))
const garden=piRing(piGarden)
const voids=[hall,dining,cut,radialCut(library),theatreCut]
function rail(r:Room,a:Pt,b:Pt,solid=false){
  const [x,z]=a,[u,v]=b,len=Math.hypot(x-u,z-v),yaw=Math.atan2(z-v,u-x)
  guard(r,(x+u)/2,0,(z+v)/2,len,yaw,solid?alabaster:0,.133)
  r.m.box((x+u)/2,-.127,(z+v)/2,len,.238,.137,alabaster,PLASTER,yaw)
}
function partition(r:Room,coords:Ring,color=alabaster,height=r.h+.032){
  for(const [a,b,len,yaw] of segments(piRing(coords))){
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
    r.m.box(x,height/2,z,len+.084,height,.164,color,color===anthracite?SLATS:PLASTER,yaw)
    r.m.box(x,.067,z,len+.057,.134,.182,color===anthracite?0x242424:0x777879,STEEL,yaw)
    r.wall(a,b,.088,height)
  }
}
function boundary(r:Room){
  for(const [a,b] of segments(r.outer,true)){
    if(Math.abs(a[0]-X(285))<.01&&Math.abs(b[0]-a[0])<.01){
      r.wall(P(285,249),[X(285),Z(deckCentre)-.877])
      r.wall(P(285,297),[X(285),Z(deckCentre)+.877])
    }else r.wall(a,b,.064)
  }
}
function floors(r:Room){
  const {ground,m,h}=r
  r.floorVoids.push(...(ground?[]:voids))
  const gaps=ground?r.holes:[...r.holes,...voids,garden]
  m.slab(r.outer,.001,ground?0xb3afa5:0xbdbab2,TILE,gaps)
  const lid=ground?piRise-.216:h
  const ceiling=ground?[...r.holes,...voids]:[...r.holes,garden,hall,theatreCut]
  m.slab(r.outer,lid,0xe4e2dd,PLASTER,ceiling,true)
  r.headroom=(x,z)=>{
    if(inRing(x,z,hall))return 18.376-(ground?0:piRise)
    if(ground&&(inTheatre(x,z)||inRing(x,z,dining)||inRing(x,z,cut)))return 9.016
    return lid
  }
  if(!ground){
    boundary(r)
    for(const ring of [dining,garden])for(const [a,b] of segments(ring,true))rail(r,a,b,ring===dining)
    for(const [a,b] of segments(hall,true)){
      if(a[0]===X(310)&&a[0]===b[0]){
        rail(r,P(310,251),P(310,252.6))
        rail(r,P(310,265.55),P(310,307))
      }else rail(r,a,b)
    }
    // Flowering courtyard inset in the south gallery.
    for(const [a,b,d,yaw] of segments(garden,true)){
      r.glass.face((a[0]+b[0])/2,h/2,(a[1]+b[1])/2,d,h,0xa2b3ac,0,yaw)
    }
  }
  returnStair(r,east.x,east.z,-half,east.width,east.run,east.land,piRise,1)
  if(!ground)rail(r,turn(-east.width,0),turn(0,0))
  else rail(r,turn(0,0),turn(east.width,0))
  radialStair(r,library)
  flight(r,{from:P(377,259),to:P(310,259),width:1.912,rise:piRise,y:ground?0:-piRise,lower:1,
    steps:14,landing:1.483,draw:ground,edge:0x504e4a,glazed:true})
  r.elevator(...P(461,209))
  if(ground){
    r.zone('Atrium',...P(402,270),26.51,13.85)
    // Ceiling and continuous suspended galleries under the raised lantern.
    const skylight=18.37
    for(const [a,b,len,yaw] of segments(hall,true)){
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
      m.box(x,13.757,z,len+.035,9.32,.225,anthracite,SLATS,yaw)
      for(const y of [9.07,13.21,17.12]){
        m.box(x,y,z,len+.068,.291,.674,alabaster,STEEL,yaw)
        m.box(x,y-.151,z,len,.022,.53,0xfff8e4,LIGHT,yaw)
        m.box(x,y+.853,z,len,1.203,.408,0x78909c,STEEL,yaw)
      }
    }
    m.slab(hall,skylight,0xc9d7db,LIGHT,[],true)
    for(let v=310;v<=488;v+=13.69){
      m.box(X(v),18.176,Z(279),.18,.468,unit*56,aluminium,STEEL)
    }
    for(const z of [251,307])for(let i=1;i<=4;i++){
      const x=X(310+i*35.6)
      m.box(x,3.39,Z(z),.296,6.78,.312,concrete,PLASTER)
      m.box(x,11.73,Z(z),.134,15.117,.149,aluminium,STEEL)
      r.block(x,Z(z),.302,.314,0,h)
    }
    for(const x of [397,424,451,478])pendant(m,X(x),Z(276),skylight,6.152,.364)
  }
}
function reception(r:Room){
  const {m}=r
  r.zone('Caroline Street lobby',...P(720,213),18,4.2)
  const [x,z]=P(680,228.5)
  m.frame(x,0,z,pi,()=>{
    m.box(0,.458,0,6.25,.916,1.103,alabaster,PLASTER)
    m.box(0,.931,0,6.34,.061,1.17,0x272622)
    m.box(0,.117,.553,6.21,.113,.147,ink,STEEL)
    m.box(0,.164,.611,6.233,.032,.084,0xffefc8,LIGHT)
    for(const k of [-1,1]){
      m.box(k*1.216,1.259,-.106,.066,.551,.086,ink)
      m.box(k*1.216,1.4,-.131,.672,.408,.057,ink)
      m.box(k*1.216,1.4,-.164,.63,.368,.011,0x788a9b,LIGHT)
    }
    r.label('PERIMETER INSTITUTE',0,.581,.555,1.96,.263,0,alabaster,ink)
    m.box(0,3.362,.231,7.428,.132,1.947,0x54575c,STEEL)
    m.box(0,3.291,.231,7.369,.019,1.877,0xfff2d8,LIGHT)
  })
  r.block(x,z,6.31,1.128,pi)
  r.patron('stand',x,z+.964,pi)
  partition(r,[[659,243],[750,243],[750,307],[650,307],[650,243]],anthracite)
  r.label('Mike Lazaridis Theatre of Ideas',X(590),2.91,Z(224.12),6.264,.4,pi,0x262427,0xf2f3f3)
  for(const [a,b] of [[485,517],[650,684],[689,742]])panelLights(r,X((a+b)*.5),Z(213),2,1,(b-a)*unit,2.51)
  for(const x of [496,542,589,637,695,743]){
    m.box(X(x),4.544,Z(211),.123,.112,4.112,aluminium,STEEL)
    m.box(X(x),4.483,Z(211),.058,.031,3.92,0xfff9ed,LIGHT)
  }
}
function bistro(r:Room){
  const {m}=r
  r.zone('Black Hole Bistro',...P(498,158),16.62,12.966)
  partition(r,[[544,113],[544,189],[576,189]],anthracite)
  partition(r,[[590,189],[644,189],[644,165]],anthracite)
  m.box(X(539),.552,Z(154),1.07,1.109,7.498,0x8e623f,WOOD)
  m.box(X(539),1.126,Z(154),1.184,.097,7.619,0x363637,STEEL)
  r.block(...P(539,154),1.161,7.519)
  r.counter(boardText('city.counter.black-hole-bistro'),...P(529,153),'meal')
  r.patron('stand',...P(543.5,153),-half)
  m.frame(X(539),1.18,Z(143),-half,()=>espresso(m))
  r.label('Black Hole Bistro',X(543.3),2.872,Z(155),4.553,.575,-half,0x28292b,0xf1ebdc)
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const u=461.3+i*26.61,v=126+j*23.28
    cafeRow(r,...P(u,v),0,3,0xe8e7dc,j===2&&i===0?0x97b427:0x222327)
    pendant(m,...P(u,v),v<158?8.998:4.682,2.812,.162)
  }
  for(const z of [119,142,163])panelLights(r,X(593),Z(z),4,1,3.34,2.457)
  const [x,z]=P(600,152)
  for(const k of [-1,1]){
    m.box(x+k*2.17,.53,z,2.11,1.069,6.774,aluminium,STEEL)
    m.box(x+k*2.17,1.142,z,2.2,.152,6.855,0x4d5157,STEEL)
    r.block(x+k*2.17,z,2.15,6.83)
  }
}
function libraryRoom(r:Room){
  const {ground,m}=r
  r.zone('Scientific library',...P(345,358),17.077,ground?10.412:6.23)
  if(ground){
    partition(r,[[290,317],[290,391],[410,391],[410,352]],anthracite)
    partition(r,[[310,317],[377,317]])
    for(const u of [316,345]){
      cafeRow(r,...P(u,341),0,3,0xb38156,ink,true)
      cafeRow(r,...P(u,368),0,3,0xb38156,ink,true)
      panelLights(r,X(u),Z(353),1,3,2.972,3.42)
    }
    for(const x of [313,351,387])r.shelf(...P(x,385),4,pi)
    r.shelf(...P(295,358),6,half)
  }else{
    for(const x of [313,351])r.shelf(...P(x,363),4,pi)
    cafeRow(r,...P(340,344),0,5,0xa78356,ink,true)
    panelLights(r,X(344),Z(347),4,1,4.12,3.68)
  }
  const [x,z]=P(382,354)
  m.post(x,0,z,4.729,.073,aluminium,12,.073,STEEL)
}
function lounge(r:Room,u:number,v:number,n:number){
  const {m}=r
  r.zone('Interaction area',...P(u,v),n*3.41+2.385,5.64)
  r.carpet(...P(u,v),n*3.41+1.449,4.543,terracotta,0,CARPET)
  for(let i=0;i<n;i++){
    const x=X(u)+(i-(n-1)*.5)*3.421,z=Z(v)
    for(const side of [-1,1])softSeat(r,x,z+side*1.145,side>0?pi:0,i%2?scarlet:terracotta)
    m.post(x,.022,z,.47,.054,alabaster,9,.05,STEEL)
    m.post(x,.457,z,.054,.431,alabaster,21,.427)
    m.post(x,.02,z,.045,.293,alabaster,12,.319)
    r.block(x,z,.703,.703,0,.522,false)
    m.post(x,r.h-.226,z,.079,.602,0xffecd2,22,.597,LIGHT)
  }
  writingBoard(r,X(u),Z(v+15.1),n*3.53,pi)
}
function spine(r:Room){
  const {ground,m}=r
  // Offices and research suites frame the public galleries. Follow the
  // two offset south wings and leave both north garden exits clear.
  if(ground){
    partition(r,[[49,242],[155,242],[155,206]],anthracite)
    partition(r,[[50,315],[261,315],[261,376],[216,376]],anthracite)
    partition(r,[[167,242],[281,242]])
    lounge(r,235,225.4,4)
    partition(r,[[419,369],[419,405],[449,405],[449,471]],anthracite)
    partition(r,[[475,478],[475,420],[696,366],[730,366],[730,396],[766,396]])
    partition(r,[[505,340],[640,340],[640,367],[505,379],[505,340]],anthracite)
    panelLights(r,X(460),Z(421),1,4,3.22,3.917)
    panelLights(r,X(621),Z(328),10,1,3.5,4)
    r.label('Scientific library',X(346),2.775,Z(316.31),3.618,.417,pi,anthracite,alabaster)
    panelLights(r,X(208),Z(222),5,1,3.226,2.075)
    r.zone('Garden gallery',...P(344,213),14.84,8.579)
    for(const x of [316,338,360]){
      cafeRow(r,...P(x,190),half,3,alabaster,ink,true)
      m.box(X(x),3.786,Z(190),.074,.104,3.297,0xffedc2,LIGHT)
    }
  }else{
    partition(r,[[61,175],[61,204],[365,204],[365,175]],anthracite)
    partition(r,[[54,314],[254,314],[254,367]],anthracite)
    partition(r,[[490,179],[589,179],[589,115],[521,115],[521,86],[480,86]],anthracite)
    partition(r,[[606,177],[644,177],[644,109],[683,109],[683,177],[721,177],[721,89],[771,89]],anthracite)
    lounge(r,485,66,3)
    r.zone('Hawking Centre',...P(560,202),24.48,6.3)
    for(const u of [541,581,621,661,701,741])cafeRow(r,...P(u,63),0,4,0xc3a286,ink,true)
    for(const z of [63,99,138])panelLights(r,X(609),Z(z),10,1,4.768,2)
    panelLights(r,X(366),Z(219),20,1,4.637,2)
    for(const v of [248,270,292]){
      cafeRow(r,...P(681,v),0,8,alabaster,ink,true)
      panelLights(r,X(681),Z(v),3,1,3.381,2.772)
    }
    partition(r,[[650,232],[716,232],[716,253]],anthracite)
    partition(r,[[716,272],[716,307]],anthracite)
    partition(r,[[736,226],[781,226]],anthracite)
    partition(r,[[550,342],[618,342],[618,369]])
    r.label('Mike Lazaridis Theatre of Ideas',X(608),2.783,Z(224.16),5.184,.399,pi,0x373336,0xf8f2ed)
  }
  for(const [x,z,k,n] of [[110,224,6,1],[315,223,5,1],[418,225,2,1],[390,317,6,1],[563,327,5,1],[579,349,4,1],[756,267,1,4]]){
    panelLights(r,X(x),Z(z),k,n,3.628,3.529)
  }
}
export function instituteRoom(r:Room){
  floors(r)
  theatre(r)
  spine(r)
  libraryRoom(r)
  if(r.ground){reception(r);bistro(r)}
}

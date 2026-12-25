import {callButtons} from './things/reach-and-press/surfaces.ts'
import {e2Wall,linkRise} from './eng-physics-plan.ts'
import {flight} from './stairs.ts'
import {stopHeight} from './levels.ts'
import {boxRing,type Ring,type Pt} from './geo.ts'
import {ivory} from './furniture.ts'
import {STEEL,STONE,TILE,LIGHT} from './mesh.ts'
import type {Room,Elevator} from './room.ts'

// The doors at the back of the museum car are staggered vertically.
// Sending the walker through the car changes both its floor and owner.
const front=[0,1,2,3],back=[1,2,3]
export function throughLift(r:Room,lift:Elevator){
  const museum=r.l.b.ref==='EIT'
  const owner=r.l.joints?.find(j=>j.peer.b.ref===(museum?'PHY':'EIT'))?.peer
  if(owner)lift.peer={owner,stops:museum?back:front}
}
export function physicsLanding(r:Room){
  if(r.level>3)return
  const {m}=r,x=-21.52,z=112.531
  const [X,Z]=r.world(x,z+.923)
  const lift={x:X,z:Z,angle:r.yaw,stops:back,name:'Museum',home:1}
  throughLift(r,lift)
  r.elevators.push(lift)
  callButtons(r,lift,x,z,0,.986,.16,[1.146],.073,.069)
  // The lower landing backs straight onto six rising treads in the
  // museum. Keep the bottom of the camera frame above their nosings
  // after the walker has stepped across the joint into Physics.
  if(r.level===1)r.sight.box(...r.world(-37.812,113.433),1.145,1.73,r.yaw,r.y,2.12,true,r.l)
  // The 2.05 m passage has only enough room for the car doors. The
  // sides of the hoistway are drawn with the museum on the other side.
  m.frame(x,0,z,0,()=>{
    for(const s of [-1,1]){
      m.box(s*.378,1.092,.112,.744,2.184,.043,0xa9afb0,STEEL)
      m.box(s*.791,1.112,.123,.085,2.224,.102,0x686f75,STEEL)
    }
    m.box(0,2.204,.121,1.66,.089,.119,0x686f75,STEEL)
    m.box(.986,1.125,.116,.158,.395,.066,0x2e3538,STEEL)
    m.box(.986,1.146,.153,.073,.069,.014,0xffe381,LIGHT)
    r.label('EIT',0,2.412,.145,.631,.233,0,0x303838,ivory)
  })
  r.decks.push((u,v)=>{
    if(u< -35.301&&u> -36&&v>112.408&&v<114.59)return 0
  })
  r.zone('Museum elevator',-22.181,113.586,5.493,1.892)
}

export function inLink(x:number,z:number,w:number,d:number){
  return x> -38.818&&x< -23.165&&z>110.441&&z<114.426&&w+d<10.1
}

// Two of the intermediate landings open south. The lowest landing
// turns ninety degrees into 1817. All four runs meet their actual
// floor heights even though the numbers on the two maps differ.
export function museumLink(r:Room,below:Ring[],above:Ring[]){
  const target=r.l.joints?.find(j=>j.peer.b.ref==='PHY')?.peer
  const {level:n,m}=r
  if(!target||n<1||n>3)return
  const y=(n:number)=>r.l.b.base+.025+stopHeight(r.l,n)
  const p=(n:number)=>target.b.base+.025+stopHeight(target,n)
  const lo:Ring=boxRing(-36.927,113.433,3.047,1.747,0)
  const mid:Ring=boxRing(-34.383,111.399,7.511,1.871,0)
  // The low flight goes below the main museum floor. The upper two
  // flights occupy one continuous slot in its third-floor slab.
  if(n===1){
    above.push(lo)
    r.block(-36.912,113.439,3.171,1.813,0,r.h)
    return
  }
  if(n===2){below.push(lo);above.push(mid)}
  if(n===3)below.push(mid)
  const run=(from:Pt,to:Pt,width:number,a:number,b:number,level?:number)=>{
    flight(r,{from,to,width,y:a-r.y,rise:b-a,lower:level??2,level,landing:0,steps:6,brushed:true,edge:0x627377,draw:level===n||!level&&n===2})
  }
  const deck=(a:number,b:number,c:number,d:number,elevation:number)=>{
    r.decks.push((u,v)=>u>=a-.097&&u<=c+.097&&v>=b-.097&&v<=d+.425?elevation-r.y:undefined)
    const w=c-a,t=d-b,h=elevation-r.y
    m.box((c+a)/2,h-.096,(d+b)/2,w+.023,.188,t+.028,0xc2bcb2,STONE)
    m.horizontal((c+a)/2,h+.004,(d+b)/2,w,t,0xada89a,TILE)
  }
  const partition=(x:number,z:number,w:number,d:number,bottom:number,top:number)=>{
    m.box(x,(bottom+top)/2-r.y,z,w,top-bottom,d,0xd1ccbc,STONE)
    r.block(x,z,w,d,0,r.h)
  }
  if(n===2){
    run([-36.149,113.433],[-38.37,113.433],1.571,p(1),y(2),2)
    deck(-36.149,112.572,-35.324,114.411,p(1))
    r.decks.unshift((x,z)=>x>=-35.474&&x< -34.907&&z>112.61&&z<114.588?p(1)-r.y:undefined)
    run([-38.015,111.443],[-35.304,111.443],1.69,y(2),p(2),2)
    deck(-35.304,110.527,-33.081,112.531,p(2))
    partition(-36.817,112.473,2.943,.115,p(1),y(3))
  }
  // The return run is shared by EIT 2 and 3. It must switch the room
  // marker half way up and retain the elevated base at its lower end.
  run([-33.081,111.443],[-30.691,111.443],1.69,p(2),y(3))
  if(n===3){
    run([-27.644,111.443],[-24.986,111.443],1.69,y(3),p(3),3)
    deck(-24.986,110.527,-23.143,112.531,p(3))
    // Prevent a walk across the edge of the open stair on level three.
    r.block(-35.243,111.457,4.419,2.018,0,r.h)
  }
  partition(-34.347,110.415,7.599,.133,y(n),y(n+1))
  partition(-25.381,110.415,4.512,.133,y(n),y(n+1))
  m.box(-29.254,2.911,111.45,1.732,.067,.276,0xfff8da,LIGHT)
  r.zone('Physics stairs',-33.22,111.978,14.68,3.982)
}

export function physicalBridge(r:Room){
  const {m}=r
  const outer=213.719,inner=216.261
  const point=(x:number,y:number,z:number):[number,number,number]=>[x,linkRise(x)+y,z]
  const breaks=[-1.85,-1.691,e2Wall-.118,e2Wall]
  for(let i=1;i<breaks.length;i++){
    const a=breaks[i-1],b=breaks[i]
    m.quad(point(a,0,outer),point(a,0,inner),point(b,0,inner),point(b,0,outer),0xbdb5ab,TILE)
    m.quad(point(a,3.501,outer),point(b,3.501,outer),point(b,3.501,inner),point(a,3.501,inner),0xd4cbbc,STONE)
    for(const z of [outer+.198,inner-.198]){
      m.tube(point(a,.904,z),point(b,.904,z),.028,.028,0x787572,8,STEEL)
      for(const y of [.013,3.314]){
        const t=y<1?.075:.187
        m.quad(point(a,y,z),point(b,y,z),point(b,y+t,z),point(a,y+t,z),0xe1dacf,STONE)
      }
    }
  }
  for(const x of [-.786,1.146,3.122]){
    m.box(x,linkRise(x)+3.426,214.99,.181,.093,1.586,0xffefd1,LIGHT)
    for(const z of [213.917,216.063])m.post(x,linkRise(x)+.016,z,.916,.027,0x7c7972,8,.027,STEEL)
  }
  r.decks.push((x,z)=>x> -1.887&&x<e2Wall+5.525&&z>213.568&&z<216.432?linkRise(x):undefined)
  r.zone('Engineering 2 passage',1.08,214.99,e2Wall+1.86,2.562)
}

import {clamp,lerp,inRing,type Pt,type Ring} from './geo.ts'
import {CARPET,PLASTER} from './mesh.ts'
import {swingDoors} from './room-door.ts'
import {half} from './furniture.ts'
import {foldingSeats} from './folding-seats.ts'
import {rostrum} from './biology-rostrum.ts'
import {raked,type Bank} from './raked.ts'
import type {Room} from './room.ts'

const name='B1 271',centre=99.384,front=-150.439,rear=-138.541,aisle=3.714
const rise=4.157,apron=1.412
const cloth=0xa8a197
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

// Registration of the two classroom scans against the stage corners
// and upper vestibules. The empty floor at the front and the landing
// above the final riser both carry seats. These three rows do not have
// step lines on the drawings.
function theatreBanks(rows:Ring[]){
  const inner=2.925,outer=4.503
  const centres=[-149.693,-148.738,-147.821,-146.918,-146.023,-145.14,-144.208,-143.293,
    -142.39,-141.484,-140.581,-139.652,-138.729,-137.801,-136.829]
  const elevations=[.009,.157,.391,.626,.863,1.098,1.334,1.569,1.803,2.041,2.28,2.514,2.753,2.753,2.753]
  const style={chair:'chair-biology',scale:.991,floor:cloth,floorKind:CARPET}
  const crown=(x:number,d:number,depth:number):Ring=>Array.from({length:9},(_,i)=>{
    const q=1-i*.25
    return [x-q*q*depth,centre+q*d]
  })
  const cuts:Ring[]=centres.map((x,i)=>{
    const a=i?(x+centres[i-1])*.5:x-.38
    return crown(a,i?inner:1.787,i?.183:.091)
  })
  cuts.push(crown(-136.394,inner,.121))
  const fixed:NonNullable<Bank['fixed']>=centres.map((x,j)=>{
    const count=j===0?6:j===14?11:j===12||j===13?9:10
    const pitch=count===11?.524:.566
    return Array.from({length:count},(_,i)=>{
      const d=(i-(count-1)*.5)*pitch
      return [x-.019*d*d,centre+d,-half-.038*d]
    })
  })
  const banks:Bank[]=[{...style,contours:cuts,heights:elevations,fixed}]
  for(const sign of [-1,1]){
    const line=(a:Ring,span:number)=>sign<0?segment(a,centre-span,centre-outer):segment(a,centre+outer,centre+span)
    const fringe=(x:number,d:number):Pt=>[x-.291*(d-5.057),centre+sign*d]
    const lead:Ring=[fringe(-150.634,4.716),fringe(-150.634,5.381)]
    const contours=[sign<0?lead:lead.reverse(),...rows.slice(0,12).map((a,i)=>line(a,i<8?5.604:7.095))]
    // At the upper return four wider rows extend over the ramp.
    const side:NonNullable<Bank['fixed']>=contours.slice(0,-1).map((a,i)=>{
      const count=i===0?1:i<8?2:4
      const c=i===0?5.013:i<8?5.077:5.883
      const b=contours[i+1]
      const sample=(row:Ring,z:number)=>segment(row,z-.002,z+.002)[0][0]
      return Array.from({length:count},(_,j)=>{
        const z=centre+sign*(c+(j-(count-1)*.5)*(count===4?.579:.54))
        const x=lerp(sample(a,z),sample(b,z),i===0?.437:i<=5?.611:.692)
        return [x,z,-half-sign*.308]
      })
    })
    banks.push({...style,contours,fixed:side,heights:elevations.slice(0,12),aisle:[-145,centre+sign*aisle]})
  }
  return banks
}

function seating(r:Room,base:number){
  const rows=r.plan.data.assembly?.['B1-2']?.[3]?.[0]
  if(!rows||rows.length!==14)throw Error('Missing B1 271 seating tiers')
  const banks=theatreBanks(rows)
  const aisles=[-1,1].map(s=>({from:[front,centre+s*aisle] as Pt,to:[rear,centre+s*aisle] as Pt,width:1.568,steps:24,carpet:cloth}))
  raked(r,{lower:1,base:base+apron,rise:rise-apron,banks,aisles,name,capacity:207,
    underpass:([x,z])=>base+(x> -144.961?slope(x)-.16:Math.abs(z-centre)>5.511&&x> -143.91?2.314:0)})
  // Room 168 is directly under both aisles. The projected footprints
  // coincide, so offer two surfaces and pick the nearer one in height.
  if(r.level===1)for(const s of [-1,1]){
    const z=centre+s*aisle
    r.stairs.push({bottom:r.world(-144.82,z),top:r.world(-137.743,z),width:1.599,y:base,rise:0,landing:0,lower:1,level:1})
  }
}

export function biologyHall(r:Room){
  const {level:n,m}=r
  if(n>2)return
  const base=r.y-(n-1)*rise
  if(n===2)for(const z of [93.18,105.66])swingDoors(r,-137.635,z,0,1.442,{
    name:'B1 271 upper',style:'timber',height:2.194,swing:z<centre?-1:1,color:0xe0d294
  })
  seating(r,base)
  r.zone(name,-143.125,centre,13.76,14.628)
  if(n===2)return
  r.zone(name,-152.062,97.521,4.112,6.2)
  r.zone('Instructor desk',-152.498,103.528,2.15,1.86)
  foldingSeats(r,'chair-biology','biology-cushion',.366,-.112,1.277)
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
  rostrum(r,apron,sideY)
}

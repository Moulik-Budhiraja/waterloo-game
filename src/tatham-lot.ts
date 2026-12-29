import {inRing,local,type Pt,type Ring} from './geo.ts'
import {STEEL,type Batch,type V} from './mesh.ts'
import {accessMark,paint} from './streets-paint.ts'
import type {CampusProps} from './site.ts'
import {courtGround} from './tatham-court.ts'
import type {Ground} from './height.ts'

// The service lot south of Tatham Centre entrance 1201. Two accessible bays
// share a hatched aisle to a tactile plate on the pavers, and a second pair of
// plates marks the walk across the drive. All positions are from the city's
// spring 2026 aerial, compared with summer 2025. Bay widths were checked with
// the university's 2025 stall survey.
// Survey: tools/world/findings/fix-model-campus-bin-1.
export const lotId=130345787
// u runs along the paver edge from the west walk, v runs into the lot.
export const lotYaw=.4516
const origin:Pt=[85.78,130.28]
export const lotAt=(u:number,v:number):Pt=>local(...origin,lotYaw,u,v)
export const lotUv=(x:number,z:number):Pt=>local(0,0,-lotYaw,x-origin[0],z-origin[1])

// South of v=33 the drive continues in tatham-drive.ts.
const asphalt:Ring=[[0,0],[14.72,0],[14.72,5],[14.9,5.5],[15.3,5.8],[16.3,5.8],[16.36,14],[16.66,25.85],[6.6,25.85],[6.6,28.5],[6.36,33],[0,33]]
const westWalk:Ring=[[-2.65,0],[0,0],[0,33],[-2.62,33]]
const southWalk:Ring=[[6.6,25.85],[16.66,25.85],[18.7,25.85],[19,28.5],[6.6,28.5]]
// Mulch. The first two replace pavement that ran over the beds. In the others
// only mapped lawn changes, so the walks along them keep their edges.
const beds:Ring[]=[[[6.6,28.5],[15.3,28.5],[15.5,29],[15.2,29.9],[13.5,30.8],[6.6,30.8]],[[16.66,22],[20.9,22],[20.4,23.6],[18.7,25.85],[16.66,25.85]]]
const turfBeds:Ring[]=[[[14.72,-.25],[19.4,-.25],[22.5,9],[26,19.8],[21.5,24.5],[16.66,24.5],[16.3,5.8],[14.72,5.8]],[[6.6,30],[15,28.4],[18.6,28.6],[18.5,30.2],[16.3,33],[13.3,37],[11.5,43],[6.4,43],[6.36,33]]]
export const lotRings={asphalt,westWalk,southWalk,beds,turfBeds}
export function lotGround(x:number,z:number,terrain?:Ground):'asphalt'|'concrete'|'bed'|undefined{
  if(x<82||x>119||z<118||z>172)return
  const [u,v]=lotUv(x,z)
  if(inRing(u,v,asphalt))return 'asphalt'
  if(inRing(u,v,westWalk)||inRing(u,v,southWalk))return 'concrete'
  if(beds.some(r=>inRing(u,v,r)))return 'bed'
  // The surveyed fork is already mulch (code 2) in the newer land tiles.
  // Read the substrate directly, including while building finished faces.
  if(turfBeds.some(r=>inRing(u,v,r))){
    const code=terrain?.baseSurface?.(x,z)??terrain?.surface(x,z)
    if(code===1||code===2||courtGround(x,z)==='lawn')return 'bed'
  }
}

// Raised kerbs taper to nothing at both ends. The flush runs lie across the
// hatched aisle and the crossing of the drive. Height is the usual one: the
// aerials show the kerb line, not how high it stands.
export const kerbs:Ring[]=[
  [[6.6,25.85],[9,25.85],[16.66,25.85],[16.36,14],[16.3,5.8],[15.3,5.8],[14.9,5.5],[14.72,5],[14.72,0],[10,0],[5.25,0]],
  [[3.05,0],[0,0],[0,14],[0,26.3]]
]
export const flush:Ring[]=[[[5.25,0],[3.05,0]],[[0,26.3],[0,28.4]],[[6.6,28.5],[6.6,25.85]]]
// Mapped kerb lines that these replace.
export const replaces=(line:Ring)=>{
  const [u,v]=lotUv(...line[0])
  return u>-1&&u<17.5&&v>-1&&v<27
}

export const aisle={left:3.4,right:4.92,end:5.9} as const
// Centre, then size across and along the lot axes.
export const plates:[number,number,number,number][]=[[4.18,-.43,1.33,.7],[-.36,27.35,.7,1.33],[7.05,27.25,.7,1.33]]
// Stall dividers: u, then both ends in v.
export const dividers:[number,number,number][]=[[aisle.left,.12,aisle.end],[aisle.right,.12,aisle.end],[8.5,.12,5.9],[11.58,.12,5.85],
  [7.68,20,25.7],[10.42,20.1,25.7],[13.2,20.1,25.7]]
export const symbols:Pt[]=[[1.6,5.25],[6.75,5.12]]
// Short posts beside the bays. The first two stand at the accessible bays, so
// they carry that symbol. Nothing dated shows the other faces: they stay plain.
export const posts:[number,number,boolean][]=[[1.5,-.26,true],[6.8,-.26,true],[11.6,-.26,false],[9.05,26.09,false],[13.1,26.09,false]]
// Only the service stalls hold cars. [u, v, body, finish, turn]
export const parkedCars:[number,number,number,number,number][]=[[10.04,3,1,0,Math.PI],[11.81,22.95,0,6,0]]

const worn=0xddc991,blue=0x8fb0ba,steel=0x8d9394,face=0xe9eae4
export function tathamLot(site:CampusProps,curb:(site:CampusProps,line:Ring,level?:number)=>void){
  const g=site.plan.terrain,at=([u,v]:Pt)=>lotAt(u,v)
  for(const k of kerbs)curb(site,k.map(at))
  for(const k of flush)curb(site,k.map(at),0)
  site.add(...lotAt(8,12),m=>{
    const line=(a:Pt,b:Pt,w=.1)=>paint(m,g,at(a),at(b),w,worn)
    for(const [u,a,b] of dividers)line([u,a],[u,b])
    line([aisle.left-.05,aisle.end],[aisle.right+.05,aisle.end])
    // Seven bars, .84 m apart, falling away from the west side.
    const l=aisle.left+.05,r=aisle.right-.05,drop=.86
    for(let i=-1;i<6;i++){
      const a=.42+i*.84,top=.14,cut=Math.max(0,(top-a)/drop)
      line([l+(r-l)*cut,a+drop*cut],[r,a+drop])
    }
    for(const [u,v] of symbols)accessMark(m,g,...lotAt(u,v),lotYaw,blue)
    for(const [u,v,w,d] of plates)paint(m,g,lotAt(u-w/2,v),lotAt(u+w/2,v),d,0xf2c873,.02,45)
  })
  for(const [u,v,access] of posts){
    const [x,z]=lotAt(u,v),y=g.at(x,z)
    site.physics.outdoor.circle(x,z,.04,y-.1,2.1)
    site.add(x,z,m=>m.frame(x,y,z,lotYaw+(v>0?Math.PI:0),()=>signPost(m,access)))
  }
}
function signPost(m:Batch,access:boolean){
  m.box(0,.97,0,.056,2.06,.03,steel,STEEL)
  m.box(0,1.765,.021,.3,.45,.008,face)
  if(!access)return
  const z=.0262,point=(u:number,v:number,dz:number):V=>[u,1.8+v,z+dz]
  m.quad(point(-.12,-.12,0),point(.12,-.12,0),point(.12,.12,0),point(-.12,.12,0),0x2b62a0)
  // The same figure as on the bays, at sign size.
  const ink=(a:Pt,b:Pt,w=.017)=>{
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])*w/l/2,y=(b[0]-a[0])*w/l/2
    m.quad(point(a[0]-x,a[1]-y,.001),point(b[0]-x,b[1]-y,.001),point(b[0]+x,b[1]+y,.001),point(a[0]+x,a[1]+y,.001),0xf2f3ee)
  }
  m.tube(point(-.02,.082,0),point(-.02,.082,.0012),.017,.017,0xf2f3ee,12)
  ink([-.02,.06],[-.01,-.018]);ink([-.016,.034],[.036,.034],.012);ink([-.016,-.012],[.05,-.012]);ink([.044,-.008],[.07,-.07]);ink([.064,-.067],[.09,-.058])
  const arc=(t:number):Pt=>[-.02+.054*Math.sin(t),-.037-.054*Math.cos(t)]
  for(let i=0;i<14;i++)ink(arc(1.2-i*.27),arc(1.2-(i+1.05)*.27),.013)
}

const f=(n:number)=>n.toFixed(4),c=Math.cos(lotYaw),s=Math.sin(lotYaw)
// Coverage of one polygon, in lot axes. Boxed rings are skipped when far away.
const span=(points:Ring)=>{
  const u=points.map(p=>p[0]),v=points.map(p=>p[1])
  return `if(lot.x>${f(Math.min(...u))}-soft&&lot.x<${f(Math.max(...u))}+soft&&lot.y>${f(Math.min(...v))}-soft&&lot.y<${f(Math.max(...v))}+soft)`
}
// These coordinates are shader literals. Mutable, dynamically indexed arrays
// for every lot exhaust fragment temporaries on NVIDIA (C5041).
export const ringMask=(points:Ring,name:string,boxed=false)=>`
  ${boxed?span(points):''}{
    const vec2 ring[${points.length}]=vec2[${points.length}](${points.map(p=>`vec2(${f(p[0])},${f(p[1])})`).join(',')});
    float reach=1e6,side=1.;
    for(int i=0,j=${points.length-1};i<${points.length};j=i,i++){
      vec2 e=ring[j]-ring[i],w=lot-ring[i],q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);
      reach=min(reach,dot(q,q));
      bvec3 c=bvec3(lot.y>=ring[i].y,lot.y<ring[j].y,e.x*w.y>e.y*w.x);
      if(all(c)||all(not(c)))side=-side;
    }
    ${name}=max(${name},smoothstep(-soft,soft,-side*sqrt(reach)));
  }`
export const toLot=`mat2(${f(c)},${f(s)},${f(-s)},${f(c)})*(p-vec2(${f(origin[0])},${f(origin[1])}))`
// Runs after the court mask, which ends on the same paver edge.
export const lotMask=`
if(p.x>82.&&p.x<119.&&p.y>118.&&p.y<172.){
  vec2 lot=${toLot};
  if(lot.x>-2.8&&lot.x<26.5&&lot.y>-.4&&lot.y<43.2){
  float soft=max(.008,(fwidth(p.x)+fwidth(p.y))*.5);
  float road=0.,path=0.,bed=0.,turf=0.;${ringMask(asphalt,'road')}${ringMask(westWalk,'path')}${ringMask(southWalk,'path')}${beds.map(r=>ringMask(r,'bed')).join('')}${turfBeds.map(r=>ringMask(r,'turf')).join('')}
  turf*=(1.-r)*(1.-g)*(1.-b);
  r=mix(r,1.,turf);b=mix(b,1.,turf);
  path*=1.-road;bed*=(1.-road)*(1.-path);
  float cover=road+path+bed;
  r=mix(r,(road+bed)/max(cover,.001),cover);g*=1.-cover;b=mix(b,(path+bed)/max(cover,.001),cover);
  }
}
`
// Turn the studs of the plates to their own edges.
export const lotStuds=`if(vPoint.x>84.&&vPoint.x<106.&&vPoint.z>126.&&vPoint.z<158.)p=${toLot};`

import {inRing,type Pt} from './geo.ts'
import {pathPoint} from './two-row-path.ts'

// Forecourt of Tatham Centre entrance 1201. A pale concrete strip turns round
// the lawn corner, with ring racks, benches and the waste station on it and
// pavers outside it. Edges are from the city's spring 2026 aerial, checked
// against summer 2025. Joints and ring sizes are from the photograph of
// 21 April 2025, inventory 43. Survey: tools/world/findings/fix-model-campus-bin-1.
export const corner:Pt=[88.27,126.22]
const east:Pt=[.8926,-.451],north:Pt=[-.5955,-.8033]
// Both arms start at the outer corner. Each has its own lawn side.
const eastIn:Pt=[-.451,-.8926],northIn:Pt=[.8033,-.5955]
export const strip={width:1.73,panel:1.524,north:12.7} as const
// Lawn and Two Row Path meet on this line.
const walk:[Pt,Pt,Pt]=[pathPoint(130,3.15),pathPoint(125,3.15),pathPoint(118.2,3.15)]
// The joint with the concrete walk to the north is inferred. The photograph
// shows pavers up to the glass, and the aerial shows one even tone.
export const court:Pt[]=[[80.72,115.93],[77.02,116.05],[76.7,115.75],[73,117.5],[72.3,119.3],[73.1,119.8],[77.75,128.95],[81.1,129.1],[82.4,131.9],
  [85.75,130.36],[98.9,124.04],[100.5,126.4],...walk,[84.7,112.75],[81.75,113.55]]
const dot=(p:Pt,q:Pt)=>p[0]*q[0]+p[1]*q[1]
const from=(x:number,z:number):Pt=>[x-corner[0],z-corner[1]]
export const alongEast=(s:number,t:number):Pt=>[corner[0]+east[0]*s+eastIn[0]*t,corner[1]+east[1]*s+eastIn[1]*t]
export const alongNorth=(s:number,t:number):Pt=>[corner[0]+north[0]*s+northIn[0]*t,corner[1]+north[1]*s+northIn[1]*t]
// The pavers stop short of the bed beside the last parking stall.
const verge:Pt=[10.66,-2.6]
// Pavers end beside the door. A hedge grows along the glass north of it.
const door:[Pt,Pt]=[[77.02,116.05],[73.4,120.4]]
// Undefined outside the surveyed ground, where the land map still applies.
export function courtGround(x:number,z:number):'lawn'|'concrete'|'pavers'|undefined{
  if(x<72||x>104.5||z<113||z>132||!inRing(x,z,court))return
  const p=from(x,z),t=dot(p,eastIn),edge=Math.min(t,dot(p,northIn))
  if((x-door[0][0])*(door[1][1]-door[0][1])<(z-door[0][1])*(door[1][0]-door[0][0]))return 'lawn'
  if(dot(p,north)>strip.north&&dot(p,northIn)>0||dot(p,east)>verge[0]&&t<verge[1])return 'lawn'
  return edge>strip.width?'lawn':edge>0?'concrete':'pavers'
}
// Eight rings for the sixteen places in the inventory. Their planes cross the
// strip. Positions average the aerial and the photograph, 0.1 m either way.
export const eastYaw=Math.atan2(-east[1],east[0]),northYaw=Math.atan2(north[1],-north[0])
export const rings:[number,number,number][]=[
  ...[0,1,2,3,4].map(i=>[...alongEast(2.22+i*1.365,.95),eastYaw] as [number,number,number]),
  ...[0,1,2].map(i=>[...alongNorth(2.28+i*1.365,.93),northYaw] as [number,number,number])
]
// Two pairs, end to end against the lawn. Yellow legs and the backed bench at
// the far end of the north arm show in the photograph. The east pair is from
// its shadows in the aerial. All face the pavers. [model, x, z, yaw]
export const benches=[
  ['Backless',...alongNorth(8.81,1.43),northYaw],['Backed',...alongNorth(11.26,1.43),northYaw],
  ['Backed',...alongEast(10.41,1.43),eastYaw],['Backless',...alongEast(12.87,1.43),eastYaw]
] as ['Backless'|'Backed',number,number,number][]

const f=(n:number)=>n.toFixed(4),v2=(p:Pt)=>`vec2(${f(p[0])},${f(p[1])})`
// Runs after the land map. It leaves courtPart 1 on pavers and 2 on concrete.
export const courtMask=`
float courtPavers=0.,courtStrip=0.;
vec2 courtUv=vec2(0.),courtNorth=vec2(0.);
if(p.x>72.&&p.x<104.5&&p.y>113.&&p.y<132.){
  const vec2 ring[${court.length}]=vec2[${court.length}](${court.map(v2).join(',')});
  float reach=1e6,side=1.;
  for(int i=0,j=${court.length-1};i<${court.length};j=i,i++){
    vec2 e=ring[j]-ring[i],w=p-ring[i],q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);
    reach=min(reach,dot(q,q));
    bvec3 c=bvec3(p.y>=ring[i].y,p.y<ring[j].y,e.x*w.y>e.y*w.x);
    if(all(c)||all(not(c)))side=-side;
  }
  float soft=max(.008,(fwidth(p.x)+fwidth(p.y))*.5);
  float cover=smoothstep(-soft,soft,-side*sqrt(reach));
  vec2 o=p-${v2(corner)};
  courtUv=vec2(dot(o,${v2(east)}),dot(o,${v2(eastIn)}));
  courtNorth=vec2(dot(o,${v2(north)}),dot(o,${v2(northIn)}));
  float edge=min(courtUv.y,courtNorth.y);
  // Turf creeps a little over the concrete, unlike the cut paver edge.
  float turf=${f(strip.width)}+.05*(texture2D(stoneTex,p*.53).r-.5);
  float lawnPart=smoothstep(turf-soft,turf+soft,edge);
  lawnPart=max(lawnPart,smoothstep(-soft,soft,courtNorth.x-${f(strip.north)})*step(0.,courtNorth.y));
  float bed=step(${f(verge[0])},courtUv.x)*(1.-smoothstep(-soft,soft,courtUv.y-(${f(verge[1])})));
  vec2 h=p-${v2(door[0])},k=${v2([door[1][0]-door[0][0],door[1][1]-door[0][1]])};
  bed=max(bed,smoothstep(-soft,soft,(h.y*k.x-h.x*k.y)/length(k)));
  float paverPart=1.-smoothstep(-soft,soft,edge);
  paverPart*=1.-bed;lawnPart=max(lawnPart,bed);
  courtPavers=cover*paverPart;courtStrip=cover*(1.-paverPart)*(1.-lawnPart);
  r*=1.-cover;g=mix(g,paverPart,cover);b=mix(b,(1.-paverPart)*(1.-lawnPart),cover);
}
`
export const courtPaving=`
if(courtPavers>.001){
  // Six inch courses along the east arm, three squares and a half unit at a
  // time, read from the photograph once its ground plane is flattened.
  vec2 unit=courtUv/.152;
  float row=floor(unit.y),u=unit.x+3.5*noise21(vec2(row,7.)),set=floor(u/3.5),q=u-set*3.5;
  vec2 span=q<1.?vec2(0.,1.):q<1.5?vec2(1.,1.5):q<2.5?vec2(1.5,2.5):vec2(2.5,3.5);
  vec2 gap=.152*vec2(min(q-span.x,span.y-q),.5-abs(fract(unit.y)-.5));
  float soft=fwidth(p.x)+fwidth(p.y);
  float joint=(1.-smoothstep(.001,.004+soft,min(gap.x,gap.y)))*(1.-.8*smoothstep(.015,.08,soft));
  vec2 id=vec2(set*4.+span.y*2.,row);
  float tone=noise21(id),warm=noise21(id+17.3);
  float grit=mix(texture2D(stoneTex,p*1.7).r,.52,smoothstep(.02,.12,soft));
  vec3 unitColour=mix(vec3(.365,.352,.33),vec3(.405,.365,.305),smoothstep(.35,.8,warm));
  unitColour*=(.85+.22*tone)*(.66+.55*grit);
  unitColour=mix(unitColour,vec3(.15,.138,.12),joint*.7);
  pavers=mix(pavers,unitColour,courtPavers);
}
`
export const courtConcrete=`
if(courtStrip>.001){
  // Five foot panels. The corner panel ends on the line of the lawn edge.
  bool onNorth=courtUv.y>${f(strip.width)};
  float run=onNorth?courtNorth.x-1.6:courtUv.x-.15;
  float seam=abs(fract(run/${f(strip.panel)}+.5)-.5)*${f(strip.panel)};
  if(onNorth?courtNorth.x<2.3:courtUv.x<.9)seam=9.;
  seam=min(seam,courtNorth.y<${f(strip.width)}?abs(courtUv.y-${f(strip.width)}):9.);
  float blur=max(.002,(fwidth(p.x)+fwidth(p.y))*.4);
  float line=(1.-smoothstep(.0035,.0035+blur,seam))*min(1.,.012/blur);
  float cloud=texture2D(streetTex,p*.118).r,grain=texture2D(stoneTex,p*.781).r;
  vec3 slab=vec3(.69,.66,.585)*(.8+.14*cloud+.22*grain);
  // Dirt collects against the pavers.
  float rim=1.-smoothstep(0.,.012+blur,min(courtUv.y,courtNorth.y));
  walk=mix(walk,slab*(1.-.6*line)*(1.-.4*rim),courtStrip/max(b,.001));
}
`

// Survey inputs used by the ground compiler.
export const groundSurvey={east,eastIn,north,northIn,verge,door}

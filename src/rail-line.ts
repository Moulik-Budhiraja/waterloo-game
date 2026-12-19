import {local,clamp,lerp,smooth,along,distSq,segments,type Pt,type Ring} from './geo.ts'
import type {Campus,Line} from './data.ts'
import type {Ground} from './height.ts'

// The islands are shared between both directions. Measure their longitudinal
// axes between the two ramp landings, with the +x end pointing to Fairway.
export const platforms=[
  {name:'University of Waterloo',a:[44.816,-392.032],b:[90.202,-327.831],grade:5.688,slope:-.00149,wall:-24.732,stop:-16.164,north:6120,south:6004},
  {name:'Laurier – Waterloo Park',a:[583.755,102.683],b:[647.531,153.198],grade:-.243,slope:-.00993,wall:-26.123,stop:-17.689,north:6119,south:6005},
].map(({name,a,b,grade,slope,wall,stop,north,south})=>{
  const cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2
  const theta=Math.atan2(a[1]-b[1],b[0]-a[0]),half=Math.hypot(b[0]-a[0],b[1]-a[1])*.5
  const uv=(x:number,z:number)=>local(0,0,-theta,x-cx,z-cz)
  const world=(u:number,v:number)=>local(cx,cz,theta,u,v)
  const y=(u:number)=>grade+u*slope
  // The tactile strips end beside flat landings. At both south ends a
  // crosswalk crosses the island before its rounded tip. The ramp is on
  // the canopy side of that crossing, never in the through footway.
  const low=-half+1.529,high=half-3.525,run=6.395,cap=half+5.961
  const width=(u:number)=>{
    const taper=2.297-.477*clamp((Math.abs(u)-half+5.443)/5.443,0,1)
    return u<cap-1.82?taper:Math.sqrt(Math.max(0,1.82**2-(u-cap+1.82)**2))
  }
  const deck=(u:number)=>y(u)+.036+.378*clamp(Math.min(u-low,high-u)/run,0,1)
  const slabs=[-half-run,-half,low,-half+5.443,low+run,high-run,half-5.443,high,half,
    cap-1.82,cap-1.201,cap-.619,cap-.271,cap-.068,cap]
  // The train centres on the four dark bands. The two wings are unequal,
  // with the long one on opposite sides of the two anchor walls.
  const canopy=wall+2.532
  // The two boards hang over their own sides of the island, at opposite
  // ends of the glazed waiting area. Measurements from the walking rigs.
  const screen={width:1.217,height:.281,depth:.167}
  const displays=[
    {south:false,u:wall+5.346,v:-1.217,h:2.628,id:north},
    {south:true,u:wall+13.199,v:1.217,h:2.628,id:south}
  ]
  return {name,cx,cz,theta,half,uv,world,y,width,deck,canopy,wall,screen,displays,stop,slabs}
})
export type Station=typeof platforms[number]
export function stationAt(x:number,z:number,pad=0){
  for(const s of platforms){
    if(Math.abs(s.cx-x)>50+pad||Math.abs(s.cz-z)>50+pad)continue
    const [u,v]=s.uv(x,z)
    if(u>s.slabs[0]-pad&&u<s.slabs[s.slabs.length-1]+pad&&Math.abs(v)<s.width(u)+pad)return {station:s,u,v}
  }
}
export const terminal=(id:number)=>id>=1035250376&&id<=1035250383&&id!==1035250379
export function lineOfRail(lines:Line[],south:boolean){
  // The Waterloo Spur shares a rail at stations. Its short parallel freight
  // alignment does not carry a second tram.
  // The freight switch below the Institute connects the opposing tracks
  // only for Waterloo Spur trains. Continue through on the straight rail
  // to the Erb Street junction, where the passenger tracks diverge.
  const keep=lines.filter(s=>s.type==='rail'&&s.name&&s.name!=='Waterloo Spur'&&
    !(s.p.length===2&&Math.abs(s.p[0][0]-1160.65)<.28&&Math.abs(s.p[1][0]-1109.3)<.28))
  const point:Pt=south?[304.9,-116.4]:[308.2,-120.5]
  const paths=keep.map(l=>l.p[0][1]>l.p[l.p.length-1][1]?l.p.slice().reverse():l.p.slice())
  const close=(a:Pt,b:Pt)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.125
  const start=paths.find(p=>close(p[0],point))
  if(!start)return []
  const out:Ring=start.slice()
  for(let i=0;i<32;i++){
    const prev=paths.find(p=>close(p[p.length-1],out[0]))
    const next=paths.find(p=>close(p[0],out[out.length-1]))
    if(prev)out.unshift(...prev.slice(0,-1))
    if(next)out.push(...next.slice(1))
    if(!prev&&!next)break
  }
  const kept=out.filter(([x,z])=>z>=-1450&&x<=1515)
  if(!kept.length)return []
  // OSM's long chords can vary by more than half a metre along an island.
  // Use the straight platform face here, blending into the measured
  // approaches before the next turnout. Rendering, grading and the LRV
  // must sample the very same path.
  const path:Ring=[]
  for(const [a,b,len,angle] of segments(kept)){
    const island=platforms.find(s=>distSq(s.cx,s.cz,a,b)<74**2)
    if(!island){path.push(a);continue}
    const n=Math.ceil(len/4.5)
    for(let j=0;j<n;j++){
      const p=local(...a,angle,j*len/n,0)
      const [u,v]=island.uv(...p)
      const fade=smooth(72.44,36.241,Math.abs(u))
      path.push(island.world(u,lerp(v,south?3.738:-3.738,fade)))
    }
  }
  path.push(kept[kept.length-1])
  return path
}
export type TrackPoint={x:number,y:number,z:number,a:number,grade:number}
export class Track {
  points:Ring
  metres:number[]=[0]
  stations:number[]
  heights:number[]
  length=0
  south:boolean
  constructor(data:Campus,land:Ground,south:boolean){
    this.south=south
    const points=lineOfRail(data.streets,south)
    const path:Ring=[]
    for(const [p,q,len,theta] of segments(points)){
      const n=Math.ceil(len/4.391)
      for(let j=0;j<n;j++)path.push(local(...p,theta,len*j/n,0))
    }
    path.push(points[points.length-1])
    // Transit Plaza crosses two parallel tracks. Fit the straight chord
    // through the crossing and ease back to the mapped track outside it.
    for(let i=0;i<path.length;i++){
      const [u,v]=busway.uv(...path[i])
      if(Math.abs(u+42)>10||Math.abs(v-11)>28)continue
      const axis=(south?-45.79:-38.53)+.113*(v-11)
      path[i]=busway.world(lerp(u,axis,smooth(28,13,Math.abs(v-11))),v)
    }
    this.points=path
    for(const [,,len] of segments(path))this.metres.push(this.length+=len)
    this.heights=path.map(p=>{
      const [u,v]=busway.uv(...p),y=land.at(...p)+.11
      if(Math.abs(u+42)>10)return y
      // A road overlay must never introduce a new rail grade. Interpolate
      // between the approaches instead of following individual road pixels.
      const bed=crossingGrade(v)+.004
      return lerp(y,bed,smooth(26,15,Math.abs(v-11)))
    })
    this.stations=platforms.map(s=>this.nearest(...s.world(s.stop,south?3.84:-3.84)))
  }
  // Keep one neighbouring chord on each side for bisected joints. Distances
  // remain relative to the route origin, including at a station or a cut.
  section(x:number,z:number,span=256){
    let first=this.points.length,last=-1
    for(let i=1;i<this.points.length;i++){
      const [u,v]=this.points[i-1],[a,b]=this.points[i]
      if(Math.max(u,a)<x||Math.min(u,a)>x+span||Math.max(v,b)<z||Math.min(v,b)>z+span)continue
      first=Math.min(first,i-1);last=i
    }
    if(last<0)return
    first=Math.max(0,first-1);last+=2
    return Object.assign(Object.create(Track.prototype) as Track,{
      south:this.south,stations:this.stations,length:this.length,
      points:this.points.slice(first,last),metres:this.metres.slice(first,last),heights:this.heights.slice(first,last)
    })
  }
  nearest(x:number,z:number){
    let min=Infinity,d=0
    for(let i=1;i<this.points.length;i++){
      const p=this.points[i-1],q=this.points[i],ds=distSq(x,z,p,q)
      if(ds<min){min=ds;d=lerp(this.metres[i-1],this.metres[i],along(x,z,p,q))}
    }
    return d
  }
  sample(d:number):TrackPoint{
    d=clamp(d,0,this.length)
    if(d<this.metres[0]||d>this.metres[this.metres.length-1])throw RangeError('Track distance outside section')
    let i=0,j=this.points.length-1
    while(j>i+1){
      const m=(i+j)>>1
      if(this.metres[m]<d)i=m
      else j=m
    }
    const len=this.metres[j]-this.metres[i],t=(d-this.metres[i])/len
    const p=this.points[i],q=this.points[j]
    const a=Math.atan2(p[1]-q[1],q[0]-p[0])
    return {x:lerp(p[0],q[0],t),z:lerp(p[1],q[1],t),y:lerp(this.heights[i],this.heights[j],t),a,grade:(this.heights[j]-this.heights[i])/len}
  }
}

// Shared supports traced between the two track beds in the Region's spring
// 2026 aerial strips. Keep map positions instead of distances from the first
// OSM node so extending the model at either end does not move the masts.
export const wireSupports:Ring=[
  [-250.33,-1203.91],[-245.11,-1160.77],[-235.83,-1118.48],[-223.9,-1078],[-202.3,-1017.7],[-180.6,-957.3],[-158.9,-897.2],[-137.6,-837.8],
  [-117.9,-781.2],[-99.4,-726.7],[-85.3,-684.2],[-64.9,-624.6],[-45.9,-567.7],
  [-31.2,-525.3],[-17.1,-492.9],[-.9,-461.5],[20.5,-427.6],[49.59,-385.279],
  [85.677,-334.232],[114.4,-293.8],[137.1,-264.6],[162.6,-237.0],[190.6,-211.1],
  [223.8,-184],[264.6,-151.7],[307.1,-118],[357.3,-78.2],[407.6,-38.5],
  [458,1.4],[498.1,33.6],[527.7,57.4],[557.4,81.2],[590.184,107.776],[639.231,146.624],
  [662.6,165.3],[685,184.2],[719.8,218.1],[751.4,252.8],[780,287.4],[820.8,336.8],
  [859.5,384],[900,433.7],[919.2,456.6],[937.4,475.8],[963.6,497.9],[988.1,514.9],
  [1010.9,527.4],[1042.53,540.75],[1068.91,549.66],[1107.19,560.98],
  [1166.85,578.27],[1216.73,592.93],[1257.13,604.79],[1272.38,609.28],[1305.98,618.66],[1320.67,622.94]
]

// Footways and cycle tracks on either side of a street share the crossing
// slabs. Width here includes those approaches, local x follows the rails.
export const crossings=[
  {name:'Columbia Street',x:-76.3,z:-658.5,width:29.8,skew:.09,road:19.9},
  {name:'Transit Plaza',x:33.165,z:-409.058,width:16.4,skew:-.12,road:7.8},
  {name:'University platform',x:91.186,z:-326.467,width:5.9,skew:0,oneSide:true},
  {name:'Engineering 5',x:119.4,z:-286.8,width:9.43,skew:-.16,stairs:true},
  {name:'Engineer Crossing',x:164.8,z:-234.7,width:5.6,skew:-.22},
  {name:'University Shops',x:283.8,z:-136.6,width:3.6,skew:0},
  {name:'University Avenue',x:328.6,z:-101,width:29.7,skew:.22,road:19.1},
  {name:'Seagram Drive',x:575.858,z:96.261,width:22.3,skew:-.21,road:12.6},
  {name:'Laurel Trail',x:647.566,z:153.229,width:5,skew:0},
  {name:'Central Promenade',x:910.8,z:446.9,width:5.85,skew:.05},
  {name:'Silver Lake',x:979.7,z:509.7,width:6.2,skew:-.07},
  // Both lines enter the road intersection without gates. Fairway-bound
  // trains turn into Caroline Street. Conestoga-bound trains follow Erb.
  {name:'Caroline Street',x:1357.2,z:633.1,width:56.12,skew:0,road:51.47,signals:true},
  {name:'Father David Bauer Drive',x:1444,z:771,width:19.5,skew:0,road:14.34,signals:true,oneSide:true},
]
export type Crossing=typeof crossings[number]
export function railCrossings(track:Track){
  return crossings.map(c=>{
    const d=track.nearest(c.x,c.z),q=track.sample(d)
    const v=local(0,0,-q.a,q.x-c.x,q.z-c.z)[1]
    // The two ends of the ION island meet different sidewalk returns.
    // Keep the wider protection envelope used by signals separate.
    const width=c.name==='Transit Plaza'?(track.south?14:15.5):c.width
    const shift=c.name==='Transit Plaza'?(track.south?1.2:1.3):0
    return {...c,width,signalD:d+c.skew*v,d:d+c.skew*v+shift}
  }).filter(c=>track.south||!c.oneSide)
}

// The bus platforms use a separate axis, parallel to Transit Plaza Road.
// Distances are measured from the first canopy on platform 3.
const bx=65.175,bz=-438.66,theta=.48830654
export const busway={
  x:bx,z:bz,a:theta,
  uv:(x:number,z:number)=>local(0,0,-theta,x-bx,z-bz),
  world:(u:number,v:number)=>local(bx,bz,theta,u,v),
  y:(u:number,v:number)=>6.391+.00205*u-.01217*v
}
export const stops=[
  {id:3,left:-25,right:68.4,side:1,edge:3.724},
  {id:4,left:3.658,right:68.4,side:-1,edge:18.994},
  {id:5,left:101.86,right:198.56,side:1,edge:3.529},
  {id:6,left:101.86,right:198.56,side:-1,edge:19.581},
]
// West of the first square column the boarding edge ramps diagonally
// towards the road. Keep the narrower public path on top of this return.
export const returnStart=-7.294
const west=(u:number)=>clamp((u-returnStart)/(stops[1].left-returnStart),0,1)
export const westCurb=(u:number)=>14.602+west(u)*(stops[1].edge-14.602)
export const westWalk=(u:number)=>18.414+west(u)*(stops[1].edge+7.476-18.414)
// Pavement edges traced in terminal metres from City orthos 44 and 43.
// The images constrain the outline, not the vertical ramp profile.
export const approach=[
  [-36,5.57,8.01],[-31.5,5.57,8.01],[-30.5,5.53,8.01],
  [-29.8,5.42,7.94],[-29.1,5.16,7.79],[-28.5,4.73,7.56],
  [-27.7,3.74,7.2],[-26.6,2.31,6.7],[-25, .23,5.98],
  [-24.3,-.66,5.66],[-24.05,-1.22,5.55],[-24,-1.67,5.52],
  [-23.98,-2.96,5.51],[-23.7,-3.36,5.39],[-23.12,-3.67,5.13],
  [-22.55,-3.752,4.88],[-21.66,-3.752,4.48],[-20.6,-3.752,4.02],
  [-20.15,-3.752,3.85],[-19.7,-3.752,3.755],[-19.23,-3.752,3.724]
]
export const approachEnd=approach.at(-1)![0]
// Rise from the ION crossing to the bus apron. Leave the railway bed
// at its surveyed height. The interpolated slope is an estimate.
export const crossingGrade=(v:number)=>5.855+.0022*(v-11)
export const entryGrade=(u:number,v:number)=>lerp(busway.y(-25,v),crossingGrade(v)-.02,clamp((-25-u)/11,0,1))+
  Math.max(0,u+25)*.00205
export function approachEdges(u:number){
  if(u<approach[0][0])return
  const i=approach.findIndex(p=>p[0]>=u)
  if(i<=0)return i===0?approach[0].slice(1):undefined
  const [a,b,c]=approach[i-1],[x,y,z]=approach[i]
  const t=(u-a)/(x-a)
  return [lerp(b,y,t),lerp(c,z,t)]
}
// The parking edge turns almost perpendicular to the walk. Run the foot
// of the ramp across that flare from the -24.05 station, then taper it
// back to the surveyed edge. The wedge behind it stays at apron height.
export const landing=approach.map(([u,back,front])=>{
  const toe=Math.max(back,-1.22-.75*Math.max(0,u+23.98))
  return [front,front-.12,front-.245,front-.86,toe+1.206,toe,back].map(v=>{
    const lift=clamp(Math.min((front-v)*8.31,(v-toe)*.83,(u+25)*.3),0,1)
    return [u,entryGrade(u,v)+.032+.128*lift,v] as [number,number,number]
  })
})
// Intersect the same diagonal used by Batch.quad. A bilinear height
// on the narrowing ramp can be several centimetres off the actual face.
function landingHeight(u:number,v:number){
  const i=approach.findIndex(row=>row[0]>=u)
  if(i<0)return
  const a=landing[Math.max(0,i-1)],b=landing[i]
  const t=i?(u-a[0][0])/(b[0][0]-a[0][0]):1
  for(let j=1;j<b.length;j++){
    const left=a[j-1],right=b[j-1],lower=b[j],end=a[j]
    const hi=lerp(left[2],right[2],t),lo=lerp(end[2],lower[2],t)
    if(v>hi||v<lo)continue
    const diag=lerp(left[2],lower[2],t)
    if(v>=diag)return lerp(left[1],right[1],t)+(hi-v)*(lower[1]-right[1])/(right[2]-lower[2])
    return lerp(end[1],lower[1],t)+(v-lo)*(left[1]-end[1])/(left[2]-end[2])
  }
}
export function plazaGrade(u:number,v:number){
  const y=busway.y(u,v)
  if(u<approachEnd){
    return landingHeight(u,v)??entryGrade(u,v)+.023
  }
  if(u>=returnStart&&u<stops[1].left&&v>=westCurb(u)&&v<=westWalk(u)){
    const w=Math.min((v-westCurb(u))*8.31,(westWalk(u)-v)*.83,(u-returnStart)*.3)
    return y+.032+.128*clamp(w,0,1)
  }
  for(const s of stops){
    if(u<s.left||u>s.right)continue
    const d=(s.edge-v)*s.side
    if(d>=0&&d<=7.476){
      const w=Math.min(d*8.31,(7.476-d)*.83,(u-(s.id===4?returnStart:s.left))*.3,(s.right-u)*.3)
      return y+.032+.128*clamp(w,0,1)
    }
  }
  return y+.023
}
// South walk from the rail landing to the diagonal return. The orthophoto
// fixes its footprint. The rise and the two dropped ends are inferred.
export const southStart=-35.1
export const southEdge=14.602
export const southBack=18.414
export function southRise(u:number,v:number){
  const ramp=Math.min((u-southStart)/2.4,(returnStart-u)/2.4)
  const side=Math.min((v-southEdge)/.12,(southBack-v)/1.206)
  return .012+.133*clamp(ramp,0,1)*clamp(side,0,1)
}
export function plazaFloor(x:number,z:number,ground?:Ground){
  if(x<28||x>259||z< -551||z> -392)return
  const [u,v]=busway.uv(x,z)
  // On the station side the terrain starts descending before the end
  // of the embedded slab. Blend the walking surface off its outer edges.
  if(ground&&u< -35&&v>4&&v<21){
    const axis=u-.113*(v-11)
    const weight=smooth(2.35,1.87,Math.abs(axis+38.53))*smooth(8.3,7.75,Math.abs(v-12.44))
    if(weight)return lerp(ground.at(x,z),crossingGrade(v),weight)
  }
  if(ground&&u>=southStart&&u<returnStart&&v>=southEdge&&v<=southBack)
    return ground.at(x,z)+southRise(u,v)
  if(u<approachEnd){
    const e=approachEdges(u)
    return e&&v>=e[0]&&v<=8.01?plazaGrade(u,v):undefined
  }
  if(u>198.56||v< -4.51||v>27.34||u< -1.56&&v>10.817&&(u<returnStart||v>westWalk(u)))return
  return plazaGrade(u,v)
}

import {rejectCap} from './things/ledge-grab-and-mantle/caps.ts'
import {signalHead,signalColours} from './things/night-light-rendering/surfaces.ts'
import {headSlot} from './things/junction-control-and-signal-timing/plan.ts'
import {clayfield,clayfieldCurbs} from './clayfield.ts'
import {brickerEntrance} from './bricker.ts'
import {oldPostEntrance} from './old-post-apron.ts'
import {plazaCurbs,stationFrontage,stationPaint,replacedStationPaint,stationRise} from './ring-station.ts'
import {amosEntrance,coleridgeLanding} from './amos-entrance.ts'
import {roslinCurb,roslinDrop} from './roslin-corner.ts'
import {universityCurb,universityPaint,southBox,leftArrows} from './albert-university.ts'
import {pommelDrop,pommelCurb,pommelPost,pommelEastLanding} from './pommel-corner.ts'
import {fountainLanding,fountainPaint} from './fountain-spring.ts'
import {princessBike,princessCrossing,princessLanding} from './albert-princess.ts'
import {albertSeparator,separatorPaint} from './albert-separator.ts'
import {connectorStripe} from './west-connector.ts'
import {dietzCurb,dietzStop,dropped,westDrop,westGutterCuts} from './dietz-corner.ts'
import {cornerBars,cornerDrop,lakeCurb,southeastCurb} from './columbia-corner.ts'
import {Matrix4} from 'three'
import {busway,entryGrade,crossingGrade,southStart,southEdge,southBack,southRise,returnStart} from './rail-line.ts'
import {stopLineEnd} from './terminal.ts'
import {conductors,distribution,type Pole,type Span} from './streets-power.ts'
import {local,lerp,clamp,segments,type Pt,type Ring} from './geo.ts'
import {STEEL,STONE,type Batch,type Color,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import type {Ground} from './height.ts'
import {shelterSize,universityDrain,type Paint,type Signal} from './streets-data.ts'
import {intervals,paint,stripe,stencil,yellow,white} from './streets-paint.ts'
import {lotFixture} from './streets-lots.ts'
import {kerbs as lotKerbs,flush as lotFlush,lotAt,replaces,tathamLot} from './tatham-lot.ts'
import {kerbs as driverKerbs,flush as driveFlush,joined,repaint,signAt,tathamDrive} from './tatham-drive.ts'

// Keep the phase boundaries in sync with the lens material in graphics.ts.
// Intersecting approaches share their offset and use opposite half-cycles.
export function trafficLight(seconds:number,group:number,offset:number){
  const phase=((seconds+offset+group*33)%66+66)%66
  return phase<27.5?'green':phase<31?'amber':'red'
}

const pi=Math.PI,metal=0x888f8c,black=0x212524,steel=0x444b49,pewter=0xb0b6b1
const shell=0xe7a32e,grt=0x105f91,green=0x61a43b,concrete=0xbab7ab
const inks:Record<string,number>={
  yellow,green:0x4f966c,worn:0xbcbcb4,pride0:0xcf5b4a,pride1:0xef9852,
  pride2:0xe8ce59,pride3:0x6ca77f,pride4:0x5994ac,pride5:0x967aa0
}
export function marking(site:Pick<CampusProps,'plan'|'add'>,item:Paint){
  const {w,kind}=item
  const g=site.plan.terrain,c=inks[kind]??white
  if(kind==='yield'){
    const [tip,left,right]=item.p
    const at=([x,z]:Pt):V=>[x,g.at(x,z)+.02,z]
    site.add(...tip,m=>m.tri(at(tip),at(left),at(right),c,stripe))
    return
  }
  const rise=item.rise??(kind==='green'?.012:kind==='cross'?.024:.02)
  // Narrow strips limit interpolation error across terrain creases
  // when the paint has less than a millimetre of depth separation.
  const n=Math.ceil(w/(rise<.001?.035:.44))
  for(const {a,b,yaw,parts} of intervals(item)){
    site.add((a[0]+b[0])/2,(a[1]+b[1])/2,m=>{
      for(const [s,t] of parts)for(let j=0;j<n;j++){
        const v=w*((j+.5)/n-.5)
        paint(m,g,local(...a,yaw,s,v),local(...a,yaw,t,v),w/n+.0005,c,rise)
      }
    })
  }
}

type CurbSample=[number,number,number,number]
// Access aprons on the plaza and Shell sides. Preserve the surveyed line
// outside the opening, including the taper at each raised end.
export function drivewayCurb(line:Ring){
  const [x,z]=line[0]
  if(Math.hypot(x-404.53,z+322.49)<.02)
    return {before:[],flush:line.slice(0,2),after:line.slice(1)}
  if(Math.hypot(x-215.93,z+809.90)<.02)
    return {before:line.slice(0,3),flush:line.slice(2,5),after:line.slice(4)}
}

// Mitre a curb at bends so its back, bevel and gutter stay watertight.
// Store +v on the sidewalk side, -v on the asphalt side of the curb.
// Level 0 lays the same line flush with the road, as at a dropped kerb.
export function curb(site:Pick<CampusProps,'plan'|'add'>,line:Ring,level=1){
  if('group' in site&&site.plan.terrain.surfaces?.ring?.owns(line))return
  curbSections(site.plan.terrain,line,level,(x,z,build)=>site.add(x,z,m=>build((prev,q,start,end,station)=>{
    const colors=[0xa6a297,0x878478,0xbdb9ae,0xc0bcae,0x97958c]
    for(let k=0;k<colors.length;k++){
      const a=prev[k+1],b=prev[k]
      const width=station?Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]):0
      m.quad(a,q[k+1],q[k],b,colors[k],STONE,station?[start,0,end,width]:undefined)
    }
  })))
}

type Strip=(a:V[],b:V[],start:number,end:number,station:boolean)=>void
export function curbSections(g:Ground,line:Ring,level:number,add:(x:number,z:number,build:(emit:Strip)=>void)=>void,force?:number,continuous=false,tile?:Pt){
  const station=stationFrontage(line)
  let distance=0
  const loop=line.length>2&&line[0][0]===line.at(-1)![0]&&line[0][1]===line.at(-1)![1]
  // The surveyed Wes Graham east exit curb passes between zebra bars.
  // Keep its gutter and mitres continuous through the dropped landing.
  const graham=Math.hypot(line[0][0]+601.65,line[0][1]+1105.85)<.05
  const normal=(a:Pt,b:Pt)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1
    return [-dz/d,dx/d]
  }
  const samples:CurbSample[]=line.map(([x,z],i)=>{
    const [px,pz]=normal(line[i-1]||(loop?line[line.length-2]:line[0]),line[i])
    const [qx,qz]=normal(line[i],line[i+1]||(loop?line[1]:line[i]))
    const h=1/Math.max(.625,1+px*qx+pz*qz)
    return [x,z,h*(px+qx),h*(pz+qz)]
  })
  const length=continuous?line.slice(1).reduce((s,[x,z],i)=>s+Math.hypot(x-line[i][0],z-line[i][1]),0):0
  const section=(x:number,z:number,nx:number,nz:number,blend:number):V[]=>{
    const point=(v:number,y:number):V=>{
      const u=x+v*nx,w=z+v*nz
      return [u,g.at(u,w)+y,w]
    }
    return [point(-.358,.007),point(-.042,.011),point(-.016,.011+.112*blend),point(.013,.011+.134*blend),point(.179,.011+.131*blend),point(.192,-.064)]
  }
  for(let i=1;i<samples.length;i++){
    const a=samples[i-1],b=samples[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])
    if(d<.02)continue
    // Follow the grade breaks under the west Dietz gutter without changing its mitres.
    const n=westGutterCuts(line,i)??Math.ceil(d/(station?(line.length===4 ? .12 : .36):1.119))
    const start=distance
    distance+=d
    add((a[0]+b[0])/2,(a[1]+b[1])/2,emit=>{
      const at=(j:number)=>{
        const f=j/n
        const t=loop?1:continuous?clamp(Math.min(start+f*d,length-start-f*d)/1.12,0,1):Math.min(1,i===1?f*d/1.12:1,i===samples.length-1?(1-f)*d/1.12:1)
        const x=lerp(a[0],b[0],f),z=lerp(a[1],b[1],f)
        const rise=station?stationRise(x,z):graham?clamp((Math.hypot(x+589.57,z+1122.8)-1.95)/1.12,0,1):1
        return section(x,z,lerp(a[2],b[2],f),lerp(a[3],b[3],f),force??t*level*rise)
      }
      // Clip the sampling range, never the original section parameter. A
      // streamed tile has only a two-cell height halo beyond its border.
      let lo=0,hi=1
      if(tile)for(const k of [0,1]){
        const delta=b[k]-a[k]
        if(!delta){if(a[k]<tile[k]-1||a[k]>tile[k]+257)return;continue}
        const u=(tile[k]-1-a[k])/delta,v=(tile[k]+257-a[k])/delta
        lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))
      }
      if(hi<=lo)return
      const first=Math.floor(lo*n),last=Math.ceil(hi*n)
      let prev=at(first)
      for(let j=first+1;j<=last;j++){
        const q=at(j)
        emit(prev,q,start+d*(j-1)/n,start+d*j/n,station)
        prev=q
      }
    })
  }
}

// A yellow shell, black backing plate and deep individual sun hoods.
function head(m:Batch,x:number,y:number,z:number,phase:number,slot:number){
  m.frame(x,y,z,0,()=>{
    m.box(0,0,-.137,.379,1.141,.281,shell,0,0,.69)
    m.box(0,0,-.035,.566,1.305,.052,0x333632)
    m.box(0,0,.019,.379,1.139,.067,shell)
    for(let i=0;i<3;i++){
      const h=(i-1)*.371,r=i===2?.151:.136
      m.tube([0,h,.047],[0,h,.081],r+.026,r+.022,black,12)
      const idx=m.kinds.length
      const add=(dx:number,dy:number)=>m.add([dx,h+dy,.085],[0,0,1],signalColours[i],144,phase,slot<0?i:i+4*(slot+1))
      add(0,0)
      for(let j=0;j<=14;j++){
        const a=pi*j/7
        add(r*Math.cos(a),r*Math.sin(a))
        if(j)m.indices.push(idx,idx+j,idx+j+1)
      }
      const point=(j:number,d:number):V=>{
        const a=.105*pi+j*.101*pi
        return [(r+.012)*Math.cos(a),h+(r+.012)*Math.sin(a),d]
      }
      for(let j=0;j<8;j++){
        const p=point(j,.067),q=point(j+1,.067),a=point(j,.261),b=point(j+1,.261)
        m.quad(p,q,b,a,shell);m.quad(q,p,a,b,black)
      }
    }
  })
}

function trafficSignal(site:CampusProps,signal:Signal,slot=headSlot(signal)){
  const {p:[x,z],a,span,group,offset,name}=signal
  const ground=site.plan.terrain.at(x,z),phase=offset+group*33
  const hang=span>6.1?[span,span-3.38]:[span]
  const heads=hang.map(d=>[-d,5.561,.178]).concat([[-.362,3.394,.018]])
  const channel=(i:number)=>slot<0?-1:slot+i
  for(const [i,[u,h,v]] of heads.entries()){
    const [east,south]=local(x,z,a-pi/2,u,v+.085)
    signalHead(site.physics,east,ground+h,south,phase,channel(i))
  }
  site.physics.outdoor.circle(x,z,.203,ground-.34,6.91)
  site.add(x,z,m=>m.frame(x,ground,z,a-pi/2,()=>{
    m.post(0,-.268,0,.497,.286,concrete,12,.283,STONE)
    m.post(0,.183,0,.172,.197,steel,10,.184)
    m.post(0,.269,0,6.711,.141,metal,10,.087,STEEL)
    m.tube([0,6.31,0],[-span-.12,6.615,0],.102,.047,metal,8,STEEL)
    m.tube([0,5.17,0],[-span*.544,6.475,0],.067,.044,metal,7,STEEL)
    m.box(-.024,6.284,0,.317,.342,.278,steel,STEEL)
    for(const d of hang)m.post(-d,5.991,0,.674,.043,metal,7)
    for(const [i,[u,h,v]] of heads.entries())head(m,u,h,v,phase,channel(i))
    for(const y of [2.911,3.876])m.tube([0,y,0],[-.385,y,0],.033,.033,metal,6)
    const w=clamp(name.length*.142,1.669,3.121)
    m.box(-.44-w/2,5.761,.141,w+.088,.466,.088,pewter,STEEL)
    site.gfx.poster.sign(m,name,-.44-w/2,5.761,.19,w,.407,0,0x226748)
    m.frame(0,0,.01,-pi/2,()=>{
      m.box(.295,2.368,0,.414,.437,.229,shell)
      m.face(.295,2.367,.118,.36,.361,black)
      m.box(.296,2.527,.185,.413,.031,.217,shell)
      m.box(0,1.176,.149,.154,.249,.12,shell)
      m.tube([0,1.149,.2],[0,1.149,.235],.054,.049,steel,8)
    })
  }))
}

function shelter(site:CampusProps,glass:Batch,x:number,y:number,z:number,a:number,label?:string){
  const yaw=a+pi,point=(u:number,v:number)=>local(x,z,yaw,u,v)
  const phy=site.physics,wide=label==='davis'
  const {half,d}=shelterSize(label)
  const benches=label==='double'?[-3.4,0,3.4]:wide?[-1.851,1.851]:label==='club'||label==='standing'?[]:[.475]
  const paint=wide?0x3d736c:metal
  const n=wide?6:label==='double'?8:label==='long'?5:3,bay=2*half/n
  for(const s of [-1,1])phy.outdoor.box(...point(s*half,0),.061,2*d+.036,yaw,y-.19,2.401)
  rejectCap(phy.outdoor.box(...point(0,-d),half*2+.05,.063,yaw,y-.19,2.406)[0],
    'bus shelter roof','curved panel without verified walk support')
  for(const centre of benches){
    phy.outdoor.box(...point(centre,-d+.426),2.144,.492,yaw,y-.03,.537)
    for(const u of [-.69,0,.69]){
      const [u0,v0]=point(centre+u,-d+.438)
      site.seat(u0,y,v0,yaw)
    }
  }
  glass.frame(x,y,z,yaw,()=>{
    glass.face(0,1.193,-d,half*2,2.106,white)
    for(const s of [-1,1])glass.face(s*half,1.192,0,2*d,2.096,white,0,s*pi/2)
  })
  site.add(x,z,m=>m.frame(x,y,z,yaw,()=>{
    for(const s of [-1,1]){
      for(const v of [-d,d])m.box(s*half,1.096,v,.066,2.492,.066,paint,STEEL)
      for(const h of [.146,1.022,2.243])m.box(s*half,h,0,.064,.066,2*d,pewter,STEEL)
    }
    for(const h of [.975,1.032]){
      for(const s of [-1,1])m.box(s*half,h,0,.021,.023,2*d-.074,wide?0x56948a:0xb5c73d)
      m.box(0,h,-d,2*half,.023,.022,wide?0x56948a:0xb5c73d)
    }
    for(let j=1;j<n;j++)m.box(-half+j*bay,1.186,-d,.052,2.103,.056,paint,STEEL)
    for(const h of [.148,2.248])m.box(0,h,-d,2*half,.053,.063,paint,STEEL)
    m.box(0,2.23,d,2*half+.072,.131,.108,paint,STEEL)
    if(wide)m.box(0,1.096,d,.071,2.492,.071,paint,STEEL)
    if(label==='double')for(const s of [-1,1])m.box(s*1.7,1.096,d,.071,2.492,.071,paint,STEEL)
    for(const centre of benches){
      for(const s of [-1,1])m.post(centre+s*.748,-.2,-d+.41,.61,.044,steel,8)
      for(let i=0;i<5;i++)m.box(centre,.431,-d+.236+i*.093,2.137,.047,.086,0x929898,STEEL)
      for(const s of [-1,1])m.tube([centre+s*.98,.456,-d+.586],[centre+s*.98,.637,-d+.292],.031,.031,paint,6,STEEL)
    }
    const roof=(u:number,j:number):V=>[u,2.268+Math.sin(j*pi/10)*(wide?.503:.236),(j-5)*(d+.119)/5]
    for(let j=0;j<10;j++){
      const l=half+.089
      const a=roof(-l,j),b=roof(l,j),c=roof(l,j+1),d=roof(-l,j+1)
      m.quad(d,c,b,a,wide?0x80b7ac:0xd0d6ce,wide?0:STEEL)
      m.quad(a,b,c,d,wide?0x507d7a:0x8a9486,STEEL)
      for(let i=0;i<=n;i++){
        const u=(2*i/n-1)*(half+.066)
        m.tube(roof(u,j),roof(u,j+1),.031,.031,paint,5,0,false)
      }
    }
    const u=-half+.542
    m.box(u,1.301,-d+.042,.561,.688,.057,wide?steel:grt)
    m.face(u,1.261,-d+.073,.53,.536,white)
    site.gfx.poster.sign(m,wide?'ROUTES':'GRT',u,1.579,-d+.074,.382,.106,0,wide?steel:grt)
    for(let i=0;i<7;i++)m.face(u,1.459-i*.063,-d+.076,.431,.029,i===0?green:0x606d75)
  }))
}

const reach=2.916
const armHeight=(kind:string)=>kind==='power'||kind==='utility'?8.483:8.704
function lightArm(m:Batch,side:number,height:number){
  const p:V=[.018,height,0],q:V=[side*reach*.62,height+.947,0],r:V=[side*reach,height+1.015,0]
  m.tube(p,q,.049,.038,metal,6,STEEL)
  m.tube(q,r,.038,.029,metal,6,STEEL)
  m.tube([.019,height+.467,0],q,.023,.016,metal,5)
  m.box(side*(reach+.136),height+1.041,0,.693,.105,.296,metal,STEEL)
  m.box(side*(reach+.157),height+.973,0,.517,.039,.226,0xe4e5de,145)
}
function lamp(m:Batch,kind:string,pole?:Pole,paired=false){
  const power=kind==='power'||kind==='utility'
  const high=power?Math.max(kind==='power'?9.657:0,(pole?.height??12.38)-.073):9.87
  const timber=power&&pole?.wood
  const finish=timber?0x806652:power?0x888879:metal
  m.post(0,-.21,0,high+.219,power?(timber?.185:.228):.136,finish,9,power?.109:.072,STONE)
  if(!timber)m.post(0,-.134,0,.463,.244,concrete,10,.207,STONE)
  const y=armHeight(kind)
  if(kind!=='utility')lightArm(m,-1,y)
  if(kind==='double'||paired)lightArm(m,1,y)
  if(!power)return
  for(const [at,...ends] of pole?.arms||[]){
    const l=Math.min(0,...ends)-.111,r=Math.max(0,...ends)+.111,span=r-l
    const arm=at-.154
    if(span>.871){
      m.box((r+l)/2,arm,0,span,.098,.102,timber?0x725743:steel,STEEL)
      if(span>1.573)for(const side of [-1,1]){
        const u=side<0?l:r
        if(Math.abs(u)>.58)m.tube([0,arm-.596,.067],[u*.691,arm,.067],.024,.023,steel,4)
      }
    }else m.tube([0,arm,0],[ends[0],arm,0],.047,.05,steel,5)
    for(const x of ends){
      m.post(x,arm,0,.148,.037,black,5,.032)
      m.post(x,arm+.089,0,.061,.066,0x566065,6,.046)
    }
  }
  const x=timber?.175:.214
  m.box(0,1.548,x,.113,.269,.027,0xd9ad40)
  m.box(0,1.585,x+.015,.077,.045,.011,black)
}

function wires(site:CampusProps,span:Span){
  const {a,b,d}=span,ground=site.plan.terrain
  const y0=ground.at(...a),y1=ground.at(...b)
  const count=Math.max(2,Math.ceil(d/6.67))
  site.add((a[0]+b[0])/2,(a[1]+b[1])/2,m=>{
    for(const wire of conductors(span)){
      const {a,b,h,k,sag,heavy}=wire,r=heavy?.0189:.0126
      const point=(t:number):V=>[lerp(a[0],b[0],t),lerp(y0+h,y1+k,t)-4*sag*t*(1-t),lerp(a[1],b[1],t)]
      let p=point(0)
      for(let i=1;i<=count;i++){
        const q=point(i/count)
        m.tube(p,q,r,r,0x323630,3,0,false)
        p=q
      }
    }
  })
}

export function bonnet(label?:string|null){return label==='Red'?0xb62821:label==='Green'?0x458054:0x386e96}
export function hydrant(m:Batch,cap:Color){
  m.post(0,-.144,0,.287,.139,0x852f24,10)
  m.post(0,.128,0,.484,.099,0xcc432d,12)
  m.post(0,.568,0,.033,.149,0xb63225,12)
  m.post(0,.608,0,.08,.135,cap,12,.113)
  m.post(0,.688,0,.053,.113,cap,10,.045)
  m.post(0,.741,0,.04,.037,metal,6)
  for(const s of [-1,1]){
    m.tube([0,.432,0],[s*.171,.432,0],.064,.062,0xbf3b29,8)
    m.tube([s*.167,.432,0],[s*.214,.432,0],.07,.052,cap,8)
  }
  m.tube([0,.396,0],[0,.396,.179],.093,.093,0xc73925,9)
  m.tube([0,.396,.177],[0,.396,.227],.103,.08,steel,8)
}
export function drain(m:Batch,g:Pick<Ground,'at'>,x:number,z:number,a:number,doubled:boolean){
  const line=(u:number,v:number,width:number,depth:number,color:number,y:number)=>{
    const corner=(i:number,j:number):V=>{
      const [px,pz]=local(x,z,a,u+i*width/2,v+j*depth/2)
      return [px,g.at(px,pz)+y,pz]
    }
    m.quad(corner(-1,1),corner(1,1),corner(1,-1),corner(-1,-1),color,STEEL)
  }
  const w=doubled?1.162:.613
  line(0,0,w+.043,.532,steel,.018)
  line(0,0,w,.479,black,.022)
  const n=doubled?21:11
  for(let i=1;i<n;i++)line(w*(i/n-.5),0,.023,.486,0x68675e,.029)
  line(0,0,w,.039,0x646257,.032)
}
const ringStops=new Set(['1123','2515','2516','2530','2518','2519'])
function busStop(m:Batch,site:CampusProps,label?:string){
  const {poster}=site.gfx
  const campus=label==='FedBus',color=campus?black:grt
  m.box(0,2.458,0,.378,.884,.076,color)
  for(const yaw of [0,pi])m.frame(0,0,0,yaw,()=>{
    const cap=(i:number):V=>[.189*Math.cos(pi*i/12),2.899+.189*Math.sin(pi*i/12),.038]
    for(let j=0;j<12;j++)m.tri([0,2.899,.038],cap(j),cap(j+1),color)
    // White bus pictogram at the rounded head of the two-sided sign.
    m.face(0,2.891,.043,.202,.153,white)
    m.face(0,2.91,.048,.17,.076,color)
    for(const s of [-1,1]){
      m.face(s*.081,2.812,.045,.033,.047,white)
      m.face(s*.072,2.84,.049,.029,.019,color)
    }
    const name=campus?'FedBus':label&&ringStops.has(label)?'30':'GRT'
    m.face(0,2.488,.043,.34,.566,white)
    poster.sign(m,name,0,2.607,.047,.299,campus?.111:.199,0,white,color)
    if(!campus&&label)poster.sign(m,label,0,2.313,.047,.281,.092,0,white,color)
    poster.sign(m,campus?'WUSA':'GRT',0,2.111,.043,.234,.086,0,color,white)
  })
}
function sign(m:Batch,site:CampusProps,kind:string,label?:string){
  const gfx=site.gfx
  m.post(0,-.096,0,2.876,.034,metal,6)
  if(kind==='stop')return
  if(kind==='bus'){
    busStop(m,site,label)
  }else if(kind==='keep'){
    m.box(0,2.287,0,.608,.879,.059,pewter,STEEL)
    m.face(0,2.287,.033,.573,.857,white)
    m.face(-.161,2.433,.039,.091,.371,black)
    m.face(-.161,2.227,.039,.224,.13,black)
    m.tube([-.047,2,.047],[.18,2.527,.047],.042,.042,black,5)
    m.tri([.055,2.477,.064],[.221,2.396,.064],[.209,2.637,.064],black)
    m.box(0,1.239,.045,.322,.866,.044,0xf3ba29)
    for(let i=-1;i<=1;i++){
      const h=1.241+i*.234
      m.quad([-.161,h+.022,.071],[.161,h-.178,.071],[.161,h-.067,.071],[-.161,h+.134,.071],black)
    }
  }else if(kind==='speed'){
    m.box(0,2.369,0,.594,.81,.063,steel)
    m.face(0,2.369,.035,.556,.775,white)
    gfx.poster.sign(m,'MAXIMUM',0,2.64,.039,.514,.103,0,white,black)
    gfx.poster.sign(m,label||'50',0,2.316,.04,.484,.399,0,white,black)
  }else if(kind==='street'){
    const w=clamp((label||'').length*.091,1.044,2.289)
    m.box(0,2.731,0,w+.028,.31,.058,metal)
    for(const s of [-1,1])gfx.poster.sign(m,label||'',0,2.731,s*.034,w,.286,s<0?pi:0,0x236c4d,white)
  }
}

// Survey offsets in terminal metres. The double bars face opposing
// lanes. The west kerbs flare into Ring Road before the ladder crossing.
export function plazaMarkings(m:Batch,g:Ground){
  const at=busway.world
  // The Ring Road ladder is drawn with the other three station walks.
  // Stay below the steel heads and flangeways, then climb the
  // terminal grade to the existing east stop line.
  const point=(u:number,d:number):V=>{
    const v=11.36+.148*clamp((u+53.12)/17.12,0,1)+d
    const [x,z]=at(u,v)
    const y=u>=-36?entryGrade(u,v)+.034:
      lerp(g.at(x,z)+.014,crossingGrade(v)+.008,clamp((u+51)/2,0,1))
    return [x,y,z]
  }
  for(const [l,r] of [[-53.12,-36],[-36,stopLineEnd]]){
    const n=Math.ceil((r-l)/.35)
    for(let j=0;j<n;j++){
      const a=lerp(l,r,j/n),b=lerp(l,r,(j+1)/n)
      m.quad(point(a,.066),point(b,.066),point(b,-.066),point(a,-.066),0xe2b951)
    }
  }
}

export const westBars:Paint[]=[-53.12,-52.48].map(u=>({
  kind:'white',w:.164,p:[busway.world(u,11.36),busway.world(u,14.86)]
}))

export function southWalk(m:Batch,g:Ground){
  const offsets=[southEdge,southEdge+.12,southEdge+.27,15.5,16.4,southBack-1.206,17.81,southBack]
  const row=(u:number)=>offsets.map((v):V=>{
    const [x,z]=busway.world(u,v)
    return [x,g.at(x,z)+southRise(u,v),z]
  })
  let prev=row(southStart)
  const n=Math.ceil((returnStart-southStart)/.4)
  for(let i=1;i<=n;i++){
    const q=row(lerp(southStart,returnStart,i/n))
    for(let j=1;j<q.length;j++)
      m.quad(prev[j],q[j],q[j-1],prev[j-1],j<=2?0xbdb9ae:0xc8c6c0,j<=2?STONE:168)
    prev=q
  }
}

// Dunbar South at Erb, spring 2026 orthophoto. Register the 15 m
// centreline to the back of the existing stop bar in the model.
export const dunbarLine:Paint={kind:'yellow',w:.12,p:[[905.99,908.09],[913.76,920.92]]}

// Waterloo spring 2026, with summer 2025 visible under the truck.
// Leave the crossing clear and round the bends within the mapped asphalt.
export const laurelLines:Paint[]=[
  {kind:'yellow',w:.12,p:[[-962.8,-737.76],[-929.8,-725.78]]},
  {kind:'yellow',w:.12,p:[
    [-970.55,-734.34],[-972.75,-730.03],[-973.41,-729.04],[-974.16,-728.03],
    [-978.29,-723.53],[-979.29,-722.54],[-980.59,-721.6],[-987.21,-717.09],
    [-988.65,-716.2],[-990.24,-715.5],[-998.25,-712.3],[-1000.03,-711.5],
    [-1001.49,-710.5],[-1011.95,-702.94],[-1013.38,-701.54],[-1014.52,-699.97],
    [-1023.26,-683.14],[-1024.34,-681.44],[-1025.51,-680.08],[-1031.22,-674.43],
    [-1032.74,-672.99],[-1041.39,-666.76],[-1043.04,-665.46],[-1053.62,-653.99],
    [-1055.13,-652.29],[-1056.32,-650.66],[-1057.59,-649.12],[-1060.18,-646.05],
  ]},
]

// Keep survey replacements, cuts, tapers and flush heights identical for
// terrain, support and the original standalone street batch.
export function streetCurbs(lines:Ring[],add:(line:Ring,level:number,id:string)=>void,extras=true){
  if(extras){
    for(const [name,lines,level] of [['lot',lotKerbs,1],['lot-drop',lotFlush,0],['drive',driverKerbs,1],['drive-drop',driveFlush,0]] as const)
      lines.forEach((line,i)=>add(line.map(p=>lotAt(...p)),level,name+'-'+i))
    add(lakeCurb,1,'lake')
    for(const [i,line] of [cornerDrop,roslinDrop,pommelDrop,dropped,westDrop].entries())add(line,0,'drop-'+i)
  }
  for(const [i,line] of lines.entries()){
    let split=0
    const emit=(p:Ring,level=1)=>add(p,level,i+"-"+split++)
    const cuts=clayfieldCurbs(line)
    if(cuts){
      if(cuts.turn)emit([...cuts.before,cuts.first[1]],0)
      else{
        emit(cuts.before)
        emit(cuts.first,0)
      }
      emit(cuts.middle)
      emit(cuts.last,0)
      emit(cuts.after)
      continue
    }
    const entrance=drivewayCurb(line)??oldPostEntrance(line)??amosEntrance(line)??coleridgeLanding(line)??brickerEntrance(line)
    if(entrance){
      if(entrance.before.length)emit(entrance.before)
      emit(entrance.flush,0)
      emit(entrance.after)
      continue
    }
    const east=pommelEastLanding(line)
    if(east){emit(east.south);emit(east.flush,0);emit(east.north);continue}
    const fountain=fountainLanding(line)
    if(fountain){
      if(fountain.raised)emit(fountain.raised)
      emit(fountain.flush,0)
      continue
    }
    const landing=princessLanding(line)
    if(landing){emit(landing.raised);emit(landing.flush,0);continue}
    const corner=universityCurb(line)??southeastCurb(line)??roslinCurb(line)??pommelCurb(line)??dietzCurb(line)
    if(corner?.length===0)continue
    if(corner){emit(corner);continue}
    if(replaces(line))continue
    const own=joined(line)
    if(own){
      emit(own.map(p=>lotAt(...p)));continue
    }
    const [u,v]=busway.uv(...line[0])
    const plaza=plazaCurbs(line)
    if(plaza){for(const part of plaza)emit(part)}
    else if(Math.hypot(u-240.76,v-6.46)<.1)emit(line.slice(0,-2))
    else if(Math.hypot(u-202.03,v-14.25)<.1)emit(line.slice(4))
    else emit(line)
  }
  add([[-23.78,-9.01],[-24.2,-8.62],[-26.24,-7.82],[-26.48,-7.62],[-26.57,-7.32],
    [-26.57,-3.55],[-26.53,-3.34],[-26.41,-3.17],[-26.18,-3.06],[-24.12,-3.06]]
    .map(([u,v])=>busway.world(u,v)),1,"busway")
}

export function furnish(site:CampusProps,glass:Batch){
  const plan=site.plan.data.streetPlan
  if(!plan)return
  const ground=site.plan.terrain,physics=site.physics
  // The surveyed platform approach replaces the automatic road-edge
  // estimate and stop bar at the crossing by the ION tracks.
  site.add(...busway.world(-48,11),m=>plazaMarkings(m,ground))
  for(const bar of stationPaint)marking(site,bar)
  for(const original of plan.paint){
    if(replacedStationPaint(original))continue
    const adjusted=universityPaint(original)
    if(!adjusted)continue
    const item=separatorPaint(fountainPaint(adjusted))
    if(!item)continue
    const crossing=princessBike(item)
    if(crossing){
      for(const part of crossing)marking(site,part)
      continue
    }
    const [u,v]=busway.uv(...item.p[0])
    if(item.kind==='white'&&(Math.hypot(u+29.81,v-10.28)<.1||Math.hypot(u+66.72,v-10.27)<.1))continue
    if(item.kind==='worn'&&u> -66.6&&u< -66.3&&v>13&&v<18.2)continue
    for(const p of repaint(item.p))marking(site,p===item.p?item:{...item,p})
  }
  for(const bar of westBars)marking(site,bar)
  site.add(...busway.world(-21,16),m=>southWalk(m,ground))
  for(const bar of princessCrossing)marking(site,bar)
  for(const bar of southBox)marking(site,bar)
  albertSeparator(site)
  tathamLot(site,curb)
  curb(site,lakeCurb)
  curb(site,cornerDrop,0)
  for(const bar of cornerBars)marking(site,bar)
  for(const line of laurelLines)marking(site,line)
  marking(site,dunbarLine)
  marking(site,{p:connectorStripe,w:.12,kind:'yellow'})
  tathamDrive(site,curb)
  curb(site,roslinDrop,0)
  curb(site,pommelDrop,0)
  curb(site,dropped,0)
  curb(site,westDrop,0)
  for(const crossing of clayfield)for(const bar of crossing.bars)marking(site,bar)
  if(!ground.surfaces?.ring)streetCurbs(plan.curbs,(line,level)=>curb(site,line,level),false)
  for(const [x,z] of leftArrows)site.add(x,z,m=>stencil(m,ground,x,z,2.2469,'left'))
  for(const [x,z,a,kind] of plan.symbols){
    if(x===857.18&&z===-397.7&&kind==='bike')site.add(852.98,-397.58,m=>stencil(m,ground,852.98,-397.58,a,'cycleBox'))
    else site.add(x,z,m=>stencil(m,ground,x,z,a,kind))
  }
  for(const signal of plan.signals){
    const [x,z]=signal.p
    trafficSignal(site,x===-1274.83&&z===-59.07?{...signal,p:[-1268.35,-55.35]}:signal,headSlot(signal))
  }
  const grid=distribution(plan)
  for(const line of grid.spans)wires(site,line)
  const survey=site.survey
  for(const [row,post] of universityDrain(plan.posts).entries()){
    const fixed=post[3]==='drain'||post[3]==='hydrant'
    // Map pages publish both of these families in the running game.
    if(fixed&&site.streamed)continue
    const [,,a,kind,label]=post,[x,z]=pommelPost(post[0],post[1])??(kind==='stop'?dietzStop(post[0],post[1])??signAt(post[0],post[1]):post)
    const y=(fixed&&survey?survey.ground:ground).at(x,z)
    const id=row<plan.posts.length?'posts:'+row:'university-west-drain'
    if(kind==='drain'){
      survey?.place({id,post,p:[x,y,z]})
      site.add(x,z,m=>drain(m,ground,x,z,a,label==='double'))
      continue
    }
    const blocked=site.plan.at(x,z)?'building':site.plan.nearEntrance(x,z,.65)?'entrance':physics.wet(x,z)?'water':undefined
    if(fixed)survey?.place({id,post,p:[x,y,z],blocked})
    if(blocked)continue
    if(lotFixture(site,post,y))continue
    if(kind==='shelter'){
      shelter(site,glass,x,y,z,a,label);continue
    }
    const tall=['power','utility','single','double'].includes(kind)
    const fire=kind==='hydrant'
    // Keep these sources in the permanent plan, once per actual head.
    // Mesh cells below can be loaded and unloaded repeatedly on a walk.
    if(tall){
      const pool=(side:number)=>{
        const [u,v]=local(x,z,a-pi/2,side*(reach+.157),0)
        site.gfx.air?.add(u,y+armHeight(kind)+.973,v,19.6,.89,true)
      }
      if(kind!=='utility')pool(-1)
      if(kind==='double'||label==='paired')pool(1)
    }
    physics.outdoor.circle(x,z,tall?.174:fire?.175:.054,y-.15,tall?7.4:fire?.922:2.921)
    if(kind==='stop')site.stopFaces.push(new Matrix4().makeRotationY(a-pi/2).setPosition(x,y,z))
    site.add(x,z,m=>m.frame(x,y,z,a-pi/2,()=>{
      if(tall)lamp(m,kind,grid.at(x,z),label==='paired')
      else if(fire)hydrant(m,bonnet(label))
      else sign(m,site,kind,label)
    }))
  }
}

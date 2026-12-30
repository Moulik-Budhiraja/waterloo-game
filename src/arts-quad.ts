import {cap as markCap} from './things/ledge-grab-and-mantle/caps.ts'
import {board} from './things/sit-anywhere/bench.ts'
import {planting} from './west-gardens.ts'
import {clippedShrubs} from './park-planting.ts'
import type {CampusProps} from './site.ts'
import type {Group} from 'three'
import type {Activity} from './actions.ts'
import {distSq,inRing,local,segments,type Pt,type Ring} from './geo.ts'
import {Batch,PLASTER,STEEL,WOOD} from './mesh.ts'
import type {Physics} from './physics.ts'
import {porterPoint as world,porterLocal,porterYaw as a,porterGrade} from './porter-plan.ts'

// Follow the base of the letters in the library survey frame. The
// north and south ends are at different distances from the walk.
export const pride={p:[19.033,47.87] as Pt,a:-.3033,w:2.062,d:22.739}
// The tables and benches beside the painted path belong to the quad, though
// the Tatham Centre is the nearest building.
export function onPride(x:number,z:number){
  const [p,q]=porterLocal(x,z),[u,v]=local(0,0,-pride.a,p-pride.p[0],q-pride.p[1])
  return u>-6.7&&u<7.2&&v>-11.2&&v<24
}
export const plinth={x:52.426,z:49.72,y:porterGrade-.873,w:8.058,d:.428,yaw:Math.atan2(7.905,-1.571)}
export const artsLawn:Ring=[[47.74,39.11],[52.176,40.45],[55.819,60.047],[51.859,59.443],[42.853,54.896]]
// Piers along the main walk in the city's spring 2026 orthophoto. The
// saucer and the twin shades nearby are in campus-lamps.
export const artsLamps:Pt[]=[[52.211,43.23],[54.476,55.42],[49.815,30.841],[47.442,18.476]]
export const artsWalls:[number,number,number,number,number][]=[
  [36.089,34.39,51.326,34.205,.79],
  [22.019,34.349,28.694,34.339,.76],
  [47.847,38.966,42.367,55.266,1.316],
  [42.367,55.041,51.621,59.797,1.213],
  [30.162,53.705,42.393,59.94,.676]
]
export const corners:Ring[]=[
  [[47.603,37.998],[51.909,37.969],[52.271,40.731],[51.184,41.579],[47.119,39.827]],
  [[51.183,59.433],[55.774,59.371],[56.619,63.114],[53.97,63.055],[50.491,61.129]]
]
const arrow:Ring[]=[
  [[48.089,38.568],[51.327,38.535],[50.342,40.934]],
  [[52.005,60.027],[55.31,59.995],[54.328,62.434]]
]
const cap=0xe2ded1,cement=0xccc7b9,wood=0x938577
export function quadSign(m:Batch,phy:Physics,sign:Group,parent:Group){
  const {x:u,z:v,y,yaw,w,d}=plinth
  const [x,z]=world(u,v),r=a+yaw
  sign.position.set(x,y,z);sign.rotation.y=r
  parent.add(sign)
  m.frame(x,y,z,r,()=>{
    m.box(0,-.404,0,w,.801,d,cement,PLASTER)
    m.box(0,-.012,0,w+.012,.024,d+.009,cap,PLASTER)
    m.box(0,.028,0,7.884,.056,.225,0x333331,STEEL)
    const support=1.017
    m.box(-1.284,support,0,5.472,.03,.058,0x131515,STEEL)
    for(let j=0;j<7;j++)m.post(-3.687+j*.79,support-.091,-.023,.108,.009,0x151617,5)
    for(let j=1;j<5;j++){
      const k=-w*.5+w*j/5
      m.box(k,-.358,d*.5,.004,.712,.008,0x928e84)
      m.box(k,-.358,-d*.5,.004,.712,.008,0x928e84)
    }
  })
  phy.outdoor.box(x,z,w,d,r,y-.81,2.71)
}
export function quadWalls(m:Batch,phy:Physics,site?:Activity){
  for(const [i,[x,z,u,v,d]] of artsWalls.entries()){
    const X=(x+u)/2,Z=(z+v)/2,w=Math.hypot(x-u,z-v),r=Math.atan2(z-v,u-x)+a
    const [p,q]=world(X,Z)
    const h=porterGrade-(i===0?.662:i===1?.681:i>=3?.786:.721)
    const n=i===0?2:i===1?1:Math.max(1,Math.round(w/4.02))
    m.frame(p,h,q,r,()=>{
      for(let j=0;j<n;j++){
        const pitch=w/n,c=pitch*(j+.5)-w*.5
        if(i<2){
          const plank=pitch*.681
          m.box(c,-.523,0,pitch-.009,.497,d,cement,PLASTER)
          for(const s of [-1,1])m.box(c+s*(pitch+plank)*.25,-.143,0,(pitch-plank)*.5-.008,.281,d,cap,PLASTER)
          for(let i=0;i<6;i++)m.box(c,-.036,(i-2.5)*d/6,plank,.061,d/6-.007,wood,WOOD)
          for(let j=0;j<3;j++)m.box(c,-.092-j*.078,.017,plank,.073,d-.066,wood,WOOD)
          for(let j=0;j<=6;j++)m.box(c+plank*(j/6-.5),-.174,d*.5-.012,.02,.271,.015,0x756e65,STEEL)
        }else{
          m.box(c,-.464,0,pitch-.008,.895,d,cement,PLASTER)
          m.box(c,-.031,0,pitch-.008,.065,d+.01,cap,PLASTER)
        }
        for(let t=0;t<Math.floor(pitch/1.215);t++){
          const b=(t-(Math.floor(pitch/1.215)-1)/2)*1.215
          const [px,pz]=local(p,q,r,c+b,0)
          const seat=site?.seat(px,h-.437,pz,r)
          if(seat&&i<2&&Math.abs(b)+.12<=pitch*.681/2)board(seat,d,h-.036+.061/2)
        }
      }
    })
    const walls=phy.outdoor.box(p,q,w,d,r,h-.997,1.015,false)
    if(i>=2)markCap(walls,{x:p,z:q,w:w-.008,d:d+.01,a:r,top:h+.0015},'wall')
  }
  for(const [i,verts] of corners.entries()){
    const h=porterGrade-(i?.989:.635)
    const y=verts.map(([x,z])=>world(x,z))
    m.slab(y,h,cap,PLASTER)
    for(const [p,q] of segments(y,true)){
      m.quad([p[0],h-.91,p[1]],[p[0],h,p[1]],[q[0],h,q[1]],[q[0],h-.91,q[1]],cement,PLASTER)
      phy.outdoor.line(p,q,.025,h-.918,h+.014,false)
    }
    m.slab(arrow[i].map(([x,z])=>world(x,z)),h+.006,0xf3ca24)
    const [px,pz]=world(...verts[i?2:1])
    const [cx,cz]=world(...verts[i?1:2])
    site?.seat((px+cx)*.5,h-.437,(pz+cz)*.5,a+1.768)
  }
}

// The three masts remain in the terrace. Their common datum comes from
// the unobstructed curb at the west edge of the patio.
export const shades:Pt[]=[[38.194,49.154],[41.797,43.206],[35.088,44.167]]
const chairs:[number,number,number][]=[
  [36.396,51.73,-.645],[36.843,46.742,-.03],[34.763,40.995,-.53],
  [39.668,48.606,.052],[40.632,42.632,.162],[43.46,39.843,-.831]
]
// Three loungers round each table, left out where a mast stands.
export const loungers=chairs.flatMap(([u,v,r],table)=>[0,1,2].flatMap(i=>{
  const angle=r+i*Math.PI*2/3+a,[x,z]=local(...world(u,v),angle,0,-1.046)
  if(shades.some(([p,q])=>{const [cx,cz]=world(p,q);return Math.hypot(cx-x,cz-z)<.652}))return []
  return [{table,x,z,angle}]
}))
function lounger(m:Batch){
  const plank=0xf2e6ca,edge=0xe4d6b9,leg=0xc1ad91
  for(const s of [-1,1]){
    const x=s*.29
    m.box(x,.292,.208,.056,.589,.109,edge,WOOD)
    m.box(x,.579,.053,.133,.05,.773,plank,WOOD)
    m.tube([x,.043,-.452],[x,.425,.292],.069,.065,leg,4,WOOD)
    m.tube([x,.235,-.414],[x,.599,-.241],.043,.05,edge,4,WOOD)
    m.box(x,.43,-.006,.068,.118,.519,edge,WOOD)
  }
  for(let i=-3;i<=3;i++){
    const x=i*.083
    const y=.959-.0084*i*i
    m.box(x,.438,0,.078,.042,.581,plank,WOOD)
    const d=-.235-.55*(y-.449)
    const p=x*1.232
    m.quad([x-.038,.431,-.244],[x+.038,.431,-.244],[p+.046,y,d],[p-.046,y,d],plank,WOOD)
    m.quad([x+.038,.431,-.254],[x-.038,.431,-.254],[p-.046,y,d-.01],[p+.046,y,d-.01],edge,WOOD)
    m.tube([p-.043,y,d-.004],[p+.043,y,d-.004],.011,.011,plank,4,WOOD)
  }
  m.box(0,.69,-.406,.748,.076,.053,edge,WOOD)
}
export function artsPatio(m:Batch,phy:Physics,site?:Activity){
  for(const [i,[u,v]] of shades.entries()){
    const [x,z]=world(u,v),y=phy.plan.terrain.at(x,z)
    const top=[3.61,3.719,3.801][i]
    m.frame(x,y,z,a-.318,()=>{
      m.post(0,-.053,0,.092,.273,0x363739,10)
      m.post(0,.028,0,top,.077,0x312d29,10,.046,STEEL)
      m.post(0,top,.0,.068,.088,0x886326,8)
      const point=(j:number):[number,number,number]=>[3.09*Math.cos((j+.5)*Math.PI/2),2.802,3.09*Math.sin((j+.5)*Math.PI/2)]
      const peak:[number,number,number]=[0,top,0]
      for(let j=0;j<4;j++){
        const p=point(j),q=point(j+1)
        m.tri(p,peak,q,j%2?0xffcc20:0xffcf27)
        m.tri(peak,p,q,0xf9c321)
        m.tube([0,top-.079,0],p,.033,.018,0xdd9f17,5)
        m.tube([0,2.22,0],[p[0]*.41,top-.416,p[2]*.41],.024,.017,0x604d35,5,STEEL)
        m.tube(p,q,.022,.022,0xeab324,5)
      }
    })
    phy.outdoor.circle(x,z,.136,y-.181,3.736)
  }
  for(const [table,[u,v]] of chairs.entries()){
    const [x,z]=world(u,v)
    const h=phy.plan.terrain.at(x,z)
    m.post(x,h-.038,z,.586,.075,0x3d4549,8,.051,STEEL)
    m.post(x,h+.532,z,.053,.491,0xe7dfc9,16,.491,WOOD)
    phy.outdoor.circle(x,z,.426,h-.055,.682,false)
    for(const {x:X,z:Z,angle} of loungers.filter(q=>q.table===table)){
      const y=phy.plan.terrain.at(X,Z)
      m.frame(X,y,Z,angle,()=>lounger(m))
      phy.outdoor.box(X,Z,.673,.68,angle,y-.065,1.032,false)
      site?.seat(X,y,Z,angle)
    }
  }
}


// Shrub beds flanking the Pride path. The benches and tables between them
// are in arts-furniture.ts. Two beds follow the path's own axes, u across
// and v along, and step back around the court and the benches on the walk.
const plot=(u:number,v:number)=>local(...pride.p,pride.a,u,v)
// Outline of the concrete in the smaller court across the walk from the head of
// the path, as u, v. The beds cover its two ends. Read from the spring 2026
// aerial against the painted path, so it lines up with the court above.
export const northCourt:Pt[]=[[-1.64,-10.32],[5.66,-12.65],[4.81,-3.62],[-1.7,-4.72]]
export const beds:Ring[]=[
  [[32.19,55.81],[42.91,61.219],[42.314,62.966],[31.785,59.997]],
  [plot(-6.7,-1.1),plot(-2.7,-.5),plot(-2.7,3.2),plot(-3.75,3.25),plot(-3.75,18.3),plot(-4.9,18.1)],
  // The court north of the walk, see northCourt. West bed, then the east
  // bed in two parts.
  [plot(-7.33,-8.07),plot(-1.64,-10.32),plot(-1.7,-4.72),plot(-7.28,-5.87)],
  [plot(1.35,-11.37),plot(5.66,-12.65),plot(5.69,-9.15),plot(1.32,-9)],
  [plot(3.72,-9.1),plot(4.95,-9.17),plot(4.81,-3.62),plot(3.48,-3.94)],
  [plot(4.4,.6),plot(6.1,.8),plot(6.17,5.2),plot(4.9,5.2),plot(4.9,12.9),plot(6.24,12.9),plot(6.27,14.8),plot(4.9,14.8),plot(4.9,17.5),plot(4.4,17.5)],
  [[2.846,64.373],[6.035,65.607],[9.806,67.514],[8.62,70.33],[2.795,70.163]],
  [[37.091,30.527],[47.478,30.236],[48.527,33.733],[36.344,33.905]]
]
// Four young trees stand in each long bed and one in the north court, at the crown centres in the summer
// 2025 aerial, u and v as above. Height is estimated from their shadows
// against the hedge. tools/arts-quad.mjs adds them to the campus trees.
export const courtTrees:Pt[]=[[-4.35,.6],[-4.3,6.4],[-4.3,11.8],[-4.3,17.3],[4.75,2.1],[4.65,7.7],[4.65,13.3],[4.65,17.3],[4.68,-5.31]]
export const treeSize={h:4.3,spread:.21}
// The clipped hedge on the bike rack side, from u to u along v.
export const hedge={u:-4.5,from:-.5,to:17.9,h:1}
// Black power posts between the tables, u and v as above. Their bases were
// read from the shadows in the spring 2025 and 2026 aerials. The height and
// width are scaled from the tables in the furniture maker's photographs.
export const posts:Pt[]=[[-2.99,9.97],[3.29,9.02]]
export const post={w:.205,h:1.07}
export function prideCourt(site:CampusProps){
  const {physics:phy,plan}=site
  const [U,V]=world(54.798,63.917),H=plan.terrain.at(U,V)
  phy.outdoor.box(U,V,1.607,.626,a-1.12,H-.1,1.29)
  site.add(U,V,m=>m.frame(U,H,V,a-1.12,()=>{
    m.box(0,0,0,1.631,.117,.629,0x323439,STEEL)
    for(let i=0;i<3;i++){
      const x=(i-1)*.536
      m.box(x,.574,0,.531,1.058,.604,0xd1d3ce,STEEL)
      m.box(x,1.116,.116,.529,.024,.37,0x414141,STEEL)
      m.box(x,1.205,-.151,.527,.183,.294,0xd7d7d2,STEEL)
      m.box(x,1.016,.307,.422,.122,.018,[0x23825e,0x287eae,0x454445][i],STEEL)
      m.box(x,1.197,-.004,.34,.115,.007,0x282d32)
    }
  }))
  for(const [u,v] of posts){
    const [x,z]=world(...plot(u,v)),{w,h}=post
    const around=[-1,1].flatMap(i=>[-1,1].map(j=>plan.terrain.at(...local(x,z,a+pride.a,i*w/2,j*w/2))))
    const low=Math.min(...around),y=Math.max(...around)
    site.add(x,z,m=>m.frame(x,y,z,a+pride.a,()=>{
      const black=0x17181a,slot=h-.115
      m.box(0,(slot+low-y-.02)/2,0,w,slot-low+y+.02,w,black)
      m.box(0,slot+.004,0,w-.012,.008,w-.012,0xe9dcb4)
      m.box(0,(slot+.008+h)/2,0,w,h-slot-.008,w,black)
      // Socket cover on the side that faces the path.
      m.box(-Math.sign(u)*w/2,h-.34,0,.006,.1,.1,0x2b2d2f)
    }))
    phy.outdoor.box(x,z,w,w,a+pride.a,low-.1,h+.1,false)
  }
  for(const [i,p] of beds.entries())if(i<1||i>5)planting(site,p.map(([x,z])=>world(x,z)),6.13)
  // The two long beds hold a clipped hedge and low shrubs, not flowers.
  const shrubs:[Pt,number,number][]=[],at=(u:number,v:number)=>world(...plot(u,v))
  for(let v=hedge.from;v<=hedge.to;v+=.46)for(const s of [-1,1])shrubs.push([at(hedge.u+s*.26,v+s*.1),hedge.h,.5])
  for(const u of [-3.7,-3.1])for(const v of [.1,.9,1.7,2.5])shrubs.push([at(u,v),.62,.5])
  for(let i=0;i<30;i++){
    const v=.9+i*.56
    if(courtTrees.some(t=>t[0]>0&&Math.abs(t[1]-v)<.25))continue
    shrubs.push([at(v<5||v>12.9&&v<14.8?4.95+.35*(i%2):4.65,v),.46+.07*(i%3),.34])
  }
  // Yellow-green new growth, as in the university's photograph.
  clippedShrubs(site,at(0,9),shrubs,[0x9db548,0xb3c455,0x88a540,0xc0c95c])
  // The hedge is wider in the north court, with low plants on both sides.
  const north:[Pt,number,number][]=[]
  for(let i=0;i<10;i++)for(const s of [-1,0,1]){
    const t=i/9
    north.push([at(-3.3-.25*t+s*.5,-9.1+t*3.3+(s?0:.2)-s*.14),hedge.h,.5])
  }
  for(const j of [2,3,4])for(let u=-7;u<5.6;u+=.52)for(let v=-12.4;v<-3.7;v+=.52){
    const p=plot(u+.13*Math.sin(v*7),v+.13*Math.sin(u*5))
    if(!inRing(...p,beds[j])||[...segments(beds[j],true)].some(([a,b])=>distSq(...p,a,b)<.3**2))continue
    if(j===2&&u>-4.5&&u<-2.2||Math.hypot(u-4.68,v+5.31)<.4)continue
    north.push([world(...p),.3+.07*(Math.round(u*9-v*5)&3),.3])
  }
  clippedShrubs(site,at(0,-8),north,[0x9db548,0xb3c455,0x88a540,0xc0c95c])
  {
    const p=at(-3.3,-9.3),q=at(-3.55,-5.6),y=plan.terrain.at(...p)
    phy.outdoor.line(p,q,.8,y-.3,y+hedge.h,false)
  }
  for(let v=hedge.from;v<hedge.to;v+=2.3){
    const p=at(hedge.u,v),q=at(hedge.u,Math.min(hedge.to,v+2.3)),y=plan.terrain.at(...p)
    phy.outdoor.line(p,q,.42,y-.3,y+hedge.h,false)
  }
}

// Concrete wedge seat where the walks divide north of the lawn, with boards
// inlaid along both walks. Corners were read from the spring 2026 aerial.
// The height is inferred from its two matching neighbours on the lawn.
const wedge:Ring=[[21.94,18.6],[23.36,18.13],[26.15,21.37],[24.15,23.89],[22.6,23.53]]
const wedgeBoards:Ring[]=[[[22.14,20.03],[22.72,19.74],[23.12,22.19],[22.6,22.36]],[[23.77,19.33],[24.17,19.14],[25.83,21.19],[25.1,21.31]]]
const wedgePaint:Ring=[[22.75,19.74],[23.73,19.36],[25.06,21.31],[23.17,22.11]]
export function wedgeSeat(site:CampusProps){
  const {physics:phy,plan}=site
  const h=Math.max(...wedge.map(p=>plan.terrain.at(...p)))+.455,c:Pt=[23.7,21]
  const low=Math.min(...wedge.map(p=>plan.terrain.at(...p)))-.12
  site.add(...c,m=>{
    m.slab(wedge,h,cap,PLASTER)
    m.slab(wedgePaint,h+.006,0xf3ca24)
    for(const [p,q] of segments(wedge,true))m.quad([p[0],low,p[1]],[p[0],h,p[1]],[q[0],h,q[1]],[q[0],low,q[1]],cement,PLASTER)
    for(const [a,b,e,f] of wedgeBoards)for(let i=0;i<6;i++){
      // Boards run along the walk side of the inlay.
      const at=(p:Pt,q:Pt,t:number):Pt=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
      const s=(i+.06)/6,t=(i+.94)/6
      m.slab([at(a,b,s),at(a,b,t),at(f,e,t),at(f,e,s)],h+.013,i%2?0x7d746a:0x877e73,WOOD,[],false,Math.atan2(f[0]-a[0],f[1]-a[1])-Math.PI/2)
    }
  })
  for(const [p,q] of segments(wedge,true))phy.outdoor.line(p,q,.025,low,h+.014,false)
  // Sit near the outer edge, looking over the adjoining walk.
  for(const [a,b] of [[wedgeBoards[0][0],wedgeBoards[0][3]],[wedgeBoards[1][1],wedgeBoards[1][2]]] as [Pt,Pt][])for(const t of [.27,.73]){
    const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,dx=b[1]-a[1],dz=a[0]-b[0],l=Math.hypot(dx,dz)
    const s=Math.sign(dx*(x-c[0])+dz*(z-c[1]))/l
    site.seat(x-dx*s*.16,h-.457,z-dz*s*.16,Math.atan2(dx*s,dz*s))
  }
}

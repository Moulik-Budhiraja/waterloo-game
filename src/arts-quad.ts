import {planting} from './west-gardens.ts'
import type {CampusProps} from './site.ts'
import type {Group} from 'three'
import type {Activity} from './actions.ts'
import {local,segments,type Pt,type Ring} from './geo.ts'
import {Batch,PLASTER,STEEL,WOOD} from './mesh.ts'
import type {Physics} from './physics.ts'
import {porterPoint as world,porterYaw as a,porterGrade} from './porter-plan.ts'

// Follow the base of the letters in the library survey frame. The
// north and south ends are at different distances from the walk.
export const pride={p:[19.033,47.87] as Pt,a:-.3033,w:2.062,d:22.739}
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
          site?.seat(px,h-.437,pz,r)
        }
      }
    })
    phy.outdoor.box(p,q,w,d,r,h-.997,1.015,false)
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
  for(const [u,v,r] of chairs){
    const [x,z]=world(u,v)
    const h=phy.plan.terrain.at(x,z)
    m.post(x,h-.038,z,.586,.075,0x3d4549,8,.051,STEEL)
    m.post(x,h+.532,z,.053,.491,0xe7dfc9,16,.491,WOOD)
    phy.outdoor.circle(x,z,.426,h-.055,.682,false)
    for(let i=0;i<3;i++){
      const angle=r+i*Math.PI*2/3+a
      const [X,Z]=local(x,z,angle,0,-1.046)
      if(shades.some(([p,q])=>{const [cx,cz]=world(p,q);return Math.hypot(cx-X,cz-Z)<.652}))continue
      const y=phy.plan.terrain.at(X,Z)
      m.frame(X,y,Z,angle,()=>lounger(m))
      phy.outdoor.box(X,Z,.673,.68,angle,y-.065,1.032,false)
      site?.seat(X,y,Z,angle)
    }
  }
}


// Furniture and shrub beds flanking the Pride path. Its right vector,
// tables and painted bands all use the same axes.
export const beds:Ring[]=[
  [[32.19,55.81],[42.91,61.219],[42.314,62.966],[31.785,59.997]],
  [[12.962,44.819],[16.609,46.546],[11.123,64.617],[8.89,63.71]],
  [[13.671,39.865],[18.763,39.808],[17.131,43.691],[12.593,41.606]],
  [[20.406,39.669],[25.068,39.665],[23.917,41.893],[20.039,40.823]],
  [[21.819,41.928],[23.331,42.439],[22.36,45.827],[21.082,44.884]],
  [[23.034,49.791],[24.628,50.411],[19.824,66.544],[18.763,66.16]],
  [[2.846,64.373],[6.035,65.607],[9.806,67.514],[8.62,70.33],[2.795,70.163]],
  [[37.091,30.527],[47.478,30.236],[48.527,33.733],[36.344,33.905]]
]
const timber=0xb2a790,baseColour=0xf6cb0b
function picnic(m:Batch,d:number,table:boolean){
  const n=table?6:4,h=table?.803:.46
  for(let i=0;i<n;i++)m.box(0,h-.026,.1*(i-(n-1)/2),d,.046,.093,i%2?timber:0xc6bba4,WOOD)
  for(const s of [-1,1]){
    const x=s*(d/2-.292)
    const wd=.05*n
    for(const v of [-1,1]){
      const k=wd*v
      m.quad([x-.123,-.066,k*.61],[x+.123,-.066,k*.61],[x+.123,h-.036,k*.876],[x-.123,h-.036,k*.876],baseColour,STEEL)
      m.quad([x+.123,-.066,k*.601],[x-.123,-.066,k*.601],[x-.123,h-.036,k*.866],[x+.123,h-.036,k*.866],baseColour,STEEL)
      m.box(x,.035,k*.64,.244,.087,.031,baseColour,STEEL)
    }
    m.box(x,.018,0,.244,.043,wd*1.294,baseColour,STEEL)
    m.box(x,h-.081,0,.284,.061,wd*1.818,baseColour,STEEL)
  }
}
const plot=(u:number,v:number)=>local(...pride.p,pride.a,u,v)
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
  for(const p of beds)planting(site,p.map(([x,z])=>world(x,z)),6.13)
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const v=4.281+i*6.321
    const r=a+pride.a-Math.PI/2
    for(const [side,table] of [[1.534,false],[2.271,true],[3.00,false]] as const){
      const [x,z]=world(...plot(s*side,v))
      const h=plan.terrain.at(x,z)
      const d=table?5.143:4.896
      site.add(x,z,m=>m.frame(x,h,z,r,()=>picnic(m,d,table)))
      phy.outdoor.box(x,z,d,table?.552:.388,r,h-.092,table?.908:.535,false)
      if(!table){
        const heading=r+(s*(side-2.271)<0?Math.PI:0)
        for(let j=-2;j<=2;j++){
          const [u,b]=local(x,z,r,j*.887,0)
          site.seat(u,h,b,heading)
        }
      }
    }
  }
}

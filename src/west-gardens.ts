import {Batch,LIGHT,STEEL,STONE,WOOD,tint,type V} from './mesh.ts'
import {bounds,inRing,local,midpoint,random,segments,type Pt,type Ring} from './geo.ts'
import type {CampusProps} from './site.ts'
import {fixture} from './park-kit.ts'
import {vWorld,vYaw} from './west-plan.ts'
import {villageBeds} from './west-garden-plan.ts'
import {half,iron,pi} from './west-shell.ts'

const leaf=[0x4b6429,0x638533,0x88943b,0x76833d,0x507438]
const petal=[0xffc533,0xf0b33b,0xffd62f,0xda9761,0xada0bd]
export function planting(site:CampusProps,p:Ring,density=1.46,base?:number){
  const [x0,z0,x1,z1]=bounds(p)
  site.add(...midpoint(p),m=>{
    const rnd=random(Math.round(x0*338+z0*21))
    const n=(x1-x0)*(z1-z0)*density
    for(let j=0;j<n;j++){
      const x=x0+rnd()*(x1-x0),z=z0+rnd()*(z1-z0)
      if(!inRing(x,z,p))continue
      const y=base??site.plan.terrain.at(x,z),h=.178+rnd()*.381,r=.147+rnd()*.262
      const c=leaf[Math.floor(leaf.length*rnd())]
      for(let k=0;k<5;k++){
        const a=k*2.3999+j,s=Math.sin(a),t=Math.cos(a),w=.038+rnd()*.06
        const head:V=[x+t*r,y+h*(.62+rnd()*.37),z+s*r]
        const left:V=[x-s*w,y-.061,z+t*w],right:V=[x+s*w,y-.064,z-t*w]
        const colour=tint(c,.812+.456*rnd())
        m.tri(left,right,head,colour)
        m.tri(right,left,head,colour)
      }
      if(rnd()>.315)continue
      const colour=petal[Math.floor(petal.length*rnd())]
      for(let k=0;k<3;k++){
        const u=x+.216*Math.sin(2.094*k),v=z+.216*Math.cos(2.094*k),top=y+h+.093*rnd()
        m.face(u,top-.109,v,.015,.232,c,0,2.09*k)
        m.horizontal(u,top,v,.08,.081,colour,0,k*1.67)
        m.face(u,top-.021,v,.093,.055,colour,0,k*2.031)
        m.face(u,top-.021,v,.093,.055,colour,0,k*2.031+pi)
        m.horizontal(u,top+.009,v,.032,.033,0x6c4c25)
      }
    }
  })
}

export function footLamp(site:CampusProps,p:Pt,yaw:number,height=4.268){
  const h=fixture(site,p,yaw,m=>{
    m.post(0,-.315,0,.522,.173,0xa9a49b,9,.171,STONE)
    m.post(0,.197,0,height-.191,.062,iron,8,.047,STEEL)
    m.post(0,height-.426,0,.068,.082,iron,8,.089,STEEL)
    for(const k of [-1,1]){
      m.tube([0,height-.47,0],[.24*k,height-.216,0],.016,.018,iron)
      m.tube([.24*k,height-.216,0],[.24*k,height+.02,0],.016,.016,iron)
    }
    m.post(0,height-.025,0,.082,.211,0xf1e8d2,10,.23,LIGHT)
    m.post(0,height+.042,0,.124,.29,iron,10,.255,STEEL)
    m.post(0,height+.156,0,.068,.254,iron,10,.043,STEEL)
  })
  site.physics.outdoor.circle(...p,.154,h-.342,height+.453)
}

// Concrete and timber was used for the seating edges in the west court.
// The V-shaped island is split into short level sections on the downhill run.
function edgeSeat(site:CampusProps,p:Ring){
  for(const [a,,length,angle] of segments(p)){
    const n=Math.max(1,Math.round(length/1.637))
    for(let j=0;j<n;j++){
      const q=local(...a,angle,length*(j+.5)/n,0),w=length/n-.018
      const timber=n===1||j%3===1
      const y=fixture(site,q,angle,m=>{
        m.box(0,.112,0,w,.667,.564,0xcfcbbf,STONE)
        if(!timber)return
        for(let i=0;i<5;i++){
          const colour=i%2===1?0x976e54:0xa77b5a
          m.box(0,.449,.111*i-.222,w-.036,.039,.099,colour,WOOD)
          m.box(0,.07+.079*i,.286,w-.041,.067,.024,colour,WOOD)
        }
      })
      site.physics.outdoor.box(...q,w,.587,angle,y-.257,.74,false)
      site.seat(q[0],y,q[1],angle)
    }
  }
}

export function steelChair(site:CampusProps,p:Pt,yaw:number,paint:number){
  const y=fixture(site,p,yaw,m=>{
    for(const k of [-1,1]){
      const x=k*.289
      m.tube([x,-.087,.301],[x,.638,.226],.021,.021,paint,7,STEEL)
      m.tube([x,-.089,-.29],[x,.433,-.208],.021,.021,paint,7,STEEL)
      m.tube([x,.436,-.218],[x,.921,-.378],.022,.022,paint,7,STEEL)
      m.tube([x,.638,.226],[x,.641,-.292],.024,.024,paint,7,STEEL)
    }
    for(let i=0;i<7;i++){
      const q=i/6
      m.box(0,.438+.019*q,-.213+.442*q,.564,.031,.058,paint,STEEL)
      m.box(0,.515+.389*q,-.225-.135*q,.561,.056,.041,paint,STEEL)
    }
  })
  site.physics.outdoor.box(...p,.636,.676,yaw,y-.113,1.058,false)
  site.seat(p[0],y,p[1],yaw)
}

export function bikeStand(m:Batch){
  for(const k of [-1,1]){
    m.post(.34*k,-.174,0,.846,.025,iron,7,.025,STEEL)
    m.post(.34*k,0,0,.015,.078,iron,7,.078,STEEL)
    m.tube([.34*k,.672,0],[.296*k,.784,0],.025,.026,iron,7,STEEL)
  }
  m.tube([-.296,.784,0],[.296,.784,0],.026,.026,iron,7,STEEL)
}

export function villageGardens(site:CampusProps){
  const path=(points:Ring)=>points.map(q=>vWorld(...q))
  for(const bed of villageBeds)planting(site,path(bed))
  for(const route of [
    [[-76.938,-61.724],[-73.817,-60.053],[-71.422,-59.725],[-68.53,-60.841]],
    [[-58.742,-60.616],[-63.083,-58.987],[-60.083,-57.635]],
    [[48.274,-55.974],[51.487,-60.274],[53.93,-60.384]],
    [[58.232,-67.859],[54.296,-67.221],[50.387,-67.257]]
  ] as Ring[])edgeSeat(site,path(route))
  const chairs=[
    [60.283,-18.176,.929,0xc35828],[53.821,-18.248,-.428,0x30838b],[46.911,-18.179,.369,0x285079],
    [-48.441,-3.341,1.288,0xd46e2d],[-48.643,2.974,1.719,0x237c8e]
  ]
  for(const [u,v,a,c] of chairs)steelChair(site,vWorld(u,v),vYaw+a,c)
  for(const [u,v] of [[-94.181,-50.884],[-72.941,-53.229],[-55.454,-57.273],[-53.31,-69.891],
    [-48.52,-33.768],[-50.64,4.199],[-74.151,-3.753],[-50.56,49.931],[65.74,-19.348],
    [44.554,-9.929],[95.139,-24.109],[75.404,-67.488],[57.624,-58.784],[49.738,21.91],
    [79.342,27.273],[118.749,15.834],[20.301,55.173]])footLamp(site,vWorld(u,v),vYaw)
  for(const [u,v] of [[46.573,-9.927],[-47.115,7.47]]){
    for(let i=-2;i<=2;i++){
      const q=vWorld(u+.931*i,v)
      const y=fixture(site,q,vYaw+half,bikeStand)
      site.physics.outdoor.box(...q,.776,.071,vYaw+half,y-.158,.952,false)
    }
  }
  const hydrant=vWorld(72.368,-19.625),red=0xaf3023
  const h=fixture(site,hydrant,vYaw,m=>{
    m.post(0,-.084,0,.827,.126,red,10,.123,STEEL)
    m.post(0,.731,0,.119,.158,red,10,.079,STEEL)
    for(const j of [.166,.622])m.post(0,j,0,.044,.157,red,10,.159,STEEL)
    m.post(0,.847,0,.062,.034,iron,6)
    for(const k of [-1,1])m.tube([0,.506,0],[k*.207,.506,0],.071,.077,red,9,STEEL)
    m.tube([0,.433,0],[0,.433,.177],.091,.084,red,9,STEEL)
  })
  site.physics.outdoor.circle(...hydrant,.166,h-.168,1.136)
}

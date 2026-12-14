import {local,random,segments,type Pt} from './geo.ts'
import {BRICK,GLASS,LIGHT,PAINT,PANEL,ROOF,SLATS,STEEL,STONE,TILE,tint,type Batch} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import type {CampusProps} from './site.ts'
import {garageCeiling,garageCore,garagePosts,garageWall,heightsCentre,garageYaw,heightsTerrace,
  heightsDrive,heightsBase,well,sunRoom,garagePoint,garageCars} from './west-heights-plan.ts'
import {addressPlate} from './city-entries.ts'

const plaster=0xdbd9ce,frame=0xd6d4c9,brown=0x625647,glass=0x435658,zinc=0x636261
const trim=0xb2b1a7,oil=0x3e4040,finish=0xafa399
const side=(u:number,v:number)=>garagePoint(u,v)
const lamps:Pt[]=[]
for(const z of [-10.93,14.728])for(const u of [-39.28,-32.046,-24.223,-16.067])lamps.push([u,z])
for(const v of [-6.184,1.442,8.922])lamps.push([-15.671,v])
const dividers=[
  [-37.617,20.473,4.547],[-32.079,20.483,4.538],
  [-38.171,8.178,5.183],[-30.472,8.178,5.183],[-22.473,8.178,5.183],
  [-38.405,-16.64,4.579],[-30.55,-16.64,4.579],[-22.932,-16.64,4.579]
]

function loop(m:Batch,detail:number,gfx?:Graphics){
  for(const [j,p] of [garageWall,garageCore].entries()){
    for(const [i,[a,b,w,yaw]] of Array.from(segments(p,true)).entries()){
      const facade=j===1?i===0:i===0||i>=16
      const color=facade?brown:plaster
      const sun=!j&&i>=22&&i<=25
      const rise=!j&&i>=7&&i<=9
      const y=sun?4.794:rise?6.073:garageCeiling
      m.box((a[0]+b[0])*.5,(y-1.991)*.5,(a[1]+b[1])*.5,w+.098,y+1.991,.161,color,
        facade?STONE:i===8?TILE:SLATS,yaw)
    }
  }
  for(const [a,b,w,yaw] of segments(heightsDrive,true))
    m.box((a[0]+b[0])*.5,garageCeiling+.093,(a[1]+b[1])*.5,w+.127,.292,.261,zinc,STEEL,yaw)
  m.slab(heightsDrive,heightsTerrace,0xc4b9ac,STONE,[well])
  m.slab(heightsDrive,garageCeiling,plaster,PANEL,[well],true)
  m.slab(sunRoom,4.784,0x969893,ROOF)
  m.box(33.09,3.519,-10.341,.174,2.644,17.27,glass,GLASS)
  for(const k of [-1,1])m.box(33.17,3.534+k*1.329,-10.341,.204,.111,17.34,frame,STEEL)
  for(let j=0;j<=14;j++)m.box(33.218,3.518,-18.879+1.22*j,.088,2.593,.088,frame,STEEL)
  for(const [x,z] of garagePosts)m.post(x,.603,z,2.735,.165,plaster,10,.164,STONE)
  for(const [x,z,w] of dividers)m.box(x,2.057,z,.163,2.569,w,plaster,STONE)
  // Street numbers on the west entrance pillar and a separate garden
  // sign in the loop at the end of Beverley Avenue.
  m.frame(-41.745,heightsBase,2.15,-Math.PI/2,()=>{
    if(gfx)addressPlate(m,gfx,'170')
    m.box(-5.312,1.198,.139,.686,1.026,.091,oil)
    if(gfx)gfx.poster.sign(m,'P',-5.312,1.297,.19,.494,.411,0,oil,frame)
  })
  m.frame(29.497,0,29.571,Math.PI/4,()=>{
    m.box(0,2.595,.163,6.936,1.692,.226,0x2f3746,STEEL)
    if(gfx){
      gfx.poster.sign(m,'Waterloo Heights',0,2.812,.284,6.218,.669,0,0x2f3746,0xeee7dd)
      gfx.poster.sign(m,'RETIREMENT APARTMENTS',0,2.236,.284,5.134,.288,0,0x2f3746,0xeee7dd)
    }
  })
  if(detail<2)return
  // Low concrete soffit with centre fixtures along each side of the loop.
  for(const [x,z] of lamps){
    m.box(x,garageCeiling-.038,z,1.238,.079,.151,trim,STEEL)
    m.box(x,garageCeiling-.091,z,1.196,.042,.103,0xfff5d6,LIGHT)
  }
  for(const z of [-14.348,-7.593,10.868,18.484]){
    m.box(-30.472,garageCeiling-.074,z,22.547,.152,.411,plaster,STONE)
    m.box(-30.472,garageCeiling-.022,z-.342,22.547,.044,.035,zinc,STEEL)
  }
  // A brick lane turns across the foyer. The treads and threshold
  // inside the doorway are separate from the covered drive.
  for(const z of [-10.985,14.685])m.box(-28.42,.851,z,19.475,.057,6.566,0x966f5e,BRICK)
  m.box(-14.647,.851,2,9.192,.057,31.867,0x9d7665,BRICK)
  for(const [x,z,dir] of garageCars){
    for(const i of [-1,1])m.box(x+1.328*i,.886,z,.074,.012,4.653,0xe8e9da,PAINT)
    if(gfx&&z>12)m.frame(x,0,z+1.957,Math.PI,()=>{
      gfx.poster.sign(m,String(10+dir),0,2.292,.362,.488,.346,0,plaster,oil)
    })
  }
}

function gardens(m:Batch,detail:number){
  const y=heightsTerrace
  for(const [i,[a,,w,yaw]] of Array.from(segments(heightsDrive,true)).entries()){
    if(![1,2,3,5,6,7,9,10].includes(i))continue
    const n=Math.ceil(w/1.728)
    m.frame(a[0],y,a[1],yaw,()=>{
      m.box(w/2,.957,-.151,w,.048,.048,zinc,STEEL)
      m.box(w/2,.168,-.151,w,.043,.043,zinc,STEEL)
      if(detail<2)return
      for(let j=0;j<=n;j++)m.box(j*w/n,.486,-.151,.051,.977,.047,zinc,STEEL)
      for(let j=0;j<=3;j++)m.box(w/2,.326+j*.169,-.151,w,.024,.025,trim,STEEL)
    })
  }
  const rnd=random(9170)
  const bed=(u:number,v:number,a:number,length:number)=>{
    m.frame(u,y,v,a,()=>{
      m.box(0,.415,0,.158,.814,length,finish,STONE)
      m.box(0,.844,0,.226,.071,length+.034,0xd5cab8,STONE)
      if(detail<2)return
      for(const side of [-1,1]){
        m.box(.383*side,.186,0,.51,.374,length-.16,0x8c7764,BRICK)
        for(let j=1;j<7;j++){
          const h=.211+rnd()*.498
          m.post(.362*side,.301,(j/7-.5)*(length-.09),h,.22,tint(0x547740,.726+.674*rnd()),7,.151)
        }
      }
    })
  }
  for(const x of [-35.118,-27.14,-19.497])bed(x,15.64,0,5.413)
  for(const z of [-36.122,-28.107,-20.184])bed(15.268,z,Math.PI/2,5.457)
  for(const z of [11.513,18.972,26.611,34.063]){
    const p=local(0,0,Math.PI/4,-14.294,z)
    bed(...p,-Math.PI/4,z>34?5.047:5.967)
  }
}
export function heightsGarage(m:Batch,detail:number,gfx?:Graphics){
  m.frame(heightsCentre[0],0,heightsCentre[1],garageYaw,()=>{
    loop(m,detail,gfx)
    gardens(m,detail)
  })
}
export function heightsGround(site:CampusProps){
  for(const [u,v] of garagePosts)
    site.physics.outdoor.circle(...side(u,v),.166,.523,2.928)
  for(const [u,v,d] of dividers)
    site.physics.outdoor.box(...side(u,v),.165,d,garageYaw,.503,2.846)
  for(const [x,z] of lamps){
    const [a,b]=side(x,z)
    site.gfx.air?.add(a,garageCeiling-.106,b,4.397,.941,false)
  }
}

import type {CampusProps} from './site.ts'
import {local,segments,type Pt,type Ring} from './geo.ts'
import {LIGHT,STEEL,STONE,WOOD} from './mesh.ts'
import {fixture} from './park-kit.ts'
import {bankFoliage} from './park-planting.ts'
import {bikeStand} from './west-gardens.ts'
import {half,iron} from './west-shell.ts'
import {gWorld,gYaw} from './west-grebel-plan.ts'

const limestone=0xc6bda9,concrete=0xabaaaa,offWhite=0xe2dbcb
const path=(p:Ring)=>p.map(([u,v])=>gWorld(u,v))

// There is a full storey between the porte-cochère and the Great
// Hall. The cast wall starts at the Music building, follows the bend in
// the pavement and transitions into individual blocks beside the road.
function wall(site:CampusProps,points:Ring,top:number){
  const ring=path(points),start=ring[0]
  site.add(...start,m=>{
    for(const [a,b,d,t] of segments(ring)){
      const low=Math.min(site.plan.terrain.at(...a),site.plan.terrain.at(...b))-.697
      const p=local(...a,t,d*.5,0)
      m.frame(p[0],0,p[1],t,()=>{
        m.box(0,(top+low)*.5,0,d+.042,top-low,.209,concrete,STONE)
        m.box(0,top,0,d+.052,.085,.267,offWhite,STONE)
        for(const s of [-1,1])m.box(d*.409,(top+low)*.5,.111*s,.013,top-low,.016,0x73706b)
      })
    }
  })
  for(const [a,b] of segments(ring))site.physics.outdoor.line(a,b,.112,-1,top+1.228)
}

function retaining(site:CampusProps){
  wall(site,[[40.471,3.773],[42.789,3.862],[45.592,3.882],[46.386,3.789],[47.364,3.416],
    [48.436,2.919],[49.803,2.017],[50.932,1.444],[52.121,1.172]],4.927)
  wall(site,[[20.682,25.131],[21.378,27.483],[22.509,29.306],[23.762,30.052],
    [24.923,30.273],[39.117,29.31],[40.388,29.417],[41.677,29.744],[42.657,30.343]],4.345)
  const run:Ring=[[52.201,1.112],[54.437,.901],[56.673,.36],[58.783,-.151],[61.004,-1.07],[64.298,-1.873]]
  for(const [a,,d,t] of segments(path(run))){
    const blocks=Math.round(d/1.108)
    for(let i=0;i<blocks;i++){
      const p=local(...a,t,(i+.5)*d/blocks,0)
      const h=fixture(site,p,t,m=>{
        m.box(0,-.147,0,d/blocks-.04,.806,.611,i%2===0?offWhite:limestone,STONE)
        m.box(0,.232,0,d/blocks-.084,.094,.546,offWhite,STONE)
      })
      site.physics.outdoor.box(...p,d/blocks,.61,t,h-.657,.938,false)
    }
  }
}

function waiting(site:CampusProps,z:number){
  const p=gWorld(41.057,z),angle=gYaw+half
  const y=fixture(site,p,angle,m=>{
    for(const u of [-.794,.794]){
      m.box(u,.213,0,.109,.452,.468,iron,STEEL)
      m.box(u,.642,-.211,.076,.539,.059,iron,STEEL)
    }
    for(let i=0;i<6;i++)m.box(0,.431,.206-i*.081,1.956,.068,.069,0xaa754c,WOOD)
    for(let j=0;j<4;j++)m.box(0,.541+j*.095,-.163,1.956,.076,.056,0x965b38,WOOD)
  })
  site.physics.outdoor.box(...p,1.955,.469,angle,y-.096,1.018,false)
  for(const u of [-.46,.46]){
    const [x,z]=local(...p,angle,u,.092)
    site.seat(x,y,z,angle)
  }
}

function pole(site:CampusProps,p:Pt,angle:number){
  const h=fixture(site,p,angle,m=>{
    m.post(0,-.146,0,.543,.159,0x888680,8,.145,STONE)
    m.post(0,.351,0,4.493,.057,iron,9,.047,STEEL)
    m.box(.327,4.823,0,.82,.118,.267,iron,STEEL)
    m.box(.441,4.741,0,.539,.051,.216,0xffedcd,LIGHT)
  })
  site.physics.outdoor.circle(...p,.116,h-.075,4.905)
  site.gfx.air?.add(p[0],h+4.73,p[1],11.37,.89,true)
}

export function grebelCourt(site:CampusProps){
  retaining(site)
  waiting(site,16.713)
  for(const [x,z,a] of [[51.451,-4.373,.91],[56.215,34.825,.148],[67.91,19.626,half],
    [65.742,-8.93,.306],[41.317,34.965,0]]){
    pole(site,gWorld(x,z),gYaw+a)
  }
  for(let i=0;i<6;i++){
    const p=gWorld(72.838+i*.785,-9.131),a=gYaw-half
    const y=fixture(site,p,a,bikeStand)
    site.physics.outdoor.box(...p,.806,.114,a,y-.095,.955,false)
  }
  const patches:[Ring,number][]=[
    [[[41.42,31.213],[44.738,29.823],[47.845,31.833],[44.204,35.011],[39.938,33.562]],1.14],
    [[[22.96,30.745],[36.631,30.01],[39.813,32.456],[32.143,36.673],[24.117,34.147]],1.371],
    [[[48.452,2.608],[44.234,3.462],[44.671,1.044],[49.541,-1.622],[51.318,-.671]],.868],
    [[[54.114,-.343],[53.245,-3.955],[60.897,-4.462],[70.391,-4.815],[69.084,-3.585],[63.423,-2.245]],1.022],
    [[[65.793,16.425],[69.615,16.626],[69.724,24.621],[67.087,24.339],[66.676,20.043]],.773],
    [[[64.477,8.089],[69.639,7.119],[69.416,10.764],[65.414,10.836]],.851]
  ]
  bankFoliage(site,gWorld(53,11),patches.map(([ring,h])=>[path(ring),h]))
}

import {clinicSite} from './eye-clinic-site.ts'
import {optPoint,optYaw,optometry} from './optometry-plan.ts'
import {LIGHT,STEEL,STONE,tint} from './mesh.ts'
import {paint} from './streets-paint.ts'
import {random} from './geo.ts'
import type {CampusProps} from './site.ts'

// Mast centres in the 2026 construction view. The wider light just off
// the apron is on a high concrete base. The other two terminate below it.
export const optLights=[
  [63.964,28.436,12.45,1.344,.092],[81.928,23.264,8.354,1.059,.13],
  [54.242,46.139,6.686,.879,.38],[83.605,22.644,4.534,.584,.12]
]
const bronze=0x27282c
function lighting(site:CampusProps){
  for(const [u,v,h,span,a] of optLights){
    const [x,z]=optPoint(u,v),y=site.plan.terrain.at(x,z),yaw=optYaw+a
    const t=h>8?.331:.211,plinth=h>9?1.472:.686
    site.add(x,z,m=>m.frame(x,y,z,yaw,()=>{
      m.post(0,-.163,0,plinth+.163,t,0xc7c1b7,16,t,STONE)
      m.post(0,plinth-.12,0,.021,t+.006,0x9f9b90,16,t+.006,STONE)
      m.post(0,plinth,0,.04,t,0xdfd9cf,16,t-.035,STONE)
      m.post(0,plinth+.036,0,.063,t*.626,bronze,8,t*.626,STEEL)
      m.post(0,plinth+.068,0,h-plinth-.064,t*.373,bronze,12,t*.23,STEEL)
      m.box(0,h-.116,0,span*1.442,.084,.092,bronze,STEEL)
      for(const s of [-1,1]){
        const x=s*span*.743
        m.box(x,h-.094,0,span*.556,.104,.311,bronze,STEEL)
        m.box(x,h-.149,0,span*.475,.018,.245,0xfff5de,LIGHT)
      }
    }))
    site.physics.outdoor.circle(x,z,t,y-.039,h)
    for(const s of [-1,1]){
      const d=s*span*.743
      site.gfx.air?.add(x+d*Math.cos(yaw),y+h-.161,z-d*Math.sin(yaw),h*1.37,.73,true)
    }
  }
}

// Keep the tactile panels on the same triangles as the asphalt. The
// two across the island line up with the cut on the Columbia walk.
export const optCrossing=[28.589,35.932,53.038,60.458]
function plates(site:CampusProps){
  const ground=site.plan.terrain
  for(const v of optCrossing){
    const [x,z]=optPoint(79.521,v)
    site.add(x,z,m=>{
      for(let i=-1;i<=1;i++){
        const u=79.521+i*.676
        paint(m,ground,optPoint(u-.337,v),optPoint(u+.337,v),.661,0xcf8f24,.022)
        paint(m,ground,optPoint(u-.324,v),optPoint(u+.324,v),.645,0xf7bd3e,.024)
        for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
          const [px,pz]=optPoint(u+j*.09,v+k*.09)
          m.post(px,ground.at(px,pz)+.023,pz,.006,.014,0xe4a92d,5,.01)
        }
      }
    })
  }
}
function plantings(site:CampusProps){
  const g=site.plan.terrain
  // A short double row of plantings follows each curved bed. Build the
  // clumps anew from a stable seed when the scenery cell streams back in.
  for(const s of [-1,1]){
    const cx=s===1?79.374:51.297,cz=44.509
    const [x,z]=optPoint(cx+7*s,cz)
    site.add(x,z,m=>{
      const rnd=random(2343+s)
      for(let i=-14;i<=14;i++){
        const a=i*.051,gap=s===1?7.284:6.233
        const u=cx+s*(gap+.511*(i%2))*Math.cos(a),v=cz+7.551*Math.sin(a)
        const [px,pz]=optPoint(u,v)
        if(Math.hypot(u-85.778,v-45.33)<.427)continue
        m.frame(px,g.at(px,pz),pz,rnd()*6.28,()=>{
          const h=.214+rnd()*.22
          m.post(0,-.019,0,h,.175,tint(0x475926,.72+rnd()*.7),6,.111)
          for(let j=0;j<9;j++){
            const b=j*2.399,w=rnd()*.26,c=h*(.561+rnd()*.684)
            const x=w*Math.cos(b),z=w*Math.sin(b)
            m.tube([0,.037,0],[x,c,z],.061,.023,tint(0x688246,.67+rnd()*.76),4,0,false)
            if(rnd()>.635)m.post(x,c,z,.054,.04,rnd()>.671?0xc35a79:0xf2d25d,6,.027)
          }
        })
      }
    })
  }
}
export function optometryDropoff(site:CampusProps){
  clinicSite(site)
  if(!site.plan.data.blocks.some(optometry))return
  lighting(site)
  plates(site)
  plantings(site)
}

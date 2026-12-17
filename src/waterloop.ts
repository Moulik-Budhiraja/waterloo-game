import {moduleFaces} from './evolv-panel.ts'
import {local,segments} from './geo.ts'
import {STEEL,STONE} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {paint,yellow} from './streets-paint.ts'

// City spring 2026 ortho, layer 44. Roof centres and counts of 2 m columns.
// The 12 rows pitch down to the south. Frame height and bays are estimates.
export const arrays:[number,number,number][]=[
  [-314.1,-1191.37,20],[-309.18,-1174.53,18],
  [-382.67,-1157.37,40],[-375,-1142.08,40]
]
const yaw=.46,steel=0x69747a
const materials=[0xcad0cd,0x25354a,steel]
export function waterloop(site:CampusProps){
  const {plan,physics}=site,ground=plan.terrain
  const trail=plan.data.streets.find(s=>s.name==='Waterloop'&&s.p[0][0]===-205.63)
  if(trail)for(const [a,b] of segments(trail.p)){
    site.add((a[0]+b[0])/2,(a[1]+b[1])/2,m=>paint(m,ground,a,b,.105,yellow))
  }
  for(const [x,z,n] of arrays){
    const at=(u:number,v:number)=>local(x,z,yaw,u,v)
    const y=ground.at(x,z)+4.15
    const bays=Math.round(n/4)
    for(let i=0;i<bays;i++){
      const u=n*((2*i+1)/bays-1)
      const [px,pz]=at(u,0),base=ground.at(px,pz)
      physics.outdoor.circle(px,pz,.31,base-.1,y-base)
      site.add(px,pz,m=>m.frame(px,base,pz,yaw,()=>{
        const h=y-base
        m.post(0,-.14,0,.77,.31,0xbeb9ab,12,.31,STONE)
        m.box(0,h/2,0,.26,h-.55,.32,steel,STEEL)
        for(const side of [-1,1]){
          const v=side*5.87
          m.tube([0,h-.34,0],[0,h-.34-v*Math.tan(.095),v],.17,.17,steel,8)
          m.tube([0,h-1.21,0],[0,h-.34-side*.23,side*2.4],.085,.085,steel,8)
        }
      }))
    }
    // Split camera barriers along the slope to leave the bays open underneath.
    for(let j=0;j<12;j++){
      const v=(j-5.5)*Math.cos(.095),h=y-(j-5.5)*Math.sin(.095)
      physics.outdoor.box(...at(0,v),2*n,1,yaw,h-.23,.29)
      site.add(x,z,m=>m.frame(x,h,z,yaw,()=>{
        for(let i=0;i<n;i++)m.frame(2*i+1-n,0,v,0,()=>{
          for(const [kind,a,b,c,d] of moduleFaces)m.quad(a,b,c,d,materials[kind],kind===1?0:STEEL)
        })
      }))
    }
  }
}

import {STONE,STEEL,type V} from './mesh.ts'
import {type Ring} from './geo.ts'
import {gridAngle,pacOrigin,pacPoint,pacSteps,redApron,redFloor,redLower,redGrade,redPoint,lifeYaw,green} from './union-plan.ts'
import {lifeColumns} from './life-centre-plan.ts'
import type {CampusProps} from './site.ts'

const marble=0xc9c7be,sill=0xadaea9

export function courtSteps(site:CampusProps){
  const block=site.physics.outdoor
  for(const stair of pacSteps){
    const {x,z,yaw,platform,tread,count,ground,top,w,rails}=stair
    const end=platform+count*tread
    const y=(v:number)=>redGrade(v,stair),at=(u:number,v:number)=>redPoint(u,v,stair)
    for(const s of [-1,1]){
      const u=s*(w/2+.076)
      block.line(at(u,.03),at(u,end-.084),.086,ground-.214,top+.387,true)
    }
    for(const u of rails)block.line(at(u,platform-.352),at(u,end+.359),.034,ground-.264,top+1.082,false)
    site.add(x,z,m=>m.frame(x,0,z,yaw,()=>{
      // Close the cheeks all the way to grade. The outer steps down to
      // Ring Road have a broad open tread with retaining walls at the ends.
      m.box(0,top-.454,platform/2-.034,w,.907,platform+.068,marble,STONE)
      // Lay paving back to the sampled ground between the first riser
      // and the court. At Ring Road both sides of the stair are open.
      const apron=(v0:number)=>{
        const n=Math.ceil(w/.828)
        const tile=(i:number,j:number):V=>{
          const u=w*(i/n-.5),v=v0+redApron*j/4
          const [x,z]=at(u,v)
          const h=site.plan.terrain
          return [u,(redFloor(x,z,h)??h.at(x,z))+.011,v]
        }
        for(let i=0;i<n;i++)for(let j=0;j<4;j++)
          m.quad(tile(i,j+1),tile(i+1,j+1),tile(i+1,j),tile(i,j),marble,STONE)
      }
      if(stair===redLower)apron(-redApron)
      apron(end)
      for(let j=0;j<count;j++){
        const v=platform+(j+.5)*tread,h=y(v)
        m.box(0,h-.442,v,w,.886,tread+.018,marble,STONE)
        m.box(0,h-.015,v+tread*.5,w,.037,.042,sill,STEEL)
        if(j%2===0)for(let u=-w*.5+1.006;u<w*.5;u+=1.965)m.box(u,h+.004,v,.014,.006,tread,0x777975)
      }
      for(const s of [-1,1]){
        const u=s*(w*.5+.106)
        for(let j=0;j<count;j++){
          const v=platform+(j+.5)*tread,h=y(v)
          m.box(u,(h+ground)/2-.238,v,.212,h-ground+.961,tread+.023,0xb4b2a6,STONE)
        }
        if(platform>.2)m.box(u,top-.131,platform/2,.225,.766,platform,marble,STONE)
        m.tube([u,top+.25,platform],[u,ground+.25,end+.013],.157,.157,sill,4,STONE)
      }
      for(const u of rails){
        for(let j=0;j<=4;j++)m.post(u,y(platform+j*tread*3)-.136,platform+j*tread*3,1.131,.026,sill,8,.026,STEEL)
        for(const h of [.712,1.008]){
          m.tube([u,top+h,platform],[u,ground+h,end],.033,.033,sill,8,STEEL)
          for(const d of [-1,1]){
            const z=d<0?platform:end
            m.tube([u,y(z)+h,z],[u,y(z)+h,z+.431*d],.033,.033,sill,8,STEEL)
            if(h===1.008)m.post(u,y(z)+.709,z+.431*d,.317,.031,sill,7,.033,STEEL)
          }
        }
      }
    }))
  }
  const [x,z]=pacOrigin
  // Low stone coping around the L-shaped planting bed between the flights.
  const bed:Ring=[[-54.287,23.903],[-56.668,23.903],[-60.139,27.014],[-60.139,36.821],[-48.871,36.821],[-46.823,34.826],[-46.823,31.156],[-54.287,31.156]]
  const inner:Ring=[[-54.371,24.098],[-55.409,24.098],[-55.613,27.118],[-55.613,32.354],[-48.783,32.354],[-46.991,31.854],[-46.991,31.299],[-54.371,31.299]]
  for(let i=0;i<6;i++)block.line(pacPoint(...bed[i]),pacPoint(...bed[i+1]),.099,3.021,5.003,false)
  site.add(...pacPoint(-56.461,32.46),m=>m.frame(x,0,z,gridAngle,()=>{
    const edge=(p:Ring,i:number,y:number):V=>[p[i][0],y,p[i][1]]
    for(let i=0;i<bed.length;i++){
      const j=(i+1)%bed.length
      const a=edge(bed,i,3.449),b=edge(bed,j,3.449)
      const c=edge(inner,j,4.914),d=edge(inner,i,4.914)
      m.quad(a,b,c,d,0x69824a)
      m.quad(d,c,b,a,0x6d864d)
      if(i>5)continue
      m.quad([a[0],2.706,a[2]],[b[0],2.706,b[2]],b,a,0xb8b5ac,STONE)
      m.tube(a,b,.106,.106,sill,4,STONE)
    }
    m.slab(inner,4.914,0x608145)
    m.box(-56.416,4.414,39.031,.655,2.56,.551,0xb3ad9c,STONE)
    m.box(-56.416,4.391,39.32,.483,1.68,.034,0x413827,STEEL)
    m.box(-56.739,4.391,39.031,.035,1.674,.447,0x413827,STEEL)
    m.box(-56.416,5.731,39.031,.713,.107,.592,marble,STONE)
  }))
  block.box(...pacPoint(-56.416,39.031),.692,.584,gridAngle,3.044,2.742)
  // The fins project beyond the wall into the walkway. Keep the avatar
  // and follow camera outside the same rectangular footprint as the skin.
  for(const v of lifeColumns){
    const d=v>33.9&&v<43?1.178:1.496
    const p=green(.75-d/2,v)
    block.box(...p,d,.404,lifeYaw,2.419,6.756)
  }
}

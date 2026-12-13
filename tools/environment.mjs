import {envOrigin,envGrade,envYaw,envSection,envPlate,envDoors,envLandings,envLocal,envSteps,envPoint} from '../src/environment-plan.ts'
import {stepPoint} from '../src/site-stairs.ts'
import {local,smooth} from '../src/geo.ts'
const round=p=>p.map(n=>Math.round(n*100)/100)
const at=(u,v)=>round(envPoint(u,v))

export function environmentMap(blocks,streets,areas){
  for(const key of Object.keys(envSection)){
    const b=blocks.find(b=>b.ref===key)
    b.survey=b.p
    b.base=envGrade
    b.levels=envSection[key].length-1
    b.h=envSection[key].at(-1)
    const world=([u,v])=>local(...envOrigin(key),envYaw,u,v)
    b.p=envPlate(key,1).map(world)
    b.entries=envDoors[key].map(world)
    if(key==='EV1')b.entries.push(...envLandings.map(world))
  }
  // Anchor both sides of the pedestrian network. The ends of the old
  // traces were at the middle of the vestibules or on a canopy corner.
  const stairs=envSteps.map((s,i)=>{
    const foot=round(stepPoint(s,0,s.landing+s.run))
    const prev=i?[70.8,12]:[70.2,-31.3]
    const from=i?[70.5,5.9]:[70.2,-24.8]
    return {s,foot,prev,from}
  })
  for(const way of streets){
    if(way.type!=='steps'&&way.type!=='foot'||way.sky)continue
    way.p=way.p.map(p=>{
      const [x,z]=envLocal(...p)
      const near=([a,b])=>Math.hypot(a-x,b-z)<.49
      for(const {s,foot,prev,from} of stairs){
        if(near(prev))return foot
        if(near(from)&&way.type==='steps'){
          way.w=s.w
          return round(stepPoint(s,0,s.landing))
        }
      }
      if(near([-17.9,-28]))return at(-15.067,-25.315)
      if(near([12.3,-26.2]))return at(14.798,-25.315)
      if(near([29.3,-11.8]))return at(31.176,-13.307)
      if(near([25.6,-5.1]))return at(27.075,-5.063)
      if(near([-29.3,2.1]))return at(-29.425,1.883)
      return p
    })
  }
  for(const [u,v] of [[-6.81,-52.008],[5.337,-51.46]])streets.push({type:'foot',surface:'concrete',w:2.44,p:[at(u,-43.735),at(u,v)]})
  for(const p of [
    [[-17.604,-43.73],[-17.604,-34.25],[-15.07,-34.25],[-15.07,-21.04],[-23.39,-21.04],[-19.65,-35.27],[-19.65,-43.73]],
    [[14.798,-28.14],[22.74,-28.14],[22.74,-20.72],[14.798,-20.72]],
    [[-19.65,-43.73],[-19.65,-46.83],[19.86,-46.83],[19.86,-43.73]]])
    areas.push({type:'paved',surface:'concrete',p:p.map(q=>at(...q))})
}
export function environmentGrade(field,ix,trees){
  for(const s of envSteps){
    const at=(x,z)=>local(0,0,-s.yaw,x-s.origin[0],z-s.origin[1])
    const [a,b]=stepPoint(s,0,s.landing+s.run)
    for(let i=Math.floor(a/2)-6;i<=a/2+6;i++)for(let j=Math.floor(b/2)-6;j<=b/2+6;j++){
      const [x,z]=at(i*2,j*2),k=ix(i,j),v=z-s.landing-s.run
      const blend=smooth(6,3.7,Math.abs(x))*smooth(3.17,1.06,Math.abs(v))
      const h=s.low-.047-(v<0?.093:.019)*Math.abs(v)
      field[k]+=(h-field[k])*blend
    }
    for(let j=trees.length-1;j>=0;j--){
      const [x,z]=at(trees[j][0],trees[j][1])
      if(Math.abs(x)<4.24&&z>-.617&&z<s.landing+s.run+.823)trees.splice(j,1)
    }
  }
}

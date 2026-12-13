import {boxRing,lerp,winding} from '../src/geo.ts'
import {fuelPoint,gasBars,wash,PHILLIP_WASH,PHILLIP_SHELL,PETRO_TIMS,streetTenants} from '../src/city-retail-plan.ts'

const list=new Map(streetTenants.map(t=>[t.id,t]))
const tenant=(blocks,id,p,base,h)=>{
  const t=list.get(id)
  if(!t||winding(p)>=0)throw Error('Invalid street retail suite '+id)
  let b=blocks.find(b=>b.id===id)
  if(!b){b={id};blocks.push(b)}
  const entries=t.doors.map(([f],i)=>p[i].map((q,k)=>lerp(q,p[i+1][k],f)))
  Object.assign(b,{p,name:t.name,shop:t.name,entries,visit:true,base,h,levels:1,kind:'retail'})
  return b
}
const local=p=>p.map(([u,v])=>fuelPoint(u,v))

// Reconcile the two covered stations with city polygons 12023 and 37086.
// In both cases the public tills are in an adjacent building. Neither
// canopy has a street-level room. The building at 151 Columbia W has
// one entrance for both the convenience store and the coffee counter.
export function fuelMarkets(blocks,streets,areas){
  const replace=(id,p,base,h,lifted,ground)=>{
    const b=blocks.find(b=>b.id===id)
    if(!b)return
    if(winding(p)>0)p.reverse()
    const city={style:'fuel',wall:0xe3e2da,roof:0x676862,ground}
    Object.assign(b,{p,base,h,levels:1,lifted,kind:lifted?'roof':'service',city})
    for(const k of ['entries','name','shop','visit'])delete b[k]
  }
  for(const bar of gasBars){
    const {id,u,v,w,d,yaw,base,h,lifted}=bar
    replace(id,boxRing(...fuelPoint(u,v),w,d,yaw),base,h,lifted)
  }
  const {u,v,w,half,back,front,h,clear,base}=wash
  const l=u-w/2,r=u+w/2
  const ring=(a,b)=>local([[l,a],[l,b],[r,b],[r,a]])
  const p=local([[r,v],[l,v]])
  replace(PHILLIP_WASH,ring(v-back,v+front),base,h,undefined,{
    p,rings:[ring(v-back,v-half),ring(v+half,v+front)],half,h:clear
  })
  streets.push({p,type:'service',surface:'concrete',w:half*2})
  tenant(blocks,PHILLIP_SHELL,local([[-6.151,-8.128],[-6.151,-19.446],[-11.199,-19.446],[-11.199,-8.128]]),8.292,3.783)
  tenant(blocks,PETRO_TIMS,local([[13.945,37.432],[-1.067,37.432],[-1.067,46.811],[18.528,46.811],
    [18.528,33.879],[16.326,33.879]]),8.172,4.042)

  const apron=p=>areas.push({type:'parking',p:local(p)})
  apron([[-4.623,-44.107],[28.371,-43.806],[30.893,-43.424],[33.124,-41.37],[34.031,-37.974],
    [33.364,-5.754],[-5.726,-5.816],[-5.728,-9.146],[-12.714,-9.139],[-12.649,-19.686],
    [-7.851,-19.741],[-6.396,-21.726],[-6.381,-25.914],[-8.541,-28.69],[-19.259,-29.023],
    [-19.509,-35.114],[-13.517,-36.849],[-11.928,-40.542],[-10.154,-43.921]])
  apron([[-7.799,19.944],[8.435,20.276],[11.733,22.033],[22.772,22.044],[23.833,53.814],
    [21.026,59.597],[15.342,64.126],[-6.535,64.03],[-13.597,62.083],[-16.908,57.659],
    [-16.988,41.036],[-13.893,29.74]])
}

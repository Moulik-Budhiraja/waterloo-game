import {boxRing,lerp,winding} from '../src/geo.ts'
import {fuelPoint,fuelYaw,gasBars,wash,PHILLIP_WASH,PHILLIP_SHELL,PETRO_TIMS,streetTenants,ICON,iconUnit} from '../src/city-retail-plan.ts'
import {passageFrame} from '../src/city-passages.ts'
import {cityUnits} from './city-units.mjs'

const list=new Map(streetTenants.map(t=>[t.id,t]))
export const tenant=(blocks,id,p,base,h)=>{
  const t=list.get(id)
  if(!t||winding(p)>=0)throw Error('Invalid street retail suite '+id)
  let b=blocks.find(b=>b.id===id)
  if(!b){b={id};blocks.push(b)}
  const entries=t.doors.map(([f],i)=>p[i].map((q,k)=>lerp(q,p[i+1][k],f)))
  Object.assign(b,{p,name:t.name,shop:t.name,entries,visit:true,base,h,levels:1,kind:'retail'})
  return b
}
const local=p=>p.map(([u,v])=>fuelPoint(u,v))

// A tower owns its full upper outline but only the structural core at
// street level. Cut out the actual shop backs from each side of the through
// passage. Use the very same vertices on both sides of every party wall.
// Unit 2 is listed at 1,332 sq ft (MLS® 40848592), unit 4 at 1,220 sq ft.
// The recessed clinic follows the 330 Phillip commercial floor plan at
// https://goiguide.com/assets/Sample-Files/330-Phillip-st-floorplan.pdf.
function phillip(blocks,shops,tower){
  const c=tower.city,q=c.ground,{uv,at}=passageFrame(q.p)
  const [north,south]=q.rings
  const leases=[]
  const cut=(a,b,v,depth=0)=>{
    const [x,z]=uv(a),[u,w]=uv(b)
    return at(lerp(x,u,(v-z)/(w-z))+depth,v)
  }
  const span=(a,b,units)=>{
    const wall=[]
    for(let i=0;i<units.length;i++){
      const [n,limit,depth]=units[i]
      const from=i===0?uv(a)[1]:units[i-1][1]
      const to=i===units.length-1?uv(b)[1]:limit
      const start=cut(a,b,from),end=cut(a,b,to)
      const back=[cut(a,b,from,depth)]
      if(n===6){
        // 38 ft 8 in to the inside corner, then a 21 ft return.
        back.push(cut(a,b,from+5.972,depth),cut(a,b,from+5.972,11.792),cut(a,b,to,11.792))
      }else back.push(cut(a,b,to,depth))
      // Include both vertices of the two short, slightly skew returns.
      // Their far ends define the party walls shared with the recessed row.
      if(n===8)back[1]=cut(a,b,uv(north[2])[1],depth)
      if(n===2)back[0]=cut(a,b,uv(south[1])[1],depth)
      const outline=[start,end,...n===8?[north[2]]:[],...back.slice().reverse(),...n===2?[south[1]]:[]]
      // The terrain mosaic predates the plaza and has an excavation
      // beneath the tower. Use its restored Phillip Street sidewalk datum.
      const id=iconUnit(n),unit=tenant(blocks,id,outline,8.205,q.h)
      unit.roof='flat'
      leases.push(id)
      shops.push({id,p:unit.p,name:unit.shop})
      wall.push(...back)
    }
    return wall
  }
  // End the southern span at the glass return to the main lobby. Each
  // facing section keeps the small angle of its surveyed wall.
  const end=cut(south[2],south[3],43.399)
  q.rings[0]=[north[0],
    ...span(north[0],north[1],[[9,-33.367,13.191],[8,0,13.915]]),
    ...span(north[2],north[3],[[7,-15.761,18.629],[6,0,18.192]]),
    ...north.slice(4)]
  q.rings[1]=[
    ...span(south[0],south[1],[[5,12.326,17.088],[4,18.293,19.001],[3,0,16.978]]),
    ...span(south[2],end,[[2,32.11,15.099],[1,0,13.071]]),
    end,...south.slice(3)]
  c.retail=leases
}

export function cityMarkets(blocks,shops,areas){
  const tower=blocks.find(b=>b.id===ICON)
  if(tower?.city?.ground&&!tower.city.retail)phillip(blocks,shops,tower)
  cityUnits(blocks,shops,tenant,areas)
}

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

  const apron=(lot,p)=>areas.push({type:'parking',lot,p:local(p)})
  apron(PHILLIP_SHELL,[[-4.623,-44.107],[28.371,-43.806],[30.893,-43.424],[33.124,-41.37],[34.031,-37.974],
    [33.364,-5.754],[-5.726,-5.816],[-5.728,-9.146],[-11.629,-9.139],[-11.752,-20.018],
    [-14.872,-20.356],[-15.76,-24.646],[-19.259,-25.594],
    [-19.509,-35.114],[-13.517,-36.849],[-11.928,-40.542],[-10.154,-43.921]])
  apron(PETRO_TIMS,[[-7.799,19.944],[8.435,20.276],[11.733,22.033],[22.772,22.044],[23.833,53.814],
    [21.026,59.597],[15.342,64.126],[-6.535,64.03],[-13.597,62.083],[-16.908,57.659],
    [-16.988,41.036],[-13.893,29.74]])
}

// West and south rows at 151 Columbia and both guest bays by the wash,
// measured on the three 2025-26 flights. Retain the hatch at the corner.
export function forecourtParking(banks,lots){
  const add=(lot,u,v,a,n,w,d,settings)=>{
    if(lots.has(lot))banks.push({lot,p:fuelPoint(u,v),a,n,w,d,color:'yellow',...settings})
  }
  add(PETRO_TIMS,-4.912,37.235,fuelYaw-Math.PI/2,5,2.641,5.613,{access:[0],occupancy:.678})
  add(PETRO_TIMS,-4.912,35.961,fuelYaw-Math.PI/2,1,1.274,5.613,{hatch:[0]})
  add(PETRO_TIMS,-1.145,50.699,fuelYaw,7,2.622,5.377,{occupancy:.63})
  add(PHILLIP_SHELL,14.59,-30.974,fuelYaw,3,2.756,5.129,{color:'white',occupancy:.47})
  add(PHILLIP_SHELL,-11.697,-22.681,fuelYaw,1,3.269,5.356,{color:'white',access:[0]})
}

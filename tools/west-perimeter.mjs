import {officeMap,officeWalk,officeGrade,officePaving} from './west-office.mjs'
import {villaMap,villaGrade,villaFronts,villaPaving} from './west-villas.mjs'
import {distSq,inRing,segments,smooth} from '../src/geo.ts'
import {lutherApproach,lutherGrade,lutherPaving} from './west-luther.mjs'
import {luther,lutherOutline,vPoint,atriumFloor,atriumTop,portico} from '../src/west-luther-plan.ts'
import {heightsTower,heightsDeck,heightsPoint,garagePoint,garageLocal,heightsShape,garageEdge,
  heightsRoof,heightsTerrace,heightsBase,heightsLot,heightsParking,heightsParkingUV,garageCeiling,garageWall,garageCore} from '../src/west-heights-plan.ts'

const garage=p=>p.map(q=>garagePoint(...q))
const rim=garage(garageEdge)
export function perimeterMap(blocks){
  officeMap(blocks)
  villaFronts(blocks)
  const village=blocks.find(b=>b.id===luther)
  if(village){
    village.p=lutherOutline.map(p=>vPoint(...p))
    village.h=atriumTop-atriumFloor
    village.levels=5
    village.base=atriumFloor
    village.city.front=vPoint(...portico)
    village.name='Luther Village on the Park'
  }
  const deck=blocks.find(b=>b.id===heightsDeck),tower=blocks.find(b=>b.id===heightsTower)
  if(deck&&tower){
    deck.p=rim
    deck.levels=1
    deck.base=heightsBase
    deck.h=heightsTerrace-heightsBase
    deck.city.ground={
      p:[garagePoint(-41.745,14.676),garagePoint(-12.031,14.676)],half:3.808,
      rings:[garage(garageWall),garage(garageCore)],h:garageCeiling-heightsBase
    }
    deck.city.front=garagePoint(-41.745,14.716)
    tower.p=heightsShape.map(p=>heightsPoint(...p))
    tower.base=heightsBase
    tower.levels=9
    tower.lifted=heightsTerrace-heightsBase
    tower.h=heightsRoof-heightsBase
  }
}

export function perimeterGrade(field,ix,trees){
  officeGrade(field,ix,trees)
  lutherGrade(field,ix,trees)
  villaGrade(field,ix,trees)
  // The ground grid interpolates across the roof above the carriage loop.
  // Recover the shallow grades at the two portals and keep headroom to
  // the lobby where there are no bare-earth returns.
  const footprint=heightsShape.map(p=>heightsPoint(...p))
  const walls=Array.from(segments(footprint,true))
  for(let i=308;i<369;i++)for(let j=416;j<487;j++){
    const [x,z]=garageLocal(i*2,j*2)
    const m=Math.max(-43.29-x,x-1.58,-18.96-z,z-22.846)
    const k=ix(i,j)
    if(inRing(i*2,j*2,footprint)||walls.some(([a,b])=>distSq(2*i,2*j,a,b)<2.43**2))
      field[k]=Math.min(1.089,field[k])
    const edge=Math.max(-47.117-x,x+45.323,-13.417-z,z+10.711)
    if(edge<2.11)field[k]+=(.659-field[k])*smooth(2.11,-.121,edge)
    if(m>3.86)continue
    const y=heightsBase+smooth(-39,-43.25,x)*(.074*smooth(-2,14,z)-.04)
    field[k]+=(y-field[k])*smooth(3.86,-.07,m)
  }
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if(Math.abs(x-682)<64&&Math.abs(z-908)<64&&inRing(x,z,rim))trees.splice(i,1)
  }
}
export function perimeterPaving(g,inside,{fill,colors}){
  lutherPaving(g,inside,{fill,colors})
  villaPaving(g,inside,{fill,colors})
  officePaving(g,inside,{fill,colors})
  if(inside({p:rim}))fill(g,rim,null,colors.parking)
}

// The driveway and its two branches meet in front of the grass crescent.
// Reconcile the broad painted margins before curb placement.
const lotEdge=[
  [5.302,5.293],[5.278,15.174],[4.844,20.419],[4.797,27.132],[31.617,26.837],
  [31.561,30.697],[32.277,31.899],[34.887,30.231],[36.734,28.348],[42.147,22.958],
  [42.849,19.651],[43.61,17.353],[44.496,15.787],[45.492,14.151],[46.911,12.759],
  [49.935,11.519],[52.533,10.553],[55.162,9.911],[59.295,5.788],[55.497,3.339],
  [41.257,5.534],[24.647,5.417]
]
const parking=([u,v])=>heightsParking(u,v).map(x=>+x.toFixed(3))
export function perimeterApproach(streets,areas,blocks){
  if(blocks)villaMap(blocks,streets,areas)
  officeWalk(streets,areas)
  lutherApproach(streets,areas)
  const lot=areas.find(q=>q.lot===heightsLot)
  if(!lot)return
  lot.p=lotEdge.map(parking)
  const within=(p,u,v)=>{
    const [a,b]=heightsParkingUV(...p)
    return Math.hypot(a-u,b-v)<.29
  }
  for(const s of streets){
    const end=s.p.at(-1)
    if(s.type==='service'&&within(end,39.97,25.4)){
      s.w=6.688
      s.p=[s.p[0],...[[8.799,17.31],[15.673,16.666],[27.069,16.429],[36.927,16.092],
        [36.844,18.922],[37.089,20.573],[37.918,22.881],[39.423,25.654]].map(parking)]
    }
    if(s.type==='service'&&within(end,57.77,7.73)){
      s.w=5.398
      s.p=[[36.927,16.092],[43.432,11.232],[48.068,8.729],[51.993,7.077],
        [54.674,6.716],[56.021,6.83],[57.234,7.864]].map(parking)
    }
    if(s.type==='foot'&&within(end,9.45,16.88)){
      s.w=1.857
      s.p=[s.p[0],...[[5.257,10.211],[5.641,11.867],[8.799,17.31]].map(parking)]
    }
  }
}

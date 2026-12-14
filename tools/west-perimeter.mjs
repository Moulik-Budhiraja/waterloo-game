import {distSq,inRing,segments,smooth} from '../src/geo.ts'
import {heightsTower,heightsDeck,heightsPoint,garagePoint,garageLocal,heightsShape,garageEdge,
  heightsRoof,heightsTerrace,heightsBase,garageCeiling,garageWall,garageCore} from '../src/west-heights-plan.ts'

const garage=p=>p.map(q=>garagePoint(...q))
const rim=garage(garageEdge)
export function perimeterMap(blocks){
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
  if(inside({p:rim}))fill(g,rim,null,colors.parking)
}

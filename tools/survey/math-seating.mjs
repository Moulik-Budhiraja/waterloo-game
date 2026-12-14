import {placement} from './fitments.mjs'

// The back and arms are one three-span curve in these drawings. Its
// endpoints sit either side of the swivel, with the open end facing
// the writing surface. Preserve the irregular row ends and central gap.
export function mathChairs(page,params){
  const seatMap={},project=placement(params)
  for(const v of page.vectors){
    if(v.length!==21)continue
    const arc=project(v,1)
    const [x,z]=arc[0],[u,w]=arc.at(-1)
    if(Math.abs(x-u)>.024||Math.abs(Math.abs(z-w)-.417)>.025)continue
    const near=(z+w)/2,side=Math.sign(x-arc[5][0])
    if(Math.abs(Math.abs(x-arc[5][0])-.366)>.02)continue
    const id=near< -18?x<1?4020:4021:near< -6?x< -4?4059:4061:4045
    const points=seatMap[id]??=[]
    points.push([Math.round((x-.188*side)*1000),Math.round(near*1000),side])
  }
  for(const bank of Object.values(seatMap))bank.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  return seatMap
}

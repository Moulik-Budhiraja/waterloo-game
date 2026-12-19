import {clamp,lerp} from '../../geo.ts'

// Diameter (cm), height, spread, fork (m), scaffold count.
const knots=[
  [3,3,1.2,1.45,4],
  [14,6,4,2.1,6],
  [41,13,11,2.7,8],
  [61,16,14,3,10],
  [90,20,18,3.2,12]
]

export function sampleTree(raw:number){
  const review=raw>120
  const estimated=review||!Number.isFinite(raw)||raw<=0
  const dbh=estimated?38:Math.max(3,raw)
  const d=Math.min(90,dbh)
  const i=knots.findIndex((row,index)=>index>0&&row[0]>=d)
  const a=knots[i-1],b=knots[i],t=clamp((d-a[0])/(b[0]-a[0]),0,1)
  const [,height,width,fork,count]=a.map((value,j)=>lerp(value,b[j],t))
  return {raw,estimated,review,dbh,height,width,fork,limbs:Math.round(count),
    stem:{radius:Math.max(.085,dbh/200),slender:dbh<=14}}
}

export const norwayMaple={sampleTree,diameters:knots.map(row=>row[0]),seed:24}

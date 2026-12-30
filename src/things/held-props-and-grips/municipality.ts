import {on,turn,type Pair} from '../placement-data/spatial.ts'
import {kitchener} from './boundary.ts'

// Inventory's two jurisdiction keys. Preserve the original Waterloo key on
// the shared edge. Only visit segments crossing the sample's 100 m strip.
const bands=new Map<number,number[]>()
const band=(v:number)=>Math.floor(v/10000)
for(let i=1;i<kitchener.length;i++){
  const a=band(kitchener[i-1][1]),b=band(kitchener[i][1])
  for(let j=Math.min(a,b);j<=Math.max(a,b);j++){
    if(!bands.has(j))bands.set(j,[])
    bands.get(j)!.push(i)
  }
}
export function municipality(x:number,z:number){
  const p:Pair=[Math.round(x*100),Math.round(z*100)]
  let inside=false
  for(const i of bands.get(band(p[1]))??[]){
    const a=kitchener[i-1],b=kitchener[i]
    if(on(a,b,p))return 'Waterloo'
    if((a[1]>p[1])!==(b[1]>p[1])&&(turn(a,b,p)>0)===(b[1]>a[1]))inside=!inside
  }
  return inside?'Kitchener':'Waterloo'
}

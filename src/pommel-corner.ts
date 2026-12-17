import {inRing,type Pt,type Ring} from './geo.ts'
import {ringMask} from './tatham-lot.ts'

// Old Post at Pommel Gate, west landing. Spring 2026 city orthophoto,
// layer 44. Blend into the existing straight curbs outside the return.
const approach:Ring=[[-1273.86,236.75],[-1277.03,240.23],[-1279.2,243.42],
  [-1280.01,244.51],[-1280.82,245.4],[-1281.72,246]]
export const pommelDrop:Ring=[approach.at(-1)!,[-1282.47,246.5],[-1283.62,246.79],
  [-1284.63,246.93],[-1285.63,246.88]]
const exit:Ring=[pommelDrop.at(-1)!,[-1286.83,246.82],[-1287.82,246.38],
  [-1288.82,245.67],[-1291.27,244.1]]
const road:Ring=[...approach,...pommelDrop.slice(1),...exit.slice(1),
  [-1283,251.9],[-1280,252],[-1276,243]]
const apron:Ring=[...pommelDrop,[-1284.57,244.86],[-1283.87,244.18],[-1282.91,245]]

export function pommelSurface(x:number,z:number){
  if(x< -1292||x> -1273||z<236||z>253)return
  return inRing(x,z,road)?'asphalt':inRing(x,z,apron)?'concrete':undefined
}
export const pommelMask=`
if(p.x> -1292.&&p.x< -1273.&&p.y>236.&&p.y<253.){
  vec2 lot=p;
  float soft=max(.008,(fwidth(p.x)+fwidth(p.y))*.5),streetEdge=0.,landing=0.;
  ${ringMask(road,'streetEdge')}${ringMask(apron,'landing')}
  float area=min(1.,streetEdge+landing);
  r=r*(1.-area)+streetEdge;g*=1.-area;b=b*(1.-area)+area-streetEdge;
}
`

export function pommelCurb(line:Ring):Ring|undefined{
  const [x,z]=line[0],[u,v]=line.at(-1)!
  if(x===-1281.95&&z===250.07)return []
  if(u===-1281.95&&v===250.07)return [...line.slice(0,-5),...approach]
  if(x===-1283.38&&z===250.36)return [...exit,...line.slice(3)]
}

// Keep both existing posts on the verge behind the new gutter.
export function pommelPost(x:number,z:number):Pt|undefined{
  if(x===-1279.28&&z===244.61)return [-1280.81,244.41]
  if(x===-1278.33&&z===242.8)return [-1279.7,242.71]
}

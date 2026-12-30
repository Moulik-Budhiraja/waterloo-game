import {inRing,type Pt,type Ring} from './geo.ts'
import type {PavingArea} from './paving-rings.ts'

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

// Centre a 2.4 m opening on the east sidewalk, 0.46 m south of the bend.
// The aerial shows concrete meeting the gutter. The flare is inferred.
const eastDrop:Ring=[[-1275.0625,253.7744],[-1274.21,252.35],[-1273.8115,251.7265]]
const eastApron:Ring=[...eastDrop,[-1272.48,253.13],[-1273.62,254.62]]

// The concrete street mesh covers the terrain here. Follow its 358 mm
// road-side offset and mitred bend for footsteps only.
const eastGutter:Ring=[...eastDrop,[-1274.11315,251.53370],[-1274.51448,252.16164],[-1275.36969,253.59055]]
export function onPommelGutter(x:number,z:number){
  return x>=-1275.37&&x<=-1273.81&&z>=251.53&&z<=253.78&&inRing(x,z,eastGutter)
}

export function pommelSurface(x:number,z:number){
  if(x< -1292||x> -1272||z<236||z>255)return
  if(inRing(x,z,road))return 'asphalt'
  if(inRing(x,z,apron)||inRing(x,z,eastApron))return 'concrete'
}
export function pommelMask(pavingArea:PavingArea){
  const area=pavingArea('p.x> -1292.&&p.x< -1272.&&p.y>236.&&p.y<255.')
  return `
if(${area.test}){
  vec2 lot=p;
  float soft=max(.008,(fwidth(p.x)+fwidth(p.y))*.5),streetEdge=0.,landing=0.;
  ${area.paint(road,'streetEdge')}${area.paint(apron,'landing')}${area.paint(eastApron,'landing',true)}
  float area=min(1.,streetEdge+landing);
  r=r*(1.-area)+streetEdge;g*=1.-area;b=b*(1.-area)+area-streetEdge;
}
`
}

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

export function pommelEastLanding(line:Ring){
  if(line[0][0]!==-1275.79||line[0][1]!==254.99)return
  return {south:[line[0],eastDrop[0]],flush:eastDrop,north:[eastDrop.at(-1)!,...line.slice(2)]}
}

// Survey inputs used by the ground compiler.
export const groundSurvey={road,apron,eastApron}

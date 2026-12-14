import {local,type Pt} from './geo.ts'

export const floralYaw=.164
export const garden=(u:number,v:number)=>local(1121.11,286.815,floralYaw,u,v)
export const gardenUV=(x:number,z:number)=>local(0,0,-floralYaw,x-1121.11,z-286.815)
export const beds: [number,number,number,number][]=[
  [-1.731,-8.338,1.858,4.556],[1.873,-8.086,1.839,4.488],
  [-1.637,8.866,1.656,4.669],[1.752,8.971,1.795,4.624]
]
// The arch is open on the north and south. Its stone caps and brick
// base form two pairs of diagonal seat walls facing the centre.
export const arborPosts:Pt[]=[[-.926,-1.524],[.926,-1.524],[1.816,0],[.926,1.524],[-.926,1.524],[-1.816,0]]
export const arborPass=[garden(-.239,-5.333),garden(0,-2.051),garden(0,2.021),garden(-.016,4.901)]
export const arborSouth=[garden(-.055,12.187),garden(-.194,16.94),garden(-.477,20.376)]
export const butterflyWalk:Pt=[993.739,284.792]
export const butterflyYaw=-.23
export const gardenStop=garden(1.138,15.081)
export const gardenPlate=garden(-17.656,-12.618)
export const butterflyCentre:Pt=[992.596,292.394]

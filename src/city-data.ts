import type {Pt,Ring} from './geo.ts'

// Heights are measured from the parent footprint's base, including a
// separately modelled podium when the tower is above shops.
export type CityPart={p:Ring,from:number,h:number,levels:number,style?:string}
export type RoofForm={
  origin:Pt,yaw:number,w:number,d:number,rise:number,hip:number
}
export type CityBlock={
  style:string,wall:number,roof:number,front?:Pt,form?:RoofForm,
  garage?:[x:number,z:number,width:number],
  podium?:[levels:number,height:number],parts?:CityPart[]
}

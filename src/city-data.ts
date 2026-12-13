import type {Pt,Ring} from './geo.ts'

// Heights are measured from the parent footprint's base, including a
// separately modelled podium when the tower is above shops.
export type CityPart={p:Ring,from:number,h:number,levels:number,style?:string}
export type RoofForm={
  origin:Pt,yaw:number,w:number,d:number,rise:number,hip:number
}
export type CoveredPassage={
  p:[Pt,Pt],rings:Ring[],half:number,h:number
}
// A row can span several angled, offset upper-storey walls. from and to
// refer to the original outline. The new ground wall follows the shop
// backs, with gaps recorded in metres along the street.
export type StoreRow={
  from:number,to:number,x:number,z:number,yaw:number,w:number,inset:number,
  gaps:[number,number][]
}
export type StoreFloor={rings:Ring[],h:number,rows:StoreRow[]}
export type CityBlock={
  style:string,wall:number,roof:number,front?:Pt,form?:RoofForm,number?:string,
  ground?:CoveredPassage,
  stores?:StoreFloor,
  retail?:number[],
  wing?:{main:Ring,p:Ring,h:number,form?:RoofForm,levels:number},
  garage?:[x:number,z:number,width:number],
  podium?:[levels:number,height:number],parts?:CityPart[]
}

import type {Pt,Ring} from './geo.ts'
import type {CityBlock} from './city-data.ts'
import type {StreetPlan,Drive,ParkingBank} from './streets-data.ts'
export type {Drive} from './streets-data.ts'
export type Block = {
  id:number, p:Ring, survey?:Ring, holes?:Ring[], name?:string, ref?:string, kind:string, h:number,
  base:number, levels:number, lifted?:number, roof?:string, cladding?:string, colour?:string,
  city?:CityBlock, entries?:Pt[], visit?:boolean, shop?:string, publicLevels?:number
}
export type Line = {p:Ring, type:string, w:number, name?:string, surface:string, bridge?:boolean, sky?:boolean, cross?:boolean, outline?:Ring, markings?:string}
export type Area = {p:Ring, holes?:Ring[], type:string, name?:string, surface:string, sport?:string, lot?:number}
export type Prop = [number,number,string,number]
export type Tree = [number,number,number,number,number?,number?,number?]
export type Store = {p:Ring, name:string, id:number}
export type Room = {p:Ring, ref?:string, name?:string, usage?:string, entries:Pt[]}
export type Venue = {p:Pt, name:string}
export type TeachingSpace={id:string,capacity:number,layout:string,box:[number,number,number,number],
  doors:[number,number,number][],a:number,rows?:number,rise?:number}
// Packed in centimetres. Each glazed panel uses x1,z1,x2,z2 in plan.
export type Assembly=[walls:number[],doors:number[],slants?:number[],rows?:Ring[][],spaces?:TeachingSpace[],glazing?:number[],fan?:{x:number,z:number,radii:number[],error:number,each:number[]},suites?:[string,number,number,number,number,...number[]][],seating?:Record<string,[number,number,number][]>]
export type Campus = {
  blocks:Block[], streets:Line[], areas:Area[], props:Prop[], trees:Tree[], shops:Store[], rooms:Room[], foods:Venue[],
  assembly?:Record<string,Assembly>
  streetPlan?:StreetPlan
  drives?:Drive[]
  parking?:ParkingBank[]
  tiles:string[], date:string, center:Pt, groundSize:number
}

// Park lawns can encompass lakes. Keep the survey order within each layer
// and leave paths and bridges for the subsequent street pass.
export function mapAreas(data:Campus){
  return [...data.areas.filter(a=>a.type!=='water'),...data.areas.filter(a=>a.type==='water')]
}

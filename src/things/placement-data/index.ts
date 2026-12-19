import type {Geometry,Pair,Rect} from './spatial.ts'
export type {Geometry,Pair,Rect}
type Confidence='observed'|'interpreted'|'inferred'
type DateValue=string|[string,string]|{season:string,year:string}
export interface Source {
  publisher:string
  kind:'osm'|'municipal'|'aerial'|'street-photo'|'owner'|'survey'
  url:string
  locator:string
  credit:string
  date:DateValue
  meaning:'capture'|'observation'|'publication'|'edit'|'snapshot'
  retrieved:string
  licence?:string
  correction?:{offset:Pair,reason:string}
}
export interface Evidence {
  source:string
  feature:string
  part:string
  original:unknown
  confidence:Confidence
  reason?:string
  fields:Record<string,unknown>
  properties:Record<string,unknown>
}
type Support={kind:'ground',offset:number}|{kind:'absolute',y:number}|
  {kind:'parent',parent:string,level:number,offset:number}
export interface Placement {
  id:string
  city:'Waterloo'|'Kitchener'|'both'
  variant:string
  status:'active'|'retired'
  geometry:Geometry
  anchor:Pair
  support:Support
  yaw:number|null
  evidence:Evidence[]
  positionSource:string
  source:Source
  confidence:Confidence
  aliases:Pick<Evidence,'source'|'feature'|'part'>[]
  attributes:Record<string,unknown>
  fieldEvidence:Record<string,{source:string,confidence:Confidence,reason?:string}>
  generated?:{rule:string,seed:string|number,fields:string[]}
  replaces?:string
}
export interface PlacementHandle {
  readonly revision:string
  readonly rows:readonly Placement[]
  get(id:string):Placement|undefined
  release():void
}
export interface Coverage {
  city:Placement['city']
  state:'surveyed'|'empty'|'partial'|'unsurveyed'
  geometry:Geometry
  sources:string[]
  gaps:string[]
  date:DateValue
}
export interface PlacementService {
  register(owner:string,family:string):()=>void
  layers():string[]
  coverage(layer:string,signal:AbortSignal):Promise<{coverage:Coverage[],counts:Record<string,number|Record<string,number>>}>
  query(layer:string,rect:Rect,signal:AbortSignal):Promise<PlacementHandle>
  supportY(row:Placement,ready:boolean):number|undefined
}

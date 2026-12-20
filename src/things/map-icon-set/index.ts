import type {Icon} from './catalogue.ts'
export {list,lookup,type Icon} from './catalogue.ts'

export type Style='standard'|'contrast'
export type Size=16|20|32
export interface MapIcons {
  readonly available:boolean
  readonly diagnostic?:string
  lookup(key:string):Icon|undefined
  list(tag?:string):readonly Icon[]
  render(key:string,size:Size,style:Style,selected:boolean):SVGSVGElement|undefined
  setStyle(style:Style):boolean
  /** Pass the map canvas or a positioned container. Publish new projections
   * in local CSS pixels whenever the owner's view or access policy changes. */
  attach(owner:string,surface:Surface,mount:HTMLElement):MapHandle|undefined
}

export type Surface='mini'|'chart'|'phone-map'
export type MapId=number|string
export type MapRecord=Readonly<{
  id:MapId,key:string,name:string,x:number,z:number,permitted:boolean,site?:string,
  role?:'waypoint'|'commitment'|'home'|'owned-vehicle'
}>
export type Box=Readonly<{x:number,y:number,width:number,height:number}>
export type MapView=Readonly<{
  width:number,height:number,clip:'circle'|'rect',exclusions:readonly Box[],
  player:{x:number,z:number},selected?:MapId,
  project(x:number,z:number):{x:number,y:number}
}>
export interface MapHandle {
  /** All permitted records, including co-located services and text-only categories. */
  readonly records:readonly MapRecord[]
  publish(revision:number,records:readonly MapRecord[],view:MapView):boolean
  remove():void
}

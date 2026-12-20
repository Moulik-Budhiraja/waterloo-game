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
}

import type {Icon,Size,Style} from './index.ts'

type Palette={ink:string,gold:string}
export const ns='http://www.w3.org/2000/svg'
type Drawing=SVGSVGElement|SVGGElement
export const validStyle=(s:unknown):s is Style=>s==='standard'||s==='contrast'

// Handset tiles provide their own backing.
export function glyph(icon:Icon,size:Size){
  const svg=document.createElementNS(ns,'svg')
  svg.setAttribute('xmlns',ns)
  svg.setAttribute('viewBox','0 0 16 16')
  svg.setAttribute('width',String(size))
  svg.setAttribute('height',String(size))
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('focusable','false')
  svg.setAttribute('pointer-events','none')
  svg.style.userSelect='none'
  svg.dataset.mapDrawing=icon.key
  silhouette(svg,icon)
  return svg
}
function silhouette(svg:Drawing,icon:Icon){
  const mark=path(svg,icon.path)
  mark.setAttribute('fill','#ffffff')
  mark.setAttribute('fill-rule','evenodd')
}
function path(svg:Drawing,d:string){
  const p=document.createElementNS(ns,'path')
  p.setAttribute('d',d)
  svg.append(p)
  return p
}

// Geometry stays in master units. The backing radius, selection legs and
// perpendicular keyline width stay constant in CSS pixels at all three sizes.
export function draw(icon:Icon,size:Size,style:Style,selected:boolean,palette:Palette){
  const svg=glyph(icon,size)
  backing(svg,size,selected)
  recolour(svg,style,palette)
  return svg
}
export function group(icon:Icon,size:Size,style:Style,selected:boolean,palette:Palette){
  const g=document.createElementNS(ns,'g')
  silhouette(g,icon)
  backing(g,size,selected)
  recolour(g,style,palette)
  return g
}
function backing(svg:Drawing,size:Size,selected:boolean){
  const unit=16/size
  const base=document.createElementNS(ns,'rect')
  base.setAttribute('width','16')
  base.setAttribute('height','16')
  base.setAttribute('rx',String(2*unit))
  svg.prepend(base)
  if(selected){
    const corners=(n:number)=>`M0 0H${n}L0 ${n}ZM16 16H${16-n}L16 ${16-n}Z`
    path(svg,corners((4+Math.SQRT2)*unit))
    path(svg,corners(4*unit))
  }
}
export function recolour(svg:Drawing,style:Style,palette:Palette){
  const [base,,separator,cues]=svg.children
  const ink=style==='standard'?palette.ink:'#000000'
  base.setAttribute('fill',ink)
  separator?.setAttribute('fill',ink)
  cues?.setAttribute('fill',style==='standard'?palette.gold:'#ffffff')
}

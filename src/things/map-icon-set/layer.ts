import {bindLines} from '../localized-text-system/city.ts'
import {legend} from '../localized-text-system/legend.ts'
import {group,ns,recolour} from './draw.ts'
import {lookup,type Style,type Surface} from './index.ts'
import type {Mark} from './placement.ts'
import type {Ui} from '../ui-framework/index.ts'

// One CSS pixel per user unit, independently of the raster map's backing store.
// The button keeps its accessible name. Only its description changes on motion.
export function layer(surface:Surface,mount:HTMLElement,palette:ReturnType<Ui['tokens']>){
  const size=surface==='mini'?16:20
  const root=document.createElementNS(ns,'svg')
  root.dataset.mapLayer=surface
  root.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;user-select:none'
  root.setAttribute('focusable','false')
  root.setAttribute('aria-hidden','true')
  const desc=document.createElement('span')
  desc.hidden=true;desc.dataset.legend=''
  desc.id='map-icons-'+surface
  const parent=mount instanceof HTMLCanvasElement?mount.parentElement!:mount
  const target=mount.id==='mini'?parent:mount
  const attr='aria-describedby'
  parent.append(root,desc)
  target.setAttribute(attr,[target.getAttribute(attr),desc.id].filter(Boolean).join(' '))
  let current:readonly Mark[]=[]
  let mode:Style|undefined
  function paint(marks:readonly Mark[],style:Style){
    let textChanged=current.length!==marks.length
    for(const [i,m] of marks.entries()){
      const old=current[i],{key,id,name}=m.record
      let g=root.children[i] as SVGGElement
      const replace=!old||old.record.key!==key||old.selected!==m.selected
      if(replace){
        const next=group(lookup(key)!,size,style,m.selected,palette)
        if(g)g.replaceWith(next)
        else root.append(next)
        g=next
      }else if(mode!==style)recolour(g,style,palette)
      if(replace||old.record.id!==id)g.dataset.instance=String(id)
      if(replace||old.x!==m.x||old.y!==m.y)
        g.setAttribute('transform',`translate(${m.x-size/2} ${m.y-size/2}) scale(${size/16})`)
      if(!old||old.record.key!==key||old.record.name!==name)textChanged=true
    }
    while(root.children.length>marks.length)root.lastElementChild!.remove()
    if(textChanged)bindLines(desc,marks.map(({record:{key,name}})=>()=>legend(key,name)),undefined,'. ')
    current=marks
    mode=style
  }
  return {paint,restyle(style:Style){paint(current,style)},remove(){
    const refs=target.getAttribute(attr)?.split(/\s+/)??[]
    if(refs.includes(desc.id)){
      const keep=refs.filter(id=>id!==desc.id).join(' ')
      if(keep)target.setAttribute(attr,keep)
      else target.removeAttribute(attr)
    }
    root.remove()
    desc.remove()
    current=[]
  }}
}

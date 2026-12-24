import './handset.css'
import {reduced} from './motion.ts'
import {ref} from './things/localized-text-system/index.ts'
import {copy,phrase,revision} from './things/localized-text-system/screen.ts'

const icons=["M4 8h24v18H4z M11 8V4h10v4M4 15h24M15 15v3h2v-3","M4 8l20-5v6M4 8h24v19H4zM28 14h-9v6h9","M4 12l2-7h20l2 7H4zM6 12v15h20V12M12 27v-9h8v9","M4 7l8-3 8 3 8-3v21l-8 3-8-3-8 3zM12 4v21M20 7v21","M9 26a6 6 0 0 1 0-12 8 8 0 0 1 16 0 6 6 0 0 1 0 12z","M4 16h5l4-10 6 20 4-10h5"]
const colors=['#c87510','#177866','#785bc2','#2875c0','#2679aa','#c44249']
const clocks=new WeakMap<HTMLTimeElement,{minute:number,version:number}>()
export function refreshClock(panel:HTMLElement,minute:number){
  const clock=panel.querySelector<HTMLTimeElement>('header time')
  if(!clock)return
  const last=clocks.get(clock),version=revision()
  minute=Math.floor(minute)
  if(last?.minute===minute&&last.version===version)return
  clocks.set(clock,{minute,version})
  const value=phrase(ref('localized-text-system.value.clock',{value:minute}))
  if(clock.textContent!==value)clock.textContent=value
  panel.classList.toggle('evening',minute<420||minute>=1140)
}
export type HandsetRenderer=(index:number)=>{svg:SVGSVGElement,background?:string}|undefined

export function handset(panel:HTMLElement,minute:number,home:boolean,render?:HandsetRenderer){
  const night=minute<420||minute>=1140
  // Settles whether the pickup moves before the panel is shown.
  reduced()
  panel.className='handset'+(home?' apps':'')+(night?' evening':'')
  const bar=document.createElement('header'),clock=document.createElement('time')
  bar.append(copy('map.location.city'),clock)
  panel.prepend(bar)
  refreshClock(panel,minute)
  if(!home)return
  for(const button of panel.querySelectorAll('div button')){
    const i=Number(button.getAttribute('data-app')??-1)
    if(i<0){button.className+=' contextual';continue}
    const tile=document.createElement('span')
    tile.dataset.handsetApp=String(i)
    tile.setAttribute('aria-hidden','true')
    button.prepend(tile)
  }
  paintApps(panel,render)
}

// Resolve each app once. Repainting the tiles never rewrites a label, control
// ID or contextual row, even if the text changes while the page is open.
export function paintApps(panel:HTMLElement,render?:HandsetRenderer){
  if(!panel.classList.contains('apps'))return
  for(const tile of panel.querySelectorAll<HTMLSpanElement>('span[data-handset-app]')){
    const i=Number(tile.dataset.handsetApp)
    const art=render?.(i)
    tile.style.backgroundColor=art?.background??colors[i]
    if(art)tile.replaceChildren(art.svg)
    else tile.innerHTML='<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><path d="'+icons[i]+'" fill="none" stroke="white" stroke-width="2" stroke-linejoin="round"/></svg>'
  }
}

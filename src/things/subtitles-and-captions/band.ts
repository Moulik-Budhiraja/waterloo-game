import type {Context} from '../feature-modules/index.ts'
import {ref,type Run,type TextService} from '../localized-text-system/index.ts'
import {overlaps,type Ui,type Rect} from '../ui-framework/index.ts'
import {fit,geometry,reader,wrap,type Line} from './layout.ts'
import type {Row,Session} from './session.ts'
import type {Entry} from './index.ts'

export function renderRuns(node:HTMLElement,runs:readonly (Run & {name?:boolean})[]){
  node.replaceChildren(...runs.map(run=>{
    const part=document.createElement(run.isolate?'bdi':'span')
    if(run.isolate)part.dir='auto'
    part.lang=run.lang
    part.textContent=run.text
    if(run.name)part.className='cc-name'
    return part
  }))
}

export type Timer={now:()=>number,after:(ms:number,fn:()=>void)=>()=>void}
export function band(ctx:Context,ui:Ui,text:TextService,state:Session,timer:Timer){
  const host=document.createElement('div'),log=document.createElement('div')
  host.id='cc-band';host.setAttribute('aria-hidden','true')
  log.className='cc-log';log.setAttribute('role','log');log.setAttribute('aria-relevant','additions')
  // Modal ownership makes siblings of a dialog inert. Leave that state on
  // the home container when the accessible log follows an open panel.
  const home=document.createElement('div')
  home.append(log)
  document.getElementById('game')!.append(host,home)
  ctx.onCleanup(()=>{host.remove();log.remove();home.remove()})
  const title=ref('subtitles-and-captions.menu.speech')
  const mount=text.register(ctx.id,{id:'stream',title:text.resolve(title).text,slot:'caption',kind:'hud',capture:'passive',container:host})
  ctx.onCleanup(mount.remove)
  const measure=document.createElement('canvas').getContext('2d')!
  const pages=reader(),recent=new Set<number>()
  const nodes=new Map<number,HTMLElement>()
  let cancel:(()=>void)|undefined,release:(()=>void)|undefined
  let drawing=false,revision=0,content='',bounds='',more=0
  const owned=new Set(['stream','caption'].map(key=>JSON.stringify([ctx.id,key])))
  const body=document.body
  function clear(){
    cancel?.();cancel=undefined
    if(release){release();release=undefined}
    if(body.classList.contains('cc-speaking')){
      body.style.removeProperty('--cc-space')
      body.classList.remove('cc-speaking')
    }
    if(log.parentElement!==home)home.append(log)
    if(host.childElementCount)ui.dismiss(ctx.id,'stream')
    content=bounds=''
    more=0
  }
  ctx.onCleanup(()=>{drawing=true;clear()})
  function announce(entry:Entry,start:boolean){
    const node=nodes.get(entry.token)??document.createElement('div')
    // Only admission adds a live message. Keep the full accessible entry in
    // sync with language, correction and disclosure without re-announcing it.
    if(!start)node.setAttribute('aria-live','off')
    const bearing=entry.channel==='speech'&&entry.direction
    renderRuns(node,bearing?[...entry.runs,{...bearing,text:' '+bearing.text}]:entry.runs)
    if(entry.original){
      const source=document.createElement('bdi')
      renderRuns(source,[entry.original])
      node.append(document.createElement('br'),source)
    }
    if(start){nodes.set(entry.token,node);log.append(node)}
  }
  function paint(area:Rect,lines:Line[],metrics:ReturnType<typeof geometry>){
    const {x,y,width,height}=area
    const box=JSON.stringify([x,y,width,height,metrics])
    const value=JSON.stringify(lines.map(l=>[l.parts,l.row.entry.direct,l.row.entry.sector,l.row.entry.completed,l.row.entry.token]))
    if(box!==bounds){
      release?.()
      bounds=box
      Object.assign(host.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px',
        fontSize:metrics.font+'px',lineHeight:metrics.line+'px'})
      release=ui.reserve(ctx.id,'caption',{x,y,width,height})
    }
    if(value===content)return
    content=value
    mount.present(Object.freeze({title,revision:++revision}))
    const panel=host.firstElementChild!
    let list=panel.querySelector('article')
    if(!list){list=document.createElement('article');panel.append(list)}
    lines.forEach(({row,parts},i)=>{
      const line=list!.children[i]??document.createElement('div')
      if(!line.parentNode)list!.append(line)
      line.className=row.entry.direct?'cc-direct':'cc-overheard'
      line.toggleAttribute('data-recent',row.entry.completed!==undefined)
      renderRuns(line as HTMLElement,parts)
      const sector=row.entry.sector
      if(sector!==undefined&&!lines.slice(0,i).some(l=>l.row===row)){
        const arrow=document.createElement('i')
        arrow.className='cc-arrow'
        arrow.setAttribute('aria-hidden','true')
        arrow.style.transform='rotate('+(sector==='above'?0:sector==='below'?180:sector*45)+'deg)'
        line.prepend(arrow)
      }
    })
    while(list.children.length>lines.length)list.lastChild!.remove()
  }
  function draw(){
    if(drawing||ctx.signal.aborted)return
    drawing=true
    try{
      cancel?.();cancel=undefined
      pages.account(timer.now())
      const rows=state.active()
      for(const row of state.history){
        const id=row.entry.token
        if(recent.has(id)&&pages.remaining(id)>0)rows.push(row)
        else recent.delete(id)
      }
      if(!rows.length||body.matches('.paused,.flying')){
        clear()
        if(state.service.read().pages)state.layout(0)
        return
      }
      const compact=innerWidth<=620,m=geometry(compact,text.read().subtitle)
      const font=(row:Row)=>(row.entry.direct?700:600)+' '+m.font+'px Inter, sans-serif'
      const layout=(width:number)=>rows.map(row=>{
        measure.font=font(row)
        return wrap(row,width-m.px*2-(row.entry.sector===undefined?0:m.font+4),s=>measure.measureText(s).width)
      })
      for(const row of rows){
        measure.font=font(row)
        for(const run of [...row.entry.runs,...row.entry.original?[row.entry.original]:[]]){
          const ink=measure.measureText(run.text)
          m.line=Math.max(m.line,ink.actualBoundingBoxAscent+ink.actualBoundingBoxDescent)
        }
      }
      const {safe}=ui.read(),maxWidth=Math.min(480,safe.width)
      const count=Math.min(3,layout(maxWidth).flat().length)
      const panel=document.querySelector<HTMLElement>('#lift:not([hidden]),#phonePanel[aria-modal=true],.ui-menu[aria-modal=true]')
      const parent=panel??home
      if(log.parentElement!==parent)parent.append(log)
      if(!body.classList.contains('cc-speaking'))body.classList.add('cc-speaking')
      const space=(m.line*Math.min(2,count)+m.py*2+8)+'px'
      if(panel&&body.style.getPropertyValue('--cc-space')!==space)body.style.setProperty('--cc-space',space)
      if(!panel&&body.style.getPropertyValue('--cc-space'))body.style.removeProperty('--cc-space')
      let {occupied}=ui.read()
      // A scale change may have moved the action above our old reservation.
      // Let the framework restore it before measuring the new free strips.
      const rise=parseFloat(document.getElementById('act')?.style.getPropertyValue('--ui-rise')||'0')
      const natural=rise&&occupied.act?{...occupied.act,y:occupied.act.y+rise}:undefined
      if(release&&natural&&overlaps(natural,host.getBoundingClientRect(),8)){
        release();release=undefined;bounds=''
        occupied=ui.read().occupied
      }
      const blocks=Object.entries(occupied).filter(([id])=>!owned.has(id)).map(([,v])=>v)
      if(natural)blocks.push(natural)
      const primary=document.getElementById('primary')
      if(primary?.offsetWidth&&getComputedStyle(primary).visibility==='visible')blocks.push(primary.getBoundingClientRect())
      if(!panel)blocks.push({x:innerWidth/2-22,y:innerHeight/2-22,width:44,height:44})
      let area=fit(safe,blocks,occupied.act,m,count)
      if(!area){
        // Extreme zoom still has the full tagged stream and the scrollable review.
        area={x:safe.x,y:safe.y,width:maxWidth,height:m.line+2*m.py,count:1}
      }
      let lines=layout(area.width)
      if(lines.flat().length>count&&count<3){
        const other=fit(safe,blocks,occupied.act,m,Math.min(3,lines.flat().length))
        if(other&&other.count>area.count){area=other;lines=layout(area.width)}
      }
      const shape=JSON.stringify([area.width,m,text.read().locale])
      const page=pages.select(rows,lines,area.count,shape)
      const h=page.visible.length*m.line+2*m.py
      paint({...area,y:area.y+area.height-h,height:h},page.visible,m)
      more=rows.length-new Set(page.visible.map(l=>l.row.entry.token)).size
      if(Number.isFinite(page.wait))cancel=timer.after(Math.max(1,page.wait),draw)
      if(page.pages!==state.service.read().pages)state.layout(page.pages)
    }finally{drawing=false}
  }
  ctx.onCleanup(state.service.subscribe(({type,entry})=>{
    if(type==='layout')return
    if(type==='reset'){
      recent.clear();pages.clear()
    }
    if(entry){
      announce(entry,type==='start')
      if(type==='end'&&!state.cancelled.has(entry.token))recent.add(entry.token)
      const actors=new Set(state.active().map(r=>r.actor))
      for(const old of state.history)if(actors.has(old.actor)&&old.entry.token!==entry.token)recent.delete(old.entry.token)
    }
    const keep=new Set(state.service.recent().map(r=>r.token))
    for(const [id,node] of nodes)if(!keep.has(id)){nodes.delete(id);node.remove();recent.delete(id)}
    draw()
  }))
  ctx.onCleanup(ui.subscribe(({type})=>{
    if(type==='layout'||type==='open'||type==='close')draw()
  }))
  // A script fallback can finish after the first phrase was measured.
  document.fonts.addEventListener('loadingdone',draw,{signal:ctx.signal})
  const resize=new ResizeObserver(draw)
  ctx.onCleanup(()=>resize.disconnect())
  const primary=document.getElementById('primary')
  if(primary)resize.observe(primary)
  return {draw,more:()=>more}
}

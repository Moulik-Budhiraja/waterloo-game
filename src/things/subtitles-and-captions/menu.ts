import {mapSettings} from '../../map-settings.ts'
import type {Context} from '../feature-modules/index.ts'
import {overlaps,type Ui} from '../ui-framework/index.ts'
import {ref,type TextService,type Preview} from '../localized-text-system/index.ts'
import type {Captions} from './index.ts'
import {renderRuns} from './band.ts'

export function menu(ctx:Context,ui:Ui,text:TextService,service:Captions,more:()=>number){
  const settings=mapSettings(ui)
  const overlay=document.getElementById('overlay')!,resume=document.getElementById('resume')!
  const create=<T extends keyof HTMLElementTagNameMap>(tag:T,id:string)=>{
    const node=document.createElement(tag)
    node.id=id
    return node
  }
  const open=create('button','cc-open'),page=create('section','cc-page'),card=create('section','cc-card')
  const close=create('button','cc-close'),speech=create('button','cc-speech'),size=create('label','cc-size')
  const sounds=create('button','cc-sounds')
  const scale=create('input','cc-scale'),recent=create('button','cc-recent'),reset=create('button','cc-reset')
  const heading=create('strong','cc-heading'),controls=create('section','cc-controls')
  const transcript=create('section','cc-transcript')
  page.hidden=true
  page.setAttribute('role','dialog');page.setAttribute('aria-modal','true')
  sounds.setAttribute('role','switch')
  speech.setAttribute('role','switch')
  scale.type='range';scale.min='1';scale.max='2';scale.step='0.25'
  size.htmlFor=scale.id
  transcript.tabIndex=0
  transcript.hidden=true
  controls.append(speech,sounds,size,scale,recent,reset)
  card.append(heading,close,controls,transcript)
  page.append(card)
  let back:(()=>void)|undefined,preview:Preview|undefined
  const locked=new Set<HTMLElement>()
  function anchor(){
    if(overlay.hidden)return
    const rect=resume.getBoundingClientRect()
    const obstacles=[rect,...['chart','place','travel','credit','weather'].map(id=>document.getElementById(id)!.getBoundingClientRect()).filter(r=>r.width)]
    const left=rect.left-52,top=Math.max(0,rect.top+rect.height/2-22)
    // Prefer the header. On a short map the hit target may need the free
    // strip beside the chart, even when the smaller glyph would have fit.
    const xs=[left,...obstacles.flatMap(r=>[r.left-52,r.right+8])]
    const ys=[top,0,...obstacles.flatMap(r=>[r.top-52,r.bottom+8])]
    const options=ys.flatMap(y=>xs.map(x=>({x,y,width:44,height:44,distance:Math.hypot(left-x,top-y)})))
    const spot=options.filter(b=>b.x>=0&&b.y>=0&&b.x+44<=innerWidth&&b.y+44<=innerHeight&&
      obstacles.every(r=>!overlaps(b,r,8))).sort((a,b)=>a.distance-b.distance)[0]??options[0]
    if(open.style.left!==spot.x+'px')open.style.left=spot.x+'px'
    if(open.style.top!==spot.y+'px')open.style.top=spot.y+'px'
  }
  function review(){
    const entries=service.recent()
    const lines=entries.map(e=>{
      const p=document.createElement('p')
      renderRuns(p,e.runs)
      if(e.original){
        const b=document.createElement('bdi')
        renderRuns(b,[e.original]);p.append(document.createElement('br'),b)
      }
      return p
    })
    transcript.replaceChildren(...lines)
    if(!lines.length)transcript.textContent=text.resolve(ref('subtitles-and-captions.menu.empty')).text
  }
  function refresh(){
    const s=service.settings(),n=more()||service.recent().length
    open.textContent=text.resolve(ref('subtitles-and-captions.menu.short')).text
    open.ariaLabel=page.ariaLabel=s.title
    heading.textContent=transcript.hidden?text.resolve(ref('subtitles-and-captions.menu.accessibility')).text:s.recent
    const section=settings.current()
    if(section){
      heading.textContent=section.entry.textContent
      page.setAttribute('aria-labelledby',heading.id)
    }else page.removeAttribute('aria-labelledby')
    close.textContent=text.resolve(ref(section?'ui-framework.menu.back':'ui-framework.menu.close')).text
    speech.textContent=s.title
    speech.setAttribute('aria-checked',String(s.speech))
    sounds.textContent=s.soundTitle
    sounds.setAttribute('aria-checked',String(s.sounds))
    size.textContent=s.size
    scale.value=String(s.subtitle)
    scale.setAttribute('aria-valuetext',text.format('percent',s.subtitle))
    recent.textContent=n?text.resolve(ref('subtitles-and-captions.menu.more',{n})).text:s.recent
    reset.textContent=text.resolve(ref('subtitles-and-captions.menu.reset')).text
    transcript.ariaLabel=s.recent
    if(!transcript.hidden)review()
    anchor()
  }
  function cancel(){
    preview?.cancel()
    preview=undefined
  }
  function dismiss(){
    if(!back)return
    settings.back(false)
    back();back=undefined
    cancel()
    page.hidden=transcript.hidden=true
    controls.hidden=false
    transcript.replaceChildren()
    document.body.classList.remove('cc-review')
    for(const n of locked)n.inert=false
    locked.clear()
    if(!overlay.hidden)open.focus({preventScroll:true})
  }
  function previous(){if(!settings.back())dismiss()}
  open.onclick=()=>{
    if(back||overlay.hidden||ctx.signal.aborted)return
    back=ui.mapSubview(previous)
    for(const node of overlay.children){
      if(node instanceof HTMLElement&&node!==page&&!node.inert){node.inert=true;locked.add(node)}
    }
    document.body.classList.add('cc-review')
    page.hidden=false
    refresh()
    close.focus({preventScroll:true})
  }
  close.onclick=previous
  sounds.onclick=()=>{if(back)service.settings().toggleSounds()}
  speech.onclick=()=>{if(back)service.settings().toggle()}
  recent.onclick=()=>{
    if(!back)return
    controls.hidden=true;transcript.hidden=false
    refresh();transcript.scrollTop=0;transcript.focus()
  }
  reset.onclick=()=>{if(back){cancel();service.settings().reset()}}
  scale.oninput=()=>{if(back)preview=text.preview({subtitle:scale.valueAsNumber})}
  scale.onchange=()=>{if(back){preview?.confirm();preview=undefined}}
  scale.onpointercancel=cancel
  window.addEventListener('blur',cancel,{signal:ctx.signal})
  ctx.onCleanup(()=>{dismiss();open.remove();page.remove()})
  // Visually left of Resume. Preserve the existing credit → Resume Tab wrap.
  resume.after(open);overlay.append(page)
  ctx.onCleanup(settings.host({controls,card,refresh}))
  const observer=new ResizeObserver(anchor)
  ctx.onCleanup(()=>observer.disconnect())
  for(const id of ['resume','chart','place','travel','weather'])observer.observe(document.getElementById(id)!)
  window.addEventListener('resize',anchor,{signal:ctx.signal})
  ctx.onCleanup(ui.subscribe(({type,snapshot})=>{
    if(type==='close'&&back&&overlay.hidden)dismiss()
    if(type==='open'&&snapshot.owner==='map')refresh()
  }))
  ctx.onCleanup(service.subscribe(()=>{if(back)refresh()}))
  ctx.onCleanup(text.subscribe(refresh))
  refresh()
}

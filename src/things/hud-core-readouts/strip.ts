import {position,type Ui} from '../ui-framework/index.ts'
import type {TextService} from '../localized-text-system/index.ts'
import {gauges,type Body,type Effect,type Gauge,type Meter,type State} from './index.ts'

const id='hud-core-readouts',slot='a-status',key=JSON.stringify([id,slot])
const paths={
  health:'M8 14 3 9C-.5 5.4 3.8-.2 8 4.4 12.2-.2 16.5 5.4 13 9Z',
  stamina:'M9 2 3 9H8L7 14 13 7H8Z',
  injured:'M2.5 9.5 9.5 2.5Q11 1 13 3T13.5 6.5L6.5 13.5Q5 15 3 13T2.5 9.5ZM6 8 8 6 10 8 8 10Z',
  cold:'M8 2V14M2.8 5 13.2 11M2.8 11 13.2 5M6 3 8 5 10 3M6 13 8 11 10 13',
  wet:'M8 2C6 5 3.5 7 3.5 10a4.5 4.5 0 0 0 9 0C12.5 7 10 5 8 2Z',
  drunk:'M6 2 14 5 12 8Q9 11 6 8Z M9 9 7.5 13M5 12 10 14'
}
function symbol(name:keyof typeof paths|'alert'){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path')
  svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false')
  svg.setAttribute('width','16');svg.setAttribute('height','16')
  svg.setAttribute('viewBox','0 0 16 16')
  if(name==='alert'){
    svg.setAttribute('class','body-alert')
    p.setAttribute('fill','currentColor')
    p.setAttribute('d','M1 2H3V10H1ZM1 12H3V14H1Z')
  }else{
    p.setAttribute('d',paths[name])
    p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','2')
    p.setAttribute('stroke-linejoin','round');p.setAttribute('stroke-linecap','round')
  }
  svg.append(p)
  return svg
}
const div=(name:string)=>{
  const node=document.createElement('div')
  node.className=name
  return node
}

function label(text:TextService,name:Gauge|Effect|'title'|'clear'){
  return text.resolve(text.ref(`hud-core-readouts.body.${name}`))
}
function value(text:TextService,m:Meter){
  return text.resolve(text.ref(`hud-core-readouts.body.${m.empty?'empty':m.low?'low':'value'}`,{amount:m.fraction}))
}
export function details(text:TextService,s:State){
  return [...gauges.flatMap(k=>s[k]?[label(text,k).text+' '+value(text,s[k]).text]:[]),
    ...s.conditions.map(k=>label(text,k).text)]
}
type Rows={meters:Gauge[],icons:readonly Effect[],compact:boolean}
function draw(root:HTMLElement,text:TextService,s:State,rows:Rows){
  const {meters,icons,compact}=rows
  const title=label(text,'title')
  root.setAttribute('aria-label',title.text);root.lang=title.locale
  root.removeAttribute('tabindex')
  root.classList.add('body-strip')
  root.classList.toggle('body-compact',compact)
  root.querySelector('button')!.tabIndex=-1
  root.querySelector('output')!.setAttribute('aria-hidden','true')
  const bars=div('body-bars'),conditions=div('body-effects')
  for(const name of meters){
    const m=s[name]!,row=div('body-meter'),track=div('body-track'),fill=div('body-fill')
    row.dataset.gauge=name
    row.setAttribute('role','meter');row.setAttribute('aria-label',label(text,name).text)
    row.setAttribute('aria-valuemin','0');row.setAttribute('aria-valuemax',String(m.maximum))
    row.setAttribute('aria-valuenow',String(m.current));row.setAttribute('aria-valuetext',value(text,m).text)
    track.setAttribute('aria-hidden','true')
    fill.style.width=m.fraction*100+'%'
    track.append(fill)
    row.append(symbol(name),track)
    if(m.low)row.append(symbol('alert'))
    if(!compact){
      const number=document.createElement('span')
      number.setAttribute('aria-hidden','true');number.textContent=text.format('percent',m.fraction)
      row.append(number)
    }
    bars.append(row)
  }
  for(const name of icons){
    const mark=div('body-effect'),caption=label(text,name)
    mark.dataset.effect=name
    mark.setAttribute('role','img');mark.setAttribute('aria-label',caption.text);mark.lang=caption.locale
    mark.append(symbol(name))
    if(icons.length===1&&(!compact||text.read().text===1))mark.append(caption.text)
    conditions.append(mark)
  }
  for(const child of root.querySelectorAll(':scope > .body-bars,:scope > .body-effects'))child.remove()
  if(meters.length)root.append(bars)
  if(icons.length)root.append(conditions)
}

// Include native controls that aren't in Ui.read yet. Never reserve against
// the action (a reservation can actually move the prompt in Ui.layout).
export function strip(ui:Ui,text:TextService,body:Body,hud:HTMLElement){
  const {service}=body,{target}=ui.tokens()
  const message=div('body-message')
  message.setAttribute('role','status');message.setAttribute('aria-live','polite');message.setAttribute('aria-atomic','true')
  const extra=['primary','boundary','routeHint'].map(id=>document.getElementById(id)).filter(n=>!!n)
  let panel:HTMLElement|undefined,signature='',revision=0,queued=false,stopped=false
  let start:State|undefined
  let desktop:{key:string,width:number}|undefined
  function hide(){
    if(panel){panel=undefined;signature='';ui.dismiss(id,slot)}
    body.placed()
  }
  function layout(){
    const s=service.read()
    const meters=gauges.filter(k=>s[k]?.low||s.deadlines[k]!==undefined)
    const icons=s.deadlines.conditions===undefined?[]:s.conditions
    if(s.suppressed||!meters.length&&!icons.length){hide();return}
    const {safe,occupied}=ui.read(),radar=occupied.map
    if(!radar){hide();return}
    const obstacles=Object.entries(occupied).filter(([k])=>k!==key).map(([,r])=>r)
    obstacles.push({x:(innerWidth-target)/2,y:(innerHeight-target)/2,width:target,height:target})
    for(const n of extra){
      const r=n.getBoundingClientRect()
      if(!occupied[n.id]&&r.width&&r.height&&getComputedStyle(n).visibility==='visible')obstacles.push(r)
    }
    const options:Rows[]=[]
    if(innerWidth>620&&!matchMedia('(pointer:coarse)').matches)options.push({meters,icons,compact:false})
    options.push({meters,icons,compact:true})
    if(icons.length&&meters.length)options.push({meters,icons:[],compact:true})
    for(const rows of options){
      const {compact,meters,icons}=rows,scale=text.read().text
      const next=JSON.stringify([compact,meters.map(k=>[k,s[k]]),icons])
      const sizeKey=next+text.read().revision
      // A long percentage can widen the strip, but never shorten a track
      // as the player recovers. Remember failed full sizes across compact reflow.
      const width=compact?100:desktop?.key===sizeKey?desktop.width:192
      const lines=meters.length+Number(!!icons.length)
      const effectHeight=icons.length===1?22*scale:icons.length?22:0
      const height=compact?8+(Number(!!meters.length)+Number(!!icons.length))*19:
        10+meters.length*22*scale+effectHeight+2*(lines-1)
      if(width>safe.width)continue
      const place=(w:number,h:number)=>w<=safe.width?position('status',{x:0,y:0,width:w,height:h},safe,obstacles,radar,occupied.act??radar):undefined
      if(!place(width,height))continue
      if(signature!==next){
        signature=next
        ui.present(id,slot,{revision:++revision,title:label(text,'title').text,localize:()=>root=>{
          panel=root;draw(root,text,s,rows)
        }})
      }
      if(panel){
        const actual=panel.getBoundingClientRect()
        if(!compact)desktop={key:sizeKey,width:actual.width}
        const rect=place(actual.width,actual.height)
        if(!rect)continue
        const style=panel.style
        if(style.visibility!=='visible')style.visibility='visible'
        if(style.left!==rect.x+'px')style.left=rect.x+'px'
        if(style.top!==rect.y+'px')style.top=rect.y+'px'
        const {x,y,width,height}=panel.getBoundingClientRect()
        body.placed({x,y,width,height})
      }
      return
    }
    hide()
  }
  function schedule(){
    if(stopped||queued)return
    queued=true
    queueMicrotask(()=>{
      queued=false
      if(stopped)return
      layout()
      const s=service.read(),prior=start
      start=undefined
      if(!prior||s.suppressed)return
      const lines:string[]=[]
      for(const k of gauges){
        const m=s[k]
        if(m&&prior[k]&&m.low!==prior[k].low)lines.push(label(text,k).text+' '+value(text,m).text)
      }
      if(prior.conditions.join()!==s.conditions.join())
        lines.push(...(s.conditions.length?s.conditions.map(k=>label(text,k).text):[label(text,'clear').text]))
      if(lines.length){
        message.lang=text.read().locale
        message.textContent=lines.join('. ')
      }
    })
  }
  const unsubscribe=service.subscribe(({previous,current,reason})=>{
    if(reason==='layout')return
    if(reason==='commit')start??=previous
    if((reason==='withdraw'||reason==='expiry')&&message.textContent)message.textContent=''
    if(current.suppressed){
      start=undefined;message.textContent='';message.remove();hide()
    }else{
      if(!message.isConnected)hud.append(message)
      schedule()
    }
  })
  if(!service.read().suppressed)hud.append(message)
  const resize=new ResizeObserver(schedule),visibility=new MutationObserver(schedule)
  for(const n of extra){
    resize.observe(n)
    visibility.observe(n,{attributes:true,attributeFilter:['hidden','class','style']})
  }
  schedule()
  return {schedule,stop(){
    stopped=true
    unsubscribe();resize.disconnect();visibility.disconnect()
    message.remove();hide()
  }}
}

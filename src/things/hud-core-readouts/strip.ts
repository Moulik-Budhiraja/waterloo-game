import {position,type Ui,type Rect} from '../ui-framework/index.ts'
import type {TextService} from '../localized-text-system/index.ts'
import {accounts,gauges,type Body,type Extension,type Effect,type Gauge,type State} from './index.ts'
import {label,value,account,handName,figures,ruler,readingText,appendText,type Measure} from './readings.ts'
export {details} from './readings.ts'

const id='hud-core-readouts',slot='a-status',money='b-balance'
const own=new Set([slot,money].map(k=>JSON.stringify([id,k])))
const paths={
  fists:'M2 8V5Q3 3 5 5V8 3Q6.5 1 8 3V8 3Q9.5 1 11 3V8 5Q14 3 14 6V10L11 14H5L2 10ZM3 8H8L7 11',
  cup:'M2 4H11V11Q11 14 8 14H5Q2 14 2 11ZM11 6H13Q16 8 13 10H11M5 1V2M8 1V2',
  parcel:'M2 5 8 2 14 5V11L8 14 2 11ZM2 5 8 8 14 5M8 8V14',
  satchel:'M2 5H14V14H2ZM5 5V2H11V5M2 7 8 10 14 7M8 9V11',
  books:'M13 2H4Q1 4 4 6H13ZM3 9H12Q15 11 12 13H3Z',
  cash:'M2 4H14V12H2ZM10 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  card:'M2 3H14V13H2ZM2 7H14M5 10H7',
  phone:'M4 2H12V14H4ZM7 11H9',
  food:'M2 7H14L11 13H5ZM4 4 5 2M8 4 9 2',
  person:'M5 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M2 14Q8 5 14 14',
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

type Rows={meters:Gauge[],icons:readonly Effect[],hand:boolean,caption:boolean,compact:boolean}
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
  const hand=div('body-hand')
  if(rows.hand){
    const name=handName(text,s)
    hand.setAttribute('role','img');hand.setAttribute('aria-label',name.text);hand.lang=name.locale
    hand.append(symbol(s.hand!.mark))
    if(rows.caption)appendText(hand,name)
    else if(!icons.length)hand.append('›')
    if(compact)conditions.append(hand)
  }
  for(const name of icons){
    const mark=div('body-effect'),caption=label(text,name)
    mark.dataset.effect=name
    mark.setAttribute('role','img');mark.setAttribute('aria-label',caption.text);mark.lang=caption.locale
    mark.append(symbol(name))
    if(icons.length===1&&(!compact||!rows.hand&&rows.caption))mark.append(caption.text)
    conditions.append(mark)
  }
  conditions.classList.toggle('body-named',compact&&rows.caption)
  for(const child of root.querySelectorAll(':scope > .body-bars,:scope > .body-effects,:scope > .body-hand'))child.remove()
  if(meters.length)root.append(bars)
  if(rows.hand&&!compact)root.append(hand)
  if(conditions.childElementCount)root.append(conditions)
}

function drawMoney(root:HTMLElement,text:TextService,model:ReturnType<typeof figures>){
  const {compact,rows,width}=model
  root.classList.add('money-strip')
  root.classList.toggle('money-compact',compact)
  root.style.width=width+'px'
  root.lang=text.read().locale
  root.removeAttribute('tabindex')
  root.querySelector('button')!.tabIndex=-1
  root.querySelector('output')!.setAttribute('aria-hidden','true')
  const icon=root.querySelector('img[data-map-icon]')
  for(const n of root.querySelectorAll('.money-account'))n.remove()
  for(const a of rows){
    const row=div('money-account'),mark=div('money-mark'),name=div('money-name')
    row.dataset.account=a.key
    row.setAttribute('role','img');row.setAttribute('aria-label',a.full)
    row.classList.toggle('money-split',a.split)
    if(a.key==='cash'){
      if(icon)mark.append(icon)
      mark.append(symbol('cash'))
    }else mark.append(symbol('card'))
    name.append(mark)
    if(!compact)name.append(a.name)
    row.append(name)
    if(a.total){
      const total=div('money-total')
      total.append(a.total)
      row.append(total)
    }
    if(a.tick){
      const tick=div(a.credit?'money-tick credit':'money-tick debit')
      tick.append(a.tick)
      row.append(tick)
    }
    for(const child of row.children)child.setAttribute('aria-hidden','true')
    root.append(row)
  }
}

// A row is a single line. The label can yield to the value, then to a
// chevron, but the full translation is always available in Wallet and AX.
function extraRows(text:TextService,entries:Extension[],compact:boolean,width:number,measure:Measure){
  const size=(compact?14:16)*text.read().text,gap=compact?4:6
  return entries.map(e=>{
    const {name,value,warning,full}=readingText(text,e)
    const available=width-(compact?8:16)-(warning?measure(size,'!')+gap:0)-(e.fraction===undefined?0:26+gap)
    const number=measure(size,value.text)
    const display=measure(size,name.text)+gap+number<=available?'both':
      number+measure(size,'›')+gap<=available?'value':'more'
    return {e,name,value,warning,full,display}
  })
}
function drawExtras(root:HTMLElement,rows:ReturnType<typeof extraRows>){
  for(const n of root.querySelectorAll('.readout-extra'))n.remove()
  for(const {e,name,value,warning,full,display} of rows){
    const line=div('readout-extra')
    line.dataset.channel=e.id
    line.setAttribute('role','img')
    line.setAttribute('aria-label',full)
    if(warning)line.append('!')
    if(display==='both'){
      const title=div('readout-label')
      appendText(title,name)
      line.append(title)
    }else line.append('›')
    if(e.fraction!==undefined){
      const track=div('readout-track'),fill=div('readout-fill')
      fill.style.width=e.fraction*100+'%'
      track.append(fill)
      line.append(track)
    }
    if(display!=='more'){
      const number=div('readout-value')
      appendText(number,value)
      line.append(number)
    }
    root.append(line)
  }
}

function move(panel:HTMLElement,rect:Rect){
  const style=panel.style
  if(style.visibility!=='visible')style.visibility='visible'
  if(style.left!==rect.x+'px')style.left=rect.x+'px'
  if(style.top!==rect.y+'px')style.top=rect.y+'px'
  const {x,y,width,height}=panel.getBoundingClientRect()
  return {x,y,width,height}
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
  let funds:HTMLElement|undefined,finance=''
  function hide(aim?:Rect){
    if(panel){panel=undefined;signature='';ui.dismiss(id,slot)}
    if(funds){funds=undefined;finance='';ui.dismiss(id,money)}
    body.placed(undefined,undefined,aim)
  }
  function layout(){
    const s=service.read()
    const meters=gauges.filter(k=>s[k]?.low||s.deadlines[k]!==undefined)
    const icons=s.deadlines.conditions===undefined?[]:s.conditions
    const hand=s.deadlines.hand!==undefined&&!!s.hand,balances=s.deadlines.balances!==undefined
    const aim={x:(innerWidth-target)/2,y:(innerHeight-target)/2,width:target,height:target}
    if(s.suppressed||!meters.length&&!icons.length&&!hand&&!balances&&!s.extensions.length){hide(aim);return}
    const {safe,occupied}=ui.read(),radar=occupied.map
    if(!radar){hide();return}
    const obstacles=Object.entries(occupied).filter(([k])=>!own.has(k)).map(([,r])=>r)
    obstacles.push(aim)
    for(const n of extra){
      const r=n.getBoundingClientRect()
      if(!occupied[n.id]&&r.width&&r.height&&getComputedStyle(n).visibility==='visible')obstacles.push(r)
    }
    const place=(slot:string,width:number,height:number,other?:Rect)=>width<=safe.width?
      position(slot,{x:0,y:0,width,height},safe,other?[...obstacles,other]:obstacles,radar,occupied.act??radar):undefined
    const fine=innerWidth>620&&!matchMedia('(pointer:coarse)').matches
    const scale=text.read().text,measure=ruler(hud),options:Rows[]=[]
    if(meters.length||icons.length||hand){
      if(fine)options.push({meters,icons,hand,compact:false,caption:true})
      const lone=hand&&!icons.length?handName(text,s).text:!hand&&icons.length===1?label(text,icons[0]).text:''
      if(lone&&measure(14*scale,lone)<=73)options.push({meters,icons,hand,compact:true,caption:true})
      options.push({meters,icons,hand,compact:true,caption:false})
      if((icons.length||hand)&&meters.length)options.push({meters,icons:[],hand:false,compact:true,caption:false})
      const low=meters.filter(k=>s[k]!.low)
      if(low.length&&low.length<meters.length)options.push({meters:low,icons:[],hand:false,compact:true,caption:false})
    }
    // Secure both core placements first. Expanding either panel must leave
    // the other one intact, including when controls consume the safe area.
    let status:Rect|undefined,balance:Rect|undefined
    let bodyRows:Rows|undefined,moneyRows:ReturnType<typeof figures>|undefined
    for(const rows of options){
      const {compact,meters,icons,hand}=rows
      const lines=meters.length+Number(!!icons.length)+Number(hand)
      const height=compact?8+Number(!!meters.length)*19+Number(hand||!!icons.length)*19*(rows.caption?scale:1):
        10+(meters.length+Number(hand)+Number(icons.length===1))*22*scale+(icons.length>1?22:0)+2*(lines-1)
      const width=compact?100:Math.ceil(Math.max(192,
        ...meters.map(k=>140+measure(16*scale,text.format('percent',s[k]!.fraction))),
        hand?40+measure(16*scale,handName(text,s).text):0,
        icons.length===1?40+measure(16*scale,label(text,icons[0]).text):0))
      status=place('status',width,height)
      if(status){bodyRows=rows;break}
    }
    if(balances){
      const latest=(s.balances?.bank?.sequence??0)>(s.balances?.cash?.sequence??0)?'bank':'cash'
      const choices=[...fine?[figures(text,s,false,measure)]:[],figures(text,s,true,measure),
        figures(text,s,true,measure,latest),figures(text,s,true,measure,latest==='bank'?'cash':'bank')]
      for(const model of choices){
        balance=place('balance',model.width,model.height,status)
        if(balance){moneyRows=model;break}
      }
    }
    function expand(which:'status'|'balance',core:Rect|undefined,other:Rect|undefined,compact?:boolean){
      const rows=s.extensions.filter(e=>e.slot===which).slice(0,2)
      for(const small of compact===undefined?(fine?[false,true]:[true]):[compact]){
        const width=core?.width??(small?(which==='status'?100:176):192)
        const base=core?.height??(small?8:which==='status'?10:12)
        const gap=!small&&which==='status'?2:0
        for(let n=rows.length;n>0;n--){
          const height=base+n*(small?19:22)*scale+gap*(core?n:n-1)
          const rect=place(which,width,height,other)
          if(rect)return {rect,compact:small,rows:extraRows(text,rows.slice(0,n),small,width,measure)}
        }
      }
      return {rect:core,compact:compact??!fine,rows:[]}
    }
    const left=expand('status',status,balance,bodyRows?.compact)
    status=left.rect
    const right=expand('balance',balance,status,moneyRows?.compact)
    balance=right.rect
    if(status){
      const rows=bodyRows??{meters:[],icons:[],hand:false,compact:left.compact,caption:false}
      const width=status.width
      const next=JSON.stringify([rows,rows.meters.map(k=>s[k]),rows.hand&&s.hand,width,left.rows])
      if(signature!==next){
        signature=next
        ui.present(id,slot,{revision:++revision,title:label(text,'title').text,localize:()=>root=>{
          panel=root;root.style.width=width+'px'
          draw(root,text,s,rows)
          drawExtras(root,left.rows)
        }})
      }
    }else if(panel){panel=undefined;signature='';ui.dismiss(id,slot)}
    if(balance){
      const model=moneyRows??{rows:[],compact:right.compact,width:balance.width,height:balance.height}
      const next=JSON.stringify([model,right.rows])
      if(next!==finance){
        finance=next
        ui.present(id,money,{revision:++revision,title:text.resolve(text.ref('hud-core-readouts.money.title')).text,
          icon:model.rows.some(r=>r.key==='cash')?'map:wallet':undefined,
          localize:()=>root=>{funds=root;drawMoney(root,text,model);drawExtras(root,right.rows)}})
      }
    }else if(funds){funds=undefined;finance='';ui.dismiss(id,money)}
    // Presenting the second slot runs Ui.layout on both. Apply the extra
    // control constraints once, after the framework's last placement.
    body.placed(status&&panel&&move(panel,status),balance&&funds&&move(funds,balance),aim)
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
      if(s.deadlines.hand!==undefined&&prior.hand?.id!==s.hand?.id)lines.push(handName(text,s).text)
      if(prior.conditions.join()!==s.conditions.join())
        lines.push(...(s.conditions.length?s.conditions.map(k=>label(text,k).text):[label(text,'clear').text]))
      for(const k of accounts)if(s.deadlines[k]!==undefined&&prior.balances?.[k]?.sequence!==s.balances?.[k]?.sequence)
        lines.push(account(text,s,k).full)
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

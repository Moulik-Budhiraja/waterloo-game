import type {TextService,Resolution} from '../localized-text-system/index.ts'
import {accounts,gauges,rowKey,type Extension,type Account,type Effect,type Gauge,type HudReadouts,type Meter,type State} from './index.ts'

export function label(text:TextService,name:Gauge|Effect|'title'|'clear'){
  return text.resolve(text.ref(`hud-core-readouts.body.${name}`))
}
export function value(text:TextService,m:Meter){
  return text.resolve(text.ref(`hud-core-readouts.body.${m.empty?'empty':m.low?'low':'value'}`,{amount:m.fraction}))
}
export function handName(text:TextService,s:State){
  return text.resolve(s.hand!.name)
}
export function account(text:TextService,s:State,key:Account){
  const current=s.balances?.[key],delta=current?.delta
  const name=text.resolve(text.ref(`hud-core-readouts.money.${key}`)).text
  const total=current?text.format('cents',current.cents):text.resolve(text.ref('hud-core-readouts.money.missing')).text
  const last=!delta?'':delta>0?text.resolve(text.ref('hud-core-readouts.money.credit',{amount:delta})).text:text.format('cents',delta)
  const tick=s.deadlines[key]===undefined?'':last
  return {key,name,total,last,tick,credit:!!delta&&delta>0,full:[name,total,tick].filter(Boolean).join(' ')}
}

export function readingText(text:TextService,e:Extension){
  const name=text.resolve(e.name),value=text.resolve(e.value)
  const warning=e.urgency==='warning'?text.resolve(text.ref('hud-core-readouts.extension.warning')).text:''
  const percent=e.fraction===undefined?'':text.format('percent',e.fraction)
  return {name,value,warning,full:[warning,name.text,value.text,percent].filter(Boolean).join(' ')}
}
export function appendText(node:HTMLElement,part:Resolution){
  for(const run of part.runs){
    const span=document.createElement(run.isolate?'bdi':'span')
    span.lang=run.lang
    span.textContent=run.text
    node.append(span)
  }
}
function reviewRows(text:TextService,s:State){
  const rows=new Map<string,string>()
  for(const k of gauges)if(s[k])rows.set(k,label(text,k).text+' '+value(text,s[k]).text)
  if(s.balances)for(const k of accounts){
    const {name,total}=account(text,s,k)
    rows.set(k,name+' '+total)
  }
  if(s.hand)rows.set('hand',text.resolve(text.ref('hud-core-readouts.hand.title')).text+' · '+handName(text,s).text)
  for(const k of s.conditions)rows.set(k,label(text,k).text)
  for(const e of s.extensions)rows.set(rowKey(e.owner,e.id),readingText(text,e).full)
  if(s.balances)for(const k of accounts){
    const {name,last}=account(text,s,k)
    if(last)rows.set('last-'+k,text.resolve(text.ref('hud-core-readouts.money.history')).text+' · '+name+' '+last)
  }
  return rows
}
export function details(text:TextService,s:State){return [...reviewRows(text,s).values()]}

export function wallet(page:HTMLElement,text:TextService,service:HudReadouts){
  const list=document.createElement('ul'),nodes=new Map<string,HTMLLIElement>()
  const versions=new WeakMap<HTMLElement,string>()
  list.className='readout-review'
  function update(){
    const s=service.read()
    if(s.reviewHidden){list.remove();return}
    const rows=reviewRows(text,s)
    if(list.lang!==text.read().locale)list.lang=text.read().locale
    for(const [key,node] of nodes)if(!rows.has(key)){node.remove();nodes.delete(key)}
    let index=0
    for(const [key,line] of rows){
      const node=nodes.get(key)??document.createElement('li')
      if(!nodes.has(key)){nodes.set(key,node);node.dataset.reading=key}
      const e=key.startsWith('extension:')&&s.extensions.find(r=>rowKey(r.owner,r.id)===key)
      if(e){
        const {name,value,warning}=readingText(text,e)
        const version=JSON.stringify([name.runs,value.runs,line])
        if(versions.get(node)!==version){
          versions.set(node,version)
          node.replaceChildren(warning?warning+' ':'')
          appendText(node,name)
          node.append(' ')
          appendText(node,value)
          if(e.fraction!==undefined)node.append(' '+text.format('percent',e.fraction))
        }
      }else if(key==='hand'){
        const hand=handName(text,s)
        const version=JSON.stringify([hand.runs,line])
        if(versions.get(node)!==version){
          versions.set(node,version)
          node.replaceChildren(text.resolve(text.ref('hud-core-readouts.hand.title')).text+' · ')
          appendText(node,hand)
        }
      }else if(node.textContent!==line)node.textContent=line
      if(list.children[index]!==node)list.insertBefore(node,list.children[index]??null)
      index++
    }
    if(!list.isConnected)page.append(list)
  }
  update()
  const off=service.subscribe(update),unsub=text.subscribe(update)
  return ()=>{off();unsub();list.remove()}
}

// Measure the actual Inter tabular runs, including the locale's separators.
// Keep only the current layout pass. This never runs on simulation ticks.
export function ruler(hud:HTMLElement){
  const span=document.createElement('span')
  span.style.cssText='position:absolute;visibility:hidden;white-space:pre;pointer-events:none;font-variant-numeric:tabular-nums'
  const cache=new Map<string,number>()
  return (size:number,run:string)=>{
    const key=size+' '+run
    if(!cache.has(key)){
      span.style.font='600 '+size+'px Inter,sans-serif'
      span.style.fontVariantNumeric='tabular-nums'
      span.textContent=run
      hud.append(span)
      cache.set(key,span.getBoundingClientRect().width)
      span.remove()
    }
    return cache.get(key)!
  }
}
export type Measure=ReturnType<typeof ruler>

export function figures(text:TextService,s:State,compact:boolean,measure:Measure,only?:Account){
  const scale=text.read().text,size=(compact?14:16)*scale
  const rows=(only?[only]:accounts).map(k=>{
    const a=account(text,s,k)
    let total=a.total,tick=a.tick,split=false
    if(compact){
      if(tick&&measure(size,total)+4+measure(size,tick)>148)total=''
      if(measure(size,tick||total)>148){
        total=''
        tick=(tick?tick[0]:'')+'›'
      }
    }else split=measure(size,a.name)+measure(size,total)+32>176
    return {...a,total,tick,split}
  })
  const lines=compact?rows.length:rows.reduce((sum,r)=>sum+1+Number(!!r.tick)+Number(r.split),0)
  const width=compact?176:Math.max(192,...rows.map(r=>16+Math.ceil(Math.max(
    measure(size,r.tick),measure(size,r.total),measure(size,r.name)+24))))
  return {rows,compact,width,height:(compact?8:12)+lines*(compact?19:22)*scale}
}

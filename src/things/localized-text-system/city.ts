import {ref,literal,resolve,type Reference,type Resolution} from './index.ts'
import {english,fixed,wording,revision,type StaticKey} from './screen.ts'

export type Line=string|Reference|(()=>Reference)
export type Lines=Line|readonly Line[]
type Features={app?:number,physical?:boolean}
export type Choice=[string,()=>void,boolean?] & Features & {field?:Reference}

// Keep the tuple consumed by the gameplay owners and their English replay scripts.
export function choice(field:Reference,run:()=>void,features:Features={},danger?:boolean):Choice{
  const tuple:Choice=[english(field),run]
  if(danger)tuple.push(true)
  tuple.field=field
  if(features.app!==undefined)tuple.app=features.app
  if(features.physical)tuple.physical=true
  return tuple
}
export function relabel(point:{label:string,text?:Reference},text:Reference){
  point.label=english(text);point.text=text
}
export const label=(key:StaticKey)=>fixed(key)
export const cents=(dollars:number)=>Math.round(dollars*100)
export const verbatim=(value:unknown)=>literal(String(value),'en-CA')
export const original=(value:string)=>ref('city.dialog.original',{value:literal(value,'en-CA')})
export function alias(line:Line){
  return typeof line==='string'?line:english(typeof line==='function'?line():line)
}

// Only nodes explicitly mounted by an owner are patched. A detached page releases
// its records automatically. Editable children and independent SVG mounts survive.
const fields=new WeakMap<HTMLElement,()=>void>()
export function bindLines(node:HTMLElement,lines:Lines,attribute?:string,separator='\n'){
  const list:readonly Line[]=Array.isArray(lines)?lines:[lines]
  const paint=()=>{
    const parts:Resolution[]=list.filter(Boolean).map(line=>wording(
      typeof line==='string'?original(line):typeof line==='function'?line():line))
    if(attribute){
      const value=parts.map(p=>p.text).join('\n')
      if(node.getAttribute(attribute)!==value)node.setAttribute(attribute,value)
      return
    }
    const nodes:Node[]=[]
    const lang=parts.length===1&&parts[0].runs.length===1?parts[0].runs[0].lang:parts[0]?.locale??document.documentElement.lang
    for(const [i,part] of parts.entries()){
      if(i)nodes.push(document.createTextNode(separator))
      for(const run of part.runs){
        if(!run.isolate&&run.lang===lang)nodes.push(document.createTextNode(run.text))
        else{
          const span=document.createElement(run.isolate?'bdi':'span')
          span.lang=run.lang;span.textContent=run.text;nodes.push(span)
        }
      }
    }
    node.lang=lang
    const tile=node.querySelector(':scope > [data-handset-app]')
    if(tile)nodes.unshift(tile)
    node.replaceChildren(...nodes)
    if(node instanceof HTMLButtonElement){
      const failure=parts.find(p=>p.fallback&&p.fallback!=='translation')
      node.disabled=!!failure
      if(failure)node.setAttribute('aria-description',failure.text)
      else node.removeAttribute('aria-description')
    }
  }
  fields.set(node,paint)
  node.dataset.localField=''
  paint()
}
export function refreshLegends(){
  for(const n of document.querySelectorAll?.<HTMLElement>('[data-legend][data-local-field]')??[])fields.get(n)?.()
}
export function refreshPage(panel:HTMLElement){
  if(panel.hidden)return
  for(const n of panel.querySelectorAll<HTMLElement>('[data-local-field]'))fields.get(n)?.()
  const heading=panel.querySelector('strong')
  if(heading)panel.setAttribute('aria-label',heading.textContent!)
  panel.dataset.textRevision=String(revision())
  const focus=document.activeElement
  if(focus&&focus!==panel&&panel.contains(focus))focus.scrollIntoView({block:'nearest'})
}

type Entry={line:string,field:Reference,cents:number,wage?:boolean}
export type History={history:string[],historyText?:(Entry|null)[]}
export function remember(data:History,line:string,field:Reference,cents=0,wage=false){
  const records=aligned(data)
  records.unshift({line,field,cents,...wage?{wage}: {}})
  data.history.unshift(line)
  data.history.length=Math.min(10,data.history.length)
  data.historyText=records.slice(0,data.history.length)
}
function aligned(data:History){
  return data.history.map((line,i)=>{
    const entry=data.historyText?.[i]
    if(!entry||entry.line!==line||!Number.isSafeInteger(entry.cents)||!entry.field?.key)return null
    // An old save or foreign writer can remove, move or damage the sidecar.
    return resolve(entry.field,'en-CA').fallback?null:entry
  })
}
export function historyLines(data:History,count=10):Line[]{
  const records=aligned(data)
  if(!records.length)return [fixed('wallet.history.empty')]
  return records.slice(0,count).map((entry,i)=>{
    if(!entry)return ref('wallet.history.legacy',{line:literal(data.history[i],'en-CA')})
    const {field,cents,wage}=entry
    if(!cents)return field
    return ()=>{
      const value=wording(field)
      const event=literal(value.text,value.runs.length===1?value.runs[0].lang:value.locale)
      return ref(wage?'wallet.history.wage':cents<0?'wallet.history.debit':'wallet.history.credit',{event,amount:Math.abs(cents)})
    }
  })
}

import {ref,literal,type Reference} from './index.ts'
import {english,fixed,phrase,revision,wording,type StaticKey} from './screen.ts'

export type Caption={label:string,text?:Reference}
export function caption(text:Reference):Caption{return {label:english(text),text}}
export function action(key:StaticKey){return caption(fixed(key))}
export const original=(label:string)=>ref('interaction.action.original',{action:literal(label,'en-CA')})
export function controlText({label,text}:Caption){
  const result=wording(text??original(label))
  return {label:result.text,runs:result.runs,lang:result.runs.length===1?result.runs[0].lang:result.locale}
}

// During modal focus the owner retains the button but suspends its winner.
// Retain only the displayed words, never a handle, target or permission.
const displayed=new WeakMap<HTMLElement,Caption & {revision:number}>()
export function primaryText(node:HTMLElement,offer?:Caption){
  const last=displayed.get(node)
  const current=offer??last
  if(!current)return
  const version=revision()
  if(last&&last.revision===version&&last.label===current.label&&last.text===current.text)return
  displayed.set(node,{label:current.label,text:current.text,revision:version})
  const {label,lang}=controlText(current)
  node.textContent=label
  node.lang=lang
  node.setAttribute('aria-label',phrase(ref('interaction.action.primary',{action:literal(label)})))
}

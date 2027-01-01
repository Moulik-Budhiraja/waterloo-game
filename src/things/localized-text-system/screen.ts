import {literal,ref,resolve,type Reference,type TextService,type Locale} from './index.ts'

export type StaticKey=import('./index.ts').StaticKey
type Reader=Pick<TextService,'read'|'resolve'>
let mounted:Reader|undefined
const descriptors=new Map<StaticKey,Reference>()
export function fixed(key:StaticKey){
  let field=descriptors.get(key)
  if(!field){field=ref(key);descriptors.set(key,field)}
  return field
}
const defaults=new Map<Reference,string>()
export function english(field:Reference){
  if(descriptors.get(field.key as StaticKey)!==field)return resolve(field,'en-CA').text
  let text=defaults.get(field)
  if(!text){text=resolve(field,'en-CA').text;defaults.set(field,text)}
  return text
}
export const revision=()=>mounted?.read().revision??-1
export const scale=()=>mounted?.read().text??1
function initial():Locale{
  return typeof document!=='undefined'&&document.documentElement?.lang==='fr-CA'?'fr-CA':'en-CA'
}
export const locale=()=>mounted?.read().locale??initial()
export function wording(field:Reference){
  return mounted?mounted.resolve(field):resolve(field,initial())
}
// One catalogue line used as a value inside another, in the language it was found in.
export function nested(field:Reference){
  const {text,runs,locale}=wording(field)
  return literal(text,runs.length===1?runs[0].lang:locale)
}
const current=new Map<StaticKey,string>()
let version=-1
export function copy(key:StaticKey){
  if(!mounted)return wording(fixed(key)).text
  if(version!==revision()){version=revision();current.clear()}
  let text=current.get(key)
  if(!text){text=wording(fixed(key)).text;current.set(key,text)}
  return text
}
export const phrase=(field:Reference)=>wording(field).text

// One game document, with legacy controls constructed before the feature host starts.
export function mount(reader:Reader){
  mounted=reader
  return ()=>{if(mounted===reader){mounted=undefined;current.clear()}}
}

// Bind only the static attributes validated during generation, never player content.
export function staticFields(){
  const fields:{node:HTMLElement,attr:string,field:Reference,original:string|null}[]=[]
  for(const [slot,attr] of [['copy',''],['name','aria-label'],['tip','title'],['boot','']]){
    for(const node of document.querySelectorAll?.<HTMLElement>('[data-'+slot+']')??[]){
      if(slot==='boot'&&node.id!=='retry'||node.id==='audio')continue
      fields.push({node,attr,original:attr?node.getAttribute(attr):node.textContent,field:fixed(node.dataset[slot] as StaticKey)})
    }
  }
  return (resolve?:Reader['resolve'])=>{
    for(const {node,attr,field,original} of fields){
      if(node.id==='phonePanel'&&!node.hidden)continue
      const text=resolve?resolve(field).text:original
      if(attr){
        if(text===null)node.removeAttribute(attr)
        else if(node.getAttribute(attr)!==text)node.setAttribute(attr,text)
      }else if(node.textContent!==text)node.textContent=text
    }
  }
}

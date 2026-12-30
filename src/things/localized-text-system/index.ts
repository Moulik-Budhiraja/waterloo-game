import {compile,exact,freeze,type Tree} from './catalogue.ts'
import {formats,type Locale,type Profile,type Value} from './formats.ts'
import {messages,type Channel,type Parameter,type Row} from './messages.ts'
import type {Definition,Item,Model} from '../ui-framework/index.ts'

export type {Locale,Profile,Value,Channel,Parameter,Row}
export type Literal=Readonly<{literal:string,lang?:string}>
export const literal=(value:string,lang?:string):Literal=>Object.freeze(lang?{literal:value,lang}:{literal:value})
type Input<P>=P extends 'literal'?Literal:P extends readonly string[]?P[number]:Value<P>
type Arguments={ [R in typeof messages[number] as R['id']]:{[F in keyof R['params']]:Input<R['params'][F]>} }
export type Key=keyof Arguments
// Group the many argument-free labels. Distributing every one across every
// optional UI field exceeds TypeScript's union size limit for city content.
export type StaticKey={ [K in Key]:keyof Arguments[K] extends never?K:never }[Key]
type Parameterized=Exclude<Key,StaticKey>
export type Reference=Readonly<{key:StaticKey,args:Record<string,never>}>|
  { [K in Parameterized]:Readonly<{key:K,args:Arguments[K]}> }[Parameterized]
export function ref<K extends Key>(key:K,...values:keyof Arguments[K] extends never?[]|[Record<string,never>]:[Arguments[K]]):Reference{
  return freeze({key,args:structuredClone(values[0]??{})}) as Reference
}
export type Run=Readonly<{text:string,lang:string,isolate?:boolean}>
export type Resolution=Readonly<{text:string,runs:readonly Run[],locale:Locale,channel:Channel,revision:number,
  fallback?:'translation'|'unknown'|'arguments'|'source'}>
export type Preferences=Readonly<{locale:Locale,text:number,subtitle:number}>
export type Snapshot=Preferences & Readonly<{revision:number,ready:boolean}>
export type Patch={locale?:string,text?:number,subtitle?:number}
export type Change='changed'|'unchanged'|'rejected'
export type Listener=(next:Snapshot,roles:readonly (keyof Preferences)[])=>void
export type Preview={confirm():Change,cancel():Change}
export type Field=Reference|Literal
export type LocalItem=Omit<Item,'label'|'detail'|'disabled'>&{label:Field,detail?:Field,disabled?:Field,placeholder?:Field,valueText?:Field}
export type LocalModel=Omit<Model,'title'|'text'|'items'|'localize'>&{
  title:Field|(()=>Field),text?:Field|(()=>Field),close?:Field,error?:Field,progressName?:Field,items?:readonly LocalItem[]}
export {cueRef} from './cues.ts'
export interface TextService{
  cueRef:typeof import('./cues.ts').cueRef
  ref:typeof ref
  resolve(message:Reference):Resolution
  format<P extends Profile>(profile:P,value:Value<P>):string
  read():Snapshot
  configure(patch:Patch):Change
  preview(patch:Patch):Preview|undefined
  subscribe(fn:Listener):()=>void
  describe(key:Key):Readonly<Row>|undefined
  diagnostics():{count:number,keys:string[],unknown:number}
  register(owner:string,definition:Omit<Definition,'controls'>):{present(model:LocalModel):boolean,remove():void}
}

freeze(messages)
const compiled=compile(messages,true)
export function resolver(rows:readonly Row[]=messages){
  const table=rows===messages?compiled:compile(rows,true),faults=new Set<string>(),cache=new Map<Locale,ReturnType<typeof formats>>()
  function forLocale(locale:Locale){
    let f=cache.get(locale)
    if(!f){f=formats(locale);cache.set(locale,f)}
    return f
  }
  function resolve({key,args}:Reference,requested:Locale,revision=0):Resolution{
    const entry=table.get(key),channel=entry?.row.channel??'interface'
    function fault(reason:Resolution['fallback']){
      faults.add([entry?key:'?',requested,reason].join(' '))
    }
    function emergency(reason:Resolution['fallback']):Resolution{
      fault(reason)
      const kind=channel==='speech'||channel==='sound'?channel:'text'
      const text=messages.find(r=>r.id==='localized-text-system.failure.'+kind)![requested] as string
      return {text,runs:[{text,lang:requested}],locale:requested,revision,channel,fallback:reason}
    }
    if(!entry)return emergency('unknown')
    const locale=entry[requested]?requested:'en-CA'
    let tree=entry[locale]
    if(!tree)return emergency('source')
    const params=entry.row.params,values:Record<string,unknown>=args
    if(!exact(values,Object.keys(params)))return emergency('arguments')
    const f=forLocale(locale),rendered=new Map<string,Run>()
    try{
      for(const [name,type] of Object.entries(params)){
        const value=values[name]
        if(type==='literal'){
          const v=value as Literal
          if(!v||typeof v.literal!=='string'||!exact(v,v.lang===undefined?['literal']:['literal','lang'])||
            v.lang!==undefined&&(typeof v.lang!=='string'||!Intl.getCanonicalLocales(v.lang).length))return emergency('arguments')
          rendered.set(name,{text:v.literal,lang:v.lang??locale,isolate:true})
        }else if(typeof type!=='string'){
          if(typeof value!=='string'||!type.includes(value))return emergency('arguments')
          rendered.set(name,{text:value,lang:locale})
        }else rendered.set(name,{text:f.format(type,value as Value<Profile>),lang:locale})
      }
      while(!Array.isArray(tree)){
        const select:string=tree.select,branches:Record<string,Tree>=tree.branches
        const type:Parameter=params[select],n:unknown=values[select]
        const branch:string=typeof type==='string'?f.plural(type as 'count'|'ordinal'|'decimal',n as number):String(n)
        tree=branches[branch]
      }
      const runs=tree.map(piece=>typeof piece==='string'?{text:piece,lang:locale}:rendered.get(piece.field)!)
      const text=runs.map(run=>run.text).join('')
      if(!text.trim())return emergency('arguments')
      if(locale!==requested)fault('translation')
      return {text,runs,locale,revision,channel,...locale===requested?{}:{fallback:'translation'}}
    }catch{return emergency('arguments')}
  }
  return {resolve,forLocale,describe:(key:Key)=>table.get(key)?.row,
    diagnostics(){
      const keys=new Set([...faults].map(f=>f.split(' ')[0]))
      return {count:faults.size,keys:[...keys].filter(k=>k!=='?').sort(),unknown:[...faults].filter(f=>f.startsWith('? ')).length}
    },
    clear(){cache.clear();faults.clear()}}
}

const bundled=resolver()
export const resolve=bundled.resolve

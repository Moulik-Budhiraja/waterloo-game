import {profiles,type Locale} from './formats.ts'
import {messages,type Pattern,type Row} from './messages.ts'

export type Piece=string|{field:string}
export type Tree=Piece[]|{select:string,branches:Record<string,Tree>}
type Compiled={row:Row,'en-CA'?:Tree,'fr-CA'?:Tree}
const name=/^[a-z][a-zA-Z0-9]*$/
const record=(v:unknown)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype
export function exact(v:unknown,keys:readonly string[]){
  return record(v)&&Object.keys(v as object).length===keys.length&&keys.every(k=>Object.hasOwn(v as object,k))
}
export function freeze<T>(data:T):T{
  if(data&&typeof data==='object'&&!Object.isFrozen(data)){
    for(const v of Object.values(data))freeze(v)
    Object.freeze(data)
  }
  return data
}

function compilePattern(row:Row,locale:Locale,root:Pattern){
  const params=row.params,stack=new Set<Pattern>()
  function visit(pattern:Pattern,path:string,seen:Set<string>):Tree{
    function fail(reason:string):never{throw Error([row.id,locale,path,reason].join(' '))}
    function use(field:string){
      if(typeof field!=='string'||!Object.hasOwn(params,field))fail('undeclared field')
      seen.add(field)
      return params[field]
    }
    if(typeof pattern==='string'){
      if(!pattern.trim()||/[<>]/.test(pattern))fail('blank pattern or markup')
      const parts:Piece[]=[]
      for(const [token,field] of pattern.matchAll(/{{|}}|{([a-z][a-zA-Z0-9]*)}|[^{}]+|[{}]/g)){
        if(token==='{'||token==='}')fail('malformed braces')
        if(field){use(field);parts.push({field})}
        else parts.push(token==='{{'||token==='}}'?token[0]:token)
      }
      if(seen.size!==Object.keys(params).length)fail('lost variable')
      return parts
    }
    if(!exact(pattern,['select','branches'])||stack.has(pattern))fail('invalid decision')
    stack.add(pattern)
    const {select,branches}=pattern,type=use(select)
    const required=typeof type!=='string'?type:
      type==='ordinal'?(locale==='en-CA'?['one','two','few','other']:['one','other']):
      type==='count'||type==='decimal'?(locale==='fr-CA'?['one','many','other']:['one','other']):fail('invalid selector')
    if(!exact(branches,required))fail('expected branches '+required.join(','))
    const tree=Object.fromEntries(required.map(key=>[key,visit(branches[key],path+'/'+key,new Set(seen))]))
    stack.delete(pattern)
    return {select,branches:tree}
  }
  return visit(root,'root',new Set())
}

function selectors(tree:Tree,fields=new Set<string>()){
  if(!Array.isArray(tree)){
    fields.add(tree.select)
    for(const branch of Object.values(tree.branches))selectors(branch,fields)
  }
  return fields
}

// Imports are always strict. A damaged bundled locale can still fail closed at presentation.
export function compile(rows:readonly Row[]=messages,recover=false){
  const entries=new Map<string,Compiled>()
  for(const row of rows){
    function fail(why:string):never{throw Error([row?.id??'?', 'en-CA root',why].join(' '))}
    if(!exact(row,['id','owner','channel','context','params','en-CA','fr-CA','status'])||
      typeof row.id!=='string'||!/^([a-z][a-z0-9-]*\.){2,}[a-z][a-z0-9-]*$/.test(row.id)||
      row.owner!==row.id.split('.')[0]||typeof row.context!=='string'||!row.context.trim()||
      !['interface','speech','sound','display','help'].includes(row.channel)||!record(row.params))fail('invalid metadata')
    if(entries.has(row.id))fail('duplicate key')
    for(const [field,type] of Object.entries(row.params)){
      if(!name.test(field)||(typeof type==='string'?type!=='literal'&&!profiles.includes(type):
        !Array.isArray(type)||!type.length||new Set(type).size!==type.length||
          type.some(v=>typeof v!=='string'||!name.test(v))))fail('invalid parameter '+field)
    }
    const entry:Compiled={row}
    for(const locale of ['en-CA','fr-CA'] as const){
      try{
        if(locale==='fr-CA'){
          if(row.status==='untranslated'&&row[locale]===null)continue
          if(row.status!=='translated'||row[locale]===null)throw Error(row.id+' fr-CA root invalid status')
        }
        const tree=compilePattern(row,locale,row[locale]!)
        if(locale==='fr-CA'&&entry['en-CA']){
          const selected=selectors(tree)
          for(const key of selectors(entry['en-CA']))if(!selected.has(key))
            throw Error(row.id+' fr-CA root missing selector '+key)
        }
        entry[locale]=tree
      }catch(error){if(!recover)throw error}
    }
    entries.set(row.id,entry)
  }
  return entries
}

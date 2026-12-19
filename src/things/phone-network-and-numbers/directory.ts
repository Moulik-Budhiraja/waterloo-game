import {rows} from './v1.ts'

export function digits(slot:number){
  if(!Number.isInteger(slot)||slot<0||slot>=3000000)throw RangeError('capacity')
  return ['519','226','548'][slot%3]+String((123456+7919*Math.floor(slot/3))%1000000).padStart(7,'0')
}
export const format=(d:string)=>d.slice(0,3)+'-'+d.slice(3,6)+'-'+d.slice(6)
export function normalize(raw:string){
  if(raw==='911')return raw
  const d=raw.replace(/[ ()-]/g,'')
  return /^(?:\+?1)?[0-9]{10}$/.test(d)?d.slice(-10):undefined
}
export class Directory {
  slots=new Map<string,number>()
  reverse=new Map<string,string>()
  cursor:number
  constructor(cursor=0){this.cursor=cursor}
  append(keys:string[]){
    if(keys.some(k=>typeof k!=='string'||!k.trim()||this.slots.has(k))||new Set(keys).size!==keys.length)return 'invalid'
    if(this.cursor+keys.length>3000000)return 'capacity'
    for(const key of keys){
      this.slots.set(key,this.cursor)
      this.reverse.set(digits(this.cursor++),key)
    }
    return 'ok'
  }
}
export const manifest={revision:1,start:0,count:rows.length}
export const listings=new Map(rows.slice(2494).map(([key,name])=>[key,name]))
export function directory(extra:string[]=[]){
  const dir=new Directory()
  if(dir.append(rows.map(([key])=>key))!=='ok'||dir.append(extra)!=='ok')throw Error('Invalid phone manifest')
  return dir
}

export type Source={city:string,count:number,branches?:boolean}
export function generated(sources:Source[]){
  const dir=new Directory(),keys:string[]=[],shops=new Set<string>()
  if(!Array.isArray(sources)||!sources.length)throw Error('Missing ranges')
  for(const {city,count,branches} of sources){
    if(!city||typeof city!=='string'||!Number.isSafeInteger(count)||count<1||count+keys.length>=3000000)throw Error('Range')
    for(let i=0;i<count;i++){
      const key=JSON.stringify(branches?['branches',city,i,i]:[city,i])
      keys.push(key)
      if(branches)shops.add(key)
    }
  }
  if(dir.append(['player'])!=='ok'||dir.append(keys.sort())!=='ok')throw Error('Duplicate sources')
  return {dir,shops}
}

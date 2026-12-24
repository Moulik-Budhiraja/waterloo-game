import {validId,type Values} from '../../map-settings.ts'

export type Saved={values:Values}
const plain=(data:unknown):data is Record<string,unknown>=>!!data&&typeof data==='object'&&Object.getPrototypeOf(data)===Object.prototype
export function accepts(data:unknown):data is Saved{
  if(!plain(data)||Reflect.ownKeys(data).join()!=='values'||!plain(data.values))return false
  const keys=Reflect.ownKeys(data.values)
  return keys.length<=256&&keys.every(k=>{
    const value=validId(k)?Reflect.get(data.values as object,k):undefined
    return typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value)||typeof value==='string'&&value.length<=64
  })
}

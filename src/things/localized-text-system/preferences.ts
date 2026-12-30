import type {Preferences} from './index.ts'

// Also embedded by the shell generator. Keep this check self-contained and read-only.
export function accepts(data:unknown):data is Preferences{
  if(!data||typeof data!=='object'||Object.getPrototypeOf(data)!==Object.prototype||Object.keys(data).length!==3)return false
  if(!['locale','text','subtitle'].every(k=>Object.hasOwn(data,k)))return false
  const {locale,text,subtitle}=data as Preferences
  const scale=(n:unknown)=>typeof n==='number'&&n>=1&&n<=2
  return (locale==='en-CA'||locale==='fr-CA')&&scale(text)&&scale(subtitle)
}

import {seal,slot,splice} from '../feature-modules/storage.ts'
import type {Save} from '../../city-state.ts'

// The wallet keeps the city's text beside the payment it belongs to, so a
// payment survives even if the city's own write is lost.
export type Mirror={sequence:number,city:string}

// The city save is mostly property receipts, and those never change.
function write(city:Save){
  const {property:p}=city,known=p&&splice({...city,property:{...p,receipts:slot}},p.receipts)
  if(known)return known
  const text=JSON.stringify(city)
  return {text,quote:()=>JSON.stringify(text)}
}
/** The bytes of JSON.stringify. */
export const cityText=(city:Save)=>write(city).text

const checked=new WeakSet<Mirror>()
function keep(mirror:Mirror,text?:string){
  checked.add(seal(mirror,text))
  return mirror
}
const complete=(city:Save,sequence:number)=>!!(city.paymentSequence===sequence&&Array.isArray(city.history)&&Array.isArray(city.keys)&&
  Array.isArray(city.taken)&&city.people&&Number.isFinite(city.cash)&&Number.isFinite(city.owed))
export function mirror(city:Save,sequence:number):Mirror{
  const {text,quote}=write(city)
  // Leave an unusable mirror for the save guard to read and refuse.
  return complete(city,sequence)?keep({sequence,city:text},'{"sequence":'+sequence+',"city":'+quote()+'}'):{sequence,city:text}
}
/** Text from anywhere else is read back once. */
export function readMirror(mirror:Mirror){
  if(checked.has(mirror))return mirror
  const {sequence,city}=mirror
  if(typeof city==='string'&&complete(JSON.parse(city),sequence))return keep({sequence,city})
}

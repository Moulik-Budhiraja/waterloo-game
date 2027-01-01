import {ref,type Reference} from '../localized-text-system/index.ts'
import {fixed} from '../localized-text-system/screen.ts'
import {day as length,offset} from '../game-clock/calendar.ts'
import {saidMessages} from './messages.ts'

/** Dollars, as the market keeps them, in the cents a price is written from. */
export const price=(dollars:number)=>Math.round(dollars*100)
export const clock=(t:number)=>Math.floor((t+offset(t)*60000)%length/60000)
/** A moment as the day and time of a line. */
export const at=(t:number)=>({day:t,time:clock(t)})

// The market, its saves and the payment name a refusal by its English sentence.
const lines=new Map<string,Reference>(saidMessages.map(m=>[String(m['en-CA']),fixed(m.id)]))
export function said(text:string):Reference|undefined{
  const short=/^(You|They)’re \$(\d+(?:\.\d\d)?) short$/.exec(text)
  if(short)return ref('classifieds-and-marketplace.trade.short',{who:short[1]==='You'?'you':'they',amount:price(Number(short[2]))})
  return lines.get(text.split(': ')[0])
}
/** What to tell the player about a refusal or an error. A fault inside the market has no words of its own. */
export const refused=(reason:unknown)=>said(reason instanceof Error?reason.message:String(reason))??
  fixed('classifieds-and-marketplace.said.unavailable')

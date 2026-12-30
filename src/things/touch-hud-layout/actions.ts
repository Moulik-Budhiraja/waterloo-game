import type {Winner} from '../interaction-arbitration/index.ts'
import type {Reference,StaticKey} from '../localized-text-system/index.ts'

// Original 24 px outlines, drawn with the shared 2 px stroke.
export const marks={
  fists:'M4 13V8a2 2 0 0 1 4 0v3V6a2 2 0 0 1 4 0v5V6a2 2 0 0 1 4 0v5V8a2 2 0 0 1 4 0v7l-3 5H8l-4-5zM8 11v2M12 11v2M16 11v2',
  car:'M4 21V11l6-8h10v18zM4 11h16M8 11l4-5h5v5M15 15h2',
  parcel:'M7 3h10v8H7zM12 3v3M2 15h4l3-2h4a1.5 1.5 0 0 1 0 3h-3M13 16l6-3a1.5 1.5 0 0 1 2 2l-7 5H2',
  lift:'M4 2h16v20H4zM8 10l4-4 4 4M8 14l4 4 4-4',
  cup:'M5 8h12v9a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM17 10h2a2 2 0 0 1 0 6h-2M9 2v3M13 2v3',
  bite:'M7 2v20M4 2v6a3 3 0 0 0 6 0V2M17 22V2c-3 2-4 6-4 11h4',
  talk:'M3 4h18v12h-9l-5 5v-5H3zM8 10h8',
  seat:'M6 2v11h12V2M6 13v9M18 13v9M3 9v4h18V9',
  book:'M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2zM12 6v15',
  key:'M3 3h18v18H3zM8 17h8M9 7h6M12 7v6',
  jump:'M5 10l7-7 7 7M12 4v13M4 21h16',
  grab:'M3 9h18M6 9V6a1.5 1.5 0 0 1 3 0V5a1.5 1.5 0 0 1 3 0 1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v3M12 22v-9M8 17l4-4 4 4',
  dive:'M12 2v13M7 10l5 5 5-5M2 8c2-2 4-2 5 0M17 8c1-2 3-2 5 0M2 20c3-3 5-3 7 0 3 3 5 3 7 0 2-2 4-2 6 0',
  rise:'M12 22V4M7 9l5-5 5 5M2 13c2-2 4-2 6 0M16 13c2-2 4-2 6 0M2 19c2-2 4-2 6 0M16 19c2-2 4-2 6 0',
  sprint:'M5 12l7-7 7 7M5 20l7-7 7 7',
  aim:'M12 2v6M12 16v6M2 12h6M16 12h6M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  wheel:'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M12 10a2 2 0 1 1 0 4a2 2 0 1 1 0-4M3 12h7M14 12h7M12 14v7',
  throttle:'M8 3h8l2 18H6zM10 8h4M10 12h4M10 16h4',
  brake:'M3 7h18v9H3zM7 10v3M12 10v3M17 10v3M12 16v5',
  handbrake:'M4 20h16M7 20l3-6 8-10 3 2-9 10-1 4M6 12a5 5 0 0 1 2-6',
  horn:'M3 9v6h4l8 5V4L7 9zM18 9a4 4 0 0 1 0 6',
  list:'M4 6h1M4 12h1M4 18h1M9 6h11M9 12h11M9 18h11'
} as const
export type Mark=keyof typeof marks
export type Look={mark:Mark,short?:StaticKey|Reference}
const verbs:Record<string,Look>={
  swing:{mark:'fists'},pickup:{mark:'parcel',short:'touch-hud-layout.verb.take'},
  sit:{mark:'seat',short:'touch-hud-layout.verb.sit'},stand:{mark:'seat',short:'touch-hud-layout.verb.stand'},
  talk:{mark:'talk',short:'touch-hud-layout.verb.talk'},hello:{mark:'talk',short:'touch-hud-layout.verb.talk'},
  read:{mark:'book',short:'touch-hud-layout.verb.read'},book:{mark:'book'},eat:{mark:'bite',short:'touch-hud-layout.verb.eat'},
  serve:{mark:'cup',short:'touch-hud-layout.verb.order'}
}
const vehicle:Record<string,Look>={
  enter:{mark:'car',short:'touch-hud-layout.verb.enter'},advance:{mark:'car'},open:{mark:'car',short:'touch-hud-layout.verb.open'},
  exit:{mark:'car',short:'touch-hud-layout.verb.exit'},brake:{mark:'car',short:'touch-hud-layout.verb.brake'}
}
const own=<T>(table:Record<string,T>,key:string)=>Object.hasOwn(table,key)?table[key]:undefined
// Decoration only. Words, terms and identity always come from the winner itself.
export function look(w?:Pick<Winner,'key'|'verb'|'text'>):Look{
  if(!w)return {mark:'key'}
  const provider=w.key.split('/')[0]
  if(provider==='lift')return {mark:'lift'}
  if(w.text?.key==='interaction.action.sip')return {mark:'cup',short:'touch-hud-layout.verb.drink'}
  return (provider==='vehicle'?own(vehicle,w.verb):undefined)??own(verbs,w.verb)??{mark:'key'}
}

export type Measure=(text:string)=>number
// Words wrap only at spaces, so a word or an amount is never split.
export function wrapped(text:string,width:number,measure:Measure){
  let lines=1,line=''
  for(const word of text.split(' ')){
    if(measure(word)>width)return Infinity
    const next=line?line+' '+word:word
    if(line&&measure(next)>width){lines++;line=word}
    else line=next
  }
  return lines
}
export type Face='words'|'verb'|'symbol'|'ring'
export type Fit=Readonly<{full:string,short?:string,action:number,scale:number,progress:boolean,taken?:number,measure:Measure}>
// 6 px of padding each side, 3 px above and below, and a 20 px progress cell with a 4 px gap.
export function face({full,short,action,scale,progress,taken=0,measure}:Fit):Face{
  const inner=action-12,width=inner-(progress?24:0)-taken,lines=Math.floor(38/(19*scale))
  if(wrapped(full,width,measure)<=lines)return 'words'
  if(short&&wrapped(short,inner-(progress?24:0),measure)<=lines)return 'verb'
  return progress&&inner<48?'ring':'symbol'
}

// Which line a feeling chooses, how it asks to be spoken and who may hear why.
// design/specs/moods-and-emotions.md
import {english,fixed,wording} from '../localized-text-system/screen.ts'
import {literal,ref,type Reference} from '../localized-text-system/index.ts'
import type {Feeling} from './index.ts'

/** Above the first visible posture, so a voice never contradicts a neutral body. */
export const audible=.35
/** Speaking rate as a multiple, and a change of level in dB. */
const voices:Record<Feeling,readonly [pace:number,loudness:number]>={
  happy:[1.04,1],sad:[.9,-3],angry:[1.1,3],scared:[1.15,0],
  stressed:[1.08,0],bored:[.92,-2],embarrassed:[.95,-3],excited:[1.12,2]
}
export function voice(leading:Feeling|undefined,strength:number){
  const [pace,loudness]=leading&&strength>=audible?voices[leading]:[1,0]
  return {pace,loudness}
}

const audience={'exam-period':'anyone','last-exam':'anyone','first-warm-days':'anyone',breakup:'close',mugged:'close'} as const
export type Reason=keyof typeof audience
const close=new Set(['friend','close friend','partner'])
export const tells=(cause:string,stage:string|undefined):cause is Reason=>Object.hasOwn(audience,cause)&&
  (audience[cause as Reason]==='anyone'||close.has(stage??''))

type Said={leading?:Feeling,strength:number}
export const greeting=({leading,strength}:Said)=>
  leading&&strength>=audible?fixed(`moods-and-emotions.greeting.${leading}`):undefined
export const remark=({leading,strength}:Said,why?:Reason)=>
  leading&&strength>=audible?fixed(why?`moods-and-emotions.cause.${why}`:`moods-and-emotions.answer.${leading}`):undefined

const quote=(field:Reference)=>{
  const {text,runs}=wording(field)
  return literal(text,runs[0].lang)
}
const original=(field:Reference)=>literal(english(field),'en-CA')
/** Today's sentence, then the mood. The spoken form may be another row. */
export function together(line:Reference,mood:Reference,spoken=line){
  const say=(read:typeof quote,first:Reference)=>ref('moods-and-emotions.answer.both',{line:read(first),mood:read(mood)})
  return {text:()=>say(quote,line),speech:say(original,spoken)}
}

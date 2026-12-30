import type {Cue} from '../audio-system/index.ts'
import {cueRef} from '../localized-text-system/cues.ts'
import {ref,literal,type TextService,type Key,type Run} from '../localized-text-system/index.ts'
import type {Category,Description} from './index.ts'

const urgent=new Set<Category>(['siren','alarm','collision','shot','explosion','glass'])
export const danger=(d:Description)=>!!d.urgent||!!d.category&&urgent.has(d.category)

// A named semantic event can supply a default. An explicit invalid key
// always takes the failure path, even when the event category is known.
const effects={
  siren:'subtitles-and-captions.sound.siren',alarm:'subtitles-and-captions.sound.alarm',
  rail:'subtitles-and-captions.sound.rail',crossing:'subtitles-and-captions.sound.crossing',
  horn:'subtitles-and-captions.sound.horn',bell:'subtitles-and-captions.sound.bicycle',
  footsteps:'subtitles-and-captions.sound.footsteps',bark:'subtitles-and-captions.sound.bark',
  cry:'subtitles-and-captions.sound.cry',shot:'subtitles-and-captions.sound.shot',
  explosion:'subtitles-and-captions.sound.explosion',glass:'subtitles-and-captions.sound.glass',
  impact:'subtitles-and-captions.sound.impact',door:'subtitles-and-captions.sound.door',
  elevator:'subtitles-and-captions.sound.elevator',validation:'subtitles-and-captions.sound.validation',
  refusal:'subtitles-and-captions.sound.refusal',call:'subtitles-and-captions.sound.call',
  hearing:'subtitles-and-captions.sound.hearing',collision:'subtitles-and-captions.sound.collision',
  transit:'subtitles-and-captions.sound.transit',purchase:'subtitles-and-captions.sound.purchase',
  skid:'subtitles-and-captions.sound.skid'
} satisfies Partial<Record<Category,Key>>

export function effectCue(cue:Cue,d:Description){
  const category=d.category
  const textKey=cue.textKey??(category&&Object.hasOwn(effects,category)?effects[category as keyof typeof effects]:undefined)
  return {...cue,textKey}
}
export function sound(text:TextService,cue:Cue,d:Description,bearing:Run|undefined,fault:(reason:string)=>void){
  const valid=cue.textKey&&text.describe(cue.textKey as Key)?.channel==='sound'
  const result=text.resolve(cueRef(cue,{fields:d.fields}).field)
  if(!valid||result.fallback)fault(valid?result.fallback!:'key')
  if(!valid||result.fallback&&result.fallback!=='translation'){
    return {runs:text.resolve(ref('localized-text-system.failure.sound')).runs,fallback:'unavailable'}
  }
  const speed=d.closingSpeed
  const motion=speed!==undefined&&Number.isFinite(speed)&&Math.abs(speed)>=.5?
    text.resolve(ref(speed>0?'subtitles-and-captions.motion.approach':'subtitles-and-captions.motion.recede')):undefined
  if(!motion&&!bearing)return {runs:result.runs,fallback:result.fallback}
  const event=literal(result.text.replace(/^\[(.*)\]$/u,'$1'),result.locale)
  const suffix=literal([motion?.text,bearing?.text].filter(Boolean).join(' '),text.read().locale)
  const described=text.resolve(ref('subtitles-and-captions.sound.located',{event,suffix}))
  return {runs:described.runs,fallback:result.fallback}
}

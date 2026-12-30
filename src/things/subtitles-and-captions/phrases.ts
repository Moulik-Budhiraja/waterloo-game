import type {Cue} from '../audio-system/index.ts'
import {cueLine,cueRef} from '../localized-text-system/cues.ts'
import {literal,ref,type Run,type TextService,type Key} from '../localized-text-system/index.ts'
import type {Description} from './index.ts'

export function speaker(text:TextService,description:Description,number?:number){
  const {role}=description
  if(role==='player')return text.resolve(ref('subtitles-and-captions.voice.player')).text
  try{
    const name=description.name?.()
    if(typeof name==='string'&&name.trim())return name
  }catch{/* Disclosure is optional. A failed lookup cannot grant knowledge. */}
  return text.resolve(role==='announcement'?ref('subtitles-and-captions.voice.announcement'):
    role==='phone'?ref('subtitles-and-captions.voice.phone'):
    role==='radio'?ref('subtitles-and-captions.voice.radio'):
    number?ref('subtitles-and-captions.voice.number',{n:number}):ref('subtitles-and-captions.voice.unknown')).text
}

function language(value?:string){
  try{return typeof value==='string'?Intl.getCanonicalLocales(value)[0]??'und':'und'}catch{return 'und'}
}
const primary=(tag:string)=>tag.split('-')[0]

export function phrase(text:TextService,cue:Cue,d:Description,name:string,fault:(reason:string)=>void){
  const lang=language(d.language??cue.language)
  const original=typeof d.original==='string'&&d.original.trim()?d.original:undefined
  const source=original?{lang,text:original,isolate:true}:undefined
  const spoken:Cue={...cue,bus:'speech',language:lang}
  const valid=cue.textKey&&text.describe(cue.textKey as Key)?.channel==='speech'
  const args={name,original,fields:d.fields}
  let record=cueRef(spoken,args)
  let inner=text.resolve(record.field)
  const same=primary(text.read().locale)===primary(lang)
  const diagnostic=inner.fallback
  const failed=!valid||inner.fallback&&inner.fallback!=='translation'
  if(failed){
    fault(!valid?'key':inner.fallback!)
    record={...record,field:ref('localized-text-system.failure.speech')}
    inner=text.resolve(record.field)
  }else if(inner.fallback)fault(inner.fallback)
  if(original&&same){
    record={...record,field:ref('subtitles-and-captions.speech.original',{line:literal(original,lang)})}
    inner=text.resolve(record.field)
  }
  const wrapped=text.resolve(cueLine(text,record))
  // Keep the name, punctuation and the complete inner runs separate. The
  // wrapper's locale need not be the locale of a fallback translation.
  const prefix=wrapped.runs.slice(0,-1)
  const runs:readonly Run[]=[...prefix,...inner.runs]
  const duplicate=diagnostic==='translation'&&source?.text===inner.text
  return {inner,runs,original:source&&!same&&!duplicate?source:undefined,
    fallback:failed?'unavailable':diagnostic}
}

import type {Cue} from '../audio-system/index.ts'
import {literal,ref,type Reference,type TextService} from './index.ts'
import {freeze} from './catalogue.ts'
import {messages} from './messages.ts'

type Args={name?:string,original?:string,fields?:Reference['args']}
const channels=new Map<string,string>(messages.map(row=>[row.id,row.channel]))

// Audio chooses the source, the caption owner chooses disclosure and duration.
// Never treat a supplied utterance or a speaker ID as a translation key.
export function cueRef(cue:Cue,{name,original,fields={}}:Args={}){
  const {owner,key,sequence,language,textKey}=cue
  const speech=cue.bus==='speech',channel=speech?'speech':'sound'
  let field:Reference
  if(textKey&&channels.get(textKey)===channel){
    field=freeze({key:textKey,args:structuredClone(fields)}) as Reference
  }else if(speech&&original?.trim()){
    field=ref('subtitles-and-captions.speech.original',{line:literal(original,language)})
  }else field=ref(speech?'localized-text-system.failure.speech':'localized-text-system.failure.sound')
  return {owner,key,sequence,language,field,name:speech?name:undefined,channel}
}
type Record=ReturnType<typeof cueRef>
export function cueLine(service:Pick<TextService,'resolve'>,record:Record){
  if(!record.name)return record.field
  const value=service.resolve(record.field)
  return ref('subtitles-and-captions.speech.named',{
    name:literal(record.name),line:literal(value.text,value.runs.length===1?value.runs[0].lang:value.locale)})
}

export function cueRecords(){
  const visible=new Map<string,Record>()
  return {
    read:()=>[...visible.values()],
    clear:()=>visible.clear(),
    accept(cue:Cue,args?:Args){
      const id=JSON.stringify([cue.owner,cue.key]),current=visible.get(id)
      if(cue.phase==='start'){
        if(current&&current.sequence>=cue.sequence)return false
      }else if(current?.sequence!==cue.sequence)return false
      if(cue.phase==='end')visible.delete(id)
      else visible.set(id,cueRef(cue,args))
      return true
    }
  }
}

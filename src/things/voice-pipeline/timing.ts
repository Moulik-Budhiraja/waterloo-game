import type {Reference} from '../localized-text-system/index.ts'

export const rate=48000
export const poses=['rest','closed','teeth','tongue','round','spread','open','narrow'] as const
export type Pose=typeof poses[number]
type Span=Readonly<{start:number,end:number}>
export type Phrase=Span&Readonly<{id:string,line:Reference,original:string,language:string,writtenLanguage?:string}>
export type Phone=Span&Readonly<{phone:string}>
export type Score=Readonly<{frames:number,revision:number,language:string,method:string,
  map:Readonly<Record<string,Pose>>,phrases:readonly Phrase[],words:readonly (Span&{word:string})[],phones:readonly Phone[]}>
export type Weights=Readonly<Partial<Record<Pose,number>>>
const rest=Object.freeze({rest:1})
export function cursor(now:number,time:number,offset:number,frames:number){
  if(![now,time,offset].every(Number.isFinite)||offset<0)throw RangeError('Invalid playhead')
  if(now<time)return 0
  const x=(offset+(now-time))*rate,near=Math.round(x)
  return Math.min(frames,Math.abs(x-near)<=1e-6?near:Math.floor(x))
}
export function containing<T extends Span>(list:readonly T[],sample:number){
  let lo=0,hi=list.length
  while(lo<hi){
    const mid=(lo+hi)>>>1
    if(list[mid].end<=sample)lo=mid+1
    else hi=mid
  }
  return list[lo]?.start<=sample?lo:-1
}
export function weights(score:Score,sample:number):Weights{
  const i=containing(score.phones,sample)
  if(i<0)return rest
  const {phones,map}=score,{start,end,phone}=phones[i],next=map[phone]
  if(next==='rest')return rest
  const previous=phones[i-1]?.end===start?map[phones[i-1].phone]:'rest'
  const f=end-start===1?1:Math.min(1,(sample-start)/Math.min(480,end-start))
  return Object.freeze(previous===next||f===1?{[next]:1}:{[previous]:1-f,[next]:f})
}

export function checkScore(score:Score){
  const {frames,words,phrases,phones,map}=score
  if(!Number.isSafeInteger(frames)||frames<1||!score.method?.trim()||!score.language?.trim()||
    !Number.isSafeInteger(score.revision)||score.revision<1||new Set(phrases.map(p=>p.id)).size!==phrases.length)
    throw Error('Invalid timeline')
  for(const list of [phrases,words,phones]){
    let previous=0
    if(!list.length)throw Error('Empty alignment')
    for(const {start,end} of list){
      if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<previous||start>=end||end>frames)
        throw Error('Invalid alignment span')
      previous=end
      const phrase=phrases[containing(phrases,start)]
      if(!phrase||end>phrase.end)throw Error('Outside phrase')
    }
  }
  for(const {phone} of phones)if(!Object.hasOwn(map,phone)||!poses.includes(map[phone]))throw Error('Unknown phone')
  for(const p of phrases){
    if(!Intl.getCanonicalLocales(p.language)[0]||p.writtenLanguage!==undefined&&
      !Intl.getCanonicalLocales(p.writtenLanguage)[0])throw Error('Invalid language tag')
    const spoken=words.filter(w=>w.start>=p.start&&w.end<=p.end)
    if(!p.id?.trim()||!p.language?.trim()||p.writtenLanguage!==undefined&&!p.writtenLanguage.trim()||
      !p.original?.trim()||spoken.some(w=>!w.word?.trim())||
      spoken.map(w=>w.word).join('')!==p.original.replace(/\s/gu,'')||
      !phones.some(v=>v.start>=p.start&&v.end<=p.end&&map[v.phone]!=='rest'))throw Error('Transcript mismatch')
  }
}

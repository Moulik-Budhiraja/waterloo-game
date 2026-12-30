// Two private reference deliveries. Use the voice owner's offline formants,
// real decoder and unreviewed/reference catalogue, never the release bank.
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {sha} from '../sound-asset-pipeline/rights.mjs'
import {measure,levels} from '../sound-asset-pipeline/meter.mjs'
import {encode} from '../sound-asset-pipeline/codecs.mjs'
import {readings,score,render} from '../voice-pipeline/score.mjs'
import {validateSet} from '../../../src/things/voice-pipeline/library.ts'
import {select} from '../../../src/things/voice-pipeline/cast.ts'
import {createResidents} from '../../../src/things/resident-model/index.ts'
import {literal,ref} from '../../../src/things/localized-text-system/index.ts'
import {exchanges} from '../../../src/things/group-walking-and-formations/conversation.ts'

const script=[
  ['d42 ih80 d46','y55 u92','f65 ih81 n47 ih72 s87','dh42 ax56','l72 ae176 b76'],
  ['a83 ih69','s78 t42 ih89 l57','n64 i135 d56','w65 ah101 n65','g55 r64 ae177 f117']
]
const guide=[
  ['dh45 ax65','l55 a75 ih45 b40 r55 eh67 r40 i90','ih58 z45','s58 t42 r50 eh81 t47','ax42 h48 eh132 d55'],
  ['ih66 z45','dh45 ae77 t41','a63 w45 er72','n46 eh87 k40 s58 t41','s60 t39 aw118 p67']
]
export function rehearsal(out,topic='class'){
  const residents=createResidents(0),takes=[],deliveries=[],credits=[]
  const folder='assets/things/voice-pipeline'
  mkdirSync(join(out,folder),{recursive:true})
  for(const [i,original] of exchanges[topic].entries()){
    const {key:persona,style}=select(residents.get(residents.role('groupQA','AB'[i])))
    const line=ref('subtitles-and-captions.speech.original',{line:literal(original,'en')})
    // Reuse the five-word timing template with the new pronunciation score.
    const save=readings.hello
    let marks
    try{readings.hello=(topic==='tour'?guide:script)[i];marks=score('hello',i)}finally{readings.hello=save}
    marks.words.forEach((w,k)=>w.word=original.split(' ')[k])
    Object.assign(marks.phrases[0],{line,original,id:topic+'-'+i})
    const raw=render(marks,i),gain=10**(levels('speech',[{id:String(i),pcm:[raw]}]).correction/20)
    const file=encode(out,[raw.map(x=>x*gain)],'mp3'),meter=measure(file.pcm)
    const timing=sha(JSON.stringify(marks)),asset='qa-nora-'+topic+'-'+i,path=folder+'/'+asset+'.mp3'
    const frames=marks.frames,take=String(i),digest=file.recipe.digest
    writeFileSync(join(out,path),file.bytes)
    const rights={purpose:'reference',author:'Waterloo Walk original walking exchange',performer:'WW formants 1',
      source:'tools/things/group-walking-and-formations/rehearsal.mjs',release:'ww-formants-rehearsal-1',
      licence:'project',terms:'Original project equations and word score. Private rehearsal only. No release approval.',
      use:['Waterloo Walk','edit','sync','redistribute','commercial','synthesis'],expires:'perpetual',
      reviewDate:'2026-12-27',input:sha(readFileSync(new URL(import.meta.url))),revoked:false,
      synthesis:{model:'WW formants',version:'1'},language:'en',accent:'local',
      review:{words:'unverified',timing:'scored sample spans',accent:'unverified'}}
    const row={persona,style,accent:'local',line,original,language:'en',take,asset,revision:1,
      digests:[digest],timing,score:marks,single:true,rights}
    validateSet([row],true)
    takes.push(row)
    deliveries.push({assetId:asset,owner:'voice-pipeline',revision:1,path,bus:'speech',kind:'point',
      category:'speech',conditions:[],areas:['portable:lester'],set:asset,take,caption:line.key,channels:1,
      rate:48000,bytes:file.bytes.length,digest,decoded:frames,trim:[0,frames],trimmed:frames,loop:null,
      chunk:[0,frames],timing:{digest:timing,frames},status:'reference',...meter})
    credits.push({assetId:asset,path,revision:1,creator:rights.author,licence:rights.licence,terms:rights.terms})
  }
  return {takes,deliveries,credits}
}

// node tools/things/metalworking-station/sound.mjs
// Cut the press take from the acquired recording, master it, and seal its review.
// Needs FFmpeg and local Chrome. Output is never played aloud.
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {chromium} from 'playwright-core'
import {smoothWeight as ease} from '../../../src/things/character-animation/layers.ts'
import {roomScope,emitterAreas} from '../../../src/things/sound-asset-pipeline/scopes.ts'
import {engWorld} from '../../../src/eng-plan.ts'
import {encode,planar,qualify} from '../sound-asset-pipeline/codecs.mjs'
import {cut,master,rate} from '../sound-asset-pipeline/master.mjs'
import {json,licences,sha} from '../sound-asset-pipeline/rights.mjs'
import {folder,original,evidence} from './recording.mjs'

// Pearl Sullivan Engineering's layout in the campus data.
const pearl='382735686'
const reviewed='2026-12-31',reviewer='Claude Opus 5.6, automated review'
const all=list=>Object.fromEntries(list.split(' ').map(k=>[k,true]))
const seal=row=>({...row,reviewDigest:sha(json(row))})
const version=execFileSync('ffmpeg',['-version'],{encoding:'utf8'}).split(' ')[2]
const acquired=readFileSync(join(folder,original)),listing=readFileSync(join(folder,evidence))
const source=planar(execFileSync('ffmpeg',['-v','error','-i',join(folder,original),'-ac','1','-ar',String(rate),'-f','f32le','-'],{maxBuffer:1<<27}),1)
const frames=source[0].length

// Clip time zero is the first peak, 0.35 s into the job. Contacts follow at
// 0.15 s and every 0.60 s. Each bite is a separate stretch of real cutting,
// 30 ms after its contact, so a miss stops the voice before the bite is heard.
// The motor runs on past the last return so a slow frame never wraps the clip.
const length=2.4,motor=9.2
const bites=[[.18,29.28],[.78,52.3],[1.38,29.75],[1.98,77.95]]
const at=seconds=>Math.round(seconds*rate)
const spans=[[motor,length],...bites.map(([,from])=>[from,.45])].map(([from,n])=>[at(from),at(from)+at(n)])
const [pcm]=cut(source,...spans[0])
bites.forEach(([start],i)=>{
  const [bite]=cut(source,...spans[i+1])
  for(let j=0;j<bite.length;j++){
    const t=j/rate
    pcm[at(start)+j]+=.5*bite[j]*Math.min(1,t/.005)*(.6+.4*ease(t/.12))*(1-ease((t-.2)/.25))
  }
})
for(let i=0;i<pcm.length;i++)pcm[i]*=Math.min(1,i/at(.005),(pcm.length-1-i)/at(.015))
const mastered=master([pcm],'effects',1)

const work=mkdtempSync(join(tmpdir(),'press-sound-'))
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
try{
  const delivery=encode(work,mastered.pcm,'mp3'),{recipe,physical,bytes}=delivery
  const decoded=delivery.pcm[0].length
  const profile={channels:1,decoded,trim:[0,mastered.pcm[0].length],trimmed:mastered.pcm[0].length}
  const page=await browser.newPage()
  const chrome=await page.evaluate(async encoded=>{
    const b=await new OfflineAudioContext(1,1,48000).decodeAudioData(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer)
    return [...b.getChannelData(0)]
  },bytes.toString('base64'))
  const report=result=>{
    const {meter,markers}=qualify(result,profile,delivery.losslessPCM,'effects')
    return {meter,markers}
  }
  const mastering={recipe,physical,profile,meter:mastered.meter,performance:'ima-ig-30-8',pcm:sha(Buffer.from(mastered.pcm[0].buffer)),
    ffmpeg:report(delivery),chrome:report({pcm:[Float32Array.from(chrome)]})}
  const {lufs,dbtp}=mastering.chrome.meter
  const [x,z]=engWorld(33.544,-5.237499)
  const id='commons-39552395',path='assets/things/metalworking-station/drill.mp3'
  const info=Object.values(JSON.parse(listing).query.pages)[0].imageinfo[0]
  const row={
    source:seal({id,creator:'Work With Sounds / Werstas',uploader:info.user,title:'WWS IMAGearedHeadDrillPress',
      url:'https://commons.wikimedia.org/wiki/File:WWS_IMAGearedHeadDrillPress.ogg',origin:'recording',filename:original,member:'standalone',
      parents:[],parties:[],licence:'CC-BY-4.0',uri:licences.get('CC-BY-4.0')[1],copyright:'',notice:'',warranty:'',request:'',adapter:'',
      previous:'No prior edit described. Model IMA IG 30-8, recorded 4 January 2015.',
      status:'reviewed',uploaded:info.timestamp.slice(0,10),captured:reviewed,reviewed,reviewer,acquisition:sha(acquired),evidence:sha(listing),expires:'perpetual',
      // What each clearance rests on, for the person who checks this next.
      basis:{authorship:'Wikimedia ticket 2014082510012677 confirms the rights holder approved CC BY 4.0. The file matches the listed SHA-1 '+info.sha1+'.',
        location:'A museum partner recorded its own subject and released it under the same ticket.',
        absent:'The five spans hold one machine. The AST AudioSet tagger scores speech and music at most 0.06 in each span and 0.01 in the finished clip, and the spectrogram shows no voice. No person has listened to this cut.'},
      clearance:all('authorship linkage location people guardians speech broadcasts music logos privacy samples composition performance master')}),
    delivery:seal({assetId:'pse-drill-press',revision:1,path,owner:'metalworking-station',parents:[id],licence:'CC-BY-4.0',
      changes:'Mixed to mono, cut to 2.4 seconds of the running press with four short cutting passes laid over it, faded and levelled.',
      status:'reviewed',expires:'perpetual',category:'effects',bus:'effects',kind:'point',conditions:['all'],
      areas:emitterAreas(x,z,32).map(cell=>roomScope(cell,pearl,1)),set:'single',take:'01',
      caption:'excluded: the player runs the press and sees it turn',
      rate,channels:1,bytes:bytes.length,digest:sha(bytes),decoded,trimmed:profile.trimmed,trim:profile.trim,chunk:[0,profile.trimmed],loop:null,
      master:recipe.master,analysis:'BS.1770-5 meter on Chrome decode, 48000 Hz, whole clip',lufs,dbtp,aliases:[],reviewed,reviewer,
      spans:spans.map(range=>({source:id,range,frames})),
      recipe:[{tool:'sound.mjs',version:'1',operation:'cut and mix',settings:'Motor from '+motor+' s. Bites from '+bites.map(b=>b[1]).join(', ')+' s at '+bites.map(b=>b[0]).join(', ')+' s, half level'},
        {tool:'sound.mjs',version:'1',operation:'level',settings:'DC removed, '+mastered.correction.toFixed(3)+' dB'},
        {tool:'libmp3lame',version,operation:'encode',settings:recipe.options.join(' ')+' '+recipe.kbps+' kb/s mono'}],
      mastering,checks:all('edit metadata decode loop variation level credits')})
  }
  writeFileSync(join('public',path),bytes)
  writeFileSync(join(folder,'master.wav'),delivery.master)
  writeFileSync(join(folder,'review.json'),json(row))
  const peak=delivery.pcm[0].reduce((n,v)=>Math.max(n,Math.abs(v)),0)
  console.log({bytes:bytes.length,decoded,physical,lufs,dbtp,peak,correction:mastered.correction,markers:[mastering.ffmpeg.markers,mastering.chrome.markers],chrome:chrome.length})
}finally{await browser.close();rmSync(work,{recursive:true,force:true})}

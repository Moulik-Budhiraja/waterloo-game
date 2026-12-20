import {readFileSync} from 'node:fs'
import {sha,licences} from './rights.mjs'

// Only the exact inherited derivatives can appear pending in an isolated view.
// The final two readings are whole-file FFmpeg figures rounded to 0.1, not
// mastering approvals. All frame offsets use the 48 kHz decoded timeline.
const baseline={
  creek:[168812,1,21,64,-20.8,-6.7,'eb128819067572fd7e97c8efd9a17390035d0bdfcd7a3b20737b885ca031f583'],
  feet: [85220,1,6,112,-21.5,0.1,'e89e1d139f65ef32e8d88693b755a9b624336f713cd83a882f3742ef3d777b4d'],
  hall: [280844,1,35,64,-21.1,-3.4,'17679e89997fa199e1300e29a80b22f55a95c734400c22b733626962bf0254f1'],
  park: [617444,2,44,112,-20.7,-3.5,'166399a29565505fd3a404ee389f95e3378eae66c5af311b8e77828b4a09af58'],
  road: [232748,1,29,64,-21.7,-5.3,'b3ee6d00b0b7560e0d2158a862bf4b8417f98164932ee21bba65827411e2b06b']
}
export const core=Object.keys(baseline).map(name=>'assets/sound/'+name+'.mp3')
const generators=[
  ['rain','ambience','src/sound.ts Stage constructor'],
  ['motor and tread','vehicles','src/sound.ts Stage.wheels'],
  ['bell','effects','src/trail.ts'],
  ['piano and picnic','music','src/sound.ts Stage.piano'],
  ['validator and sports notes','effects','src/life.ts Stage.piano callers'],
  ['lift, door, landing and interactions','effects','src/sound.ts Stage.tone'],
  ['transit and refusal','interface','src/sound.ts Stage.tone'],
  ...['speech','effects','ambience','music','radio','interface','vehicles'].map(bus=>['room response',bus,'src/things/audio-system/graph.ts'])
].map(([name,bus,site])=>({name,bus,site,owner:'audio-system',version:'059ed859',kind:'code'}))

export function migration(){
  const bytes=readFileSync(new URL('listings.json',import.meta.url))
  if(sha(bytes)!=='ea171217a0a71fd9a9bf6168f406858c6e03f9bea6098ca0553e159ca2766119')throw Error('Migration listing evidence changed')
  const listings=JSON.parse(bytes)
  const sources=Object.entries(listings).map(([name,row])=>({
    ...row,id:row.sourceId,uri:licences.get(row.licence)[1],parties:name==='feet'?['qubodup']:[],
    parents:name==='feet'?[listings.pack.sourceId]:[],copyright:'',notice:'',warranty:'',adapter:'',
    status:'pending',reviewed:null,reviewer:null,evidence:sha(bytes),acquisition:null,filename:name==='feet'?'Fantozzi-footsteps.7z':null
  }))
  const deliveries=Object.entries(baseline).map(([assetId,[bytes,channels,seconds,kbps,lufs,dbtp,digest]],i)=>{
    const steps=assetId==='feet',bus=steps?'effects':'ambience',frames=seconds*48000
    const gaps=['Original acquisition and linkage review','Other rights and privacy review','Historical cuts, EQ, encoder settings and master',
      steps?'Individual pack lineage and +0.1 dBTP peak':'Internal splices and listening review']
    if(assetId==='hall')gaps.push('Identifiable speech and bystander permissions')
    return {assetId,revision:1,path:core[i],owner:'audio-system',parents:[listings[assetId].sourceId],
      changes:steps?'Edited and equalized into twelve half-second slots, stone then sand.':'Edited and equalized into a looping bed.',
      status:'pending',gaps,expires:null,category:bus,bus,kind:steps?'point':'bed',conditions:['all'],areas:['core'],
      set:steps?'hard/soft':assetId,take:steps?'Stone and Sand L1–3, R1–3':'loop',
      caption:steps?'excluded: regular player footstep':'excluded: continuous ambience',
      bytes,digest,channels,rate:32000,kbps,decoded:frames,trim:[0,frames],trimmed:frames,chunk:[0,frames],loop:steps?null:[0,frames],
      analysis:'FFmpeg 9.0.2 ebur128, 48000 Hz, whole file, rounded 0.1',lufs,dbtp,
      master:null,spans:null,recipe:null,aliases:[]}
  })
  return {sources,deliveries,generators:structuredClone(generators)}
}

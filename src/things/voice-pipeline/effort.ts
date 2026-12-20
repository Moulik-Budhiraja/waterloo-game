import type {AudioService,Point} from '../audio-system/index.ts'
import type {SoundAssets} from '../sound-asset-pipeline/index.ts'

// Quiet nonverbal player breathing has no transcript, caption or resident.
// The effects owner supplies the reviewed, credited set for this creator key.
// A short loader retains a shared pin through the mixer's disconnect ramp.
export type Breath=Readonly<{voiceKey:string,asset:string,revision:number,point:()=>Point,valid:()=>boolean}>
export function prepareBreath(audio:AudioService,assets:Pick<SoundAssets,'loader'|'lookup'|'verifyRights'>,
  key:string,input:Breath,reference:boolean,capacity:()=>boolean,release:()=>void){
  const {asset,revision,voiceKey}=input
  function delivery(){
    const row=assets.lookup(asset,revision)
    if(!voiceKey.trim()||!row.available||!row.deliveries.length||!assets.verifyRights(asset,revision).approved||
      row.deliveries.some(d=>d.status!==(reference?'reference':'reviewed')||d.owner!=='player-voice-efforts'||
        d.set!=='breath.'+voiceKey||d.assetId!==asset||d.revision!==revision||d.bus!=='effects'||d.category!=='effects'||
        d.channels!==1||d.rate!==48000||d.chunk[0]!==0||d.loop||!Number.isFinite(d.lufs)||
        !row.credits.some(c=>c.assetId===asset&&c.revision===revision&&c.path===d.path&&c.creator&&c.licence)))
      throw Error('Missing breath release')
    return row.deliveries[0]
  }
  const d=delivery()
  const handle=audio.register('voice-pipeline',key,{bus:'effects',kind:'breath',point:input.point(),
    asset:assets.loader(asset,revision),priority:10,mix:{role:'player',
      record:reference?undefined:{assetId:asset,revision,category:'effects',lufs:d.lufs}}})
  let stopped=false,ready=false,used=false
  const dispose=()=>{
    if(stopped)return false
    stopped=true
    handle.dispose()
    release()
    return true
  }
  const valid=()=>!stopped&&input.valid()
  return Object.freeze({key,asset,revision,dispose,voiceKey,speaker:'player' as const,
    ready:handle.ready.then(()=>ready=!stopped,()=>{dispose();return false}),
    get requested(){return handle.requested},
    play(){
      if(used||stopped)return false
      used=true
      try{
        if(ready&&valid()&&capacity()&&delivery()&&handle.move(input.point())&&handle.start({valid}))return true
      }catch{/* Withdrawal, stale player or missing socket. */}
      dispose()
      return false
    },
    update(){
      if(!used||stopped)return
      try{if(valid()&&handle.requested&&handle.move(input.point()))return}catch{}
      dispose()
    }})
}

import {stroke,score,cues} from '../../../src/things/interface-sound-set/bank.ts'
export async function dry(id,slot,rate,raw=false){
  const frames=Math.ceil(rate*score[id].end/1000)
  const c=new OfflineAudioContext(1,frames+128,rate)
  stroke(c,c.destination,0,id,slot,raw?1:undefined)
  const pcm=(await c.startRendering()).getChannelData(0)
  if(pcm.subarray(frames).some(Boolean))throw Error('Tail '+id)
  return Array.from(pcm.subarray(0,frames))
}
window.dry=dry

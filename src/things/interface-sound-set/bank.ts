import type {Takes} from '../sound-asset-pipeline/index.ts'
import {trim} from './trim.ts'

export const score={
  'hover':{notes:[[0,560]],end:32,gain:0.20},
  'select':{notes:[[0,480],[34,640]],end:86,gain:0.36},
  'back':{notes:[[0,540],[32,405]],end:88,gain:0.32},
  'error':{notes:[[0,320],[64,240]],end:152,gain:0.40},
  'toggle':{notes:[[0,440],[24,550]],end:64,gain:0.32},
  'slider':{notes:[[0,720]],end:24,gain:0.16},
  'map-open':{notes:[[0,280],[54,420]],end:144,gain:0.32},
  'map-close':{notes:[[0,420],[54,280]],end:144,gain:0.32},
  'waypoint':{notes:[[0,600],[34,900]],end:112,gain:0.36},
  'phone-raise':{notes:[[0,360],[68,480]],end:176,gain:0.32},
  'phone-lower':{notes:[[0,480],[48,360]],end:120,gain:0.32},
  'unlock':{notes:[[0,450],[44,675]],end:136,gain:0.36},
  'money-in':{notes:[[0,400],[46,500],[92,600]],end:180,gain:0.36},
  'money-out':{notes:[[0,600],[46,500],[92,400]],end:180,gain:0.36},
  'notification':{notes:[[0,660]],end:152,gain:0.36},
  'urgent':{notes:[[0,660],[96,825]],end:216,gain:0.44},
} as const
export type Cue=keyof typeof score
export const cues=Object.keys(score) as Cue[]
const contact=[[3,2,12,2.05,.14],[5,1,9,2.4,.1],[2,3,16,1.9,.18],[4,2,20,2.2,.08]]
export const sets=Object.freeze(Object.fromEntries<Takes>(cues.map(id=>[id,Object.freeze({
  id:'ui:interface-sound-set/'+id,revision:1,missing:Object.freeze([]),
  ready:Object.freeze(contact.map((_,slot)=>Object.freeze({id:'0'+slot,slot})))
})])) as Record<Cue,Takes>)

export function stroke(c:BaseAudioContext,input:AudioNode,time:number,id:Cue,slot:number,level=trim[id][slot]){
  const {notes,end}=score[id], [rise,attack,length,ratio,peak]=contact[slot]
  const nodes=new Map<OscillatorNode,GainNode>()
  let finish!:()=>void
  const ended=new Promise<void>(done=>finish=done)
  function remove(node:OscillatorNode){
    node.onended=null
    node.disconnect()
    nodes.get(node)?.disconnect()
    nodes.delete(node)
    if(!nodes.size)finish()
  }
  function stop(){
    for(const node of nodes.keys()){
      try{node.stop()}catch{}
      remove(node)
    }
  }
  function partial(ms:number,boundary:number,hz:number,up:number,until:number,height:number){
    const node=c.createOscillator()
    let gain:GainNode
    try{gain=c.createGain()}catch(error){node.disconnect();throw error}
    nodes.set(node,gain)
    const at=time+ms/1000,off=time+until/1000
    // Chromium can read the initial frequency for the first partial render quantum.
    node.frequency.value=hz
    node.frequency.setValueAtTime(hz,at)
    node.frequency.linearRampToValueAtTime(.96*hz,time+boundary/1000)
    gain.gain.setValueAtTime(0,at)
    gain.gain.linearRampToValueAtTime(height*level,time+(ms+up)/1000)
    gain.gain.linearRampToValueAtTime(0,off)
    node.connect(gain).connect(input)
    node.onended=()=>remove(node)
    node.start(at)
    node.stop(off)
  }
  try{
    notes.forEach(([ms,hz],i)=>{
      const boundary=notes[i+1]?.[0]??end
      partial(ms,boundary,hz,rise,boundary,1)
      partial(ms,boundary,hz*ratio,attack,ms+length,peak)
    })
  }catch(error){stop();throw error}
  return {stop,ended}
}

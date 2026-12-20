import type {Bus,Source,graph} from '../../../src/things/audio-system/index.ts'
import type {TextService} from '../../../src/things/localized-text-system/index.ts'
import {fixture,silent} from './fixture.ts'

const rate=48000
const routes:[string,Bus,Source['mix']][]=[
  ['radio','radio',{role:'programme'}],['hall','ambience',{crowd:true}],
  ['overheard','speech',{address:'other',crowd:true}],['rain','ambience',{}],
  ['bell','effects',{role:'environment'}],['A','speech',{address:'player'}]
]
// Solo just one probe at a time without changing any logical gains. Supply
// the same positive gain and silence on the other five instrument inputs.
export async function renderSpeech(text:TextService,reverse:boolean){
  const taps:Record<string,number[]>={}
  const times=[100,110,120,200,320,330,340,350,470,480,490]
  for(const [solo] of routes){
    const c=new OfflineAudioContext(2,rate/2,rate)
    const f=fixture(text,c),{at,source,mix}=f
    // Match the spatial QA's dry, pre-protection measurement point.
    const {sum}=(f.audio as unknown as {graph:ReturnType<typeof graph>}).graph
    sum.disconnect();sum.connect(c.destination)
    const buffer=c.createBuffer(2,rate,rate)
    buffer.getChannelData(1).fill(.1)
    const handles=routes.map(([key,bus,mix])=>source(key,{bus,mix,asset:solo===key?buffer:silent}))
    const A=handles.pop()!,B=source('B',{bus:'speech',mix:{address:'player'}})
    try{
      f.audio.batchLevels(()=>{for(const h of handles)h.start({loop:true})})
      at(.1);A.start();at(.14);B.start()
      // The voice tap is only measured during the first phrase. Other
      // renders also exercise the voice's physical disconnection.
      if(solo!=='A'){
        at(.16);A.stop();at(.2);B.stop();at(.32)
        if(reverse){
          at(.33);A.start();at(.35);mix.configure({speech:{percent:100,muted:true}})
        }
      }
      // Let Chromium consume the earlier samples before the controlled
      // clock retires the muted speech nodes at the release wake.
      const pause=reverse&&solo!=='A'?c.suspend(.4):undefined
      const rendering=c.startRendering()
      if(pause){await pause;at(.47);await c.resume()}
      const rendered=await rendering
      if(rendered.getChannelData(0).some(x=>x!==0))throw Error('Stereo leakage')
      const right=rendered.getChannelData(1)
      taps[solo]=(solo==='A'?[120]:times).map(ms=>right[ms*48])
    }finally{f.stop()}
  }
  return {times,taps}
}

export async function renderInsert(text:TextService,stage:'world'|'accessibility',factor:number){
  const c=new OfflineAudioContext(2,rate/10,rate),f=fixture(text,c)
  let disposed=0
  try{
    const release=f.mix.insert('probe',stage,(_ctx,input,output)=>{
      input.gain.value=factor;input.connect(output)
      return ()=>{disposed++}
    })
    for(const [bus,value] of [['effects',.1],['interface',.2]] as const){
      const asset=c.createBuffer(2,rate/10,rate)
      asset.getChannelData(1).fill(value)
      f.source(bus,{bus,asset}).start()
    }
    const data=await c.startRendering()
    release();release()
    if(disposed!==1)throw Error('Insert teardown')
    return data.getChannelData(1)[2400]
  }finally{f.stop()}
}

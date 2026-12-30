// Offline Web Audio measurements use the production dry transport, endpoint
// filters and row gain. No game fader, listener, compressor or speaker output.
import {Transport} from '../../../src/things/voice-pipeline/transport.ts'
import {paths} from '../../../src/things/voice-pipeline/routes.ts'

export async function measure(route,hz,mode){
  const frames=mode?96000:12000,ctx=new OfflineAudioContext(1,frames,48000)
  const buffer=ctx.createBuffer(1,frames,48000),data=buffer.getChannelData(0)
  for(let j=0;j<frames;j++)data[j]=mode?j<48000?.1:-.2:.1*Math.sin(2*Math.PI*hz*j/48000)
  const part={index:0,first:0,buffer,release(){}}
  const phrases=mode?[{id:'A',start:0,end:48000},{id:'B',start:48000,end:frames}]:[{id:'tone',start:0,end:frames}]
  const stream=new Transport({first:part,count:1,check(){},dispose(){}},{frames,phrases})
  const level=ctx.createGain()
  level.gain.value=paths[route].gain;level.connect(ctx.destination)
  const output=stream.connect(ctx,level,route,0,0,false)
  if(mode){
    // Block boundaries on this isolated render are exact multiples of 128.
    ctx.suspend(.4).then(()=>{
      if(mode==='interrupt')stream.silence('A')
      else stream.seek(72000)
      return ctx.resume()
    })
  }
  const pcm=(await ctx.startRendering()).getChannelData(0)
  output.stop();stream.dispose()
  return pcm
}

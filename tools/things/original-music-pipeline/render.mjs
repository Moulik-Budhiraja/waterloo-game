import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {chunkFrames} from '../../../src/things/sound-asset-pipeline/scopes.ts'
import {encode,interleave,markers} from '../sound-asset-pipeline/codecs.mjs'
import {trim} from '../sound-asset-pipeline/master.mjs'
import {measure,concat} from '../sound-asset-pipeline/meter.mjs'
import {hashPCM,level,seam} from './edit.mjs'

// Keep the browser's actual decoded float samples for the continuous resampling test.
function audition(pcm){
  return execFileSync('ffmpeg',['-v','error','-f','f32le','-ar','48000','-ac','2','-i','-',
    '-c:a','pcm_f32le','-f','wav','-'],{input:interleave(pcm),maxBuffer:32*1024*1024})
}

// Schedule the two independently decoded windows on a single sample clock.
// Compare the dry browser output with a direct splice on both channels.
async function boundary(page,a,b){
  const left=a.map(c=>Array.from(c.slice(-2048))),right=b.map(c=>Array.from(c.slice(0,2048)))
  const error=await page.evaluate(async ([left,right])=>{
    const frames=left[0].length+right[0].length
    const ctx=new OfflineAudioContext(2,frames,48000)
    for(const samples of [left,right]){
      const node=ctx.createBufferSource()
      node.buffer=ctx.createBuffer(2,samples[0].length,48000)
      samples.forEach((c,k)=>node.buffer.copyToChannel(Float32Array.from(c),k))
      node.connect(ctx.destination)
      node.start(samples===left?0:left[0].length/48000)
    }
    const result=await ctx.startRendering()
    let delta=0
    for(let k=0;k<2;k++){
      const expected=left[k].concat(right[k]),actual=result.getChannelData(k)
      for(let i=0;i<frames;i++)delta=Math.max(delta,Math.abs(actual[i]-expected[i]))
    }
    return delta
  },[left,right])
  if(!(error>=0&&error<=.00001))throw Error('dry transition mismatch '+error)
  return error
}

export async function render(out,page,tap,{assetId,pcm,bus,loop,handles=[],isolated=false,formats=['mp3','ogg']}){
  const length=pcm[0].length,parts=[],edges=[],whole=[]
  const meter=audio=>{
    const reading=measure(audio)
    return {...reading,unavailable:level(bus,reading,isolated)}
  }
  for(let start=0;start<length;start+=chunkFrames){
    const stop=Math.min(start+chunkFrames,length),size=stop-start
    const handle=handles[parts.length]??3888
    const input=pcm.map(c=>{
      const a=new Float32Array(size+handle*2)
      for(let i=0;i<a.length;i++){
        const j=start+i-handle
        a[i]=loop?c[(j%length+length)%length]:c[j]??0
      }
      return a
    })
    const profile={decoded:input[0].length,channels:2,trim:[handle,handle+size],trimmed:size}
    const part=[]
    for(const format of formats){
      const result=encode(out,input,format),{bytes,master,recipe,physical}=result
      const again=encode(out,input,format)
      if(!bytes.equals(again.bytes)||!master.equals(again.master))throw Error(assetId+' nondeterministic '+format)
      const ref=trim(result.losslessPCM,profile)
      const single=loop&&size===length
      const browser=await tap(assetId,profile,single,bytes)
      const audio={chrome:browser.pcm,ffmpeg:trim(result.pcm,profile)}
      const mastering={recipe,physical,profile,meter:meter(ref),renders:browser.renders,boundaries:[]}
      for(const [decoder,cut] of Object.entries(audio)){
        mastering[decoder]={meter:meter(cut),markers:markers(cut,ref),digest:hashPCM(cut)}
        if(single)Object.assign(mastering[decoder],{joins:seam(cut,[0]),joinPeak:measure(concat([cut,cut])).dbtp})
      }
      part.push({format,bytes,master,audio,mastering,chunk:[start,stop],loop:single?[0,size]:null})
    }
    parts.push(part)
  }
  for(const [i,right] of parts.entries()){
    if(!i&&!loop)continue
    for(const a of parts.at(i-1))for(const b of right){
      const edge={frame:b.chunk[0],left:a.mastering.recipe.digest,right:b.mastering.recipe.digest,
        previousMaster:a.mastering.recipe.master,master:b.mastering.recipe.master,pair:[a.format,b.format]}
      for(const decoder of ['ffmpeg','chrome']){
        const joined=concat([a.audio[decoder],b.audio[decoder]])
        let channels
        try{channels=seam(joined,[a.audio[decoder][0].length])}
        catch(e){throw Error(assetId+' '+edge.frame+' '+edge.pair+' '+decoder+' '+e.message)}
        const peak=measure(joined).dbtp
        if(peak>-2)throw Error(assetId+' transition peak')
        edge[decoder]={channels,peak}
      }
      edge.error=await boundary(page,a.audio.chrome,b.audio.chrome)
      edge.peak=Math.max(edge.chrome.peak,edge.ffmpeg.peak)
      edge.channels=edge.chrome.channels.map(({limit,jumps})=>({limit,jump:jumps[0]}))
      edge.markers=true
      edge.transition=true
      edges.push(edge)
      b.mastering.boundaries.push(edge)
    }
  }
  for(const format of formats){
    const rows=parts.map(p=>p.find(x=>x.format===format))
    for(const decoder of ['ffmpeg','chrome']){
      const joined=concat(rows.map(r=>r.audio[decoder]))
      const report={format,decoder,digest:hashPCM(joined),meter:meter(joined)}
      if(decoder==='chrome'){
        const wav=audition(joined)
        writeFileSync(join(out,assetId+'-'+format+'.wav'),wav)
        if(loop){
          const playback=await tap(assetId,{channels:2,decoded:length,trim:[0,length],trimmed:length},true,wav)
          if(hashPCM(playback.pcm)!==report.digest)throw Error('changed audition PCM')
          report.renders=playback.renders
        }
      }
      whole.push(report)
    }
  }
  return {assetId,parts,edges,whole}
}

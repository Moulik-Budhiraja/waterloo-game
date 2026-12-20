// The capture is the same 48 kHz AudioBuffer Stage uses. Only the QA runner
// taps it. Split channels to keep the eight-period reference bounded on the Air.
import assert from 'node:assert/strict'

async function render({key,encoded,profile,loop}){
  const e=walk.sound.engine
  let raw
  if(encoded){
    const bytes=Uint8Array.from(atob(encoded),v=>v.charCodeAt(0))
    raw=await new OfflineAudioContext(1,1,48000).decodeAudioData(bytes.buffer)
  }else{
    raw=key==='feet'?e.steps:[...e.sources].find(s=>s.loop&&s.buffer?.length===profile.decoded)?.buffer
  }
  if(raw?.length!==profile.decoded||raw.sampleRate!==48000||raw.numberOfChannels!==profile.channels)
    throw Error(key+' unexpected decoder profile '+raw?.length)
  const length=profile.trimmed
  const result=[]
  for(let i=0;i<raw.numberOfChannels;i++){
    const pcm=raw.getChannelData(i).subarray(...profile.trim)
    if(pcm.length!==length)throw Error(key+' trim length')
    const data=new Uint8Array(pcm.buffer,pcm.byteOffset,pcm.byteLength)
    for(let start=0;start<data.length;start+=262144){
      let part=''
      for(let j=start;j<Math.min(start+262144,data.length);j+=16384)
        part+=String.fromCharCode(...data.subarray(j,j+16384))
      await window.soundAssetPCM(i,btoa(part))
    }
    if(!loop)continue
    const period=new AudioBuffer({length,numberOfChannels:1,sampleRate:48000})
    period.copyToChannel(pcm,0)
    async function play(rate,cycles,tile=false){
      const count=Math.round(cycles*length*rate/48000)
      const c=new OfflineAudioContext(1,count,rate),source=c.createBufferSource()
      if(tile){
        const whole=c.createBuffer(1,length*cycles,48000)
        for(let j=0;j<cycles;j++)whole.copyToChannel(pcm,0,j*length)
        source.buffer=whole
      }else{
        source.buffer=period
        source.loop=true
      }
      source.connect(c.destination)
      source.start(0)
      const audio=await c.startRendering()
      if(audio.length!==count)throw Error('Wrong render length')
      return audio.getChannelData(0)
    }
    function compare(actual,expected){
      let error=0,at=0
      for(let j=0;j<actual.length;j++){
        const v=Math.abs(actual[j]-expected[j%expected.length])
        if(!Number.isFinite(v))throw Error('Nonfinite render')
        if(v>error){error=v;at=j}
      }
      return {frames:actual.length,error,at}
    }
    const exact=compare(await play(48000,8),pcm)
    // Resample all eight periods continuously. Restarting a shorter
    // reference resets the fractional phase of Web Audio's interpolator.
    const reference=await play(44100,8,true)
    const output=await play(44100,8)
    const other=compare(output,reference)
    // Detect a one-frame slip or silence on either side of every wrap,
    // independently of the last-frame length check.
    other.offsets=[]
    for(let join=1;join<8;join++){
      const at=Math.round(join*length*44100/48000)
      for(const begin of [at-512,at]){
        const errors=[-1,0,1].map(shift=>{
          let sum=0
          for(let i=begin;i<begin+512;i++)sum+=(output[i]-reference[i+shift])**2
          return sum
        })
        if(!(errors[1]<errors[0]&&errors[1]<errors[2]))throw Error(key+' period slip at '+begin)
        other.offsets.push(0)
      }
    }
    result.push({exact,other,joins:7})
  }
  return result
}

export async function tap(page){
  let parts
  await page.exposeFunction('soundAssetPCM',(i,chunk)=>parts[i].push(Buffer.from(chunk,'base64')))
  return async (key,profile,loop,bytes)=>{
    parts=Array.from({length:profile.channels},()=>[])
    const renders=await page.evaluate(render,{key,encoded:bytes?.toString('base64'),profile,loop})
    for(const {exact,other} of renders){
      assert.equal(exact.frames,8*profile.trimmed)
      assert(exact.error<=.00001,key+' 48k '+JSON.stringify(exact))
      assert(Math.abs(other.frames-8*profile.trimmed*44100/48000)<=1)
      assert(other.error<=.001,key+' 44.1k '+JSON.stringify(other))
    }
    const pcm=parts.map(ch=>{
      const b=Buffer.concat(ch)
      return new Float32Array(b.buffer,b.byteOffset,b.length/4)
    })
    parts=undefined
    return {renders,pcm}
  }
}

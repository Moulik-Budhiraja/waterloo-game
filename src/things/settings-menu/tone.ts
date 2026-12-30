// One short tone at a level the player has just chosen. It has its own audio
// context, because the game's clock must stand still while the map is open.
export const tone={frequency:660,length:.18,rise:.01,fall:.04,peak:.125,release:.01,lead:.01,settle:120}

export const envelope=(peak:number,t:number)=>t<=0||t>=tone.length?0:
  peak*Math.min(1,t/tone.rise,(tone.length-t)/tone.fall)

export function schedule(context:BaseAudioContext,peak:number,at:number){
  const wave=context.createOscillator(),level=context.createGain(),{gain}=level,end=at+tone.length
  wave.type='sine';wave.frequency.value=tone.frequency
  gain.value=0
  gain.setValueAtTime(0,at)
  gain.linearRampToValueAtTime(peak,at+tone.rise)
  gain.setValueAtTime(peak,end-tone.fall)
  gain.linearRampToValueAtTime(0,end)
  wave.connect(level).connect(context.destination)
  wave.start(at);wave.stop(end)
  let last=end
  return {
    // The time at which this tone is silent.
    cut(now:number){
      if(now>=last)return now
      if(now<=at){wave.stop(now);gain.cancelScheduledValues(0);gain.setValueAtTime(0,now);return last=now}
      const stop=Math.min(end,now+tone.release)
      gain.cancelScheduledValues(now)
      gain.setValueAtTime(envelope(peak,now-at),now)
      gain.linearRampToValueAtTime(0,stop)
      wave.stop(stop)
      return last=stop
    }
  }
}

export type Heard={id:string,peak:number,length:number,asked:number,sent:number,starts:number}
export function player(audible:()=>boolean){
  let context:AudioContext|undefined,current:ReturnType<typeof schedule>|undefined,timer:ReturnType<typeof setTimeout>|undefined
  const heard:Heard[]=[]
  function stop(){
    clearTimeout(timer);timer=undefined
    const free=context&&current?current.cut(context.currentTime):undefined
    current=undefined
    return free
  }
  return {
    heard:()=>structuredClone(heard),stop,
    // The level is the product of the row and the master, 0 to 1. A held key
    // waits until its repeats have ended. Everything else plays at once.
    play(id:string,level:number,wait=false){
      const free=stop(),peak=tone.peak*level,asked=performance.now()
      const sound=(from=0)=>{
        timer=undefined
        if(!audible()||!(peak>0))return
        try{
          context??=new AudioContext({latencyHint:'interactive'})
          if(context.state==='suspended')void context.resume().catch(()=>{})
          // The clock runs in blocks. Start just ahead, so the rise is never cut.
          const starts=Math.max(context.currentTime+tone.lead,from)
          current=schedule(context,peak,starts)
          heard.push({id,peak,length:tone.length*1000,asked,sent:performance.now(),starts})
          if(heard.length>64)heard.shift()
        }catch(error){console.error('settings-menu tone',error)}
      }
      if(wait)timer=setTimeout(sound,tone.settle)
      else sound(free)
    },
    // Let the tone fall before its context goes.
    close(){
      stop()
      const old=context
      context=undefined
      if(old)setTimeout(()=>{void old.close().catch(()=>{})},30)
    }
  }
}

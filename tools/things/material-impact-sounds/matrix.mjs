// Run inside the standard game page. The offline mixer drives the same
// synchronous instrument and start acknowledgement as the live service.
export async function matrix(){
  const l=walk.impactLab,faces=Object.keys(l.rows),hashes=new Set(),sets=[]
  const [x,y,z]=walk.bodyLab.origin,point={x:x-.2,y:y+1,z:z-3}
  let count=0
  for(const a of faces)for(const b of faces)for(const family of ['light','firm','scrape','roll']){
    const c=new OfflineAudioContext(1,4*48000,48000)
    let now=0,observe,sequence=0,layers=0
    const shaper=c.createWaveShaper.bind(c)
    c.createWaveShaper=()=>{layers++;return shaper()}
    const audio={pose:walk.sound.service.pose,batchLevels:f=>f(),observe(fn){observe=fn;return ()=>{}},
      register(owner,key,spec){
        const input=c.createGain()
        input.connect(c.destination)
        return {ready:Promise.resolve(),requested:true,start({loop}){
          spec.asset.instrument(c,input,now,0)
          if(loop)input.gain.setValueAtTime(1,now+.75).linearRampToValueAtTime(0,now+.77)
          observe({owner,key,active:true,gain:1,phase:'start',time:now,sequence:++sequence})
        },dispose(){this.requested=false}}
      }}
    const bank=new l.service.constructor(audio,l.variations(),()=>now)
    bank.connect({on:()=>()=>{}},138)
    const port=bank.register('matrix',1),starts=[]
    bank.observe(e=>{if(e.phase==='admitted')starts.push(e)})
    for(let i=0;i<4;i++){
      now=i
      const r={time:i,serial:i+1,actor:'one',pair:'two',materials:[a,b],parts:['a','b'],level:0,normal:[1,0,0],point}
      const moving=family==='roll'||family==='scrape'
      const ok=moving?port.motion({...r,mass:2,slip:family==='roll'?0:2,travel:family==='roll'?2:0}):
        port.hit({...r,mass:1,closing:family==='light'?2:4})
      if(!ok.ok)throw Error(ok.reason)
      bank.flush()
      if(bank.voices!==1)throw Error('voice count')
      now+=.75
      if(moving)port.end('two',now)
      else for(const e of starts.slice(-1))observe({...e,owner:'material-impact-sounds',phase:'end'})
      await Promise.resolve()
      bank.flush()
      if(bank.voices)throw Error('leak')
      count++
    }
    if(sequence!==4||String(starts.map(e=>e.take))!=='2,3,0,1'||starts.some(e=>e.inferred.some(Boolean))||
      layers!==(a===b?4:8))throw Error(JSON.stringify({a,b,family,sequence,layers,starts}))
    const samples=(await c.startRendering()).getChannelData(0)
    const prints=[]
    for(let i=0;i<4;i++){
      const pcm=samples.subarray(i*48000,(i+1)*48000)
      let sum=0
      for(const v of pcm)sum+=v*v
      if(!(sum>0)||!Number.isFinite(sum)||pcm.subarray(38000).some(Boolean))throw Error('signal')
      const scale=1e6/Math.sqrt(sum)
      let hash=2166136261
      for(const v of pcm)hash=Math.imul(hash^Math.round(v*scale),16777619)
      prints.push(hash)
      if(a===b)hashes.add(hash)
    }
    if(new Set(prints).size!==4)throw Error('identical takes')
    sets.push({a,b,family,prints})
    bank.dispose()
  }
  if(count!==2304||hashes.size!==192)throw Error('incomplete')
  return {count,distinct:hashes.size,sets}
}

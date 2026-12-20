import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export const contacts=[
  ['tray',2],['phone',1],['coffee',1],['satchel',1],['umbrella',1],['umbrella',1,'folded'],
  ['pack',0],['pack',0,'single'],['pack',1,'haul'],['grocery',1],['grocery',2,'spread'],
  ['lead',1],['stroller',2],['books',2],['books',1,'closed'],['books',2,'open'],
  ['shovel',2],['hockey',1],['hockey',2,'spread'],['hockey',0,'sling'],['hockey',1,'wheels']
]
const delta=(a,b)=>Math.max(...a.map((x,i)=>Math.abs(x-b[i])))
const near=(a,b,e=1e-6)=>assert(Math.abs(a-b)<=e,a+' != '+b)
const count=v=>Number(!!v.hands.L)+Number(!!v.hands.R)
export async function checks(n,call,views,out,trace){
  const quick=process.argv.includes('--trace-only')
  const redraw=process.argv.includes('--redraw')?process.argv[process.argv.indexOf('--redraw')+1].split(','):null
  const failures=[]
  async function trial(setup,times,verify){
    const label=[setup.track,setup.kind,setup.variant,setup.side,setup.fault].filter(Boolean).join('-')
    try{
      let first
      for(let i=0;i<2;i++){
        const before=await call('reset')
        await call('stage',setup)
        await call('drive')
        const frames=[]
        for(const t of times){
          const v=await call('advanceTo',t)
          frames.push(v)
          if(!i&&!quick&&(!redraw||![3,6].includes(n)||redraw.some(k=>label.includes(k))))await views(label+'-'+Math.round(1000*t),t===0&&setup.kind!=='empty'||n===5&&t===.18)
        }
        const {samples,events}=await call('trace')
        if(!i){
          const summary={label,count:samples.length,reason:frames.at(-1).reason,
            position:Math.max(...samples.map(v=>v.read?.position??0)),
            angle:Math.max(...samples.map(v=>v.read?.angle??0)),
            penetration:Math.max(0,...samples.map(v=>-(v.read?.gap??0))),
            events:events.map(e=>[e.type,e.time,e.cause])}
          console.log(JSON.stringify(summary))
          trace.push({summary,frames,events})
          writeFileSync(resolve(out,label+'.json'),JSON.stringify({samples,events}))
          first={samples,events}
        }else assert.deepEqual({samples,events},first,'replay '+label)
        for(const v of samples){
          near(v.drift,0)
          if(v.read?.available)for(const fit of v.read.residuals)
            assert(fit.position<=.005&&fit.angle<=.05236&&fit.gap>=-.002,'fit '+v.time)
        }
        verify(samples,events,frames)
        const after=await call('reset')
        assert.equal(after.subscriptions,before.subscriptions)
      }
      return first
    }catch(error){
      console.error(label,error.message.slice(0,600))
      failures.push(label+' '+error.message.slice(0,160))
    }
  }
  if(n===6){
    for(const [kind,,variant,fault] of [...contacts,...['refused','before','after','mouth'].map(f=>['coffee',1,undefined,f])]){
      const t=fault==='before'?1.48:fault==='after'?1.5:fault==='mouth'?.70:.5
      await trial({track:'impact',kind,variant,side:'R',fault},[0,t,t+.17,t+.34],(samples,events,frames)=>{
        const [start,hit,,end]=frames
        const released=fault!=='refused',drop=released&&kind!=='stroller'&&variant!=='wheels'
        for(const [type,expected] of [['release',released],['dropped',drop],['settled',drop]]){
          const matches=events.filter(e=>e.type===type)
          assert.equal(matches.length,+expected,type+' '+JSON.stringify(end.flight))
          if(expected)near(matches[0].time,type==='settled'?t+.34:t)
        }
        assert.equal(count(hit),released?0:1)
        assert.equal(hit.owner,start.owner)
        if(drop){
          assert(hit.flight);assert(!end.flight);assert.equal(end.holder,null)
          assert.equal(hit.place.anchor,end.place.anchor)
          assert.equal(end.history,kind==='coffee'&&fault==='after'?3:2)
        }
        if(kind==='pack'){assert.equal(start.inside.length,1);assert.deepEqual(end.inside,start.inside)}
        if(kind==='lead'){assert.equal(end.cord.length,13);assert.deepEqual(end.cord.at(-1),start.cord.at(-1))}
        if(fault){
          assert.equal(events.filter(e=>e.type==='mouth'&&e.time===.57).length,1)
          assert.equal(end.portions,fault==='after'?2:3);assert.equal(end.remaining,end.portions)
          if(fault==='mouth')assert.equal(events.filter(e=>e.type==='interrupted').length,1)
        }
      })
    }
  }else if(n===3){
    for(const track of ['walk2','run']){
      const end=track==='run'?1:2.2
      const empty=await trial({track,kind:'empty',side:'R'},[0,end],()=>{})
      for(const [kind,hands,variant] of contacts)for(const side of ['R','L']){
        await trial({track,kind,side,variant},[0,.5,.8,end],samples=>{
          for(const [i,v] of samples.entries()){
            assert(v.read?.available&&v.draws===1,'lost at '+v.time+' '+v.reason)
            assert.deepEqual(v.root,empty.samples[i].root)
            near(v.belt,empty.samples[i].belt)
            assert.equal(count(v),hands)
            assert.equal(v.read.residuals.length,hands)
            if(kind==='tray'){near(v.separation,.36);near(v.pose[5],1,.0001)}
            if(kind==='coffee')near(v.pose[5],1,.0001)
            if(kind==='umbrella'&&!variant)assert(v.clearance>=.05-1e-6,'clearance '+v.clearance)
            if(kind==='stroller'||kind==='lead'||variant==='wheels'){
              assert.equal(v.grip,0);assert.equal(v.revision,0);near(v.supportError,0)
              if(kind==='lead'){assert.equal(v.cord.length,13);assert.deepEqual(v.cord[12],v.ring);assert(!v.taut)}
            }else assert.equal(v.grip,kind==='pack'&&variant!=='haul'?0:hands)
          }
          assert.deepEqual(samples.at(-1).waves.map(w=>w.ok),[hands===0,hands<2])
        })
      }
    }
    await trial({track:'lost',kind:'stroller',side:'R'},[0,.2,.4],(samples,events)=>{
      assert.equal(count(samples.at(-1)),0)
      assert.equal(events.filter(e=>e.type==='release').length,1)
      assert(samples.every(v=>v.revision===0&&v.slot==='fixture'))
    })
  }else if(n===4){
    for(const side of ['R','L'])for(const [variant,steady] of [['default',[]],['single',[side]],['default',['L','R']]]){
      await trial({track:'roll',kind:'pack',side,variant,steady,fault:String(steady.length)},[0,.1,.6,.7,.9],(samples,events,frames)=>{
        for(const v of samples){
          assert(v.read?.available&&v.removed>0&&v.draws===1,'pack '+v.time+' '+v.reason)
          assert.equal(count(v),v.time<.7?steady.length:0)
          if(v.time>=.7)assert.deepEqual(v.busy,[false,false])
          assert.equal(v.slot,'back')
          const d=variant==='single'?(side==='R'?1:-1):0
          near(v.relative[12]+v.relative[4]*(-.04),d*.08)
          near(Math.atan2(v.relative[1],v.relative[0]),-d*.12)
          for(const [s,strap] of Object.entries(v.straps)){
            assert.equal(strap.loose,!!d&&s!==side)
            if(!strap.loose)near(delta(v.chest,strap.frame),0)
          }
        }
        assert(delta(frames[0].chest,frames[2].chest)>.1)
      })
    }
    const loads=await call('limits')
    trace.push({loads});console.log('loads',JSON.stringify(loads))
    assert.deepEqual(loads.map(v=>[v.reason,v.hands]),[[undefined,1],[undefined,2],[undefined,2],[undefined,2],
      ['carried',0],['grip',0],['carried',0],[undefined,2]])
    for(const fault of ['free','busy'])await trial({track:'payload',kind:'satchel',side:'L',fault},[0,.2,.4,.6,.8,1],
      (samples,events,frames)=>{
        assert(samples.every(v=>v.read?.available))
        assert.deepEqual(frames.map(v=>v.gross),[5000,fault==='busy'?5000:5001,5001,5000,5000,5000])
        assert.deepEqual(frames.map(count),[1,fault==='busy'?1:2,2,2,1,1])
        assert.equal(frames[1].changes[0].reason,fault==='busy'?'busy':'ok')
      })
  }else{
    for(const fault of ['accept','refuse','cancel'])await trial({track:'offer',kind:'satchel',side:'R',fault},
      [0,.17,.18,.19,.42],(samples,events,frames)=>{
        const refusal=fault==='refuse',num=refusal?0:1
        for(const v of samples){
          near(v.partnerDrift,0);assert.equal(v.draws,1)
          assert.equal(v.history,v.time<.18?0:num)
          assert.equal(v.holder,v.time<.18||refusal?'resident-100064':'player')
          assert.equal(v.owner,'resident-100064')
        }
        const a=events.filter(e=>e.type==='attach'&&e.marker==='offer'),f=events.filter(e=>e.type==='fit'&&e.token!=='recover')
        assert.equal(a.length,num);assert.equal(f.length,2*num)
        if(num){
          near(a[0].time,.18);near(f[0].time,.18);near(f[1].time,.18)
          assert.equal(events.find(e=>e.type==='release').sequence,a[0].sequence)
          near(Math.hypot(...f[0].pose.slice(12,15).map((x,i)=>x-f[1].pose[i+12])),0,.005)
        }
        assert.equal(count(frames.at(-1)),refusal?0:1)
        assert(frames.at(-1).read?.available)
        if(refusal)assert(frames.at(-1).partner.L)
        if(fault==='cancel')assert(events.some(e=>e.type==='interrupted'&&e.time===.19))
        if(fault==='accept')assert(delta(frames.at(-1).pose,frames[2].pose)>.1)
      })
  }
  assert.deepEqual(failures,[])
}

import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {compare,cpuCosts,distribution,failedMessage,observe,options,playCosts} from '../tools/measure-play.mjs'
import {macCosts,parseSample} from '../tools/play-counters.mjs'

test('ordinary play reports frame percentiles and process CPU deltas per frame',()=>{
  const samples=[...Array(19).fill(20),120]
  assert.deepEqual(distribution(samples),{mean:25,p50:20,p95:20})
  assert.throws(()=>distribution([]))
  assert.throws(()=>distribution([15,NaN]))
  const a={id:12,type:'renderer',cpuTime:102},b={id:13,type:'renderer',cpuTime:103}
  const gpu={id:20,type:'GPU',cpuTime:.25}
  const before=[a,b],after=[{...a,cpuTime:103},{...b,cpuTime:104},gpu]
  assert.deepEqual(cpuCosts(before,after,100),{total:22.5,byProcessType:{renderer:20,gpu:2.5}})
  assert.deepEqual(cpuCosts(before,after,1),{total:2250,byProcessType:{renderer:2000,gpu:250}})
  assert.throws(()=>cpuCosts(before,[b],100),/process changed/)
  assert.throws(()=>cpuCosts(before,[{...a,type:'utility'},b],100),/process changed/)
  assert.throws(()=>cpuCosts(before,[a,{...b,cpuTime:1}],100),/process changed/)
  assert.throws(()=>options(['--frames','0']))
  assert.throws(()=>options(['--route','teleport']))
  assert.equal(options([]).seed,1)
  assert.equal(options([]).stepHz,undefined)
  assert.equal(options(['--rain','--night']).rain,true)
  for(const hz of ['12','30','60','240'])assert.equal(options(['--step-hz',hz]).stepHz,+hz)
  for(const hz of ['11','30.5','241','NaN'])assert.throws(()=>options(['--step-hz',hz]))
  assert.equal(options(['--seed','0']).seed,0)
  assert.equal(options(['--seed','4294967295']).seed,4294967295)
  for(const seed of ['-1','2.5','NaN','4294967296'])assert.throws(()=>options(['--seed',seed]))
  assert.equal(options(['--phone','--night','--route','walk','--frames','60']).frames,60)
  assert.equal(options(['--phone','--shops','--night']).shops,true)
  assert.throws(()=>options(['--legacy']),/Specify a build/)
  assert.equal(options(['--legacy','--build','archive']).legacy,true)
})

test('the whole trip includes the flight, warmup and all play frames exactly once',()=>{
  const renderer=cpuTime=>({id:1,type:'renderer',cpuTime})
  const gpu=cpuTime=>({id:2,type:'GPU',cpuTime})
  const trip={first:[renderer(4)],arrival:[renderer(6),gpu(1)],readyMs:950}
  const before=[renderer(9),gpu(2)],after=[renderer(11),gpu(2.5)]
  const cost=playCosts(before,after,100,trip)
  assert.deepEqual(cost.travel,{readyMs:950,cpuMs:{total:3000,byProcessType:{renderer:2000,gpu:1000}}})
  assert.equal(cost.tripCpuMs,9500)
  assert.deepEqual(cost.cpuMsPerFrame,cpuCosts(before,after,100))
  assert.deepEqual(playCosts(before,after,100),{cpuMsPerFrame:cost.cpuMsPerFrame})
  assert.throws(()=>playCosts([before[0]],after,100,trip),/process changed/)
  assert.throws(()=>playCosts([renderer(5),gpu(2)],after,100,trip),/process changed/)
})

test('Mac counters measure work since the first frame and footprint at the end',()=>{
  const renderer={id:7,type:'renderer'},gpu={id:3,type:'GPU'}
  const row='7 9007199254740992 100 65 400'
  const before=parseSample([renderer],row+'\n')
  const after=parseSample([gpu,renderer],'3 1 30 20 200\n7 9007199254740992 170 95 350\n')
  assert.deepEqual(macCosts(before,after,10),{instructionsPerFrame:10,cyclesPerFrame:5,footprintBytes:550})
  assert.throws(()=>macCosts(after,before,10),/process changed/)
  for(const next of [row.replace('992','993'),row.replace('100','99'),row.replace('65','61')])
    assert.throws(()=>macCosts(before,parseSample([renderer],next),10),/process changed/)
  assert.throws(()=>macCosts(before,before,10),/unavailable/)
  assert.throws(()=>macCosts(before,after,0),/Missing/)
  assert.throws(()=>parseSample([renderer,gpu],row),/Incomplete/)
  assert.throws(()=>parseSample([renderer,renderer],row+'\n'+row),/Invalid/)
  for(const invalid of ['','3 1 1 1 1','7 1 -1 1 1',row+' 1',row+'999999999999999'])
    assert.throws(()=>parseSample([renderer],invalid),/Invalid/)
})

test('comparisons reverse the order and report the ratio of means for each resource',async()=>{
  const opts=options(['--baseline','old','--shops','--timeout-ms','300000','--mac-counters'])
  assert.equal(opts.baseline,'old')
  assert.equal(opts.timeoutMs,300000)
  for(const ms of ['0','1.5','NaN','2147483648'])assert.throws(()=>options(['--timeout-ms',ms]))
  assert.throws(()=>options(['--baseline','']))
  const samples=[8,2,4,16]
  const {summary,runs}=await compare('old','new',opts,async(root,args)=>{
    assert.equal(args,opts)
    const value=samples.shift()
    return {revision:root,browser:'chrome',buffer:[1280,720],frames:120,
      cpuMsPerFrame:{total:value},interval:{mean:12},calls:{mean:3},triangles:{mean:500},
      mac:{instructionsPerFrame:value*500,cyclesPerFrame:value*200,footprintBytes:30+value},
      allocationBytes:{mean:5},updateBytes:{mean:value},bufferBytes:{mean:5+value},
      retained:{usedSize:value,backingStorageSize:12},tripCpuMs:125*value+1,travel:{cpuMs:{total:2*value},readyMs:9}}
  })
  assert.deepEqual(runs.map(r=>r.revision),['old','new','new','old'])
  assert.deepEqual(summary.cpuMsPerFrame,{before:12,after:3,ratio:4})
  assert.deepEqual(summary.retainedPageBytes,{before:24,after:15,ratio:1.6})
  assert.equal(summary.frameMs.ratio,1)
  assert.deepEqual(summary.bufferBytes,{before:17,after:8,ratio:17/8})
  assert.equal(summary.updateBytes.ratio,4)
  assert.equal(summary.allocationBytes.ratio,1)
  assert.deepEqual(summary.travelCpuMs,{before:24,after:6,ratio:4})
  assert.equal(summary.travelMs.ratio,1)
  assert.deepEqual(summary.tripCpuMs,{before:1501,after:376,ratio:1501/376})
  assert.deepEqual(summary.instructionsPerFrame,{before:6000,after:1500,ratio:4})
  assert.deepEqual(summary.cyclesPerFrame,{before:2400,after:600,ratio:4})
  assert.deepEqual(summary.footprintBytes,{before:42,after:33,ratio:42/33})
  await assert.rejects(compare('old','new',opts,async()=>({...runs[0],mac:undefined})),/Missing comparison/)
})

test('a changed build, resolution, simulation or process invalidates a comparison',async()=>{
  for(const [key,value] of Object.entries({
    revision:'later',browser:'another',graphics:{renderer:'other'},buffer:[960,540],simulation:{stepHz:60},
    cpuMsPerFrame:{total:NaN},legacy:true
  })){
    let i=0
    const run=async root=>({revision:root,browser:'chrome',graphics:{renderer:'one'},buffer:[1280,720],
      simulation:{stepHz:30},cpuMsPerFrame:{total:1},...(++i===3?{[key]:value}:{})})
    await assert.rejects(compare('old','new',{},run),
      /Changed .* during comparison|Build changed during comparison|Missing comparison measurement/)
  }
})

test('a stalled field fails the ordinary play measurement',()=>{
  assert.ok(failedMessage('warning','ambient-light-and-occlusion Error: No surface progress for two seconds after module'))
  assert.ok(failedMessage('warning','ambient-light-and-occlusion binding'))
  assert.ok(failedMessage('error','Upload failed'))
  assert.equal(failedMessage('warning','Optional browser extension unavailable'),false)
})

for(const hz of [0,30])test('play counts uploaded fields and real frame time with '+
  (hz?'fixed simulation steps':'the browser clock'),async()=>{
  let draws=0
  function submit(){draws++}
  const ext={multiDrawElementsWEBGL:submit,multiDrawArraysInstancedWEBGL:submit}
  class WebGL2RenderingContext {
    TRIANGLES=4
    TRIANGLE_STRIP=5
    TRIANGLE_FAN=6
    FRAMEBUFFER=36160
    READ_FRAMEBUFFER=36008
    DRAW_FRAMEBUFFER=36009
    TEXTURE_CUBE_MAP_POSITIVE_X=34069
    TEXTURE_CUBE_MAP_NEGATIVE_Z=34074
    COLOR_ATTACHMENT0=36064
    bindFramebuffer(){}
    deleteFramebuffer(){}
    framebufferTexture2D(){}
    framebufferRenderbuffer(){}
    drawArrays=submit
    drawElementsInstanced=submit
    bufferData(){}
    bufferSubData(){}
    texSubImage2D(){}
    texImage2D(){}
    getExtension(){return ext}
  }
  class HTMLCanvasElement {
    constructor(id){this.id=id}
    getContext(){return new WebGL2RenderingContext()}
  }
  class Worker {
    addEventListener(type,callback){this[type]=callback}
  }
  let tick=0,queued,select,changed
  const overlay={hidden:false}
  class MutationObserver{
    constructor(fn){changed=fn}
    observe(target,options){assert.equal(target,overlay);assert.equal(options.attributeFilter[0],'hidden')}
    disconnect(){changed=undefined}
  }
  const window={
    addEventListener(type,fn,capture){assert.equal(type,'keydown');assert.equal(capture,true);select=fn},
    requestAnimationFrame:fn=>{assert.equal(queued,undefined);queued=fn},
    async readProcesses(){
      assert.equal(queued,undefined)
      await new Promise(resolve=>setImmediate(resolve))
      assert.equal(queued,undefined)
      tick+=100
      return draws
    }
  }
  const date={now:()=>tick},frames=[],clock=[]
  runInNewContext('('+observe+')(hz)',{window,hz,Date:date,document:{hidden:false,getElementById:()=>overlay},MutationObserver,HTMLCanvasElement,WebGL2RenderingContext,
    performance:{now:()=>tick},Worker,URL,location:{href:'http://localhost/'}})
  select({code:'Digit2'})
  assert.equal(changed,undefined)
  const other=new HTMLCanvasElement('poster').getContext()
  const gl=new HTMLCanvasElement('scene').getContext()
  const worker=new window.Worker('/assets/things/ambient-light-and-occlusion/worker.js')
  const data=new Uint16Array(32)
  worker.message({data:{stage:'module'}})
  worker.message({data:{page:{data,x:16,z:0}}})
  other.texImage2D(0,data)
  gl.texImage2D(0,data.slice())
  await assert.rejects(window.measurePlay(1),/No lighting field/)
  gl.texSubImage2D(0,data,0)
  gl.texImage2D(0,data)
  assert.equal(window.appliedFields,1)
  assert.deepEqual({...window.fieldOrigin},{x:16,z:0})
  const next=new Uint16Array(32)
  worker.message({data:{page:{data:next,x:224,z:-288}}})
  assert.deepEqual({...window.fieldOrigin},{x:16,z:0})
  gl.texImage2D(0,next)
  assert.deepEqual({...window.fieldOrigin},{x:224,z:-288})
  let visible=true
  const face={}
  gl.bindFramebuffer(gl.FRAMEBUFFER,face)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_NEGATIVE_Z,{},0)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  function game(time){
    frames.push(time)
    clock.push(date.now())
    other.drawArrays(4,0,45)
    other.bufferData(0,4096,0)
    if(visible){
      const otherTarget={}
      gl.bufferData(0,1024,0)
      gl.bufferData(0,new Uint8Array(16).subarray(3,8),0)
      gl.bufferData(0,new Float32Array(8),0,2,3)
      gl.bufferSubData(0,48,new Uint16Array(10),2,0)
      gl.bufferSubData(0,0,new DataView(new ArrayBuffer(50),1,23))
      gl.bufferSubData(0,0,new Float32Array(8),3,2)
      gl.bufferSubData(0,0,new ArrayBuffer(32))
      gl.drawArrays(4,0,9)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,face)
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,otherTarget)
      gl.drawElementsInstanced(4,12,0,0,5)
      ext.multiDrawElementsWEBGL(4,[0,12,6],1,0,[0,0],0,2)
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,face)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,otherTarget)
      gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X,{},0)
      if(draws>10)gl.deleteFramebuffer(otherTarget)
      else gl.framebufferRenderbuffer(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,36161,{})
      ext.multiDrawArraysInstancedWEBGL(4,[0,0],0,[3,9],0,[0,2,3],1,2)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    }
    window.requestAnimationFrame(game)
  }
  function advance(){
    const run=queued
    queued=undefined
    run(tick+=15)
  }
  window.requestAnimationFrame(game)
  const measurement=window.measurePlay(2,true)
  advance()
  assert.equal(queued,undefined)
  await new Promise(resolve=>setImmediate(resolve))
  advance()
  advance()
  const {rows,before,after,simulation}=await measurement
  if(hz){
    assert.deepEqual({...simulation},{stepHz:hz,steps:2,durationMs:2000/hz})
    assert.deepEqual(frames,[15,15+1000/hz,15+2000/hz])
    assert.deepEqual(clock,[15,48,81])
  }else{
    assert.equal(simulation,undefined)
    assert.deepEqual(frames,[15,130,145])
    assert.deepEqual(clock,frames)
  }
  assert.equal(draws,15)
  assert.equal(before,5)
  assert.equal(after-before,10)
  assert.deepEqual(Array.from(rows,r=>({...r})),Array(2).fill({calls:6,triangles:40,interval:15,cubeCalls:3,cubeTriangles:26,
    allocationBytes:1041,updateBytes:79,bufferBytes:1120}))
  assert.throws(()=>gl.bufferSubData(0,0,new Float32Array(8),6,3),/buffer range/)
  assert.throws(()=>gl.bufferData(0,-1,0),/buffer size/)
  // Cover a field uploaded during descent and a late upload after landing.
  // Even a field already present in the viewport must not count as new.
  for(const early of [true,false]){
    overlay.hidden=false
    delete window.measuredTrip
    window.beginShops()
    select({code:'Digit2'})
    assert.ok(changed)
    const upload=()=>{
      const data=new Uint16Array(32)
      worker.message({data:{page:{data,x:224,z:-288}}})
      gl.texImage2D(0,data)
    }
    const close=()=>{overlay.hidden=true;changed();assert.equal(changed,undefined)}
    tick+=5
    if(early)upload()
    else close()
    advance()
    assert.equal(window.measuredTrip,undefined)
    tick+=6
    if(early)close()
    else upload()
    advance()
    assert.equal(queued,undefined)
    const stop=draws
    await new Promise(resolve=>setImmediate(resolve))
    assert.deepEqual({...window.measuredTrip},{fieldMs:early?5:26,mapMs:early?26:5,readyMs:41,after:stop})
    assert.equal(draws,stop)
  }
  const missing=window.measurePlay(1)
  advance()
  visible=false
  advance()
  await assert.rejects(missing,/No rendered game frame/)
  window.walk={}
  await assert.rejects(window.measurePlay(1),/regular clock/)
  delete window.walk
  visible=true
  const unsupported=window.measurePlay(1)
  gl.drawElementsInstanced(gl.TRIANGLE_STRIP,7,0,0,1)
  advance()
  await assert.rejects(unsupported,/indexed strip or fan/)
})

test('a build predating the lighting worker still needs a rendered frame after the map closes',async()=>{
  let frame,key,change,t=0
  const overlay={hidden:false}
  class MutationObserver{
    constructor(fn){change=fn}
    observe(){}
    disconnect(){}
  }
  class WebGL2RenderingContext {
    TRIANGLES=4
    drawArrays(){}
    getExtension(){return null}
  }
  class HTMLCanvasElement {
    id='scene'
    getContext(){return new WebGL2RenderingContext()}
  }
  const window={
    requestAnimationFrame:fn=>{frame=fn},addEventListener:(type,fn)=>{key=fn},
    readProcesses:()=>Promise.resolve([])
  }
  runInNewContext('('+observe+')({legacy:true})',{window,document:{hidden:false,getElementById:()=>overlay},
    performance:{now:()=>t},HTMLCanvasElement,WebGL2RenderingContext,MutationObserver})
  const gl=new HTMLCanvasElement().getContext()
  function game(){
    if(t!==2)gl.drawArrays(4,0,3)
    window.requestAnimationFrame(game)
  }
  window.requestAnimationFrame(game)
  window.beginShops()
  key({code:'Digit2'})
  frame(++t)
  overlay.hidden=true
  change()
  frame(++t)
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(window.measuredTrip,undefined)
  frame(++t)
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(window.measuredTrip.mapMs,1)
  assert.equal(window.measuredTrip.readyMs,3)
  assert.equal(window.measuredTrip.fieldMs,undefined)
  const play=window.measurePlay(1)
  frame(++t)
  frame(++t)
  assert.equal((await play).rows[0].triangles,1)
})

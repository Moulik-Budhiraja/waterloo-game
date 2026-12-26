import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {cpuCosts,distribution,failedMessage,observe,options} from '../tools/measure-play.mjs'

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
  assert.equal(options(['--seed','0']).seed,0)
  assert.equal(options(['--seed','4294967295']).seed,4294967295)
  for(const seed of ['-1','2.5','NaN','4294967296'])assert.throws(()=>options(['--seed',seed]))
  assert.equal(options(['--phone','--night','--route','walk','--frames','60']).frames,60)
  assert.equal(options(['--phone','--shops','--night']).shops,true)
})

test('a stalled field fails the ordinary play measurement',()=>{
  assert.ok(failedMessage('warning','ambient-light-and-occlusion Error: No surface progress for two seconds after module'))
  assert.ok(failedMessage('warning','ambient-light-and-occlusion binding'))
  assert.ok(failedMessage('error','Upload failed'))
  assert.equal(failedMessage('warning','Optional browser extension unavailable'),false)
})

test('ordinary play counts only uploaded fields and exactly the frames between CPU samples',async()=>{
  let draws=0
  function submit(){draws++}
  const ext={multiDrawElementsWEBGL:submit,multiDrawArraysInstancedWEBGL:submit}
  class WebGL2RenderingContext {
    TRIANGLES=4
    drawArrays=submit
    drawElementsInstanced=submit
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
  let tick=0,queued
  const window={
    requestAnimationFrame:fn=>{assert.equal(queued,undefined);queued=fn},
    async readProcesses(){
      assert.equal(queued,undefined)
      await new Promise(resolve=>setImmediate(resolve))
      assert.equal(queued,undefined)
      return draws
    }
  }
  runInNewContext('('+observe+')()',{window,document:{hidden:false},HTMLCanvasElement,WebGL2RenderingContext,
    performance:{now:()=>tick},Worker,URL,location:{href:'http://localhost/'}})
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
  function game(){
    other.drawArrays(4,0,45)
    if(visible){
      gl.drawArrays(4,0,9)
      gl.drawElementsInstanced(4,12,0,0,5)
      ext.multiDrawElementsWEBGL(4,[0,12,6],1,0,[0,0],0,2)
      ext.multiDrawArraysInstancedWEBGL(4,[0,0],0,[3,9],0,[0,2,3],1,2)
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
  const {rows,before,after}=await measurement
  assert.equal(draws,15)
  assert.equal(before,5)
  assert.equal(after-before,10)
  assert.deepEqual(Array.from(rows,r=>({...r})),Array(2).fill({calls:6,triangles:40,interval:15}))
  const missing=window.measurePlay(1)
  advance()
  visible=false
  advance()
  await assert.rejects(missing,/No rendered game frame/)
  window.walk={}
  await assert.rejects(window.measurePlay(1),/regular clock/)
})

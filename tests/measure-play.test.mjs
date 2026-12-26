import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {cpuCosts,distribution,observe,options} from '../tools/measure-play.mjs'

test('ordinary play reports frame percentiles and process CPU deltas per frame',()=>{
  const samples=[...Array(19).fill(20),120]
  assert.deepEqual(distribution(samples),{mean:25,p50:20,p95:20})
  assert.throws(()=>distribution([]))
  assert.throws(()=>distribution([15,NaN]))
  const a={id:12,type:'renderer',cpuTime:102},b={id:13,type:'renderer',cpuTime:103}
  const gpu={id:20,type:'GPU',cpuTime:.25}
  const before=[a,b],after=[{...a,cpuTime:103},{...b,cpuTime:104},gpu]
  assert.deepEqual(cpuCosts(before,after,100),{total:22.5,byProcessType:{renderer:20,gpu:2.5}})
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
})

test('ordinary play counts every scene draw including instances and multi draws',async()=>{
  let draws=0
  function submit(){draws++}
  const ext={multiDrawElementsWEBGL:submit,multiDrawArraysInstancedWEBGL:submit}
  class WebGL2RenderingContext {
    TRIANGLES=4
    drawArrays=submit
    drawElementsInstanced=submit
    getExtension(){return ext}
  }
  class HTMLCanvasElement {
    constructor(id){this.id=id}
    getContext(){return new WebGL2RenderingContext()}
  }
  let tick=0,step=()=>{}
  const window={}
  runInNewContext('('+observe+')()',{window,document:{hidden:false},HTMLCanvasElement,WebGL2RenderingContext,
    performance:{now:()=>tick},requestAnimationFrame:done=>{step();tick+=15;done(tick)}})
  const other=new HTMLCanvasElement('poster').getContext()
  const gl=new HTMLCanvasElement('scene').getContext()
  step=()=>{
    other.drawArrays(4,0,45)
    gl.drawArrays(4,0,9)
    gl.drawElementsInstanced(4,12,0,0,5)
    ext.multiDrawElementsWEBGL(4,[0,12,6],1,0,[0,0],0,2)
    ext.multiDrawArraysInstancedWEBGL(4,[0,0],0,[3,9],0,[0,2,3],1,2)
  }
  const rows=await window.measurePlay(2)
  assert.equal(draws,15)
  assert.deepEqual(Array.from(rows,r=>({...r})),Array(2).fill({calls:6,triangles:40,interval:15}))
  step=()=>other.drawArrays(4,0,30)
  await assert.rejects(window.measurePlay(1),/No rendered game frame/)
  window.walk={}
  await assert.rejects(window.measurePlay(1),/regular clock/)
})

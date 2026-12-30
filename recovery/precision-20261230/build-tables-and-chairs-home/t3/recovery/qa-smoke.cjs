// Execute the actual browser callback against deterministic mocks. No browser or GPU.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const source=readFileSync(join(__dirname,'play/tools/things/tables-and-chairs-home/check.mjs'),'utf8')
const callback=source.split('result[pass][mode]=await page.evaluate(')[1].split(',{mode,setup,samples:requested')[0]
const {setup}=require('./live1/baseline.json')
function vector(...v){return {set(...a){v=a},copy(o){v=o.toArray()},clone(){return vector(...v)},toArray:()=>v.slice()}}
function sample(mode,fault=''){
 let renders=0,reads=0,now=0,infos=0
 const camera={position:vector(1,2,3),quaternion:vector(0,0,0,1),fov:68,lookAt(){this.quaternion.set(0,1,0,0)},updateProjectionMatrix(){},updateMatrixWorld(){}}
 const gl={drawingBufferWidth:960,drawingBufferHeight:540,getParameter:()=>fault==='offscreen'?{}:null,getError:()=>fault==='error'?1282:0,isContextLost:()=>fault==='lost',readPixels(x,y,w,h,format,type,rgba){
  reads++;now+=1000
  if(w===1)return
  if(fault==='stray'){rgba.set([255,255,255,255]);return}
  if(fault==='blank')return
  for(let i=0;i<rgba.length;i+=8)rgba.fill(fault==='noise'?1:200,i,i+3)
 }}
 const walk={chase:{camera},renderer:{getContext:()=>gl,domElement:{toDataURL:()=>fault==='png'?'data:,':'data:image/png;base64,iVBORw0KGgo='}},scene:{getObjectByName:()=>({getWorldPosition:()=>vector(2,3,4)})},lift:{prompt:{hidden:fault==='hidden',getClientRects:()=>fault==='css'?[]:[{}],textContent:' E Open '}},update(){},render(){now+=32-renders++},info(){infos++;return setup.info}}
 const take=runInNewContext('('+callback+')',{walk,performance:{now:()=>now}})
 try{
  const result=take({mode,setup,samples:31})
  assert.equal(renders,32);assert.equal(infos,31);assert.equal(reads,34)
  assert.equal(result.median,16);assert.equal(result.times[0],31);assert.equal(result.times[30],1)
  assert.equal(result.fov,mode==='wide'?76:68);assert.equal(result.prompt,fault?null:'E Open')
  return result
 }finally{
  assert.deepEqual(camera.position.toArray(),[1,2,3]);assert.deepEqual(camera.quaternion.toArray(),[0,0,0,1]);assert.equal(camera.fov,68)
 }
}
assert.deepEqual(sample('follow').camera,[1,2,3]);assert.deepEqual(sample('wide').camera,[setup.eye[0],setup.r+2.68,setup.eye[1]])
for(const fault of ['hidden','css'])sample('wide',fault)
for(const fault of ['blank','stray','noise','png'])assert.throws(()=>sample('wide',fault),/Blank or invalid/)
for(const fault of ['error','lost'])assert.throws(()=>sample('wide',fault),/Invalid kitchen frame/)
assert.throws(()=>sample('wide','offscreen'),/offscreen target/)
console.log('PASS: actual callback with mock GL only; C/W, 31 samples + warm, median and excluded readback, prompt, bad frames, GL/context/target, camera restoration on success and throw.')

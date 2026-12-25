import {stock} from '../../../src/things/plumbing-fixtures/stock.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
async function measure(file){
 const bytes=readFileSync('public/assets/things/'+file+'.glb')
 const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
 const bounds=new Box3().setFromObject(scene,true)
 const mm=v=>v.toArray().map(n=>Math.round(n*100000)/100)
 return {lo:mm(bounds.min),hi:mm(bounds.max),size:mm(bounds.getSize(new Vector3()))}
}
export async function verify(){
 const results={}
 for(const [key,s] of Object.entries(stock)){
  const b=results[key]=await measure('plumbing-fixtures/'+key+'/stock-l0')
  for(const [i,n] of [s.width/2,s.height,s.depth].entries()){
   assert.ok(b.hi[i]-n<=.01&&n-b.hi[i]<=1,key+' excess '+i)
  }
  assert.ok(Math.abs(b.lo[0]+s.width/2)<.01&&b.lo[1]>=0&&b.lo[2]>=0,key)
 }
 for(const [key,width,depth,dx,dz] of [['sink',500,400,320,179],['toilet',700,700,-173,11.5],['shower',800,800,240,194.5]]){
  const b=results[key]=await measure('furniture-interactions/'+key)
  const error=[b.size[0]-width,b.size[2]-depth].map(x=>Math.round(x*10)/10)
  assert.deepEqual(error,[dx,dz])
  for(const delta of [error,[...error].reverse()])assert.ok(delta.some(x=>x>0))
  b.excess=error
 }
 return results
}

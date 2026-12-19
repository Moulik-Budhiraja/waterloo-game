import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
export async function detail(evaluate,out,name,fixed){
 for(const wide of [false,true]){
  const result=await evaluate(({wide,fixed})=>{
   const {renderer,chase,terrain}=walk,cam=chase.camera,save=cam.clone(),seed=__take.seed
   const tiles=[...terrain.tiles.values()].map(t=>[t.mesh,t.mesh.visible])
   try{
    if(wide){cam.position.fromArray(fixed);cam.rotation.set(-fixed[4],fixed[3],0,'YXZ')}
    const capture=()=>{
     __take.seed=seed;walk.render()
     const gl=renderer.getContext(),rgba=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
     gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
     return {rgba,jpg:renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]}
    }
    const a=capture();walk.streaming.fullDetail();const b=capture()
    let changed=0,max=0
    for(let i=0;i<a.rgba.length;i++)if(a.rgba[i]!==b.rgba[i]){changed++;max=Math.max(max,Math.abs(a.rgba[i]-b.rgba[i]))}
    return {reduced:a.jpg,full:b.jpg,changed,max}
   }finally{cam.copy(save);__take.seed=seed;for(const [tile,v] of tiles)tile.visible=v}
  },{wide,fixed})
  for(const k of ['reduced','full'])writeFileSync(join(out,name+'-'+(wide?'wide':'close')+'-'+k+'.jpg'),Buffer.from(result[k],'base64'))
  console.log('detail',name,wide,result.changed,result.max)
  assert.equal(result.changed,0)
 }
}

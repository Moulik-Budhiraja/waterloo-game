import assert from 'node:assert/strict'
export async function parts(page,shot){
 const result=await page.evaluate(async()=>{
  const meshes=[]
  walk.scene.traverse(o=>{if(o.isMesh&&o.material?.isMeshStandardMaterial&&o.geometry.attributes.normal&&!o.isInstancedMesh)meshes.push(o)})
  const mesh=meshes.find(m=>m.material.alphaTest>0)??meshes[0]
  if(!mesh)throw Error('No imported mesh')
  const original=mesh.material
  mesh.material=original.clone()
  const m=mesh.material
  if(!m.alphaTest)m.alphaTest=.43
  const old={alphaTest:m.alphaTest,opacity:m.opacity,depthWrite:m.depthWrite}
  const handle=qa.bind(mesh,{owner:'sample',part:mesh.uuid,family:'vegetation',seed:713})
  const camera=walk.chase.camera.clone()
  camera.layers.enableAll()
  await walk.renderer.compileAsync(mesh,camera,walk.scene)
  const alpha=m.alphaTest
  handle.update({family:'glass'})
  const pane={opacity:m.opacity,depthWrite:m.depthWrite}
  handle.release()
  const restored={alphaTest:m.alphaTest,opacity:m.opacity,depthWrite:m.depthWrite}
  m.dispose();mesh.material=original
  const initial=qa.sample()
  qa.pose('flight');walk.render()
  qa.pose('near');walk.render()
  const repeat=qa.sample()
  if(JSON.stringify(initial)!==JSON.stringify(repeat))throw Error('Rest samples moved')
  return {old,alpha,pane,restored,meshes:meshes.length}
 })
 console.log('import',result)
 assert.equal(result.alpha,result.old.alphaTest)
 assert.deepEqual(result.old,result.restored)
}

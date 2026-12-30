export async function sweep({page,mode,out,report,save}){
 await page.evaluate(async()=>{
  const c=walk.chase.camera
  window.pose=k=>{
   const p=c.clone()
   p.fov=55
   if(k==='HD'){p.position.set(-243.8,6.5,550.7);p.lookAt(-243.1,6.55,548.84)}
   if(k==='HW'||k==='HF'||typeof k==='number'){
    p.position.set(-252,13,566);p.lookAt(-240,6,550)
    const top=p.clone()
    top.position.set(-243.36,202,556.05);top.rotation.set(-Math.PI/2,-.6246,0,'YXZ')
    const t=k==='HW'?0:k==='HF'?1:k/20
    p.position.lerp(top.position,t);p.quaternion.slerp(top.quaternion,t)
   }
   p.updateProjectionMatrix();p.updateMatrixWorld()
   return p
  }
  const steps=Array.from({length:21},(_,i)=>i)
  const views=steps.concat([...steps].reverse()).map(k=>({camera:pose(k),width:960,height:540,profile:'desktop',pass:'colour',signature:'textiles-'+k}))
  window.lease=window.courtDetail?.prepareViews(views,new AbortController().signal)
  await window.lease?.ready
 })
 await (await import('./frames.mjs')).frames({page,mode,out,report,save})
}

export async function pairs(page,out,shot){
 await page.evaluate(()=>{
  const gl=walk.renderer.getContext(),w=1440,h=900
  window.read=()=>{
   walk.render()
   const data=new Uint8Array(w*h*4)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
   return data
  }
  window.compare=(a,b)=>{
   let max=0,changed=0
   for(let i=0;i<a.length;i++)if(i%4!==3&&a[i]!==b[i]){max=Math.max(max,Math.abs(a[i]-b[i]));changed++}
   return {max,changed}
  }
 })
 for(const pose of ['near','wide','flight','rain']){
  console.log(pose,await page.evaluate(async pose=>{
   if(pose==='rain'){walk.waterloo.set({sky:'Rain',minute:1260});walk.update(0,true)}
   qa.pose(pose);await qa.mode({first:0});await qa.settled()
   read();const full=read()
   await qa.mode({residency:'auto'});const auto=compare(full,read())
   await qa.mode({residency:'constrained'});await qa.settled()
   const constrained=compare(full,read())
   if(auto.max>2||constrained.max>2)throw Error('Detail changed at '+pose)
   return {auto,constrained,bytes:qa.stats().bytes}
  },pose))
  await shot(page,pose+'-limited')
  await page.evaluate(()=>qa.mode({first:0}))
  await shot(page,pose+'-full')
 }
 await page.evaluate(()=>{walk.waterloo.set({sky:'Clear',minute:780});walk.update(0,true)})
 if(await page.evaluate(()=>!qa.stats().descriptor)){
  console.log('cold distant',await page.evaluate(async()=>{
   qa.pose('flight')
   await qa.fault('cancel');await qa.mode({first:2})
   await qa.fault('reopen');await qa.settled()
   const reduced=read(),bytes=qa.stats().bytes
   await qa.mode({first:0});await qa.settled()
   const delta=compare(reduced,read())
   if(delta.max>2||bytes>=qa.stats().bytes)throw Error('Cold distant mismatch')
   return {bytes,delta,peak:qa.stats().peak}
  }))
 }
 for(const direction of [1,-1]){
  for(let i=0;i<=20;i++){
   const height=direction>0?30+i*6:150-i*6
   console.log('flight',direction,i,await page.evaluate(async height=>{
    qa.pose(height)
    await qa.mode({first:0});await qa.settled()
    const a=read()
    await qa.mode({residency:'constrained'});await qa.settled()
    const b=read()
    if(compare(a,b).max>2)throw Error('Flight changed at '+height)
    await qa.mode({first:0});await qa.settled()
    return [compare(a,b),compare(b,read())]
   },height))
  }
 }
}
export async function performanceCheck(page){
 for(const pose of ['near','wide','flight','rain']){
  console.log('timing',pose,await page.evaluate(async pose=>{
   if(pose==='rain'){walk.waterloo.set({sky:'Rain',minute:1260});walk.update(0,true)}
   qa.pose(pose)
   const gl=walk.renderer.getContext(),p=new Uint8Array(4),results=[]
   for(const legacy of [true,false]){
    await qa.mode({legacy});await qa.settled()
    const values=[]
    for(let i=0;i<25;i++){
     const t=performance.now()
     walk.render();gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p)
     if(i>=5)values.push(performance.now()-t)
    }
    const {calls,triangles}=walk.info()
    values.sort((a,b)=>a-b)
    results.push({legacy,calls,triangles,median:values[9],p95:values[18]})
   }
   return results
  },pose))
 }
 console.log('resources',await page.evaluate(async()=>{
  const before=qa.stats()
  await qa.fault('cancel')
  return {before,after:qa.stats(),error:walk.renderer.getContext().getError()}
 }))
}

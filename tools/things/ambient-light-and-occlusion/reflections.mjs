import {join} from 'node:path'

// Read pre-grade production channels at the same physical pose. Preserve
// the selected actor stream, including UUID generation on camera.clone().
export function reflectionRead({view,row}){
  const {chase,lens,renderer}=walk,seed=__take.seed,cam=chase.camera.clone(),w=960,h=540
  __take.seed=seed
  if(view.at){
    cam.position.fromArray(view.at)
    cam.rotation.set(-view.angles[1],view.angles[0],0,'YXZ')
    Object.assign(cam,{fov:56,near:.052,far:1250,zoom:1})
    cam.updateProjectionMatrix()
  }
  cam.updateMatrixWorld()
  const get=(channel,disable=0)=>ambientQA.inspect(cam,lens,channel,true,disable)
  const points=get(10),normals=get(11),local=get(12),faces=get(13)
  const components=(a,k)=>[a[k],a[k+1],a[k+2]]
  const vec=(a,k)=>cam.position.clone().fromArray(components(a,k))
  const offset=i=>4*((h-1-Math.floor(i/w))*w+i%w)
  const picks=[],wet=row===2||row===3
  let offscreen
  const linear=get(14)
  function directions(k){
    const point=vec(points,k),normal=vec(normals,k).normalize(),face=vec(faces,k).normalize()
    const ray=point.clone().sub(cam.position).normalize().reflect(normal).normalize()
    return {point,normal,face,ray,origin:point.clone().addScaledVector(face,.002)}
  }
  for(let c=1;c<=3;c++){
    let nearest=Infinity,index,visible=0,changed=0,max=0,wetPixels=0,dryChanged=0
    const off=get(14,c)
    for(let i=0;i<w*h;i++){
      const k=offset(i)
      if(points[k+3]!==-20-c)continue
      const delta=Math.max(...[0,1,2].map(j=>Math.abs(off[k+j]-linear[k+j])))
      if(c===3&&faces[k+3]<=0&&delta>.000001)dryChanged++
      if(delta>.000001)changed++
      max=Math.max(max,delta)
      visible++
      if(faces[k+3]>0)wetPixels++
      if(c===3&&wet&&faces[k+3]<=0)continue
      const d=(i%w+.5-w/2)**2+(Math.floor(i/w)+.5-h/2)**2
      if(d<nearest){nearest=d;index=i}
    }
    const record={c,visible,wetPixels,changed,dryChanged,max}
    if(index!==undefined){
      const k=offset(index),{point,normal,face,origin,ray}=directions(k)
      const roughness=normals[k+3],q=ambientQA.probe(origin,ray,roughness)
      const reference=ambientQA.referenceProbe(origin,ray,roughness)
      const gpu=components(local,k)
      Object.assign(record,{xy:[index%w,Math.floor(index/w)],point:point.toArray(),normal:normal.toArray(),
        face:face.toArray(),ray:ray.toArray(),film:faces[k+3],roughness,gpu,gpuDepth:local[k+3],q,reference,
        error:Math.max(...q.rgb.map((v,j)=>Math.abs(v-reference.result[j])/Math.max(1,reference.result[j]))),
        gpuError:Math.max(...gpu.map((v,j)=>Math.abs(v-reference.result[j])/Math.max(1,reference.result[j])))})
      if(c===3)record.wet=ambientQA.wetAt({...point,normal,direction:ray,roughness})
      if(c===1){
        record.opening=ambientQA.opening(point,face)
        record.exterior=ambientQA.at(point,face)
      }
    }
    picks.push(record)
  }
  if(view.id==='wide'&&!row){
    for(let i=0;i<w*h;i++){
      const k=offset(i)
      if(points[k+3]>=-20||local[k+3]<=0)continue
      const {origin,ray}=directions(k)
      const project=d=>origin.clone().addScaledVector(ray,d).project(cam)
      const outside=v=>Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>1
      if(!outside(project(local[k+3])))continue
      const q=ambientQA.probe(origin,ray,0)
      if(!q.part||!outside(project(q.distance)))continue
      offscreen={xy:[i%w,Math.floor(i/w)],origin,ray,q,clip:project(q.distance)}
      break
    }
  }
  return {picks,offscreen,gl:renderer.getContext().getError()}
}

export function trial(){
  const {edges,revisions,coating}=ambientQA.reflectionControls()
  const p={x:34.586905,y:3.343788,z:-52.74677},normal={x:0,y:1,z:0}
  const hit=ambientQA.wetAt({...p,normal}),exterior=ambientQA.at(p,normal)
  const opening=ambientQA.opening(p,normal)
  return {edges,revisions,coating,hit,opening,exterior}
}

// Exercise ordinary keyboard movement and a focus interruption after
// the frozen pairs, without mutating the character or signalling a door.
export async function movement(page,out){
  const pose=()=>page.evaluate(()=>[walk.p.x,walk.p.y,walk.p.z])
  let tick=0
  const step=async(count,name)=>{
    await page.evaluate(({tick,count})=>{
      for(let i=1;i<=count;i++)__take.advance(tick+i)
      walk.render()
    },{tick,count})
    tick+=count
    await page.screenshot({path:join(out,'motion-'+name+'.png')})
    return pose()
  }
  const start=await pose()
  await page.keyboard.down('w')
  const approach=await step(35,'approach')
  const released=await page.evaluate(()=>{
    window.dispatchEvent(new Event('blur'))
    return !walk.controls.keys.size
  })
  await page.keyboard.up('w')
  const interrupted=await step(12,'blur')
  await page.keyboard.down('s')
  const back=await step(28,'return')
  await page.keyboard.up('s')
  const dx=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])
  const state=await page.evaluate(()=>({error:walk.renderer.getContext().getError(),ambient:ambientQA.observe()}))
  return {start,approach,interrupted,back,released,distance:dx(start,approach),recovered:dx(interrupted,back),...state}
}

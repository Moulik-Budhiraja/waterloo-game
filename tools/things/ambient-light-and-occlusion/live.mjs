// Execute in the same frozen pose as the displayed image. The numbered
// channels go through the production material hooks and opaque depth test.
export function liveRead(view){
  const {chase,lens,renderer}=walk
  const seed=__take.seed,cam=chase.camera.clone(),w=960,h=540
  __take.seed=seed // discard the diagnostic camera UUID
  if(view.at){
    cam.position.fromArray(view.at)
    cam.rotation.set(-view.angles[1],view.angles[0],0,'YXZ')
    Object.assign(cam,{fov:56,near:.052,far:1250,zoom:1})
    cam.updateProjectionMatrix()
  }
  const read=(channel,contacts=true)=>ambientQA.inspect(cam,lens,channel,contacts)
  const count=w*h,offset=i=>4*((h-1-Math.floor(i/w))*w+i%w)
  function difference(a,b){
    let changed=0,max=0
    for(let i=0;i<a.length;i++){
      const d=Math.abs(a[i]-b[i])
      if(d>.000001)changed++
      max=Math.max(d,max)
    }
    return {max,changed}
  }
  const point=read(3),face=read(7),direct=read(5),irradiance=read(2),off=read(2,false)
  const buffers={direct:difference(direct,read(5,false)),emission:difference(read(6),read(6,false)),
    depthNormal:difference(read(4),read(4,false))}
  let contacts=0,minimum=1,positive=0
  const mask=new Uint8Array(count)
  for(let i=0;i<count;i++){
    const k=offset(i),part=point[k+3]
    if(irradiance[k+3]<off[k+3]-.0001){
      contacts++
      minimum=Math.min(minimum,irradiance[k+3])
    }
    if(Math.max(direct[k],direct[k+1],direct[k+2])>1e-6)continue
    if(view.id==='up'?part===11&&face[k+1]<-.65:
      view.id==='court'?part===1&&Math.abs(face[k+1])<.4:part<=-1&&part>=-2.01&&face[k+1]>.7){
      mask[i]=1
      if(irradiance[k]>0)positive++
    }
  }
  const todo=new Int32Array(count)
  let largest=0,index
  for(let i=0;i<count;i++){
    if(!mask[i])continue
    let n=1,sx=0,sy=0
    todo[0]=i;mask[i]=0
    for(let j=0;j<n;j++){
      const at=todo[j],x=at%w,y=Math.floor(at/w)
      sx+=x;sy+=y
      for(const k of [x?at-1:-1,x<w-1?at+1:-1,at-w,at+w]){
        if(mask[k]){mask[k]=0;todo[n++]=k}
      }
    }
    if(n<=largest)continue
    largest=n
    let best=Infinity
    for(let j=0;j<n;j++){
      const id=todo[j],d=(id%w-sx/n)**2+(Math.floor(id/w)-sy/n)**2
      if(d<best||d===best&&id<index){best=d;index=id}
    }
  }
  const info={id:view.id,contacts,minimum,buffers,positive,largest,error:renderer.getContext().getError()}
  if(index===undefined)return info
  const k=offset(index),get=a=>Array.from(a.subarray(k,k+4))
  const vector=([x,y,z])=>({x,y,z})
  const position=get(point),axis=get(face),normal=get(read(4)),L=get(irradiance),weights=get(read(1))
  if(view.snow){
    const down=get(read(8)),without=get(read(9))
    return {position,down,without,ratio:down.slice(0,3).map((v,i)=>v/without[i]),error:renderer.getContext().getError()}
  }
  const reference=ambientQA.reference(vector(position),vector(axis))
  const {A,P,C,status}=ambientQA.at(vector(position),vector(axis))
  const sampleError=Math.max(...[...P,A].map((v,i)=>Math.abs(v-weights[i])))
  const {skyRGB:K,groundRGB:G}=capture.observe(0).observations['time-of-day-lighting'].sample
  const expected=K.map((v,i)=>{
    const t=(normal[1]+1)*.5
    return (v*t+G[i]*(1-t))*(.22+.78*weights[3])+.36*weights[i]*G[i]
  })
  const error=Math.max(...expected.map((v,i)=>Math.abs(v-L[i])))
  const rayError=Math.max(...[...reference.P,reference.A].map((v,i)=>Math.abs(v-weights[i])))
  return {...info,sample:{A,P,C,status,sampleError},xy:[index%w,Math.floor(index/w)],position,axis,normal,L,weights,K,G,expected,formulaError:error,rayError,reference}
}

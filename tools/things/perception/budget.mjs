export function budget(night){
 const {perception:q,p,renderer}=walk
 const torso={x:p.x,y:p.y+1.38,z:p.z,role:'torso'}
 const sample={world:'waterloo',revision:0,points:[torso],sound:{...torso,kind:'impact'}}
 const probe=id=>q.installed.probe(q.ids.get(id),sample)
 const snapshot=()=>JSON.stringify([probe('A'),probe('B'),q.read()])
 const result=[]
 q.renderPair(()=>{
  const canvas=renderer.domElement,copy=document.createElement('canvas')
  copy.width=canvas.width;copy.height=canvas.height
  const ctx=copy.getContext('2d',{willReadFrequently:true})
  function capture(){
   walk.render()
   const {calls,triangles,textures}=walk.info()
   ctx.drawImage(canvas,0,0)
   return {counts:[calls,triangles,textures],pixels:ctx.getImageData(0,0,copy.width,copy.height).data,png:canvas.toDataURL('image/png').split(',')[1]}
  }
  const before=snapshot()
  walk.render();walk.render()
  const enabled=capture()
  let detached
  try{q.observe(false);detached=capture()}finally{q.observe(true)}
  let delta=0
  for(let i=0;i<enabled.pixels.length;i++)if(i%4!==3)delta=Math.max(delta,Math.abs(enabled.pixels[i]-detached.pixels[i]))
  if(delta>1||String(enabled.counts)!==String(detached.counts)||snapshot()!==before)throw Error('render parity '+JSON.stringify([enabled.counts,detached.counts,delta]))
  const row={delta,counts:enabled.counts,frames:[enabled.png,detached.png]}
  if(!night){
   const times=[],now=Performance.prototype.now.bind(performance)
   let valid=0
   for(let j=0;j<120;j++){
    const t=now()
    for(let i=0;i<20;i++){
     const a=probe('A'),b=probe('B')
     if(a.visible&&a.heard)valid++
     if(!b.visible&&b.heard)valid++
    }
    times.push((now()-t)/20)
   }
   times.sort((a,b)=>a-b)
   Object.assign(row,{valid,median:times[59],p95:times[113]})
   if(row.median<=0||valid!==4800||row.median>.2||row.p95>.4)throw Error('pair '+JSON.stringify({...row,frames:undefined}))
  }
  result.push(row)
 })
 return result
}

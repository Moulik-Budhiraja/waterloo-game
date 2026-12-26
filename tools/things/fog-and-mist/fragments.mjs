// Read pre-lens surface radiance and compare it with the actual world ray.
export async function fragments(page){
  return page.evaluate(()=>{
    const {skyQA:q,renderer:r,arch,scene,woods}=walk,{audit:a,camera}=q
    const marks=new Map(),hidden=[],spots=[]
    const lib=[...arch.live].find(([layout])=>layout.b.ref==='LIB')
    lib?.[1].group.traverse(o=>marks.set(o,3))
    for(const stands of woods.layers)for(const stand of stands)marks.set(stand.crown,5)
    scene.traverse(o=>{if(o.name.startsWith('Campus lamp'))marks.set(o,2)})
    const saved=r.getRenderTarget(),target=a.target(960,540)
    try{
      scene.traverseVisible(o=>{if(o.material?.transparent){o.visible=false;hidden.push(o)}})
      r.setRenderTarget(target)
      a.inspect(o=>marks.get(o)??0)
      function read(mode){
        const pixels=new Float32Array(960*540*4)
        a.probe.value=mode
        r.render(scene,camera)
        r.readRenderTargetPixels(target,0,0,960,540,pixels)
        return pixels
      }
      const rays=read(1),raw=read(2),lit=read(0)
      for(const [kind,name] of [[2,'lamp'],[3,'wall'],[5,'crown']]){
        const hits=[]
        for(let i=0;i<rays.length;i+=4)if(rays[i+3]===kind)hits.push(i)
        if(!hits.length)continue
        const i=hits[hits.length>>1],v=[...rays.slice(i,i+3)]
        const end=camera.position.clone().add(new a.Vector3(...v))
        const {I,T}=q.service.segment(camera.position,end)
        const error=Math.max(...T.map((t,c)=>Math.abs(lit[i+c]-I[c]-t*raw[i+c])))
        spots.push({name,i,v,I,T,error})
      }
    }finally{
      for(const o of hidden)o.visible=true
      a.inspect();r.setRenderTarget(saved);target.dispose()
    }
    return spots
  })
}

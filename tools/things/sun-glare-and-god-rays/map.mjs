// Same 1x1 indexed traversal as sky-and-atmosphere/coverage.mjs. The
// current sky appends view-column-v3. Keep the accepted v2 tool intact.
export async function manifest(){
  const {arch,woods,skyQA:q,materialQA,renderer:r}=walk
  const {t}=await materialQA.survey(),a=q.audit,sky=arch.skyline
  const campus=await (await fetch('/assets/campus.json')).json()
  const keys=[...new Set(campus.tiles)].sort(),scene=a.scene(),cam=q.camera.clone()
  const old=r.getRenderTarget(),target=a.target(1,1)
  const bindings=[],skylines=[],trees=[]
  const draw=r.renderBufferDirect
  let count=0
  const submit=(mesh,key)=>{
    scene.clear()
    mesh.traverse(o=>{o.frustumCulled=false})
    scene.add(mesh)
    count=0
    r.render(scene,cam)
    bindings.push([key,count])
    scene.remove(mesh)
  }
  async function scan(order){
    const rows=[]
    for(const key of order){
      const [x,z]=key.split('_').map(Number)
      await t.load(x,z)
      const {mesh,texture}=t.tiles.get(key)
      cam.position.set(x*256+128,120,z*256+128)
      cam.rotation.set(-Math.PI/2,0,0)
      submit(mesh,key)
      if(!texture.image.width||!count)throw Error('Unbound '+key)
      rows.push(key)
      t.clear()
    }
    return rows
  }
  try{
    r.setRenderTarget(target)
    r.renderBufferDirect=function(c,s,g,m,...rest){
      const value=draw.call(this,c,s,g,m,...rest)
      if(c===cam&&s===scene){
        const props=r.properties.get(m)
        if(!props.currentProgram?.cacheKey.includes('view-column-v')||!props.uniforms.columnLight)
          throw Error('Missing atmosphere '+m.type)
        count++
      }
      return value
    }
    const forward=await scan(keys),reverse=await scan(keys.slice().reverse())
    const tower=new a.Mesh(sky.mesh.geometry.clone(),sky.mesh.material)
    tower.geometry.setIndex([...sky.source])
    try{
      for(const {l,from,end} of sky.parts){
        const codes={}
        for(let i=from;i<end;i+=3){
          const code=tower.geometry.attributes.surface.getX(sky.source[i])
          codes[code]=(codes[code]??0)+1
        }
        const panes=Object.keys(codes).map(Number).filter(c=>c===3||c===12||c>=90&&c<98)
        skylines.push({id:l.b.id,name:l.b.name,from,end,codes,panes})
        tower.geometry.setDrawRange(from,end-from)
        submit(tower,l.b.id+'/skyline')
        for(const near of [false,true]){
          const {group}=arch.make(l,near)
          try{submit(group,l.b.id+(near?'/near':'/far'))}finally{a.clearGroup(group)}
        }
      }
      for(const [tier,layer] of woods.layers.entries())for(const [variant,s] of layer.slice(0,6).entries()){
        for(const kind of ['bark','crown']){
          const mesh=new a.InstancedMesh(s[kind].geometry,s[kind].material,1)
          if(kind==='crown')mesh.setColorAt(0,walk.dome.color)
          const key=[tier,variant,kind].join('/')
          try{
            submit(mesh,key)
            trees.push({key,alpha:mesh.material.alphaTest,vertices:mesh.geometry.attributes.position.count})
          }finally{mesh.dispose()}
        }
      }
    }finally{tower.geometry.dispose()}
    return {date:campus.date,forward,reverse,skylines,trees,bindings,error:r.getContext().getError()}
  }finally{r.renderBufferDirect=draw;t.clear();r.setRenderTarget(old);target.dispose()}
}

export async function observers(page,save,check){
  const values=await page.evaluate(()=>{
    const original=walk.p.clone?.()??{x:walk.p.x,z:walk.p.z}
    const positions=[[1585.2228,683.3265],[4012.272544,2026.768621]]
    return positions.map(([x,z])=>{
      const sun=walk.ephemerisQA.service().at({x,z},1768166640000).sun
      const geometry={eye:[0,1,0],normal:[0,1,0],sun:[0,1,0],snow:.5,glass:1,
        roughness:.5,transmission:1,coverage:1,Y:.72}
      glareQA.forceSource({gain:1})
      glareQA.forceSurface(geometry)
      try{
        const {gpu,error}=solar.readAfterDraw()
        return {x,z,sun,gpu,error,unchanged:original.x===walk.p.x&&original.z===walk.p.z}
      }finally{glareQA.forceSource()}
    })
  })
  save('districts',{values})
  for(const [i,v] of values.entries()){
    const expected=[[-.791915,.098528,.602630],[-.792170,.098354,.602324]][i]
    check(v.sun.every((n,j)=>Math.abs(n-expected[j])<=1e-6)&&v.unchanged&&!v.error&&
      v.gpu.every(n=>Math.abs(n-.29)<.003),'observer '+i)
  }
}

export async function recovery(page,save,check){
  const row=await page.evaluate(async()=>{
    const {renderer:r,lens}=walk,g=glareQA,canvas=r.domElement
    const wait=event=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error(event)),30000)
      canvas.addEventListener(event,()=>{clearTimeout(timer);resolve()},{once:true})
    })
    const before=g.readAfterDraw()
    g.hold()
    r.setSize(480,270,false);lens.resize(r)
    g.stop();g.stop()
    const stopped=g.readAfterDraw()
    r.setSize(960,540,false);lens.resize(r)
    g.restart()
    const lost=wait('webglcontextlost')
    r.forceContextLoss()
    await lost
    const down=g.readAfterDraw()
    await new Promise(resolve=>setTimeout(resolve,200))
    const restored=wait('webglcontextrestored')
    r.forceContextRestore()
    await restored
    await walk.skyQA.settled()
    await g.ready()
    g.release()
    walk.update(0,true)
    walk.render()
    const first=g.readAfterDraw(),state=exposureQA.state('player')
    const error=r.getContext().getError()
    walk.render()
    return {before,stopped,down,first,state,error,again:r.getContext().getError(),
      png:canvas.toDataURL().split(',')[1]}
  })
  save('restored',row)
  check(!row.stopped.bytes&&!row.stopped.providers&&!row.down.bytes&&row.first.providers===1&&
    row.first.generation>row.before.generation&&row.first.layers.length===1&&!row.again,'restore')
  await page.reload()
  await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready'),null,{timeout:90000})
  const fresh=save('reload',await page.evaluate(async()=>{
    await glareQA.ready()
    glareQA.trace(true)
    walk.render()
    return {...glareQA.readAfterDraw(),error:walk.renderer.getContext().getError()}
  }))
  check(fresh.providers===1&&fresh.layers.length===1,'reload')
}

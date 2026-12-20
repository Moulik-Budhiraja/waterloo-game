import assert from 'node:assert/strict'

// Read actual depth-tested pixels after the final owner shader and before
// lens/output conversion. Alpha in the position pass is an object class,
// never a projected roof centre. Transparent panes are tested separately.
export async function coverage(page,output){
  for(const pose of ['near','wide']){
    const result=await page.evaluate(async pose=>{
      const {skyQA:q,renderer:r,arch,scene,woods}=walk,{audit:a}=q
      await set(pose,780)
      const sky=arch.skyline,cam=q.camera,marks=new Map(),tiers=[]
      const lib=[...arch.live].find(([layout])=>layout.b.ref==='LIB')
      lib?.[1].group.traverse(o=>marks.set(o,3))
      marks.set(sky.mesh,4)
      for(const [tier,stands] of woods.layers.entries()){
        tiers.push(stands.map(s=>s.index))
        for(const stand of stands)marks.set(stand.crown,5+tier)
      }
      scene.traverse(o=>{if(o.name.startsWith('Campus lamp'))marks.set(o,2)})
      const programs={},draw=r.renderBufferDirect
      r.renderBufferDirect=function(c,s,g,m,o,group){
        const value=draw.call(this,c,s,g,m,o,group)
        if(c===cam&&s===scene){
          const program=r.properties.get(m).currentProgram
          const kind=m===walk.gfx.sky.material?'dome':program.cacheKey.includes('-view-column-v2')?'column':'missing'
          const id=kind+'/'+m.type+'/'+program.id
          programs[id]=(programs[id]??0)+1
        }
        return value
      }
      try{walk.render()}finally{r.renderBufferDirect=draw}
      const png=snap(),rt=a.target(),saved=r.getRenderTarget(),hidden=[]
      const pixels=new Float32Array(1280*720*4),spots=[]
      // Encode the owner of each indexed skyline triangle. Derive the
      // labels from the immutable source spans, before visibility packing.
      const parts=sky.parts.filter(p=>p.visible)
      const ids=new Float32Array(sky.mesh.geometry.attributes.position.count)
      parts.forEach(({from,end},index)=>{
        for(let k=from;k<end;k++)ids[sky.source[k]]=100+index
      })
      sky.mesh.geometry.setAttribute('skyPart',new a.Float32BufferAttribute(ids,1))
      const projected=parts.filter(({l})=>{
        const v=new a.Vector3(l.origin[0],l.b.base+l.b.h,l.origin[1]).project(cam)
        return Math.abs(v.x)<1&&Math.abs(v.y)<1&&v.z<1
      })
      try{
        scene.traverseVisible(o=>{if(o.material?.transparent){hidden.push(o);o.visible=false}})
        r.setRenderTarget(rt)
        a.inspect(o=>marks.get(o)??0)
        const render=mode=>{
          a.probe.value=mode
          r.render(scene,cam)
          r.readRenderTargetPixels(rt,0,0,1280,720,pixels)
        }
        render(1)
        const groups=new Map()
        for(let i=0;i<pixels.length;i+=4){
          const kind=pixels[i+3]
          if(kind<2||kind%1)continue
          let key=['','','lamp','LIB','tower','crown0','crown1','crown2'][kind]
          if(kind>=100){
            const {l}=parts[kind-100]
            key='tower/'+l.b.id+'/'+l.b.name
          }
          if(!groups.has(key))groups.set(key,[])
          groups.get(key).push(i)
        }
        const rays=pixels.slice()
        render(2)
        const raw=pixels.slice()
        render(0)
        const compare=a.covered()
        for(const [key,list] of groups){
          const batch=compare(rays,raw,pixels,list)
          const i=batch.worst<0?list[0]:batch.worst
          const v=[...rays.slice(i,i+3)],distance=Math.hypot(...v)
          spots.push({key,count:list.length,i,v,distance,batch,raw:[...raw.slice(i,i+3)],lit:[...pixels.slice(i,i+3)]})
        }
      }finally{
        sky.mesh.geometry.deleteAttribute('skyPart')
        for(const o of hidden)o.visible=true
        r.setRenderTarget(saved);a.inspect();rt.dispose()
      }
      for(const s of spots){
        const {reference:{T,I}}=q.probe({dir:s.v.map(v=>v/s.distance),distance:s.distance})
        s.expected=T.map((t,c)=>t*s.raw[c]+I[c])
        s.error=Math.max(...s.lit.map((v,c)=>Math.abs(v-s.expected[c])))
      }
      return {png,spots,programs,tiers,projected:projected.map(p=>p.l.b.id),parts:sky.parts.length,
        tiles:[...walk.terrain.tiles.keys()],gl:r.getContext().getError()}
    },pose)
    output('visible-'+pose,result)
    console.log('visible',pose,result.projected.length,result.spots.map(s=>[s.key,s.count,s.error,s.batch.error]),result.gl)
    assert.equal(result.gl,0)
    assert.ok(!Object.keys(result.programs).some(p=>p.startsWith('missing')))
    for(const kind of pose==='near'?['lamp','LIB']:['tower','crown'])
      assert.ok(result.spots.some(s=>s.key.startsWith(kind)),'No covered '+kind)
    for(const s of result.spots){
      assert.ok(s.batch.change<=.0005&&s.batch.error<=.003,s.key+' '+JSON.stringify(s.batch))
      assert.ok(s.error<=.003,s.key+' '+s.error)
    }
  }
  const rows=await page.evaluate(ranges)
  output('ranges',rows)
  console.log('ranges',rows.samples.map(s=>[s.id,s.distance,s.T[1],s.max]),rows.panes,rows.gl)
  assert.equal(rows.gl,0)
  assert.ok(rows.samples.length>=12)
  for(const s of rows.samples)assert.ok(s.max<=.001&&s.T[0]>s.T[1]&&s.T[1]>s.T[2])
  for(const p of rows.offMap)assert.ok(p.delta<=1e-6&&p.unchanged)
  assert.ok(rows.panes.every(p=>p.error<=.003))
  if(process.argv.includes('--manifest')){
    const survey=await page.evaluate(manifest)
    output('manifest',survey)
    console.log('manifest',survey.forward.length,survey.reverse.length,survey.skylines.length,survey.types)
    assert.deepEqual(survey.forward,survey.reverse.reverse())
    assert.ok(survey.forward.length&&survey.types.length&&survey.skylines.length)
    assert.equal(survey.before,survey.after)
    assert.equal(survey.gl,0)
    assert.equal(survey.bindings.length,survey.skylines.length*3+survey.types.length*12)
    assert.ok(survey.bindings.every(([,draws])=>draws>0))
  }
}

async function ranges(){
  const {renderer:r,woods,arch,skyQA:q}=walk,a=q.audit
  const start={x:57.8,y:0,z:58.1}
  await set('wide',780,'Clear',false)
  walk.render()
  q.pose([57.8,0,58.1,-2.15,0]);walk.render()
  const saved=r.getRenderTarget(),rt=a.target(3,3),scene=a.scene(),cam=q.camera.clone()
  const sky=arch.skyline,part=sky.parts.find(p=>p.l.b.name==='The Onyx North')
  const tower=new a.Mesh(sky.mesh.geometry.clone(),sky.mesh.material)
  tower.geometry.setIndex([...sky.source.slice(part.from,part.end)])
  const stand=woods.layers[2].find(s=>s.index&&s.crown.visible)
  const leaf=new a.InstancedMesh(stand.crown.geometry.clone(),stand.crown.material,1)
  const matrix=new a.Matrix4()
  stand.crown.getMatrixAt(0,matrix)
  leaf.setMatrixAt(0,matrix);leaf.setColorAt(0,walk.dome.color)
  const px=new Float32Array(4),samples=[],offMap=[],panes=[]
  const read=mode=>{
    a.probe.value=mode
    r.render(scene,cam)
    r.readRenderTargetPixels(rt,1,1,1,1,px)
    return [...px]
  }
  const delta=(x,y)=>Math.max(...x.map((n,c)=>Math.abs(n-y[c])))
  const player=walk.ephemerisQA.service().current(),revision=walk.environmentQA.current().revision
  const tests=[100,1000,2000,5000].map(d=>[d,new a.Vector3(Math.sin(2.15),0,-Math.cos(2.15))])
  for(const [x,z] of [[1585.2228,683.3265],[4012.272544,2026.768621]]){
    const local=walk.environmentQA.at({x,y:0,z,enclosure:{exposure:'open'}})
    const orbit=walk.ephemerisQA.service().at({x,z},local.instant)
    offMap.push({x,z,sun:local.sun,delta:delta(local.sun,orbit.sun),
      unchanged:player===walk.ephemerisQA.service().current()&&revision===walk.environmentQA.current().revision})
    const v=new a.Vector3(x-start.x,0,z-start.z)
    tests.push([v.length(),v.normalize()])
  }
  const pane=new a.Mesh(new a.PlaneGeometry(2,2),new a.MeshBasicMaterial({color:0x7899aa,
    transparent:true,depthWrite:false}))
  const door=new a.Mesh(pane.geometry,new a.MeshBasicMaterial({color:0x844423}))
  try{
    cam.position.copy(start);cam.far=6000;cam.near=.1;cam.aspect=1
    scene.add(walk.dome.clone())
    r.setRenderTarget(rt)
    for(const mesh of [tower,leaf]){
      mesh.frustumCulled=false
      scene.add(mesh)
      a.inspect(o=>o===mesh?8:0)
      const g=mesh.geometry,p=g.attributes.position
      const index=i=>g.index?g.index.getX(i):i
      const n=g.index?.count??p.count
      for(const [distance,dir] of tests){
        cam.lookAt(cam.position.clone().add(dir))
        cam.fov=2*Math.atan(.009/distance)*180/Math.PI;cam.updateProjectionMatrix()
        const dest=cam.position.clone().addScaledVector(dir,distance)
        let hit,tri
        for(let i=0;i<Math.min(480,n);i+=3){
          const centre=new a.Vector3()
          for(let j=i;j<i+3;j++)centre.add(new a.Vector3().fromBufferAttribute(p,index(j)))
          centre.multiplyScalar(1/3)
          if(mesh===leaf)centre.applyMatrix4(matrix)
          mesh.position.copy(dest).sub(centre)
          g.setDrawRange(i,3)
          const v=read(1)
          if(v[3]===8&&Math.abs(Math.hypot(...v.slice(0,3))-distance)<.12){hit=v;tri=i/3;break}
        }
        if(!hit)throw Error('No accepted triangle '+mesh.type+' at '+distance)
        const hi=read(4),lo=read(3)
        const T=hi.slice(0,3).map((v,c)=>v-lo[c])
        const expected=[5.802,13.558,33.1].map(x=>Math.exp(-distance*(Math.log(20)/30000+(x-13.558)*1e-6)))
        samples.push({id:mesh===leaf?'crown':'Onyx North',distance,tri,hit,T,expected,max:delta(T,expected)})
        if(mesh===tower&&distance===1000){
          const bg=read(0).slice(0,3)
          for(const o of [pane,door]){
            o.quaternion.copy(cam.quaternion)
            o.position.copy(cam.position).addScaledVector(dir,o===pane?50:25)
          }
          scene.add(pane)
          const glass=read(0).slice(0,3)
          for(const alpha of [0,.5,1]){
            pane.material.opacity=alpha
            const value=read(0).slice(0,3)
            panes.push({alpha,value,error:delta(value,bg.map((v,c)=>v*(1-alpha)+alpha*glass[c]))})
          }
          scene.add(door)
          const shut=read(0).slice(0,3)
          scene.remove(pane,mesh)
          panes.push({door:shut,error:delta(shut,read(0).slice(0,3))})
          scene.remove(door);scene.add(mesh)
          panes.push({opening:bg,error:delta(bg,read(0).slice(0,3))})
        }
      }
      scene.remove(mesh)
    }
  }finally{
    a.inspect();r.setRenderTarget(saved);rt.dispose()
    pane.material.dispose();door.material.dispose();pane.geometry.dispose()
    tower.geometry.dispose();leaf.geometry.dispose();leaf.dispose()
  }
  return {samples,offMap,panes,gl:r.getContext().getError()}
}

async function manifest(){
  const {skyQA:q,materialQA,arch,woods,renderer}=walk,a=q.audit
  const {t}=await materialQA.survey(),before=q.resources().allocated
  const campus=await (await fetch('/assets/campus.json')).json()
  const keys=[...new Set(campus.tiles)].sort()
  const scene=a.scene(),cam=q.camera.clone(),rt=a.target(1,1),saved=renderer.getRenderTarget()
  const scan=async order=>{
    const seen=[]
    for(const key of order){
      const [i,j]=key.split('_').map(Number)
      await t.load(i,j)
      const {mesh,texture}=t.tiles.get(key)
      scene.add(mesh)
      cam.position.set(i*256+128,120,j*256+128)
      cam.rotation.set(-Math.PI/2,0,0)
      renderer.render(scene,cam)
      const props=renderer.properties.get(mesh.material)
      if(!texture.image.width||!props.currentProgram?.cacheKey.includes('view-column-v2')||!props.uniforms.columnLight)
        throw Error('No transport on '+key)
      seen.push(key)
      t.clear()
    }
    return seen
  }
  try{
    renderer.setRenderTarget(rt)
    const forward=await scan(keys),reverse=await scan(keys.reverse())
    const skylines=arch.skyline.parts.map(({l,from,end})=>[l.b.id,l.b.name,from,end])
    const bindings=[],sky=arch.skyline
    const tower=new a.Mesh(sky.mesh.geometry.clone(),sky.mesh.material)
    tower.geometry.setIndex([...sky.source])
    const draw=renderer.renderBufferDirect
    let draws=0
    renderer.renderBufferDirect=function(c,s,g,m,o,group){
      const result=draw.call(this,c,s,g,m,o,group)
      if(s===scene&&c===cam){
        const props=renderer.properties.get(m)
        if(!props.currentProgram?.cacheKey.includes('view-column-v2')||!props.uniforms.columnLight)
          throw Error('Missing binding on '+m.type)
        draws++
      }
      return result
    }
    // Exercise the actual programs, including tiers with no current
    // instances. These are binding tests, not evidence of visible pixels.
    const check=(key,obj)=>{
      scene.clear()
      obj.traverse(o=>{o.frustumCulled=false})
      scene.add(obj)
      draws=0
      renderer.render(scene,cam)
      bindings.push([key,draws])
      scene.remove(obj)
    }
    try{
      for(const {l,from,end} of sky.parts){
        const id=l.b.id
        tower.geometry.setDrawRange(from,end-from)
        check(id+'/skyline',tower)
        for(const near of [false,true]){
          const {group}=arch.make(l,near)
          try{check(id+(near?'/near':'/far'),group)}finally{a.clearGroup(group)}
        }
      }
      for(const [tier,layer] of woods.layers.entries()){
        for(const [variant,s] of layer.slice(0,6).entries())for(const kind of ['bark','crown']){
          const mesh=new a.InstancedMesh(s[kind].geometry,s[kind].material,1)
          if(kind==='crown')mesh.setColorAt(0,walk.dome.color)
          try{check([tier,variant,kind].join('/'),mesh)}finally{mesh.dispose()}
        }
      }
    }finally{tower.geometry.dispose();renderer.renderBufferDirect=draw}
    return {forward,reverse,skylines,bindings,types:[...new Set(campus.trees.map(t=>t[3]))],
      before,after:q.resources().allocated,tiers:woods.layers.map(layer=>layer.length),gl:renderer.getContext().getError()}
  }finally{t.clear();renderer.setRenderTarget(saved);rt.dispose()}
}

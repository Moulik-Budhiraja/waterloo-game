// Compare pixels before JPEG encoding. A merged shell cannot qualify for
// independent motion, so explicitly restore L0 after each reduced trial.
export async function qualify({variants,poses}){
  const s=sedraQA,q=cutQA,{renderer,render,chase,info}=walk
  const {service,room,c,qa,inv,damage}=s
  await q.clearTrial()
  q.clearTrial=async()=>{}
  const camera=chase.camera,normal=camera.clone(),gl=renderer.getContext(),rows=[],isolated=[],costs=[]
  const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight
  const check=(value,label)=>{if(!value)throw Error(label)}
  function pixels(w=width,h=height){
    const data=new Uint8Array(w*h*4)
    gl.readPixels(Math.floor((width-w)/2),Math.floor((height-h)/2),w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
    return data
  }
  function diff(a,b){
    let count=0,max=0
    for(let i=0;i<a.length;i+=4){
      const v=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
      if(v)count++
      max=Math.max(max,v)
    }
    return {count,max}
  }
  function frame(){
    render()
    const {calls,triangles}=info()
    return {calls,triangles,data:pixels()}
  }
  function compare(bench,state,kind){
    const {scene,manifest}=bench
    for(const view of ['C','W','T','H']){
      camera.copy(normal)
      if(view!=='C'){
        const t=view==='T',h=view==='H'
        camera.position.set(...(h?[154.140987,102.045,-324.120244]:t?[153.231094,8.495,-323.650558]:[147.248451,10.045,-327.347583]))
        camera.lookAt(...(t?[154.053055,7.045,-325.072620]:[154.140987,7.045,-325.120244]))
        camera.fov=h?55:t?29:74
        camera.updateProjectionMatrix()
      }
      camera.updateMatrixWorld(true)
      scene.visible=false
      const base=frame()
      scene.visible=true
      const full=frame()
      check(!manifest.levels.slice(1).some(l=>l.eligible),'unexpected automatic reduction')
      const selected=frame(),pair=diff(full.data,selected.data),mask=diff(base.data,full.data)
      const calls=full.calls-base.calls,triangles=full.triangles-base.triangles
      rows.push({kind,state,view,pair,mask,calls,triangles})
    }
    camera.copy(normal);camera.updateMatrixWorld(true)
  }
  async function project(bench,kind){
    const {manifest,variant}=bench
    const stage=new s.Scene(),models=[],camera=normal.clone()
    stage.add(new s.HemisphereLight(0xffffff,0xaaaaaa,2))
    const clear=renderer.getClearColor(new s.Color()).clone(),alpha=renderer.getClearAlpha()
    renderer.setClearColor(0,0)
    try{
      for(const level of [0,1,2]){
        const model=await s.loadLevel(manifest,variant,level,new AbortController().signal)
        models.push(model);stage.add(model.scene);model.scene.visible=false
        costs.push({kind,level,...s.costFor(manifest,variant,level,{instance:kind},1)})
      }
      const [w,h,d]=manifest.levels[0].bounds
      for(const px of [16,17,64,65]){
        camera.position.set(-6.892536,3+h/2,-2.227339);camera.lookAt(0,h/2,0)
        camera.fov=360/Math.PI*Math.atan(height*Math.max(w,h,d)/(2*px*Math.hypot(6.892536,3,2.227339)))
        camera.updateProjectionMatrix()
        const frames=models.map(m=>{
          m.scene.visible=true;renderer.render(stage,camera)
          const data=pixels(160,160)
          m.scene.visible=false
          return data
        })
        const coverage=frames[0].filter((v,i)=>i%4===3&&v).length
        const delta=frames.slice(1).map(f=>diff(frames[0],f))
        const level=manifest.levels.findLastIndex((l,i)=>l.eligible&&px<=[Infinity,64,16][i])
        isolated.push({kind,px,coverage,delta,level})
      }
    }finally{for(const m of models)m.release();renderer.setClearColor(clear,alpha)}
  }
  const seen=new Set()
  for(const row of [...q.service.workshops].sort((a,b)=>Number(b.type==='router')-Number(a.type==='router'))){
    const kind=row.site==='kwartzlab'&&row.type==='laser'?'kwartz':row.variant
    if(seen.has(kind)||variants.length&&!variants.includes(kind))continue
    seen.add(kind)
    console.info("Projecting",kind)
    const {id}=row,router=row.type==='router',compact=kind==='compact'
    const release=await service.mountMachine(room,{id,kind:row.type,variant:kind==='kwartz'?'kwartz':kind==='rpc-long'?'long':undefined,
      x:-20.759,z:51.7-row.depth/2,yaw:0,owner:row.site,access:()=>true})
    const bench=s.mounted.get(id).station
    try{
      const material=router&&!compact?'plywood-sheet':'thin-birch-ply'
      const route=router&&!compact?['bat-house-panel','route']:['layout-stencil',router?'birch-route':'birch']
      const supply=(name,stock)=>c.supply('player',kind+'-'+name,stock,'player',{parent:bench.unit,slot:'input'},'fixture')
      if(compact)check(supply('oversize','plywood-sheet').status==='refused','compact plywood')
      check(supply('sheet',material).status==='committed','stock '+id)
      qa.test.seed('player','digital',0);qa.test.force(99)
      c.select('player',id,JSON.stringify(route))
      const p=c.preview('player',id,JSON.stringify(route))
      check(p.plan,'preview '+id+' '+p.reason)
      check(c.start(p.plan,c.nextStart('player')).status==='started','setup '+id)
      const advance=n=>{for(let i=0;i<n;i++)qa.advance(.01);bench.draw()}
      advance(1560)
      await project(bench,kind)
      function guard(broken,state){
        const target=bench.keys.guard,producer='furniture-asset-contract',actor='player'
        const args=()=>({target,producer,actor,serial:damage.next(producer),revision:damage.readPart(target).revision})
        if(broken){
          damage.applyBatch([{...args(),event:'strike',incident:'impact',point:[bench.point.x,bench.point.y,bench.point.z],
            normal:[1,0,0],zone:'torso',time:0,cause:'explicit',dose:200}])
          check(damage.readPart(target).cp===0,'guard intact')
        }else for(const [method,extra] of [['beginRepair',{}],['advanceRepair',{phase:'working'}],['finishRepair',{amount:100,replacement:true,clear:true}]]){
          const result=damage[method]({...args(),job:'replace-'+kind+'-'+state,authorizedBy:bench.unit,incident:'fix',receipt:'fix'+damage.next(producer),...extra})
          check(result.status==='accepted',method+' '+JSON.stringify(result))
        }
        bench.draw()
      }
      for(const state of ['running','collected']){
        if(state==='collected'){
          advance(1500)
          const item=c.waiting('player',id)
          check(item&&c.collect('player',id,item.id).status==='committed','pickup '+id)
          bench.draw();q.refresh()
        }
        if(!poses.length||poses.includes(state)){
          compare(bench,state,kind)
          guard(true,state);compare(bench,state+'-guard',kind);guard(false,state)
        }
      }
      for(const v of inv.held('player')){
        const producer='cut-qa',m={producer,serial:inv.serial(producer),minute:720,actor:'player',expected:{},
          changes:[{id:v.id,kind:'move',place:{anchor:'away',offsite:true}}]}
        check(inv.commit({...m,expected:inv.preview(m).expected}).status==='committed','clear hand')
      }
      q.refresh()
    }finally{release()}
    await window.saveVariant(kind,{rows:rows.filter(r=>r.kind===kind),isolated:isolated.filter(r=>r.kind===kind),costs:costs.filter(r=>r.kind===kind),bytes:s.allocation()})
  }
  return {rows,isolated,costs,bytes:s.allocation()}
}

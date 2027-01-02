// Runs inside the game's document before its own scripts. It can hold, spoil
// or stall one download, and drives the fixtures for check.mjs.
export function install(){
  const net={mode:'',match:'',calls:0,open:0,timers:[]}
  const native=window.fetch.bind(window),timeout=AbortSignal.timeout.bind(AbortSignal)
  // A cancelled download still fails for the game at once, but runs to its
  // end here. The session takes a request that stops early for a lost file.
  const load=async(...args)=>{
    net.open++
    try{return await finish(...args)}finally{net.open--}
  }
  const finish=async(url,{signal,...options}={})=>{
    if(!signal)return native(url,options)
    signal.throwIfAborted()
    const whole=native(url,options).then(async r=>new Response(await r.arrayBuffer(),r))
    let stop
    try{return await Promise.race([whole,new Promise((_,no)=>signal.addEventListener('abort',stop=()=>no(signal.reason)))])}
    finally{signal.removeEventListener('abort',stop);whole.catch(()=>{})}
  }
  AbortSignal.timeout=ms=>{
    if(net.mode!=='stall')return timeout(ms)
    const c=new AbortController()
    let at=0
    net.timers.push({ms,advance(n){
      at+=n
      if(at>=ms)c.abort(new DOMException('Timed out','TimeoutError'))
      return c.signal.aborted
    }})
    return c.signal
  }
  window.fetch=async(url,options)=>{
    if(!net.mode||!net.match||!String(url).includes(net.match))return load(url,options)
    net.calls++
    if(net.mode==='stall')return new Promise((_,no)=>{
      const {signal}=options,stop=()=>no(signal.reason)
      if(signal.aborted)stop()
      else signal.addEventListener('abort',stop)
    })
    const r=await load(url,options),b=new Uint8Array(await r.arrayBuffer())
    b[b.length>>1]^=1
    return new Response(b,{status:r.status})
  }

  const radius=.175,far='-1_-1'
  const turns=async n=>{for(let i=0;i<n;i++)await propQA.turn()}
  const spot=pose=>({x:pose[0],z:pose[1]})
  const ids=()=>propQA.service.ids().join()
  const draw=()=>{const s=__take.seed;walk.render();__take.seed=s}
  const pack=a=>{
    const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength)
    let s=''
    for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768))
    return btoa(s)
  }
  const circles=(x=0,z=0,reach=Infinity)=>{
    const found=new Set()
    for(const cell of walk.phys.outdoor.grid.cells.values())for(const w of cell)
      if(w.r===radius&&w.a[0]===w.b[0]&&w.a[1]===w.b[1]&&Math.hypot(w.a[0]-x,w.a[1]-z)<reach)found.add(w)
    return found.size
  }
  const rows=()=>[...propQA.batch.kinds.values()].flatMap(kind=>kind.slots.ids.map((item,slot)=>({kind,item,slot})))
  // Every byte that draws one instance.
  const row=({kind,item,slot})=>{
    const {mesh,state}=kind.segments[slot>>12],i=slot&4095,data=propQA.batch.table.uniform.value.image.data
    return [item.key,...mesh.instanceMatrix.array.subarray(16*i,16*i+16),...state.array.subarray(4*i,4*i+4),...data.subarray(4*item.at,4*(item.at+item.size))]
  }
  let watching,off

  window.propCheck={
    net,
    async go(pose){
      if(!await walk.go(...pose))throw Error('Rejected '+pose)
      await walk.terrain.loadStart(pose[0],pose[1],410)
      await walk.materialQA?.settled?.()
      await __take.drain();walk.update(0,true);await __take.drain()
      await capture.ready(['street-prop-instancing/settled'])
      for(let i=0;i<3;i++){draw();await __take.drain()}
      const {x,y,z}=walk.p,{blocked,wet}=walk.info()
      return {at:[x,y,z],blocked,wet,traffic:walk.traffic.visible.length,people:walk.crowd.selected.length}
    },
    // Each fixed view meters its own exposure under its own name.
    async shoot({eye,target,view:id='wide'},names,only=['close',id]){
      const [x,y,z]=eye.map((v,i)=>v-target[i])
      const views=[{id:'close',type:'player'},{id,type:'fixed',at:[...eye],angles:[Math.atan2(x,z),Math.atan2(y,Math.hypot(x,z))]}]
      await sampleBoundary({tick:0,views})
      const images={}
      for(const name of names){
        if(name==='reference')await propQA.reference()
        if(name==='leaning')await this.leaning()
        if(name==='none')propQA.batch.group.visible=false
        for(const view of views)if(only.includes(view.id)){
          // The first draw finishes any program that is new to this view.
          sampleView({view,tick:0})
          const {png,calls,triangles}=sampleView({view,tick:0})
          images[name+'-'+view.id]={png:png||walk.renderer.domElement.toDataURL().split(',')[1],calls,triangles}
        }
        propQA.hide(false)
      }
      return images
    },
    state(){
      const {resident,leases,colliders,staged,pending,subscribers,families}=propQA.stats(),{keys,handles,jobs}=walk.streaming.stats()
      return {ids:propQA.service.ids(),resident,leases,colliders,staged,pending,subscribers,families,keys:[...keys],handles,jobs,
        circles:circles(),stopFaces:walk.site.stopFaces.length}
    },
    buffers(){
      const {batch}=propQA
      batch.sync()
      return {table:pack(batch.table.uniform.value.image.data),meshes:batch.group.children.map(m=>({name:m.name,count:m.count,
        order:batch.kinds.get(m.name).slots.ids.map(i=>i.key),matrix:pack(m.instanceMatrix.array),state:pack(m.geometry.attributes.propState.array)}))}
    },
    // Search the merged scenery, visible or not, for a corner of each fixture.
    async copies(corners){
      const near=new Map(),cell=(x,z)=>Math.floor(x)+'_'+Math.floor(z)
      corners.forEach((c,i)=>{for(const x of [-.01,.01])for(const z of [-.01,.01]){
        const k=cell(c[0]+x,c[2]+z)
        near.set(k,(near.get(k)??new Set()).add(i))
      }})
      const search=()=>{
        const found=new Set(),{group}=propQA.batch
        for(const top of group.parent.children)if(top!==group)top.traverse(m=>{
          const a=m.isMesh&&!m.isInstancedMesh&&m.geometry.attributes.position
          if(a)for(let i=0;i<a.count;i++){
            const x=a.getX(i),z=a.getZ(i)
            for(const n of near.get(cell(x,z))??[])if(Math.hypot(x-corners[n][0],a.getY(i)-corners[n][1],z-corners[n][2])<.002)found.add(n)
          }
        })
        return found.size
      }
      const found=search()
      await propQA.reference();propQA.hide(false)
      const hidden=search(),before=circles(),{outdoor}=walk.phys,[x,y,z]=propQA.service.read(propQA.service.key('street-plan','posts:955')).p
      outdoor.circle(x,z,radius,y-.15,.922)
      const second=circles()
      // Take the extra circle out again. It is the last one in its cells.
      for(const list of outdoor.grid.cells.values()){
        const last=list.at(-1)
        if(last?.r===radius&&last.a[0]===x&&last.a[1]===z&&list.filter(w=>w.r===radius&&w.a[0]===x&&w.a[1]===z).length>1)list.pop()
      }
      return {found,hidden,circles:before,second,after:circles()}
    },
    // Draw everything that is loaded, once, into a target of its own.
    everything({eye,target}){
      const {batch}=propQA,{renderer,scene}=walk,home=batch.group.parent,original=scene.getObjectByName('street-prop-reference')
      const camera=walk.chase.camera.clone(),size=[1280,720]
      Object.assign(camera,{fov:56,near:.052,far:1250,zoom:1,aspect:size[0]/size[1]})
      camera.position.fromArray(eye);camera.up.set(0,1,0);camera.lookAt(...target);camera.updateProjectionMatrix();camera.updateMatrixWorld()
      const stage=new scene.constructor()
      for(const o of scene.children)if(o.isLight){const l=o.clone();l.castShadow=false;stage.add(l)}
      const rt=new walk.sun.shadow.map.constructor(...size),colour=renderer.getClearColor(walk.sun.color.clone()),alpha=renderer.getClearAlpha()
      const gl=renderer.getContext(),native=gl.drawElementsInstanced,previous=renderer.getRenderTarget(),draws=[],images={}
      try{
        gl.drawElementsInstanced=function(mode,count,type,offset,copies){
          draws.push({triangles:count/3*copies,copies})
          return native.call(this,mode,count,type,offset,copies)
        }
        renderer.setRenderTarget(rt);renderer.setClearColor(0,0)
        for(const [name,group] of [['props',batch.group],['reference',original]]){
          stage.add(group);group.visible=true
          renderer.clear();renderer.render(stage,camera)
          const pixels=new Uint8Array(size[0]*size[1]*4)
          renderer.readRenderTargetPixels(rt,0,0,...size,pixels)
          images[name]=pack(pixels);stage.remove(group)
        }
      }finally{
        gl.drawElementsInstanced=native
        renderer.setRenderTarget(previous);renderer.setClearColor(colour,alpha)
        home.add(batch.group,original);propQA.hide(false);rt.dispose()
      }
      return {size,images,draws}
    },

    async vary(){
      const key=await propQA.fixture('variation'),{p,yaw}=propQA.service.read(key)
      const {normal}=propQA.batch.kinds.get('hydrant-variation').family.marks.A[0],[x,,z]=normal
      const way=[x*Math.cos(yaw)+z*Math.sin(yaw),z*Math.cos(yaw)-x*Math.sin(yaw)]
      // Look at the marked side from just over a metre away.
      return {key,normal,p,yaw,camera:{view:'mark',eye:[p[0]+1.2*way[0],p[1]+.6,p[2]+1.2*way[1]],target:[p[0],p[1]+.35,p[2]]}}
    },
    others(key){
      propQA.batch.sync()
      return JSON.stringify(rows().filter(r=>r.item.key!==key).map(r=>[propQA.service.read(r.item.key),row(r)]))
    },
    revise(key,patch,receipt){
      const result=propQA.revise(key,patch,receipt),{batch,service}=propQA,{look}=service.read(key)
      batch.sync()
      const {item}=rows().find(r=>r.item.key===key),data=batch.table.uniform.value.image.data,at=data[4*item.at+3]+look.palette
      return {result,look,bucket:service.wear(look.seed),colour:[...data.subarray(4*at,4*at+4)],socket:service.socket(key,'body','top')}
    },
    // One hydrant that was leaned and coloured outside the game.
    lean(parts){this.parts=parts},
    async leaning(){
      await propQA.reference()
      const group=walk.scene.getObjectByName('street-prop-reference'),sample=group.children[0]
      const mesh=sample.clone(),g=mesh.geometry=new sample.geometry.constructor()
      const read=({type,data,width,normalized},like)=>{
        const b=Uint8Array.from(atob(data),c=>c.charCodeAt(0)),a=like.clone()
        a.array=new window[type](b.buffer);a.itemSize=width;a.count=a.array.length/width;a.normalized=normalized
        return a
      }
      for(const [name,a] of Object.entries(this.parts.attributes))g.setAttribute(name,read(a,sample.geometry.attributes[name]))
      g.setIndex(read(this.parts.index,sample.geometry.index))
      group.add(mesh)
    },
    refuse(key){
      const look=()=>JSON.stringify([propQA.service.read(key),row(rows().find(r=>r.item.key===key))]),before=look()
      const reasons=[propQA.revise(key,{tilt:[.041,0]},'wide').reason,propQA.revise(key,{palette:3},'colour').reason]
      propQA.batch.sync()
      return {reasons,same:look()===before,buckets:[0,84,99].map(n=>propQA.service.wear(n))}
    },
    still(){
      const {random}=Math
      let n=0
      const rolls=()=>{n=0;Math.random=()=>{n++;return random()};try{draw()}finally{Math.random=random}return n}
      for(let i=0;i<3;i++)draw()
      const before=propQA.stats().draw
      for(let i=0;i<30;i++)draw()
      const after=propQA.stats().draw,shown=rolls()
      // Every submission of one family, in any pass, has to match a selection.
      const gl=walk.renderer.getContext(),native=gl.drawElementsInstanced,sizes=new Map([...propQA.batch.kinds.values()].map(k=>[k.geometry.index.count,k.family.id])),draws=[]
      gl.drawElementsInstanced=function(mode,count,type,offset,copies){
        if(sizes.has(count))draws.push([sizes.get(count),copies])
        return native.call(this,mode,count,type,offset,copies)
      }
      try{draw()}finally{gl.drawElementsInstanced=native}
      propQA.batch.group.visible=false
      const hidden=rolls()
      propQA.batch.group.visible=true
      return {bytes:after.uploadedBytes-before.uploadedBytes,rows:after.rowsWritten-before.rowsWritten,rolls:[shown,hidden],draws,kinds:after.kinds.map(k=>({family:k.family,count:k.count,...k.visible}))}
    },

    async corner(){
      const steps=[]
      for(const n of [0,1,2])steps.push(await propQA.fixture('corner',n))
      return steps
    },
    watch(sets){
      const {scene}=walk,before=scene.onBeforeRender,whole=new Set(sets.map(v=>v.join()))
      watching={mixed:0,seen:0}
      const look=scene.onBeforeRender=function(...args){
        watching.seen++
        if(!whole.has(ids()))watching.mixed++
        return before.apply(this,args)
      }
      off=()=>{
        if(scene.onBeforeRender!==look)throw Error('Another hook is on the scene')
        scene.onBeforeRender=before
      }
    },
    watched(){off();return watching},
    partial(){
      const start=watching.mixed,{p}=propQA.service.read(propQA.service.key('street-plan','posts:955'))
      const extra=propQA.service.stageRows({},[{id:'partial',owner:'street-plan',family:'hydrant',revision:0,level:0,p:[p[0],p[1],p[2]+2],yaw:0}])
      extra.publish()
      let seen
      try{draw();seen=watching.mixed>start}finally{extra.dispose();propQA.service.flush()}
      watching.mixed=start
      return [start,+seen]
    },
    async late(pose,phase,how){
      const begin=propQA.trace.length,gate=phase==='props'?propQA:walk.streaming
      const entered=phase==='props'?propQA.hold(far):walk.streaming.holdRoom(phase,far),ticket=walk.streaming.prepare(spot(pose))
      await entered
      const staged=propQA.stats().staged
      draw();ticket.cancel();ticket.cancel()
      await ticket.ready.catch(()=>{})
      const arrived=await walk.go(...pose)
      draw()
      const disposed=propQA.disposed(),live=ids(),events=propQA.trace.length,ready=propQA.trace.slice(begin).filter(e=>e.event==='ready').flatMap(e=>e.ids)
      gate[how]()
      await turns(20)
      return {arrived,held:staged,stale:propQA.disposed()-disposed,changed:ids()!==live,events:propQA.trace.length-events,
        ready:ready.length,unique:new Set(ready).size,staged:propQA.stats().staged}
    },
    async fail(pose,mode){
      const begin=propQA.trace.length,{records}=await (await fetch('/assets/things/world-streaming/'+far+'.json')).json()
      if(mode==='throw')propQA.fault(true)
      else Object.assign(net,{mode,match:records.url,calls:0,timers:[]})
      let error='',wait
      try{
        const done=walk.streaming.prepare(spot(pose)).commit().catch(e=>{error=String(e)})
        if(mode==='stall'){
          // Let every other download of this trip finish. A timer that starts
          // later would miss part of the time below.
          const {timers}=net
          for(let count=0,since=realNow();realNow()-since<1000;await turns(1))
            if(!net.calls||net.open||timers.length!==count){count=timers.length;since=realNow()}
          const early=timers.map(t=>t.advance(44999)).some(Boolean)
          await turns(20)
          wait={limits:[...new Set(timers.map(t=>t.ms))],early,pending:!error&&walk.streaming.stats().jobs>0,late:timers.map(t=>t.advance(1)).every(Boolean)}
        }
        await done
      }finally{net.mode='';propQA.fault(false)}
      await turns(20);draw()
      return {error,wait,events:propQA.trace.slice(begin).map(e=>e.event).filter(e=>e!=='failed'),contacts:circles(...pose,300)}
    },
    signs:(x,z)=>[walk.site.stopFaces.filter(m=>Math.hypot(m.elements[12]-x,m.elements[14]-z)<.5).length,walk.site.stopFaces.length],
    async hide(pose){
      const before=ids(),entered=propQA.hold(far),going=walk.go(...pose)
      await entered
      dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
      await turns(20)
      const kept=ids()===before
      dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))
      propQA.release()
      const arrived=await going
      draw()
      return {kept,arrived,fixtures:propQA.service.ids().length}
    },
    async restart(){
      const {things,site}=walk,names=new Set(['street-prop-instancing','street-prop-reference'])
      things.stop();things.stop()
      const stopped={qa:'propQA' in window,meshes:site.group.children.filter(o=>names.has(o.name)).length,circles:circles()}
      await things.restart()
      return stopped
    },
    async lose(pose){
      // The capture harness reports any lost context as a failure.
      const quiet=e=>{if(e.message.includes('Lost WebGL context'))e.preventDefault()}
      const canvas=walk.renderer.domElement,gl=walk.renderer.getContext(),ext=gl.getExtension('WEBGL_lose_context')
      const once=name=>new Promise(r=>canvas.addEventListener(name,()=>r(),{once:true})),frame=()=>new Promise(r=>requestAnimationFrame(r))
      addEventListener('error',quiet)
      try{
        if(!await walk.go(...pose))throw Error('Rejected '+pose)
        const gone=once('webglcontextlost'),back=once('webglcontextrestored')
        ext.loseContext();await gone
        const lost=gl.isContextLost(),fixtures=propQA.service.ids().length
        let error=''
        try{draw()}catch(e){error=String(e)}
        await frame();await frame()
        ext.restoreContext();await back
        return {fixtures,lost,back:!gl.isContextLost(),error}
      }finally{removeEventListener('error',quiet)}
    }
  }
}

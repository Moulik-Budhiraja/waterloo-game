// Run from source with a destination outside the checkout.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withGame} from './view.mjs'
import {checkExit} from './support.mjs'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:600}})
    const errors=[]
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())})
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    await page.route('**/conditions',r=>r.fulfill({json:{report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready'),null,{timeout:90000})
    await page.evaluate(()=>{walk.freeze();walk.waterloo.set({sky:'Clear',minute:780})})
    const cases=[]
    for(const path of ['offset','centre','C2'])for(const reverse of [false,true])
      for(const fps of [30,24,48,60,90])cases.push({path,reverse,fps})
    for(const reverse of [false,true])for(const fps of [30,24,48,60,90])cases.push({path:'offset',reverse,fps,control:true})
    for(const reverse of [false,true])cases.push({path:'walk',reverse,fps:30})
    const all=[]
    for(const config of cases){
      const name=[config.path,config.reverse?'in':'out',config.fps,config.control?'control':'main'].join('-')
      const {frames,images,probe}=await page.evaluate(replay,config)
      for(const [key,url] of Object.entries(images))
        writeFileSync(resolve(out,name+'-'+key+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
      writeFileSync(resolve(out,name+'.json'),JSON.stringify({config,probe,frames},null,2))
      console.log(name,frames.length)
      all.push({name,config,frames})
    }
    assert.deepEqual(errors,[])
    const data=all[0].frames
    const first=data.findIndex(r=>r.room==='outside')
    assert.ok(Math.hypot(data[first].x+11.21704,data[first].z+201.419)<.00001)
    const beyond=data.findIndex((r,i)=>i>first&&r.kind==='terrain')
    assert.ok(beyond>first)
    const injected=data.map((r,i)=>i===beyond?{...r,y:data[first-1].y}:r)
    assert.throws(()=>checkExit(injected),/above support/)
    const header='case,frame,x,z,side,depth,y,dy,physics,support,terrain,left,right,minDy,maxDy,maxGap,above1mm,frames'
    const rows=all.map(({name,frames})=>{
      const r=frames.find((r,i)=>i&&r.room!==frames[i-1].room)
      return [name,r.frame,r.x,r.z,r.side,r.depth,r.y,r.dy,r.physics,r.support,r.terrain,r.left,r.right,
        Math.min(...frames.map(q=>q.dy)),Math.max(...frames.map(q=>q.dy)),
        Math.max(...frames.map(q=>q.y-q.support)),frames.filter(q=>q.y>q.support+.001).length,frames.length]
        .map(v=>typeof v==='number'&&!Number.isInteger(v)?v.toFixed(6):v).join(',')
    })
    writeFileSync(resolve(out,'crossings.csv'),[header,...rows,''].join('\n'))
    for(const {config,frames,name} of all){
      const changes=frames.filter((r,i)=>i&&r.room!==frames[i-1].room)
      assert.equal(changes.length,1,name)
      assert.equal(frames.at(-1).room,config.reverse?(config.path==='C2'?'C2-1':'EIT-1'):'outside',name)
      assert.ok(frames.every(r=>r.grounded&&r.visible&&Number.isFinite(r.support)),name)
      if(!config.control&&config.path!=='C2'){
        assert.ok(frames.every(r=>r.y-r.support<=.001),name+' grounded above EIT mesh')
      }
      assert.ok(frames.slice(1).every(r=>r.steps.length===Math.ceil(72/config.fps)),name)
      // C2 has its own exterior ramp above the grass. Measure that
      // independently so it cannot mask a failure at EIT.
      if(!config.reverse){
        if(config.path==='C2')checkExit(frames.filter(r=>r.depth<=.235))
        else checkExit(frames)
      }
      if(config.control){
        const main=all.find(q=>q.name===name.replace('control','main')).frames
        assert.equal(frames.length,main.length)
        assert.ok(frames.every((r,i)=>Math.hypot(r.x-main[i].x,r.z-main[i].z)<1e-6),name)
        if(config.fps===30&&!config.reverse){
          assert.ok(Math.abs(frames[first].y-frames[first].physics)<1e-6)
          assert.ok(Math.abs(frames[first+1].y-main[first+1].y)<1e-6)
        }
      }
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})

async function replay({path,reverse,fps,control}){
  const {go,rooms,p,phys,plan,avatar,chase,controls,scene,arch,site,terrain,life}=walk
  const neighbour=path==='C2',l=plan.layouts.find(q=>q.b.ref===(neighbour?'C2':'EIT'))
  const d=l.doors[neighbour?5:0],c=Math.cos(d.yaw),s=Math.sin(d.yaw)
  const world=([u,v])=>[d.x+c*u+s*v,d.z-s*u+c*v]
  const uv=(x,z)=>[c*(x-d.x)-s*(z-d.z),s*(x-d.x)+c*(z-d.z)]
  const points=(path==='offset'||path==='walk'?[[-.44,-.9],[-.8,2.16],[-.8,3.5]]:[[0,-.9],[0,2.16],[0,3.5]]).map(world)
  if(reverse)points.reverse()
  const [[x,z],[u,v]]=points
  controls.clear()
  p.phase=0
  await go(x,z,Math.atan2(x-u,z-v),.103)
  const room=rooms.live.get(l)
  await room.ready
  walk.update(0,true)
  walk.render()
  const base=l.b.base+(d.rise??0)
  const shell=arch.live.get(l)
  const V=()=>avatar.group.position.clone()
  // Collect upward-facing triangles from the loaded scene. Keep the room,
  // fixed portal, site paving and terrain separate. Moving door leaves
  // and projected character shadows are not floor surfaces.
  const cells=new Map(),key=(i,j)=>i*100000+j
  const cell=x=>Math.floor(x*5)
  const skip=new Set(shell.panels.flatMap(q=>q.parts??[]))
  function collect(o,kind){
    if(skip.has(o)||o.isInstancedMesh||o.isSkinnedMesh)return
    if(o.isMesh&&o.material.visible!==false&&o.material.depthWrite!==false){
      const g=o.geometry,pos=g.attributes.position,idx=g.index
      if(!g.boundingSphere)g.computeBoundingSphere()
      const sphere=g.boundingSphere.clone().applyMatrix4(o.matrixWorld)
      if(Math.hypot(sphere.center.x-d.x,sphere.center.z-d.z)>sphere.radius+5)return
      const a=V(),b=V(),t=V(),ab=V(),at=V(),normal=V()
      const vertex=(j,q)=>q.fromBufferAttribute(pos,idx?idx.getX(j):j).applyMatrix4(o.matrixWorld)
      const end=Math.min(idx?.count??pos.count,g.drawRange.start+g.drawRange.count)
      for(let j=g.drawRange.start;j<end;j+=3){
        vertex(j,a);vertex(j+1,b);vertex(j+2,t)
        const x0=Math.min(a.x,b.x,t.x),x1=Math.max(a.x,b.x,t.x)
        if(x0>d.x+5||x1<d.x-5)continue
        const z0=Math.min(a.z,b.z,t.z),z1=Math.max(a.z,b.z,t.z)
        if(z0>d.z+5||z1<d.z-5||Math.min(a.y,b.y,t.y)>base+.13||Math.max(a.y,b.y,t.y)<base-1)continue
        ab.subVectors(b,a);at.subVectors(t,a);normal.crossVectors(ab,at).normalize()
        if(normal.y<.65)continue
        const surface=g.attributes.surface?.getX(idx?idx.getX(j):j)
        const triangle={a:a.clone(),b:ab.clone(),c:at.clone(),kind,surface,face:j/3,o}
        for(let i=cell(Math.max(x0,d.x-5));i<=cell(Math.min(x1,d.x+5));i++)
          for(let k=cell(Math.max(z0,d.z-5));k<=cell(Math.min(z1,d.z+5));k++){
            const id=key(i,k)
            if(!cells.has(id))cells.set(id,[])
            cells.get(id).push(triangle)
          }
      }
    }
    for(const child of o.children)collect(child,kind)
  }
  scene.updateMatrixWorld(true)
  for(const [obj,label] of [[shell.group,'shell'],[room.group,'room'],[site.group,'site'],[terrain.group,'terrain']])collect(obj,label)
  function hits(x,z,detail=false){
    const hits=[]
    for(const {a,b,c,kind,surface,face,o} of cells.get(key(cell(x),cell(z)))??[]){
      let node=o
      while(node?.visible)node=node.parent
      if(node)continue
      const dx=x-a.x,dz=z-a.z,det=b.x*c.z-b.z*c.x
      const u=(dx*c.z-dz*c.x)/det,v=(b.x*dz-b.z*dx)/det
      if(u< -1e-7||v< -1e-7||u+v>1.0000001)continue
      const y=a.y+b.y*u+c.y*v
      const vertices=detail?[a,a.clone().add(b),a.clone().add(c)].map(q=>[...uv(q.x,q.z),q.y]):undefined
      hits.push({kind,surface,y,face,vertices})
    }
    return hits.sort((a,b)=>b.y-a.y)
  }
  // Cross-check the interpolator using Three's own raycast, including
  // instanced meshes, at the reported position and across both landings.
  const probe=[]
  if(fps===30&&!reverse&&!control){
    const {Raycaster,Vector3}=await import('/core.js')
    const objects=[]
    for(const group of [arch.group,rooms.group,site.group,terrain.group])
      group.traverseVisible(o=>{if(o.isMesh&&o.material.depthWrite!==false)objects.push(o)})
    const samples=[world([0,-.45]),world([0,.41])]
    if(!neighbour)samples.push([-11.21704,-201.419])
    else samples.push(world([0,.25233347]))
    for(const [x,z] of samples){
      const ray=new Raycaster(new Vector3(x,base+.13,z),new Vector3(0,-1,0),0,1.13)
      const actual=ray.intersectObjects(objects,false).filter(h=>h.face.normal.clone().transformDirection(h.object.matrixWorld).y>.65)
        .map(h=>({y:h.point.y,face:h.faceIndex,surface:h.object.geometry.attributes.surface?.getX(h.face.a)}))
      const triangles=hits(x,z,true)
      if(!actual.length||!triangles.length||Math.abs(actual[0].y-triangles[0].y)>.00001)
        throw Error('Mesh cross-check failed '+JSON.stringify({x,z,actual,triangles}))
      probe.push({x,z,actual,triangles})
    }
  }
  const feet={FootL:[],FootR:[]}
  avatar.model.traverse(o=>{
    if(!o.isSkinnedMesh)return
    const {position,skinIndex}=o.geometry.attributes
    for(let i=0;i<position.count;i++){
      const side=o.skeleton.bones[skinIndex.getX(i)].name
      if(feet[side]&&position.getY(i)<.045)feet[side].push([o,i])
    }
  })
  function clearance(vertices){
    const q=V()
    let min=Infinity,point
    for(const [o,i] of vertices){
      o.getVertexPosition(i,q).applyMatrix4(o.matrixWorld)
      const h=hits(q.x,q.z)[0]
      if(h&&q.y-h.y<min){
        min=q.y-h.y
        point={x:q.x,y:q.y,z:q.z,local:uv(q.x,q.z),kind:h.kind,surface:h.surface,top:h.y,face:h.face}
      }
    }
    if(!Number.isFinite(min))throw Error('Missing shoe or support')
    return {min,point}
  }
  const frames=[],images={}
  let steps=[]
  function record(){
    avatar.group.updateMatrixWorld(true)
    const [side,depth]=uv(p.x,p.z),surfaces=hits(p.x,p.z),top=surfaces[0]
    const active=rooms.active,left=clearance(feet.FootL),right=clearance(feet.FootR)
    const row={frame:frames.length,x:p.x,z:p.z,side,depth,y:p.y,dy:p.y-(frames.at(-1)?.y??p.y),
      room:active?active.l.b.ref+'-'+active.level:'outside',grounded:p.grounded,
      physics:phys.height(p.x,p.z),support:top?.y,kind:top?.kind,surface:top?.surface,
      terrain:surfaces.find(q=>q.kind==='terrain')?.y,left:left.min,right:right.min,
      leftPoint:left.point,rightPoint:right.point,
      visible:avatar.group.visible&&avatar.model.visible,phase:p.phase,steps}
    steps=[]
    frames.push(row)
    if(Math.abs(depth)<.42){
      walk.render()
      if(fps===30||!control&&(Math.abs(depth)<.20||fps===60&&reverse)){
        const camera=chase.camera,save=camera.clone(),canvas=walk.renderer.domElement
        const capture=tag=>images[row.frame+'-'+tag]=canvas.toDataURL('image/jpeg',.95)
        if(fps===30&&!control)capture('play')
        const [cx,cz]=world([side<-.1?.64:.79,.48]),[tx,tz]=world([side,depth+.035])
        camera.position.set(cx,base+.22,cz)
        camera.lookAt(tx,base+.225,tz)
        camera.fov=59;camera.updateProjectionMatrix()
        walk.render();capture('side')
        camera.copy(save)
      }
    }
  }
  const original=life.step
  life.step=function(...args){
    original.apply(this,args)
    steps.push({x:p.x,z:p.z,y:p.y,room:rooms.active?.l.b.ref??'outside',grounded:p.grounded})
    if(control)rooms.scan(p)
  }
  try{
    record()
    controls.keys.add('KeyW')
    for(const [gx,gz] of points.slice(1)){
      for(let i=0;i<fps*3;i++){
        const distance=Math.hypot(p.x-gx,p.z-gz)
        if(distance<.045)break
        chase.yaw=Math.atan2(p.x-gx,p.z-gz)
        if(path!=='walk'&&distance>1.05)controls.keys.add('ShiftLeft')
        else controls.keys.delete('ShiftLeft')
        walk.update(1/fps)
        record()
      }
      if(Math.hypot(p.x-gx,p.z-gz)>.068)throw Error('Missed goal '+JSON.stringify([gx,gz,frames.at(-1)]))
    }
  }finally{
    life.step=original
    controls.clear()
  }
  return {frames,images,probe}
}

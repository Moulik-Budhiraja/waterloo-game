import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {load} from '../../wishlist.mjs'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
if(!process.argv[2])throw Error('Pass a scratch directory outside source')
const out=resolve(process.argv[2])
const items=load().filter(x=>x.deps.includes('academic-corridor-kit'))
const consumers=items.map(x=>x.id)
const kinds=Object.fromEntries(Object.entries(Object.groupBy(items,x=>x.kind)).map(([k,a])=>[k,a.length]))
console.log(kinds)
const result={consumers,kinds,setup:null,views:{}}
await withGame(out,async root=>{
  const s=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let b
  try{
    const url=(await once(s.stdout,'data'))[0].toString().trim().split(' ').pop()+'?qa'
    b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    console.log(s.pid,url)
    const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    const now=Date.parse('2026-10-06T17:00:00Z')
    await p.clock.setFixedTime(now)
    await p.route('**/conditions',r=>r.fulfill({json:{clock:now,report:null,stale:false}}))
    await p.addInitScript(()=>{let s=37;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)})
    await p.goto(url,{timeout:90000})
    await p.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    result.setup=await p.evaluate(async()=>{
    const w=walk,l=w.plan.layouts.find(l=>l.b.ref==='LIB')
    w.freeze();w.waterloo.set({sky:'Clear',minute:780});await w.go(...l.origin,l.yaw,.13)
    const r=w.rooms.load(l,2);w.rooms.enter(r);await r.ready
    await document.fonts.ready
    while(w.terrain.pending.size)await Promise.all(w.terrain.pending.values())
    const [x,z]=r.world(0,3.2)
    w.p.teleport(x,r.y,z,r.yaw);w.chase.distance=2.7;w.chase.place(r.yaw,.17);w.update(0,true);w.render()
    window.originalCamera=w.chase.camera.clone()
    return {origin:r.origin,yaw:r.yaw,y:r.y,chairs:r.group.getObjectByName("seat-tub").count,tables:r.group.getObjectByName("table-lounge").count,weather:w.waterloo.value,level:r.level}
    })
    // Check the real room and the size of a temporary review layout with copies
    // of its current chair. These are baseline measurements, not kit exports.
    for(const view of ['player','wide','single','grid','far','flight','restored']){
     const {image,...data}=await p.evaluate(view=>{
      const w=walk,r=w.rooms.active,cam=w.chase.camera
      cam.copy(window.originalCamera)
      function aim(x,y,z,h){
       const [a,b]=r.world(x,z),[u,v]=r.world(0,0)
       cam.position.set(a,r.y+y,b);cam.lookAt(u,r.y+h,v)
       cam.fov=56;cam.updateProjectionMatrix()
      }
      let n=0,delta
      if(view==='wide')aim(0,2.1,9.5,1.1)
      if(['single','grid','far','flight'].includes(view)){
       const stage=new w.scene.constructor(),group=new r.group.constructor()
       stage.add(group);group.rotation.y=r.yaw;group.position.set(r.origin[0],r.y,r.origin[1])
       const single=view!=='grid'
       n=single?1:78
       if(view==='grid')aim(0,24,27,0)
       if(view==='far')aim(0,1.6,60,1)
       if(view==='flight')aim(0,208,120,1)
       const mesh=r.group.getObjectByName('seat-tub')
       const draw=()=>{w.lens.draw(w.renderer,stage,cam);const {calls,triangles}=w.info();return {calls,triangles}}
       const empty=draw()
       for(let i=0;i<n;i++){
        let c=mesh.clone();c.count=1;c.castShadow=false
        c.setMatrixAt(0,new cam.matrix.constructor().makeTranslation(single?1.3:(i%13-6)*2.4,0,single?0:(2.5-Math.floor(i/13))*3.6))
        c.computeBoundingSphere();group.add(c)
       }
       const filled=draw()
       delta={empty,filled,calls:filled.calls-empty.calls,triangles:filled.triangles-empty.triangles}
       for(const c of group.children)c.dispose()
      }else w.render()
      const {x,y,z,blocked,wet,inside,calls,triangles}=w.info()
      return {x,y,z,blocked,wet,inside,calls,triangles,n,delta,eye:cam.position.toArray(),fov:cam.fov,image:w.renderer.domElement.toDataURL('image/jpeg',.95)}
     },view)
     result.views[view]=data
     console.log(view,data.calls,data.triangles,data.delta??'')
     writeFileSync(resolve(out,view+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
    }
    assert.deepEqual(errors,[])
    assert.equal(result.setup.level,2)
    assert.equal(result.setup.weather.minute,780)
    assert.equal(result.setup.weather.sky,'Clear')
    assert.deepEqual([result.setup.chairs,result.setup.tables],[20,6])
    for(const v of Object.values(result.views)){
     assert.equal(v.inside,'Dana Porter Library')
     assert.ok(!v.wet&&!v.blocked)
     if(v.n){
      assert.equal(v.delta.calls,v.n)
      assert.equal(v.delta.triangles,v.n*result.views.single.delta.triangles)
     }
    }
    assert.deepEqual(result.views.player.eye,result.views.restored.eye)
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify(result,null,2)+'\n')
  }finally{try{await b?.close()}finally{s.kill()}}
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,DirectionalLight,Frustum,Group,Matrix4,MeshLambertMaterial,PerspectiveCamera,Scene,Vector3} from 'three'
import {Bounds} from '../src/physics.ts'
import {PropBatch} from '../src/things/street-prop-instancing/batch.ts'
import {StreetProps} from '../src/things/street-prop-instancing/index.ts'
import {bin,Bins} from '../src/things/street-prop-instancing/bins.ts'
import {capacity,segments,Slots} from '../src/things/street-prop-instancing/slots.ts'
import {families} from '../src/things/street-prop-instancing/families.ts'
import {hydrantShape,solid} from '../src/things/street-prop-instancing/shape.ts'
import {isolated,steps,variation} from '../src/things/street-prop-instancing/fixtures.ts'
import {bucket} from '../src/things/material-library/catalog.ts'
import {ownRows,shadowInstances} from '../src/things/level-of-detail/instances.ts'
import {decode} from '../tools/things/street-prop-instancing/decode.mjs'

const slope={at:(x,z)=>.03*x-.02*z}
function start(t,ground=slope){
  const batch=new PropBatch({material:()=>new MeshLambertMaterial()}),outdoor=new Bounds()
  const service=new StreetProps({world:'waterloo',ground,outdoor,batch})
  const remove=families.map(f=>service.registerFamily(f))
  t.after(()=>service.dispose())
  const notices=[]
  service.observe(n=>notices.push(n))
  return {batch,outdoor,service,notices,remove,
    walls:()=>new Set([...outdoor.grid.cells.values()].flat()).size,
    mesh:name=>batch.group.children.find(m=>m.name===name)}
}
const row=(id,x,z,family='hydrant',more={})=>({id,owner:'street-plan',family,revision:0,level:0,p:[x,slope.at(x,z),z],yaw:.4,...more})
const live=(service,...rows)=>{const b=service.stageRows({},rows);b.publish();service.flush();return b}
// Stand in for the renderer, which reports each upload when it is done.
function upload({group}){
  for(const m of group.children)for(const a of [m.instanceMatrix,...Object.values(m.geometry.attributes)])
    if(a.version!==a.sent&&'onUploadCallback' in a){a.sent=a.version;a.clearUpdateRanges();a.onUploadCallback()}
}

test('positions fall into half-open pages and 32 m bins',()=>{
  assert.deepEqual([-256.001,-256,-.001,0,255.999,256].map(v=>bin(v).page),[-2,-1,-1,0,0,1])
  assert.deepEqual([0,31.999,32,255.999].map(v=>bin(v).cell),[0,0,1,7])
  assert.deepEqual(bin(256),{page:1,cell:0})
  for(const v of [NaN,Infinity,-Infinity,1e300])assert.throws(()=>bin(v),RangeError)
  const bins=new Bins(),box=(x,z,r)=>({box:new Box3(new Vector3(x-r,0,z-r),new Vector3(x+r,1,z+r))})
  const corner=box(1280,512,.5),far=box(1400,512,.5),off=bins.add(corner)
  bins.add(far)
  for(const q of [[1270,500,1279.6,511.6],[1280.4,500,1290,511.6],[1270,512.4,1279.6,520],[1280.4,512.4,1290,520]])
    assert.deepEqual([...bins.query(q)],[corner])
  assert.deepEqual([...bins.query([1270,500,1279.4,511.4])],[])
  off();assert.deepEqual([...bins.query([1270,500,1290,520])],[])
  assert.equal(bins.size,2)
})

test('storage grows by 256 copies and splits after 4,096',()=>{
  const counts=[0,1,256,257,4096,4097]
  assert.deepEqual(counts.map(capacity),[0,256,256,512,4096,4352])
  assert.deepEqual(counts.map(segments),[0,1,1,1,1,2])
  const slots=new Slots()
  for(const id of 'abcd')slots.add(id)
  const b=slots.handle(1),d=slots.handle(3)
  assert.equal(slots.remove('b'),1)
  assert.deepEqual(slots.ids,['a','d','c'])
  assert.equal(slots.find('d'),1)
  for(const stale of [b,d])assert.equal(slots.resolve(stale),undefined)
  assert.equal(slots.resolve(slots.handle(1)),'d')
  assert.equal(slots.remove('c'),undefined)
  slots.add('e')
  assert.equal(slots.resolve(slots.handle(2)),'e')
  assert.throws(()=>slots.remove('b'),/Unknown/)
})

test('one draw splits at every multiple of 4,096 and keeps each copy',t=>{
  const {batch,service,mesh}=start(t)
  const rows=Array.from({length:4097},(_,i)=>row('q'+i,8*(i%64),12*Math.floor(i/64)))
  const base=live(service,...rows.slice(0,256))
  batch.sync()
  const sizes=()=>batch.report().kinds[0]
  assert.deepEqual([sizes().capacity,sizes().segments],[256,1])
  const next=live(service,rows[256])
  batch.sync();assert.deepEqual([sizes().capacity,sizes().segments],[512,1])
  const rest=live(service,...rows.slice(257))
  batch.sync();assert.deepEqual([sizes().capacity,sizes().segments],[4352,2])
  const meshes=batch.group.children.filter(m=>m.name==='hydrant')
  assert.deepEqual(meshes.map(m=>m.count).sort((a,b)=>a-b),[1,4096])
  const drawn=new Set(meshes.flatMap(m=>Array.from({length:m.count},(_,i)=>m.instanceMatrix.array[16*i+12]+'/'+m.instanceMatrix.array[16*i+14])))
  assert.equal(drawn.size,4097)
  next.dispose();batch.sync()
  assert.deepEqual([sizes().capacity,sizes().segments,sizes().count],[4096,1,4096])
  rest.dispose();base.dispose();batch.sync()
  assert.deepEqual([sizes().capacity,sizes().segments],[0,0])
  assert.equal(mesh('hydrant'),undefined)
  assert.equal(service.stats().draw.texels.used,1+3+1+1)
})

test('four pages share one hydrant until the last of them leaves',t=>{
  const {service,walls,notices}=start(t),shared=row('corner',1280,512),key=service.key('street-plan','corner')
  const pages=['4_1','5_1','4_2','5_2'].map(()=>service.stageRows({},[shared]))
  assert.equal(service.stats().staged,1)
  for(const p of pages)p.publish()
  const counts=[]
  const note=()=>counts.push([service.stats().resident,walls(),service.query([1279,511,1281,513]).length])
  note()
  assert.throws(()=>service.stageRows({},[{...shared,yaw:1}]),/conflict/)
  for(const p of pages.slice(0,3)){p.dispose();p.dispose()}
  note();pages[3].dispose();note()
  assert.deepEqual(counts,[[1,1,1],[1,1,1],[0,0,0]])
  service.flush()
  assert.deepEqual(notices.map(n=>n.event),['ready','removed'])
  assert.deepEqual(notices[0].ids,[key])
})

test('a page that fails to publish leaves nothing behind',t=>{
  const {service,walls,notices,batch}=start(t,{at:(x,z)=>x>400?NaN:0})
  live(service,row('kept',10,10),row('edge',255.9,10))
  batch.sync()
  const before=JSON.stringify([service.ids(),walls(),batch.report().texels.used])
  const bad=service.stageRows({},[row('edge',255.9,10),row('new',300,10),row('lost',500,10,'drain')])
  assert.throws(()=>bad.publish(),/Missing ground/)
  bad.rollback();bad.dispose();service.flush()
  assert.equal(JSON.stringify([service.ids(),walls(),batch.report().texels.used]),before)
  assert.deepEqual(notices.map(n=>n.ids.length+n.event),['1ready','1ready'])
  const controller=new AbortController()
  controller.abort()
  assert.throws(()=>service.stageRows({},[row('late',0,0)],controller.signal),{name:'AbortError'})
  const staged=service.stageRows({},[row('late',0,0)])
  staged.dispose()
  assert.throws(()=>staged.publish(),/Stale/)
  assert.equal(service.stats().staged,0)
})

test('invalid rows are refused before anything changes',t=>{
  const {service,walls}=start(t),good=row('a',0,0)
  const bad=[[good,good],[row('',0,0)],[row('a',NaN,0)],[row('a',1e300,0)],[row('a',0,0,'bench')],
    [{...good,revision:-1}],[{...good,revision:2**53}],[{...good,level:.5}],[{...good,owner:'else'}],
    [{...good,look:{palette:3}}],[{...good,look:{wear:'rusty'}}],[{...good,look:{seed:2**32}}],[{...good,look:{seed:-1}}],
    [{...good,look:{marks:'A'}}],[{...good,look:{tilt:[.001,0]}}],[{...good,look:{tilt:[NaN,0]}}]]
  for(const rows of bad)assert.throws(()=>service.stageRows({},rows))
  assert.deepEqual([service.stats().resident,service.stats().staged,walls()],[0,0,0])
  assert.throws(()=>service.registerFamily(families[0]),/Duplicate/)
})

test('a palette can hold 65,536 colours',t=>{
  const {service,batch}=start(t)
  const many={...families[0],id:'many',palette:new Array(65536).fill(0x123456)}
  service.registerFamily(many)
  live(service,row('last',5,5,'many',{look:{palette:65535,seed:0xffffffff}}))
  batch.sync()
  const drawn=decode(batch.group.children[0],batch.table,0)
  assert.deepEqual([drawn.palette,drawn.seed,drawn.wear],[65535,0xffffffff,0])
  assert.throws(()=>service.stageRows({},[row('over',5,5,'many',{look:{palette:65536}})]),/palette/)
  assert.throws(()=>service.registerFamily({...many,id:'more',palette:new Array(65537).fill(0)}),/Invalid/)
})

// Reproduce the drawn vertices of a copy from its uploaded rows.
function drawn(batch,service,key){
  const {at}=[...batch.group.children].flatMap(mesh=>Array.from({length:mesh.count},(_,i)=>({mesh,i,at:decode(mesh,batch.table,i)})))
    .find(({at})=>at.seed===service.read(key).look.seed&&Math.abs(at.positions[0]-service.read(key).p[0])<1)
  return at
}
test('a hydrant changes its colour, wear, marks and lean without touching another',t=>{
  const {service,batch,walls,outdoor,notices}=start(t)
  service.registerFamily(variation([2,0,-4],.4))
  live(service,isolated(row('posts:955',100,100)),row('beside',101,100),row('grate',102,100,'drain'))
  batch.sync()
  const key=service.key('qa','posts:955'),beside=service.key('street-plan','beside')
  const neighbours=()=>JSON.stringify([service.read(beside),drawn(batch,service,beside)])
  const first=neighbours(),plain=drawn(batch,service,key),colours=[[0x38,0x6e,0x96],[0x45,0x80,0x54],[0xb6,0x28,0x21]]
  notices.length=0
  const linear=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4
  const handles=[]
  steps.forEach((step,i)=>{
    const wear=service.wear(step.seed),result=service.revise(key,i,'step'+i,{...step,wear})
    assert.deepEqual(result,{ok:true,revision:i+1})
    assert.equal(wear,step.wear)
    batch.sync()
    const now=drawn(batch,service,key),g=batch.group.children.find(m=>m.name==='hydrant-variation').geometry
    assert.deepEqual([now.wear,now.palette,!!now.marks],[i,i,i>0])
    handles.push(now.marks)
    for(let v=0;v<g.attributes.position.count;v++)if(g.attributes.propPart.getX(v)===1)for(let k=0;k<3;k++)
      assert.ok(Math.abs(now.colors[3*v+k]-linear(colours[i][k]/255)*g.attributes.propPart.getY(v))<1e-6)
    // The lean turns about the mount, before the yaw.
    const local=new Matrix4().makeRotationX(step.tilt[0]),turn=new Matrix4().makeRotationY(.4)
    const mount=new Vector3(...service.read(key).p),p=g.attributes.position
    for(let v=0;v<p.count;v++){
      const expected=new Vector3().fromBufferAttribute(p,v).applyMatrix4(local).applyMatrix4(turn).add(mount)
      assert.ok(expected.distanceTo(new Vector3().fromArray(now.positions,3*v))<1e-4)
    }
    for(const [name,at] of Object.entries(families[0].sockets.body)){
      const expected=new Vector3(...at).applyMatrix4(local).applyMatrix4(turn).add(mount)
      assert.ok(expected.distanceTo(new Vector3(...service.socket(key,'body',name).position))<1e-9)
    }
    assert.equal(neighbours(),first)
    assert.equal(walls(),2)
  })
  assert.equal(new Set(handles).size,3)
  const state=()=>JSON.stringify([service.read(key),drawn(batch,service,key),walls()]),last=state()
  for(const [patch,reason] of [[{tilt:[.041,0]},'tilt'],[{tilt:[0,-.041]},'tilt'],[{palette:3},'palette'],[{palette:.5},'palette'],
    [{wear:'dirty'},'wear'],[{marks:'C'},'marks'],[{pose:[0,0,0]},'unsupported']])
    assert.deepEqual(service.revise(key,3,'bad',patch),{ok:false,reason})
  assert.deepEqual(service.revise(key,2,'old',{palette:0}),{ok:false,reason:'stale'})
  assert.deepEqual(service.revise(key,1,'step1',{palette:0}),{ok:false,reason:'receipt'})
  assert.deepEqual(service.revise(key,1,'step1',{...steps[1],wear:'used'}),{ok:true,revision:2})
  batch.sync();assert.equal(state(),last)
  assert.deepEqual(notices.map(n=>[n.event,n.revision]),[['changed',1],['changed',2],['changed',3]])
  service.revise(key,3,'restore',{...steps[0],seed:plain.seed,wear:'clean'})
  batch.sync()
  assert.deepEqual(drawn(batch,service,key),plain)
  assert.deepEqual([...new Set([...outdoor.grid.cells.values()].flat())].filter(w=>w.a[0]===100).map(({a,r,base,top})=>({a,r,base,top})),
    [solid(hydrantShape,[100,1,100])].map(({a,r,base,top})=>({a,r,base,top})))
  assert.deepEqual([0,84,99].map(n=>service.wear(n)),['clean','used','worn'])
  assert.deepEqual([19,20,85].map(bucket),['clean','used','worn'])
})

test('listeners hear about a finished change and may ask for another',t=>{
  const {service,notices}=start(t),key=service.key('street-plan','a')
  t.mock.method(console,'error',()=>{})
  const heard=[]
  service.observe(()=>{throw Error('broken listener')})
  const off=service.observe(n=>{
    heard.push([n.event,service.read(key)?.look.palette])
    if(n.event==='ready')assert.deepEqual(service.revise(key,0,'from listener',{palette:2}),{ok:false,reason:'queued'})
  })
  const page=live(service,row('a',0,0))
  assert.deepEqual(heard,[['ready',0],['changed',2]])
  off();page.dispose();service.flush()
  assert.deepEqual(notices.map(n=>n.event),['ready','changed','removed'])
  assert.equal(heard.length,2)
})

function camera(x,y,z,tx,ty,tz){
  const c=new PerspectiveCamera(56,16/9,.052,1250)
  c.position.set(x,y,z);c.lookAt(tx,ty,tz);c.updateMatrixWorld();c.updateProjectionMatrix()
  return c
}
test('each camera gets the copies in its view and a still one uploads nothing',t=>{
  const {service,batch}=start(t)
  const rows=Array.from({length:600},(_,i)=>row('r'+i,-300+25*(i%25),-300+25*Math.floor(i/25),['hydrant','drain','drain-double'][i%3]))
  live(service,...rows)
  const scene=new Scene(),parent=new Group(),eye=camera(0,6,0,40,0,70)
  scene.add(parent);batch.attach(scene,parent,eye)
  const renderer={shadowMap:{enabled:false}},draw=c=>scene.onBeforeRender(renderer,scene,c)
  const seen=c=>{
    const positions=[]
    for(const m of batch.group.children){
      m.onBeforeRender(renderer,scene,c)
      const a=m.geometry.attributes.instanceMatrix??m.instanceMatrix
      for(let i=0;i<m.count;i++)positions.push(m.name+a.array[16*i+12]+'/'+a.array[16*i+14])
      m.onAfterRender()
      assert.equal(m.geometry.attributes.instanceMatrix,undefined)
    }
    return positions.sort()
  }
  const expected=c=>{
    const f=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
    return rows.filter(r=>f.intersectsBox(service['live'].get(service.key(r.owner,r.id)).box)).map(r=>r.family+Math.fround(r.p[0])+'/'+Math.fround(r.p[2])).sort()
  }
  draw(eye)
  // Draw everything until the chosen rows have reached the graphics card.
  assert.equal(seen(eye).length,600)
  upload(batch)
  assert.deepEqual(seen(eye),expected(eye))
  assert.ok(seen(eye).length>20&&seen(eye).length<300)
  // The sun shafts draw the player's list again without Three's hooks.
  const again=batch.group.children.reduce((n,m)=>{
    const restore=ownRows.get(m)(eye),{count}=m
    restore();assert.equal(m.count,200)
    return n+count
  },0)
  assert.equal(again,expected(eye).length)
  const bytes=batch.report().uploadedBytes
  for(let i=0;i<5;i++){draw(eye);upload(batch)}
  assert.equal(batch.report().uploadedBytes,bytes)
  const mirror=camera(0,6,0,-40,0,-70)
  draw(mirror);upload(batch)
  assert.deepEqual(seen(mirror),expected(mirror))
  assert.deepEqual(seen(eye),expected(eye))
  // A camera nobody prepared, or one that moved since, draws everything.
  assert.equal(seen(camera(0,6,0,-40,0,-70)).length,600)
  eye.rotation.y+=1;eye.updateMatrixWorld()
  assert.equal(seen(eye).length,600)
  draw(eye);upload(batch)
  assert.deepEqual(seen(eye),expected(eye))
  const one=live(service,row('extra',10,40))
  assert.equal(seen(eye).length,600)
  draw(eye);upload(batch)
  assert.equal(seen(eye).length,expected(eye).length+1)
  one.dispose()
})

test('each shadow pass draws only what can cast into it',t=>{
  const {service,batch}=start(t),scene=new Scene(),parent=new Group(),eye=camera(0,6,0,40,0,70)
  live(service,...Array.from({length:600},(_,i)=>row('r'+i,-300+25*(i%25),-300+25*Math.floor(i/25))))
  const light=(x,z,r)=>{
    const l=new DirectionalLight()
    Object.assign(l.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.5,far:245})
    l.shadow.camera.updateProjectionMatrix()
    l.position.set(x+40,90,z+30);l.target.position.set(x,0,z);l.castShadow=true
    l.updateMatrixWorld();l.target.updateMatrixWorld()
    return l
  }
  const sun=light(0,0,42),column=light(-200,150,34),renderer={shadowMap:{enabled:true}}
  scene.add(parent,sun);batch.attach(scene,parent,eye)
  const [mesh]=batch.group.children,cast=({shadow})=>{
    mesh.onBeforeShadow(renderer,mesh,eye,shadow.camera)
    const a=mesh.geometry.attributes.instanceMatrix??mesh.instanceMatrix
    const at=Array.from({length:mesh.count},(_,i)=>a.array[16*i+12]+'/'+a.array[16*i+14]).sort()
    mesh.onAfterShadow()
    return at
  }
  const inside=({shadow:{camera:c}})=>{
    const f=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
    return service.ids().map(k=>service['live'].get(k)).filter(r=>f.intersectsBox(r.box)).map(r=>r.row.p[0]+'/'+r.row.p[2]).sort()
  }
  scene.onBeforeRender(renderer,scene,eye);upload(batch)
  assert.deepEqual(cast(sun),inside(sun))
  let seen
  // The sun shafts cast from their own light, after the player's picture.
  shadowInstances(renderer,scene,column,()=>{upload(batch);seen=cast(column)})
  assert.deepEqual(seen,inside(column))
  assert.ok(seen.length>2&&seen.length<40)
  assert.deepEqual(cast(sun),inside(sun))
})

test('a page is ready for the baked light before the first picture',t=>{
  const {service,batch,mesh}=start(t),scene=new Scene(),parent=new Group(),eye=camera(0,6,0,40,0,70)
  const a=live(service,row('a',0,0))
  batch.attach(scene,parent,eye)
  assert.equal(mesh('hydrant').instanceMatrix.array[12],0)
  a.dispose();live(service,row('b',50,0),row('c',60,0))
  batch.attach(scene,parent,eye)
  assert.equal(mesh('hydrant').count,2)
  assert.deepEqual([0,1].map(i=>mesh('hydrant').instanceMatrix.array[16*i+12]),[50,60])
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {Motors} from '../src/motors.ts'
import {carriedBy,reflectedPeople,reflectedProps,streetReaders} from '../src/vehicle-reflections.ts'
import {Bone,BoxGeometry,CubeCamera,PerspectiveCamera,Group,Mesh,Scene,SkinnedMesh,Vector3,WebGLCoordinateSystem,WebGLCubeRenderTarget} from 'three'

function street(){
  const scene={},renderer={shadowMap:{autoUpdate:true}}
  const captures=[]
  const motors=Object.assign(Object.create(Motors.prototype),{
    group:{visible:true},moved:true,reflected:'',sky:{position:{},update(r,s){
      assert.equal(r,renderer)
      assert.equal(s,scene)
      assert.equal(motors.group.visible,false)
      assert.equal(renderer.shadowMap.autoUpdate,false)
      captures.push(air.reflectionKey)
    }}
  })
  const air={reflectionPass(origin,run){assert.equal(origin,motors.sky.position);run()}}
  function draw(instant,overrides={}){
    const a=instant*7.3e-8
    const sky=air.vehicleSky={instant,state:'clear',cloud:.4,visibility:4000,sun:[Math.sin(a),Math.cos(a),0],
      moon:[Math.cos(a),0,Math.sin(a)],phase:.5+a/100,...overrides}
    air.reflectionKey=[sky.state,sky.cloud,sky.visibility,...sky.sun,...sky.moon,sky.phase].join('/')
    motors.reflect(renderer,scene,air)
    assert.equal(motors.group.visible,true)
    assert.equal(renderer.shadowMap.autoUpdate,true)
    return captures.length
  }
  return {draw,motors,air,captures}
}

test('normal clock drift reuses all six faces against the last complete capture',()=>{
  const {draw,captures}=street()
  for(let frame=0;frame<600;frame++)draw(frame*1000/60)
  assert.equal(captures.length,10)
  assert.equal(draw(10000),11)
  assert.equal(draw(10000),11)
  assert.equal(draw(10001),11)
  assert.equal(draw(9999),12)
  assert.equal(draw(900000),13)
})

test('movement, weather, provider changes, flash and a jump in either orbit refresh immediately',()=>{
  const {draw,motors}=street()
  assert.equal(draw(0),1)
  assert.equal(draw(10),1)
  motors.moved=true
  assert.equal(draw(10),2)
  let n=2
  for(const state of ['rain','cloud','layer','flash','recovery'])assert.equal(draw(10,{state}),++n)
  for(const change of [{sun:[1,0,0]},{moon:[0,0,1]},{phase:.7}]){
    assert.equal(draw(20),++n)
    assert.equal(draw(21,change),++n)
  }
})

test('a weather front accumulates drift from the captured sky and a paused edit is immediate',()=>{
  const {draw}=street()
  assert.equal(draw(0),1)
  for(let i=1;i<20;i++)assert.equal(draw(i*30,{cloud:.4+i*.000009,visibility:4000+i*.05}),1)
  assert.equal(draw(600,{cloud:.40018,visibility:4001.1}),2)
  assert.equal(draw(610,{cloud:.40039,visibility:4001.1}),3)
  assert.equal(draw(610,{cloud:.4004,visibility:4001.1}),4)
  assert.equal(draw(620,{cloud:.4004,visibility:2000}),5)
  assert.equal(draw(630,{cloud:.4004,visibility:2000.6}),6)
  assert.equal(draw(640,{cloud:1,visibility:2000.6}),7)
})

test('a failed reflection restores the scene and retries the next draw',()=>{
  const {draw,motors}=street()
  draw(0)
  const update=motors.sky.update
  motors.sky.update=()=>{throw Error('interrupted')}
  assert.throws(()=>draw(1160),/interrupted/)
  assert.equal(motors.group.visible,true)
  motors.sky.update=update
  assert.equal(draw(1161),2)
  assert.equal(draw(1162),2)
})

function crossing(side=256,vehicles=[],riding=false,prepare){
  const scene=new Scene(),root=new Group(),group=new Group(),model=prepare?new SkinnedMesh():new Group(),head=new Bone(),hand=new Bone()
  root.add(group);group.add(model);model.add(head,hand);scene.add(root)
  head.position.y=1.8;hand.position.set(.35,1,0)
  group.position.set(0,0,-6)
  const person={group,model,bones:{Head:head,HandL:hand}}
  const cube=new CubeCamera(1.3,330,new WebGLCubeRenderTarget(side))
  cube.position.y=1.5
  for(const vehicle of vehicles)scene.add(vehicle)
  const people=reflectedPeople(cube,scene,new Set([new WeakRef(person)]),vehicles,()=>riding?person:undefined,prepare)
  const motors=Object.assign(Object.create(Motors.prototype),{group:new Group(),sky:cube,moved:true})
  const before={},target=cube.renderTarget
  let out=before,face=4,level=2,passes=[],foreign=0
  const renderer={
    coordinateSystem:WebGLCoordinateSystem,xr:{enabled:true},shadowMap:{autoUpdate:true},
    getRenderTarget:()=>out,getActiveCubeFace:()=>face,getActiveMipmapLevel:()=>level,
    setRenderTarget(t,f=0,l=0){out=t;face=f;level=l},
    render(s,cam){
      assert.equal(s,scene);assert.equal(out,target);assert.equal(cube.children[face],cam)
      assert(!renderer.xr.enabled&&!renderer.shadowMap.autoUpdate&&!motors.group.visible)
      if(target.scissorTest){
        assert(target.viewport.equals(target.scissor))
        assert(target.viewport.z>0&&target.viewport.w>0)
        assert(target.viewport.x>=0&&target.viewport.x+target.viewport.z<=side)
        assert(target.viewport.y>=0&&target.viewport.y+target.viewport.w<=side)
        // The cropped image must still land at the original texel.
        const point=new Vector3(.2,1.6,-5)
        const a=point.clone().project(cam),{x,y,z,w}=target.viewport
        const q=cam.clone()
        q.matrixWorldInverse.copy(cam.matrixWorldInverse);q.updateProjectionMatrix()
        const b=point.project(q)
        assert(Math.abs(x+(a.x+1)*z/2-(b.x+1)*side/2)<1e-9)
        assert(Math.abs(y+(a.y+1)*w/2-(b.y+1)*side/2)<1e-9)
        if(renderer.fail)throw Error('interrupted')
      }
      passes.push(face)
    }
  }
  function draw(instant=0){
    passes=[]
    const air={reflectionKey:String(instant),vehicleSky:{instant,state:'steady',cloud:.3,
      visibility:3000,sun:[0,1,0],moon:[0,-1,0],phase:.5}}
    try{
      motors.reflect(renderer,scene,air,fn=>{foreign++;fn()},people)
    }finally{
      assert(out===before&&face===4&&level===2)
      assert(!target.scissorTest&&renderer.xr.enabled&&renderer.shadowMap.autoUpdate&&motors.group.visible)
      assert.deepEqual(target.viewport.toArray(),[0,0,side,side])
      assert.deepEqual(target.scissor.toArray(),[0,0,side,side])
    }
    return passes
  }
  return {person,scene,root,group,model,hand,renderer,draw,cube,full:()=>foreign}
}
test('nearby people refresh their old and new faces, even when the clock is stopped',()=>{
  const {draw,root,group,hand,scene,full}=crossing()
  assert.equal(draw().length,6)
  assert.deepEqual(draw(),[])
  hand.position.x+=.002
  assert.deepEqual(draw(),[])
  hand.position.x+=.018
  assert.deepEqual(draw(),[5])
  group.position.x=6
  assert.deepEqual(draw(),[0,5])
  group.position.z=0
  assert.deepEqual(draw(),[0,5])
  root.visible=false
  assert.deepEqual(draw(),[0])
  assert.deepEqual(draw(),[])
  root.visible=true
  assert.deepEqual(draw(),[0])
  scene.remove(root)
  assert.deepEqual(draw(),[0])
  assert.deepEqual(draw(),[])
  assert.equal(full(),1)
})
test('cube faces share one scene transform pass, including cropped views and error recovery',()=>{
  const {scene,renderer,group,draw}=crossing()
  const sign=new Group(),before=scene.updateMatrixWorld,render=renderer.render
  scene.add(sign)
  let updates=0
  scene.updateMatrixWorld=function(force){updates++;before.call(this,force)}
  renderer.render=function(...args){
    assert.equal(scene.matrixWorldAutoUpdate,false)
    assert.equal(sign.matrixWorld.elements[12],sign.position.x)
    return render.apply(this,args)
  }
  sign.position.x=2
  assert.equal(draw().length,6)
  assert.equal(updates,1)
  assert.ok(scene.matrixWorldAutoUpdate)
  assert.deepEqual(draw(),[])
  assert.equal(updates,1)
  group.position.x=6
  sign.position.x=3
  assert.deepEqual(draw(),[0,5])
  assert.equal(updates,2)
  assert.ok(scene.matrixWorldAutoUpdate)
  renderer.fail=true
  group.position.z=0
  assert.throws(()=>draw(),/interrupted/)
  assert.equal(updates,3)
  assert.ok(scene.matrixWorldAutoUpdate)
  renderer.fail=false
  scene.matrixWorldAutoUpdate=false
  assert.equal(draw().length,6)
  assert.equal(updates,3)
  assert.equal(scene.matrixWorldAutoUpdate,false)
})
test('partial motion does not delay the next complete sky or advance distant actors',()=>{
  const {draw,group,full}=crossing(128)
  assert.equal(draw().length,6)
  for(let i=1;i<10;++i){
    group.position.z-=.1
    assert.deepEqual(draw(i*100),[5])
  }
  assert.equal(draw(1000).length,6)
  group.position.z=-60
  assert.deepEqual(draw(1010),[5])
  group.position.z=-55
  assert.deepEqual(draw(1020),[])
  assert.equal(full(),2)
})
test('a failed partial draw restores projection and queues a complete retry',()=>{
  const {draw,cube,hand,renderer}=crossing()
  draw()
  const camera=cube.children[5]
  const a=camera.projectionMatrix.clone(),b=camera.projectionMatrixInverse.clone()
  hand.position.z+=1
  renderer.fail=true
  assert.throws(()=>draw(1),/interrupted/)
  assert(a.equals(camera.projectionMatrix)&&b.equals(camera.projectionMatrixInverse))
  renderer.fail=false
  assert.equal(draw(2).length,6)
  assert.deepEqual(draw(3),[])
})

test('the phone capture clears the waiting passenger at the edge of the Shops rental bay',()=>{
  const waiting=new Group()
  waiting.add(new Mesh(new BoxGeometry(.6,1.7,.6)))
  waiting.position.set(274.527+1.15-257.45,0,-255.36-.65+246.19)
  const {draw}=crossing(128,[waiting])
  assert.equal(draw().length,6)
  assert.deepEqual(draw(),[])
  waiting.visible=false
  assert.equal(draw().length,6)
  waiting.visible=true
  assert.deepEqual(draw(),[0])
  assert.deepEqual(draw(),[])
})
test('a moving bicycle redraws the helmet through the outer two metres on the phone',()=>{
  const bike=new Group()
  bike.add(new Mesh(new BoxGeometry(.5,.7,1.8)))
  const {group,draw,cube,renderer}=crossing(128,[bike],true)
  group.position.set(277.9-257.45,0,-248.825+246.19)
  bike.position.copy(group.position)
  const render=renderer.render,rects=[]
  renderer.render=function(...args){
    if(cube.renderTarget.scissorTest&&this.getActiveCubeFace()===0)rects.push(cube.renderTarget.viewport.clone())
    render.apply(this,args)
  }
  assert.equal(draw().length,6)
  for(let i=1;i<=49;i++){
    const old=group.position.clone()
    group.position.z-=1.25/60;bike.position.copy(group.position)
    if(i===1){assert.equal(draw(i).length,6);continue}
    rects.length=0
    assert.deepEqual(draw(i),[0])
    assert.equal(rects.length,1)
    const {x,y,z,w}=rects[0]
    for(const p of [old,group.position.clone()]){
      p.y+=1.95
      p.project(cube.children[0])
      assert(x<=(p.x+1)*64&&x+z>=(p.x+1)*64&&y<=(p.y+1)*64&&y+w>=(p.y+1)*64)
    }
  }
  group.position.z=-30;bike.position.copy(group.position)
  assert.deepEqual(draw(50),[0])
  assert.deepEqual(draw(51),[])
})

test('a stationary rider can put on and return a helmet before boarding',()=>{
  const {draw,person}=crossing(128)
  const helmet=new Group()
  helmet.name='PlayerHelmet'
  helmet.visible=false
  person.bones.Head.add(helmet)
  assert.equal(draw().length,6)
  for(const worn of [true,false]){
    assert.deepEqual(draw(),[])
    helmet.visible=worn
    assert.deepEqual(draw(),[5])
  }
})

test('the bag and walker cross the reflection boundary as one silhouette',()=>{
  const {person,scene,group,draw,cube,renderer}=crossing(128)
  const bag=new Mesh(new BoxGeometry(.45,.4,.25))
  reflectedProps.add(bag);carriedBy.set(bag,person)
  scene.add(bag)
  const move=i=>{
    group.position.set(277.9-257.45,0,-248.825+246.19-i*1.25/60)
    bag.position.copy(group.position).add(new Vector3(-.45,.8,-.1))
  }
  const render=renderer.render
  let rect
  renderer.render=function(...args){
    if(cube.renderTarget.scissorTest&&this.getActiveCubeFace()===0)rect=cube.renderTarget.viewport.clone()
    render.apply(this,args)
  }
  move(0)
  assert.equal(draw().length,6)
  for(let i=1;i<=49;++i){
    move(i);rect=undefined
    assert.deepEqual(draw(i),[0])
    const {x,y,z,w}=rect
    for(const point of [group.position.clone(),group.position.clone().add(new Vector3(0,1.9,0)),bag.position.clone()]){
      const p=point.project(cube.children[0])
      assert(x<=(p.x+1)*64&&x+z>=(p.x+1)*64&&y<=(p.y+1)*64&&y+w>=(p.y+1)*64)
    }
  }
  group.position.set(22.55,0,0);bag.position.set(22.1,.8,0)
  assert.deepEqual(draw(50),[0])
  bag.position.z+=.1
  assert.deepEqual(draw(51),[])
  carriedBy.delete(bag)
  assert.deepEqual(draw(52),[0])
})

test('scene-level carried objects update both faces, including release, removal and reuse',()=>{
  const {draw,scene}=crossing(128)
  const bag=new Mesh(new BoxGeometry(.45,.4,.25))
  reflectedProps.add(bag)
  bag.position.set(0,1,-5);scene.add(bag)
  assert.equal(draw().length,6)
  assert.deepEqual(draw(),[])
  bag.position.x+=1.4*.5
  assert.deepEqual(draw(),[5])
  bag.rotation.y=.25
  assert.deepEqual(draw(),[5])
  bag.position.set(5,1,0)
  assert.deepEqual(draw(),[0,5])
  bag.visible=false
  assert.deepEqual(draw(),[0])
  assert.deepEqual(draw(),[])
  bag.visible=true
  assert.deepEqual(draw(),[0])
  scene.remove(bag)
  assert.deepEqual(draw(),[0])
  assert.deepEqual(draw(),[])
})

test('a cycle covers both wheel positions and a boarding guest, including a face crossing',()=>{
  const cycle=new Group(),guest=new Mesh(new BoxGeometry(.5,1,.5))
  guest.visible=false
  cycle.add(new Mesh(new BoxGeometry(2,.5,.5)),guest)
  cycle.position.set(0,1,-6)
  const {draw,renderer,cube,full}=crossing(256,[cycle])
  assert.equal(draw().length,6)
  assert.deepEqual(draw(),[])
  guest.visible=true
  assert.equal(draw().length,6)
  guest.visible=false
  assert.deepEqual(draw(),[5])
  const render=renderer.render
  const rects=[]
  renderer.render=function(...args){rects.push(cube.renderTarget.viewport.clone());render.apply(this,args)}
  cycle.position.x+=.55
  assert.deepEqual(draw(),[5])
  for(const x of [-1,1.55]){
    const p=new Vector3(x,1,-6).project(cube.children[5])
    assert((p.x+1)*128>=rects[0].x&&(p.x+1)*128<=rects[0].x+rects[0].z)
  }
  guest.visible=true
  assert.deepEqual(draw(),[5])
  guest.rotation.y+=.4
  assert.deepEqual(draw(),[5])
  cycle.position.set(6,1,0)
  assert.deepEqual(draw(),[0,5])
  cycle.position.x=70
  assert.deepEqual(draw(),[0])
  cycle.position.x=72
  assert.deepEqual(draw(),[])
  cycle.position.x=6
  assert.deepEqual(draw(),[0])
  cycle.visible=false
  assert.deepEqual(draw(),[0])
  assert.deepEqual(draw(),[])
  assert.equal(full(),2)
})

test('a walker arriving after an empty capture gets a street layer even on a stopped clock',()=>{
  const {draw,renderer,root,cube,hand,full}=crossing()
  const list={transmissive:[],opaque:[],sort(){}}
  let saved=0
  Object.assign(renderer,{sortObjects:true,renderLists:{get:()=>list},initRenderTarget(){saved++}})
  root.visible=false
  assert.equal(draw().length,6)
  assert.deepEqual(draw(),[])
  assert.equal(saved,0)
  root.visible=true
  assert.equal(draw().length,6)
  assert.equal(saved,1)
  hand.position.x+=.3
  assert.deepEqual(draw(),[5])
  assert.equal(full(),2)
  root.visible=false
  assert.deepEqual(draw(),[5])
  root.visible=true
  assert.deepEqual(draw(),[5])
  assert.equal(saved,1)
  cube.renderTarget.dispose()
})

test('moving figures and their bikes reuse the solid depth, preserving material groups and foreground glazing',()=>{
  const bike=new Group(),wheel=new Mesh(new BoxGeometry(.1,.7,.7))
  bike.position.set(0,1,-6)
  bike.add(wheel)
  const prepared=[]
  const {draw,renderer,cube,scene,model,hand,group}=crossing(256,[bike],false,mesh=>prepared.push(mesh))
  const bag=new Mesh(new BoxGeometry(.4,.3,.2))
  reflectedProps.add(bag);scene.add(bag);bag.position.set(.6,1,-6)
  const wall=new Group(),pane=new Group(),finish={},other={},frame={},top={},target=cube.renderTarget
  const records=[],frames=new Map(),bindings={},log=[]
  const item=(object,material,group=null)=>({object,material,group})
  const list={transmissive:[],opaque:[],sort(){}},sort=list.sort
  const gl={
    DRAW_FRAMEBUFFER:1,READ_FRAMEBUFFER:2,COLOR_BUFFER_BIT:4,DEPTH_BUFFER_BIT:8,NEAREST:16,
    bindFramebuffer(mode,fb){bindings[mode]=fb},
    blitFramebuffer(...args){
      assert.deepEqual(args,[0,0,256,256,0,0,256,256,12,16])
      log.push(bindings[1].owner===target?'load':'save')
    }
  }
  const original=renderer.render
  let retired=0
  Object.assign(renderer,{
    autoClear:true,sortObjects:true,getContext:()=>gl,renderLists:{get:()=>list},
    properties:{get:t=>frames.get(t),has:t=>frames.has(t)},initRenderTarget(t){
      if(frames.has(t))return
      frames.set(t,{__webglFramebuffer:Array.from({length:6},(_,i)=>({owner:t,i}))})
      t.addEventListener('dispose',()=>{frames.delete(t);retired++})
    },
    render(s,cam){
      original.call(this,s,cam)
      const face=this.getActiveCubeFace()
      const active=frames.get(target).__webglFramebuffer[face]
      if(!target.scissorTest)bindings[1]=bindings[2]=active
      list.opaque=[item(wall,finish,frame),item(model,model.material),item(bag,other),item(wheel,other),item(wall,finish,top)]
      list.sort()
      for(const {object,material,group} of [...list.opaque,item(pane,other)]){
        if(this.stop&&group===frame)throw Error('interrupted street')
        log.push(group===frame?'frame':group===top?'top':object===model?'person':object===wheel?'wheel':object===bag?'bag':'glass')
        object.onAfterRender(this,s,cam,{},material,group)
      }
      records.push(log.splice(0))
    }
  })
  const set=renderer.setRenderTarget
  renderer.setRenderTarget=(t,f,l)=>{
    set(t,f,l)
    if(t===target)bindings[1]=bindings[2]=frames.get(t).__webglFramebuffer[f]
  }
  renderer.initRenderTarget(target)
  draw()
  assert.equal(records.length,6)
  for(const row of records)assert.deepEqual(row,['frame','wheel','top','save','person','bag','glass'])
  assert.deepEqual(prepared,[])
  hand.position.z+=.2
  draw()
  assert.deepEqual(prepared,[model])
  frames.set(model.material,{})
  assert.deepEqual(records.at(-1),['load','person','bag','glass'])
  bag.position.x=-.1
  draw()
  assert.deepEqual(prepared,[model])
  assert.deepEqual(records.at(-1),['load','person','bag','glass'])
  bike.position.x=group.position.x=.03
  assert.equal(draw().length,6)
  for(const row of records.slice(-6))assert.deepEqual(row,['frame','top','save','person','bag','wheel','glass'])
  assert(!Object.hasOwn(wall,'onAfterRender'))
  bike.position.x=group.position.x=.55
  draw()
  assert.deepEqual(records.at(-1),['load','person','bag','wheel','glass'])
  hand.position.z+=.3
  draw()
  assert.deepEqual(records.at(-1),['load','person','bag','wheel','glass'])
  assert.equal(list.sort,sort)
  assert(renderer.autoClear)
  assert.equal(scene.background,null)
  renderer.stop=true
  assert.throws(()=>draw(1200),/interrupted street/)
  assert(!Object.hasOwn(wall,'onAfterRender'))
  assert.equal(list.sort,sort)
  renderer.stop=false
  list.transmissive.push(item(pane,other))
  draw(1201)
  assert.deepEqual(records.at(-1),['frame','person','bag','wheel','top','glass'])
  hand.position.x+=.4
  draw(1202)
  assert.deepEqual(records.at(-1),['frame','person','bag','wheel','top','glass'])
  target.dispose()
  assert.equal(retired,2)
})

test('water and bronze still need the street cube when cars have local lighting',()=>{
  const camera=new PerspectiveCamera(90,1,.1,40),pivot=new Group()
  pivot.add(camera)
  const statue=new Group(),bronze=new Mesh(new BoxGeometry(1,1,1)),lake=new Mesh(new BoxGeometry(2,.01,2))
  statue.add(bronze)
  statue.position.set(0,0,9)
  lake.position.set(0,0,-9)
  const reads=streetReaders(statue,lake)
  assert.equal(reads(camera,true),true)
  assert.equal(reads(camera,false),false)
  assert.equal(streetReaders(statue)(camera,true),false)
  pivot.rotation.y=Math.PI
  assert.equal(reads(camera,false),true)
  bronze.position.x=10
  // The centre has left the frame, but the edge can still be visible.
  assert.equal(reads(camera,false),true)
  bronze.position.x=12
  assert.equal(reads(camera,true),false)
  bronze.frustumCulled=false
  assert.equal(reads(camera,false),true)
})

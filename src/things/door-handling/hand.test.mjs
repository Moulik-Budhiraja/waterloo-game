import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {Group,Matrix4,PerspectiveCamera,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Person} from '../../people.ts'
import {Bounds,Physics,Walker} from '../../physics.ts'
import {control,installDoorControl,landing} from '../../eng-earth-door.ts'
import {choose,follow,reachLayer} from './hand.ts'
import {rate} from './hinge.ts'
import {fixture} from './district-fixture.mjs'
import {contacts} from '../exterior-door-family/contact.ts'
import {storefrontCuts} from '../exterior-door-family/storefront.ts'
import {Mechanism} from '../exterior-door-family/mechanism.ts'
import {Bodies} from '../exterior-door-family/bodies.ts'
import {fit,point} from '../exterior-door-family/fit.ts'
import {clear} from '../interaction-arbitration/geometry.ts'

async function student(){
  const original=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{
    const bytes=readFileSync('public/assets/student.glb')
    const model=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
    const actor=new Person(model.scene)
    actor.body=await actor.bindings.bindBody('student',1,actor.model,37,new AbortController().signal)
    return actor
  }finally{globalThis.document=original}
}
test('EIT landing: tapping Press seats the student’s palm on the Domtar control and starts both leaves',async t=>{
  const {where,plan,labels}=await import('../../../tests/world.mjs')
  const {SimulatedRooms}=await import('../../../tests/routes.mjs')
  const physics=new Physics(plan),rooms=new SimulatedRooms(physics,labels),room=rooms.load(where('EIT'),1)
  rooms.enter(room)
  const actor=await student(),bytes=readFileSync('public/assets/door-control.glb')
  const asset=await new GLTFLoader().parseAsync(new Uint8Array(bytes).buffer,'')
  const load=t.mock.method(GLTFLoader.prototype,'loadAsync',async()=>asset)
  await installDoorControl(new Group().add(room.group))
  load.mock.restore()
  const {ctx,world,solver,events,close}=fixture({},undefined,undefined,room.barriers)
  t.after(close)
  const p=new Walker(),[x,z]=room.world(control.x-.19,control.z+control.projection+.35)
  p.teleport(x,physics.height(x,z),z,room.yaw)
  assert.ok(Math.abs(p.y-room.y-landing)<.03)
  assert.equal(physics.blocked(x,p.y+.14,z,.299,1.56),false)
  physics.bodies=solver
  Object.assign(ctx,{player:p,avatar:actor,physics,rooms})
  const get=ctx.get
  ctx.get=id=>id==='inventory-and-ownership'?{held:()=>[]}:get(id)
  const pose=()=>{actor.pose(p,(x,z)=>physics.height(x,z));actor.group.updateWorldMatrix(true,true)}
  pose();world.prepare(0,p.heading)
  const [u,v]=room.world(control.x,control.z+control.projection),camera=new PerspectiveCamera(55,16/9,.02,20)
  camera.position.set(x,p.y+1.6,z);camera.lookAt(u,room.y+control.y,v);camera.updateMatrixWorld()
  const resolver=ctx.get('interaction-arbitration')
  const view={actor:'player',layer:room.l.b.name,feet:{x,y:p.y,z},yaw:p.heading,width:960,height:540,fov:55,
    lens:camera.position,ray:camera.getWorldDirection(new Vector3()),matrix:camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).elements,
    clear:(a,b)=>!solver.ray([a.x,a.y,a.z],[b.x,b.y,b.z],{sensors:false}).length}
  assert.equal(resolver.present(view).interact?.kind,'plate')
  for(const down of [true,false])resolver.input({slot:'interact',device:'keyboard',control:'KeyE',down})
  const frame=()=>{
    p.elapsed+=1/60
    world.prepare(1/60,p.heading);resolver.advance(p.elapsed);solver.advance(1/60);pose();world.update()
  }
  for(let i=0;i<17;i++)frame()
  assert.ok(!events.some(e=>e.event==='commit'))
  frame()
  assert.equal(events.find(e=>e.event==='contact')?.status,'fit')
  assert.ok(Math.abs(world.plate.depth-control.travel)<1e-9)
  for(let i=0;i<15;i++)frame()
  assert.deepEqual(events.filter(e=>e.event==='commit').map(e=>e.part),['plate'])
  assert.equal(world.leaves.length,2)
  assert.ok(world.leaves.every(l=>l.q>0))
})

// A shop door in a wall. The wall strips are the ones Physics lays either
// side of an opening, 105 mm in radius and ending at its edges.
async function shop(width,extra=()=>{},x=width<1.5?width/2-.35:0,height=2.3,handoff=false){
  const walls=new Bounds()
  for(const s of [-1,1])walls.line([s*width/2,0],[s*3,0],.105,-1,5)
  extra(walls)
  const f=fixture({width,height,single:width<1.5},undefined,undefined,walls),actor=await student()
  const p=Object.assign(new Walker(),{x,y:0,z:.7,heading:0,elapsed:1,grounded:true})
  f.ctx.player=p;f.ctx.avatar=actor
  const get=f.ctx.get
  f.ctx.get=id=>id==='inventory-and-ownership'?{held:()=>[]}:get(id)
  if(handoff)f.layout.b.shop='Test shop'
  f.enter()
  const pose=()=>{actor.pose(p,()=>p.y);actor.group.updateWorldMatrix(true,true)}
  pose()
  const leaves=f.world.audit('Waterloo').map(({key})=>f.world.district.find(key))
  const reach=(l,pitch=-.15)=>choose(f.ctx,l,{lens:new Vector3(p.x,1.6,2.5),ray:new Vector3(0,pitch,-1).normalize()})
  // Tap E and run frames as the host does. Movement, then physics, then the hand.
  const tap=(l,frames,each=()=>{},pitch)=>{
    Object.assign(f.ctx.physics,{move:(x,z,y,dx,dz)=>[x+dx,z+dz],roof:()=>9})
    const {choice,aim}=reach(l,pitch),offer=f.world.offer(l,choice,aim),{provider}=f.world
    const handle={serial:1,device:'test',winner:offer,metadata:offer.metadata,signal:new AbortController().signal,report:()=>true}
    assert.equal(provider.begin(handle,offer),'pending')
    provider.release(handle,.05,true)
    for(let i=0;i<frames;i++){
      p.elapsed+=1/60
      f.world.prepare(1/60,0);f.solver.advance(1/60);pose();f.world.update()
      each(i)
    }
  }
  return {...f,p,pose,leaves,reach,tap,walls}
}

async function storefrontPull(blocked,run,{width=1.09,height=2.284,inside=false,beside=.19,from=.436,stride,arm,turn=0,aspect=16/9,walking=false}={}){
  const side=inside?-1:1
  const f=await shop(width,walls=>{
    if(blocked)walls.line([-.51,.65],[-.39,.65],.02,.1,.8)
  },inside||width>1.5?beside:width/2-.125-beside,height,true)
  const {world,item,panel,layout,solver,ctx,p}=f
  item.near=true
  // The leaf in front of the student comes first, then its mate on a pair.
  const cuts=storefrontCuts(layout,item,panel,{source:'test',confidence:'fixture',floor:'ground',ready:true,route:'door'})
    .sort((a,b)=>Math.abs(a.frame.x-p.x)-Math.abs(b.frame.x-p.x))
  const key=cuts[0].legacy.key,sets=cuts.map(cut=>({bank:new Mechanism(fit(cut,new Map()),1)})),{bank}=sets[0]
  const lease=world.bind('shop',1,sets.map(({bank},i)=>({exterior:bank,key:cuts[i].legacy.key})))
  await lease.ready
  for(const s of sets)s.bodies=new Bodies(s.bank,solver,false)
  const get=ctx.get
  ctx.get=id=>id==='door-handling'?world:get(id)
  Object.assign(ctx.physics,{walls:f.walls,move:(x,z,y,dx,dz)=>[x+dx,z+dz],roof:()=>9})
  const events=[],input=contacts(ctx,()=>sets,()=>{})
  world.resolver.subscribe(e=>{if(e.key.startsWith('exterior-door-family/')&&e.event!=='selection')events.push(e.event)})
  const stop=solver.beforeStep((_,tick)=>{for(const {bodies} of sets)bodies.step(tick)})
  const [leaf,mate]=sets.map(s=>s.bank.named('main'))
  sets.forEach(({bank},i)=>{
    bank.changed=()=>cuts[i].legacy.setFraction(bank.named('main').q)
    bank.occupants=()=>[{id:'player',x:p.x,y:p.y,z:p.z,r:.30,h:1.74}]
  })
  // How far the front of the student's hair is from the glass.
  const face=()=>{
    const middle=point(bank.frame,leaf.m,leaf.q,[0,1,0]),out=point(bank.frame,leaf.m,leaf.q,[0,1,side]).sub(middle)
    return ctx.avatar.body.bones.Head.localToWorld(new Vector3(0,.23,-.14)).sub(middle).dot(out)
  }
  try{
    p.z=side*from
    // The floor of a furnished shop is 25 mm above its sill.
    if(inside)Object.assign(p,{y:.025,heading:Math.PI})
    ctx.physics.height=()=>p.y
    if(stride)Object.assign(p,{speed:1.93,moving:1})
    for(let i=stride?14:1;i--;p.elapsed+=1/60){
      if(stride)p.phase=Math.PI*2*(stride-i*1.93/60/1.62)
      f.pose()
    }
    p.speed=p.moving=0
    ctx.controls.input.forward=+walking
    const grip=bank.read(key).sockets.find(s=>s.id===(inside?'grip-in':'grip-out'))
    const camera=new PerspectiveCamera(60,1,.01,10)
    ctx.camera=camera
    camera.position.set(p.x,1.5,side*2.1)
    camera.lookAt(...grip.center)
    if(arm){
      // The view in play: level, over the right shoulder, `arm` metres back,
      // turned `turn` to the left. Upright on a phone it is nearly central.
      const back=arm*Math.cos(.1),shoulder=(arm<1?.15:.42)*(aspect<1?.465:1),yaw=p.heading+turn
      camera.position.set(p.x+Math.sin(yaw)*back+Math.cos(yaw)*shoulder,1.65+arm*.19,
        p.z+Math.cos(yaw)*back-Math.sin(yaw)*shoulder)
      camera.rotation.set(-.1,yaw,0,'YXZ')
      camera.fov=aspect<1?60:55;camera.aspect=aspect;camera.updateProjectionMatrix()
    }
    camera.updateMatrixWorld()
    const resolver=world.resolver
    const {interact}=resolver.present({feet:p,lens:camera.position,layer:'exterior',yaw:p.heading,
      ray:camera.getWorldDirection(new Vector3()),matrix:new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray(),
      fov:camera.fov,width:800*camera.aspect,height:800,clear:(a,b)=>clear(ctx.physics,a,b)})
    assert.equal(interact?.label,inside?'Push':'Pull',(inside?'Inside ':'Outside ')+from+' m from a '+height+' m door')
    for(const down of [true,false])resolver.input({slot:'interact',control:'e',device:'keyboard',down})
    const apart=()=>bank.aperture(key,bank.occupants()[0])
    let free=apart()
    run({p,ctx,bank,leaf,mate,face,events,width,panel,step:seconds=>{
      p.elapsed+=seconds
      solver.advance(seconds);f.pose();input.step(seconds)
      // Up against the closed door, the student may already touch the handle.
      assert(apart()||!free||!leaf.q,'Swing crossed the player')
      free=apart()||free&&!!leaf.q
    }})
  }finally{input.dispose();stop();lease.release();for(const {bank,bodies} of sets){bodies.dispose();bank.dispose()}f.close()}
}

test('the shop pull clears the student and jambs after handoff but stops at a wall in the swing',async()=>{
  for(const blocked of [false,true]){
    await storefrontPull(blocked,({step,events,leaf,panel,p,width})=>{
      for(let i=0;i<60;i++)step(1/60)
      assert.deepEqual(events,['begin','contact','commit','finish'])
      if(blocked){
        assert.match(leaf.blocked,/^walls\//)
        assert(panel.open>0&&panel.open<1)
      }else{
        assert.equal(panel.open,1)
        assert(Math.abs(p.x)<width/2-.395)
      }
    })
  }
})

for(const fps of [30,60,120])for(const cause of ['sidestep','lost footing'])
  test('a furnished shop pull stops backing up after '+cause+' at '+fps+' fps',async()=>{
    await storefrontPull(false,({step,ctx,p,leaf})=>{
      for(let i=0;i<Math.round(.35*fps);i++)step(1/fps)
      assert(leaf.q>0)
      if(cause==='sidestep'){
        ctx.controls.input.right=1
        p.x+=.03
      }else p.grounded=false
      step(1/fps)
      ctx.controls.input.right=0
      p.grounded=true
      const stopped=[p.x,p.z]
      for(let i=0;i<fps/2;i++)step(1/fps)
      assert.deepEqual([p.x,p.z],stopped)
    })
  })

test('a student at a furnished shop door opens it from either side with the first tap',async()=>{
  // Shop doors are 2.14 to 2.30 m high and their hardware scales with them.
  // Walking into one stops the student 0.32 m away. Seen mid-stride, the
  // shoulder is lower than when the hand arrives.
  for(const height of [2.143,2.284])for(const inside of [false,true])
    for(const [from,stride] of [[.32],[.45],[.60],[.50,.25],[.70,.25]])
      await storefrontPull(false,({leaf,face,events,step})=>{
        const where=(inside?'Push':'Pull')+' from '+from+' m on a '+height+' m door'+(stride?' mid-stride: ':': ')
        for(let i=0;i<66;i++){
          step(1/60)
          // The door starts to move as the hand lands, 0.30 s in.
          if(i<18)assert(face()>.02,where+'face '+face().toFixed(3)+' m from the glass')
        }
        assert.equal(leaf.q,1,where+events.join(' '))
      },{height,inside,from,stride})
})
test('a shop door opens for a student who keeps walking into it',async()=>{
  // They cannot step back from the glass, so they reach from where they are.
  for(const height of [2.143,2.284])for(const beside of [0,.19])for(const from of [.32,.60])for(const late of [0,3,9])
    await storefrontPull(false,({p,ctx,leaf,step})=>{
      for(let i=0;i<66;i++){
        if(i===late)ctx.controls.input.forward=1
        if(i>=late&&!leaf.q)p.z=Math.min(-.32,p.z+1.93/60)
        step(1/60)
      }
      assert.equal(leaf.q,1,'Push from '+from+' m, '+beside+' m along a '+height+' m door, walking from frame '+late)
    },{height,inside:true,beside,from,walking:!late})
})
test('on a pair of shop doors the leaf the student faces opens',async()=>{
  // From the usual camera both handles can be out of view, or only one.
  for(const inside of [false,true])for(const [beside,from,arm] of [[.3,.35,4.85],[.4,.45,4.85],[.1,.6,3.35],[.6,.45,1.5]])
    await storefrontPull(false,({leaf,mate,step})=>{
      for(let i=0;i<66;i++)step(1/60)
      assert.deepEqual([leaf.q,mate.q],[1,0],(inside?'Push':'Pull')+' from '+from+' m, '+beside+' m along')
    },{width:1.8,inside,beside:inside?-beside:beside,from,arm})
  // Upright on a phone and turned 34 degrees, the crosshair is on the faced
  // leaf but nearer to the other one's handle. Both handles are in view.
  for(const [beside,from,arm] of [[.15,.35,4.85],[.3,.6,2.7],[.3,.6,4.85]])
    await storefrontPull(false,({leaf,mate,step})=>{
      for(let i=0;i<66;i++)step(1/60)
      assert.deepEqual([leaf.q,mate.q],[1,0],'Pull from '+from+' m, '+beside+' m along, turned to the side')
    },{width:1.8,beside,from,arm,turn:.6,aspect:.462})
})
test('facing a furnished shop door is enough, however close the camera comes',async()=>{
  // A parked car behind the student leaves the camera 0.45 m of room and the
  // handle off the screen. On a pair, the bar's middle is 0.3 m to one side.
  for(const inside of [false,true])for(const arm of [.45,1.5,3.35,4.85])for(const from of [.32,.60])
    for(const beside of inside?[-.32,0,.32]:[0,.19])
      await storefrontPull(false,({leaf,events,step})=>{
        for(let i=0;i<66;i++)step(1/60)
        assert.equal(leaf.q,1,(inside?'Push':'Pull')+' from '+from+' m, '+beside+' m along, camera '+arm+' m back: '+events.join(' '))
      },{height:2.143,inside,from,beside,arm})
})
test('a narrow shop door offers its pull beside the wall, a wall across the handle still blocks it',async()=>{
  for(const width of [.94,1.09]){
    const f=await shop(width)
    const fit=f.reach(f.leaves[0])
    assert(fit?.choice.pull,'Pull on a '+width+' m door')
    f.close()
  }
  for(const z of [.16,.3]){
    const f=await shop(.94,walls=>walls.line([-2,z],[2,z],.02,0,3))
    assert.equal(f.reach(f.leaves[0]),undefined,'Wall '+z+' m in front')
    f.close()
  }
})
test('the hand stays on the pull through the first frames of a swing at 20 to 120 fps',async()=>{
  for(const width of [.94,1.89])for(const fps of [20,30,60,120]){
    const f=await shop(width),{p}=f
    const [l,fit]=f.leaves.map(l=>[l,f.reach(l)]).find(row=>row[1])
    const layer=reachLayer(f.ctx,l,fit.choice,'test')
    assert(layer)
    // Finish the short step into the stance the reach asked for.
    const [x,,z]=fit.choice.stance
    Object.assign(p,{x,z});p.elapsed+=.3;f.pose()
    assert(follow(layer),'Contact')
    Object.assign(l,{operator:'player',motion:'stroke',speed:rate(1)})
    for(let i=1;i<=.2*fps;i++){
      // Physics takes 120 steps a second whatever the frame rate. The
      // controller steps back with a tapped pull.
      p.z+=2.5/fps;f.run(120/fps);f.pose()
      assert(l.q>i/fps/.48-1e-6)
      assert(follow(layer),width+' m at '+fps+' fps, frame '+i)
    }
    f.close()
  }
})
test('a blocked shop pull stops assisting as soon as early recovery finishes',async t=>{
  const f=await shop(.94),{p}=f,[leaf]=f.leaves
  t.after(()=>f.close())
  const [x,z]=leaf.point(.55,0,.22),start=p.elapsed
  f.world.occupants.push({id:'stop',x,z,y:0,r:.065,h:.45})
  let released
  f.tap(leaf,46,()=>{
    if(!released&&f.events.some(e=>e.event==='recovered')){
      assert.ok(f.events.some(e=>e.event==='blocked'&&e.subject==='stop'))
      assert.ok(p.elapsed-start<.70,'recovered before the normal retreat deadline')
      // The player turns away after the door releases movement ownership.
      p.heading+=.5
      released=[p.x,p.z,p.heading]
    }
  })
  assert.ok(released)
  assert.deepEqual([p.x,p.z,p.heading],released)
})

test('one tap swings a single of any width clear of the student and leaves them facing the way in',async()=>{
  // Start on either side of the handle, which sits 0.125 m in from the edge.
  for(const width of [.94,1.06,1.14,1.28,1.45])for(const beside of [-.225,.1]){
    const f=await shop(width,undefined,width/2-.125+beside),[l]=f.leaves
    let gap=Infinity
    f.tap(l,60,()=>{gap=Math.min(gap,l.distance({id:'player',x:f.p.x,y:0,z:f.p.z,r:.30,h:1.74}))})
    assert.equal(l.q,1,width+' m door fully open')
    assert(gap>-.001,width+' m door stays off the student')
    assert(!f.events.some(e=>e.event==='blocked'))
    // Straight ahead, a 0.29 m body has to miss both 0.105 m wall ends.
    assert(Math.abs(f.p.x)<width/2-.395,width+' m door, student at '+f.p.x.toFixed(2))
    f.close()
  }
})
test('one tap on either leaf of a pair leaves the student facing the gap beside the closed leaf',async()=>{
  // The narrowest shop pair is 1.50 m and leaves 32 mm either side.
  for(const width of [1.5,1.54,1.89,2.4])for(const x of [-.2,0,.2]){
    const f=await shop(width,undefined,x),l=f.leaves.find(l=>f.reach(l))
    f.tap(l,60)
    assert.equal(l.q,1,width+' m pair fully open')
    // Clear of the other leaf's edge and of the wall end, by 20 mm.
    const u=(f.p.x-l.pivot[0])*l.sign
    assert(u>.395+.02&&u<l.width-.29-.02,width+' m pair from '+x+', student '+u.toFixed(3)+' m from the hinge')
    f.close()
  }
})
test('every pull on offer opens, wherever the student stands and however far they turn to reach it',async()=>{
  for(const width of [.94,1.11,1.26,1.55]){
    let offers=0
    for(const x of [-.6,-.5,-.1,0,.1,.2,.3,.4,.5,.6])for(const z of [.45,.55]){
      const f=await shop(width,undefined,x)
      f.p.z=z;f.pose()
      const l=f.leaves.find(l=>f.reach(l))
      if(l){
        offers++;f.tap(l,60)
        assert.equal(l.q,1,width+' m door from '+x+', '+z+': '+f.events.map(e=>e.event).join(' '))
      }
      f.close()
    }
    assert(offers>7,offers+' offers on a '+width+' m door')
  }
})
test('a hand rising to a high grip stays in front of the leaf',async()=>{
  // The pulls on a tall campus entrance reach 1.42 m.
  for(const width of [.94,1.55]){
    const f=await shop(width,undefined,undefined,2.8),l=f.leaves.find(l=>f.reach(l,-.05))
    assert(f.reach(l,-.05).choice.height>1.38)
    let near=Infinity
    f.tap(l,60,i=>{
      const at=i<17&&f.world.attempt?.layer.results[0]?.actual
      if(at)near=Math.min(near,at.elements[14])
    },-.05)
    // The face of the stile is at 50 mm. Leave a centimetre.
    assert(near>.06,'Hand '+near.toFixed(3)+' m out')
    assert.equal(l.q,1,width+' m door')
    f.close()
  }
})
test('the clearance test keeps the solid leaf, corners and rails included, off the controller capsule',async()=>{
  const f=await shop(1.11),[l]=f.leaves,body={id:'player',y:0,r:.30,h:1.74}
  for(const [tip,stand] of [[l.width,0],[l.width-.125,.071],[.05,-.041],[l.width-.05,-.041]])for(let i=0;i<72;i++){
    const a=i*Math.PI/36,at=r=>{const [x,z]=l.point(tip+r*Math.cos(a),stand+r*Math.sin(a));return {x,z}}
    // Walk in from outside to where the leaf reports contact.
    let lo=0,hi=1.5
    for(let k=0;k<40;k++){const r=(lo+hi)/2;if(l.distance({...body,...at(r)})>0)hi=r;else lo=r}
    const {x,z}=at(hi)
    const hits=f.solver.overlap({kind:'capsule',radius:.29,halfLength:.58},{position:[x,.87,z]},{owner:'door-handling'})
    assert.equal(hits.length,0,'Solid '+hits[0]?.part+' inside the capsule at '+tip.toFixed(2)+', '+i*5+' degrees')
  }
  f.close()
})

test('taking a sidestep during a tapped pull gives the player back control of their feet',async()=>{
  const f=await shop(1.14)
  try{
    const [leaf]=f.leaves,input=f.ctx.controls.input
    let stopped
    f.tap(leaf,38,i=>{
      if(i===20){
        assert(leaf.q>0)
        input.right=1
      }
      if(i===21){
        f.p.x+=.03
        input.right=0
        stopped=[f.p.x,f.p.z]
      }
      if(i>21)assert.deepEqual([f.p.x,f.p.z],stopped,'letting go must not start backing up again')
    })
    assert(leaf.distance({id:'player',x:f.p.x,y:0,z:f.p.z,r:.30,h:1.74})>=-.001)
  }finally{f.close()}
})

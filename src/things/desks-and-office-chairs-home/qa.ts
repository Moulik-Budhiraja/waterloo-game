import {compare,reduced,stress,selectedDetail} from './detail.ts'
import {disposeModel,type Slot} from './thing.ts'
import {openMaterials} from '../material-library/index.ts'
import {fixtureInventory} from './custody.ts'
import {control,hands} from './motion.ts'
import {valid,type Device,type State,type Joint,type Facts} from './station.ts'
import {deskPose,clearDeskPose} from './pose.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Activity} from '../../actions.ts'
import {Life} from '../../life.ts'
import {Bounds,Walker} from '../../physics.ts'
import {chases} from '../../camera.ts'
import {graphics} from '../material-library/bridge.ts'
import type {Context} from '../feature-modules/index.ts'
import type {HomeDesks,Interactions} from './thing.ts'
import {depth,type Desk,type Chair} from './fit.ts'

export function laboratory(ctx:Context,service:HomeDesks,w:Interactions){
  const {city:{life},rooms,physics,controls,player:p,avatar,camera}=ctx
  const scene=new T.Scene(),cam=chases.get(camera)!,renderer=graphics.get(ctx.gfx)!.renderer
  const x=-382.503132,z=79.524793
  const other=new Walker(),routine=new Life()
  let npc:typeof avatar|undefined,owner:ReturnType<typeof w.actor>|undefined
  let st:ReturnType<HomeDesks['publish']>|undefined
  let restore=()=>{},remove=()=>{},now=0,mode='player',side=-1,revision=0
  const trace:{event:string,time:number,actor:string,serial:number}[]=[]
  const off=w.subscribe(e=>{if(st)trace.push({...e,time:now})})
  const events=service.subscribe(e=>{if(st)trace.push({...e,time:now,serial:trace.at(-1)?.serial??0})})
  const sun=new T.DirectionalLight(0xffecd2,1.9)
  sun.position.set(-3,5,-4)
  scene.background=new T.Color(0xeeeae2)
  scene.add(sun,new T.HemisphereLight(0xf5f8ff,0xd6cbbc,1.75))
  const roomGroup=new T.Group()
  scene.add(roomGroup)
  let slot:Slot
  let inventory:ReturnType<typeof fixtureInventory>
  let aim:Joint|undefined,gear:Device|undefined,revokedAt=Infinity,load:T.Group|undefined
  function clearances(){
    if(!npc||!st||!gear)return
    const g=st.group,h=st.work.s.height
    const local=(name:string)=>g.worldToLocal(npc!.bones[name].getWorldPosition(new T.Vector3())).multiplyScalar(1000)
    return ['R','L'].map(side=>{
      const elbow=local('Fore'+side),wrist=local('Hand'+side)
      let sleeve=Infinity
      for(let i=0;i<=40;i++){
        const p=elbow.clone().lerp(wrist,i/40)
        if(p.z>=-40)sleeve=Math.min(sleeve,p.y-h-40)
      }
      return {sleeve:Number.isFinite(sleeve)?sleeve:null,wrist:wrist.y-h-gear!.y,elbow:elbow.toArray(),joint:wrist.toArray()}
    })
  }
  let contacts:ReturnType<typeof deskPose>
  function reset(){
    if(!st)return
    aim=gear=load=undefined;revokedAt=Infinity;clearDeskPose(avatar);if(npc)clearDeskPose(npc)
    w.end('fixture');owner?.cancel()
    life.reset();routine.reset();controls.clear();controls.reconcile?.()
    st.release();st=undefined
    remove();restore();remove=restore=()=>{}
    roomGroup.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}})
    roomGroup.clear()
    trace.length=now=0
  }
  function pose(which=mode,sign=side){
    const {q,fit}=st!,actor=which==='resident'?other:p
    const dx=sign*(fit.half+350)/1000,dz=fit.out/1000-.35
    actor.teleport(q.x+dx,q.y,z-.35,Math.atan2(dx,dz))
    cam.place(actor.heading,.54)
    record()
  }
  function record(){
    const resident=mode==='resident',body=resident?npc!:avatar,actor=resident?other:p
    const seated=!!(resident?routine:life).seat
    cam.tick(0,actor,physics,true,seated)
    body.pose(actor,()=>actor.y,true,seated?'seated':'walk')
    ;(resident?owner!:w.player).draw()
    contacts=deskPose(body,(resident?routine:life).seat?.point)
    if(resident)st!.work.draw()
    else if(st!.work.s.placement==='held'){
      const chair=st!.group.children[1]
      chair.visible=true
      chair.position.set(p.x-x,.34,p.z-z+.45)
      avatar.bones.Spine.rotation.x=-.46
      for(const hand of ['R','L'] as const)hands(avatar,st!.group,chair.position.x*1000+(hand==='R'?-220:220),
        776,chair.position.z*1000,1,hand,false)
    }else service.controls.draw()
    // Keep the chase boom on the room side of the ceiling and trim.
    const eye=camera.position
    eye.y=Math.min(eye.y,st!.q.y+2.53)
    eye.x=T.MathUtils.clamp(eye.x,x-2.93,x+2.93)
    eye.z=T.MathUtils.clamp(eye.z,z-2.93,z+depth[st!.fit.desk]/1000-.05)
    if(aim){
      const [a,b,c]=control(st!.work.s,aim).aim
      camera.lookAt(x+a,st!.q.y+b,z+c)
    }
    camera.updateMatrixWorld()
    controls.reconcile?.()
    const refresh=controls.arbitration?.present
    refresh?.(cam.yaw,true)
  }
  function inspect(){
    const actor=mode==='resident'?other:p,stock=inventory?.inspect(),work=st?.work.inspect(),station=st?.read()
    return {clearances:clearances()??null,loadHeight:load?Math.round(load.position.y*1000):null,
      inventory:stock?{...stock,store:stock.store??null,letter:stock.letter??null}:null,
      work:work?{...work,device:work.device??null,motion:work.motion??null}:null,
      now,mode,revision,contacts:contacts??null,trace:[...trace],seat:!!life.seat,resident:!!routine.seat,
      pos:[actor.x,actor.y,actor.z],fit:st?.fit??null,
      station:station&&'condition' in station?{...station,condition:station.condition.map(c=>({...c,cause:c.cause??null}))}:station??null,
      winner:w.arbitration.current().interact?.label??null}
  }
  async function fixture(desk:Desk='full',chair:Chair='task',who='player',bench=false,initial?:State,damage?:import('../damage-model/model.ts').Saved){
    reset()
    const original=rooms.active!,y=original.y
    const room=Object.assign(Object.create(original),{activity:new Activity(),barriers:new Bounds(),layers:undefined,cleanup:[],screens:[]})
    const selected=ctx.people.selected,stand=p.standY
    const old={furniture:physics.furniture,sight:physics.sight,viewCast:physics.viewCast,walls:physics.walls,headers:physics.headers,closure:physics.closure}
    const back=desk==='secretary'?.826:depth[desk]/1000+.02
    const space={obstacles:[],rear:900,aisle:900,trim:20,ceiling:2600,wallTie:true,gap:()=>0,route:()=>true}
    const ticket=await service.prepare(slot={room,id:'sample',x,z,yaw:0,desk,chair,space,scene,damage,initial:initial??(desk==='secretary'?{desk,chair,height:740,leaf:90,drawer:0,target:{},placement:'desk',receipt:0}:undefined)})
    rooms.active=room
    // The city controller's mesh query still sees the original RSH chairs.
    // Use the detached floor and the actual installed collision volumes here.
    p.standY=(u,h,v)=>Math.abs(h-y)<.001&&Math.abs(u-x)<2.71&&v>z-2.71&&v<z+back-.29&&
      !physics.blocked(u,y+.11,v,.29,1.74)?y:undefined
    ctx.people.selected=[]
    Object.assign(physics,{furniture:room.barriers,sight:new Bounds(),headers:new Bounds(),closure:new Bounds(),walls:new Bounds(),viewCast:()=>1})
    restore=()=>{p.standY=stand;ctx.people.selected=selected;rooms.active=original;Object.assign(physics,old)}
    st=service.publish(ticket)
    st.group.userData.left=desk==='left'
    inventory=fixtureInventory(chair,st.work.s.placement==='park',desk==='secretary')
    st.work.bindMove(inventory.move)
    Object.assign(st.work.facts,{power:true,rights:true,cable:400})
    mode=who;side=st.fit.sides[0];revision++
    function box(a:number,b:number,c:number,width:number,height:number,length:number,color:number){
      const m=new T.Mesh(new T.BoxGeometry(width,height,length),new T.MeshStandardMaterial({color,roughness:.81}))
      m.position.set(x+a,y+b,z+c);roomGroup.add(m)
      if(b>0)physics.walls.box(x+a,z+c,width,length,0,y,height)
    }
    box(0,-.025,0,6,.05,6,0xbaab94)
    box(0,1.3,back+.04,6,2.6,.08,0xe0dfd5)
    for(const k of [-1,1]){
      box(k*3.04,1.3,0,.08,2.6,6,0xb3c3c5)
      box(k*1.75,1.3,-3.04,2.5,2.6,.08,0xdedcd5)
    }
    // Receiver shadows for the fixed laboratory key light.
    const floor=roomGroup.children[0] as T.Mesh<T.BoxGeometry,T.MeshStandardMaterial>
    floor.material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec2 localFloor;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n localFloor=position.xz;')
      shader.fragmentShader='varying vec2 localFloor;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 q=localFloor-vec2(${(st!.fit.axis/1000).toFixed(3)},${(-st!.fit.out/1000).toFixed(3)});
        float shade=${st!.work.s.placement==='park'?'0.':'.26'}*(1.-smoothstep(.03,.46,length(q)));
        shade+=.20*(1.-smoothstep(.02,.37,length(max(abs(localFloor-vec2(0.,.31))-vec2(.48,.21),vec2(0.)))));
        diffuseColor.rgb*=1.-shade+.014*sin(125.*localFloor.y+sin(localFloor.x*13.));`)
    }
    if(bench){
      const ref=await new GLTFLoader().loadAsync('/assets/things/asset-pipeline/court-bench/yellow-l0.glb')
      ref.scene.position.set(x+1.8,y,z-.7);roomGroup.add(ref.scene)
    }
    npc??=ctx.people.createBody(ctx.people.models[0],0).identify('home-desk','studio')
    routine.usable=life.usable
    owner=w.actor('resident',other,routine,npc,cam)
    pose('resident',who==='resident'?side:-side)
    pose(who)
    return inspect()
  }
  function capture(wide=false,show=true,detail=false){
    record()
    const {q,fit}=st!,body=mode==='resident'?npc!:avatar
    const c=camera.clone(),parent=body.group.parent,visible=body.model.visible
    if(wide){
      c.fov=55;c.updateProjectionMatrix()
      c.position.set(x+(fit.desk==='left'?2.45:-2.45),q.y+2.25,z-2.3)
      c.lookAt(x,q.y+.75,z)
    }
    if(detail){
      c.fov=48;c.updateProjectionMatrix()
      if(gear){
        c.position.set(x-1.18,q.y+1.39,z+.21)
        c.lookAt(x,q.y+.83,z-.015)
      }else{
      c.position.set(x+(fit.desk==='left'?1.25:-1.25),q.y+1.23,z-1.68)
      c.lookAt(x,q.y+.53,z-.04)
      }
    }
    if(show){scene.add(body.group);body.model.visible=true}
    try{
      renderer.render(scene,c)
      return {data:renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1],eye:c.position.toArray(),fov:c.fov}
    }finally{
      body.model.visible=visible
      if(show){body.group.removeFromParent();parent?.add(body.group)}
    }
  }
  function obstacle(kind:string){
    remove();remove=()=>{}
    if(kind==='open')return
    const {q}=st!
    const walls=kind==='glass'?physics.sight!:kind==='door'?physics.closure!:kind==='floor'?physics.headers:physics.walls
    const a=kind==='return'?p.x:(p.x+q.x)/2
    const u=kind==='return'?q.x+side*(st!.fit.half+350)/1000:a
    const b=walls.line([u,z-.7],[u,z],.005,q.y+(kind==='floor'?1.08:0),q.y+(kind==='floor'?1.32:2))
    remove=()=>{for(const cell of walls.grid.cells.values()){const i=cell.indexOf(b);if(i>=0)cell.splice(i,1)}}
  }
  function input(key:string,down=true){
    record()
    if(key==='resident')return routine.seat?owner!.stand():owner!.begin(st!.q)
    controls.arbitration!.edge('interact',down,key,key==='touch'?'touch':'keyboard')
  }
  function advanceTo(ms:number){
    while(now<ms){
      const dt=Math.min(10,ms-now)/1000
      now+=dt*1000
      const state=controls.tick(dt,cam)
      w.tick(dt)
      w.player.step(dt,state)
      owner?.step(dt,{...state,jump:false,forward:0,right:0})
      if(now>=revokedAt&&gear)gear.allowed=false
      if(st?.work.busy())record()
      service.tick(dt)
      controls.reconcile?.()
    }
    return inspect()
  }
  function force(kind:string){
    const token=(mode==='resident'?owner!:w.player).read()!
    if(kind==='support')w.invalid.add(token.operation)
    else if(kind==='thigh'){
      const pan=st!.group.children[1].getObjectByName('pan')
      if(pan)pan.position.y-=.04

    }
  }
  async function device(kind='laptop',options:Partial<Device>={}){
    const {group,fit,work}=st!,keyboard=kind==='keyboard'
    const model=await new GLTFLoader().loadAsync(keyboard?'/assets/things/home-electronics/keyboard/graphite-l0.glb':'/assets/study-props.glb')
    load=model.scene
    load.traverse(o=>{if(o.name==='Reading')o.visible=false})
    load.userData.load=true
    load.rotation.y=Math.PI
    load.position.set(fit.axis/1000,work.s.height/1000,keyboard?.1:.132)
    group.add(load)
    if(keyboard){
      const monitor=await new GLTFLoader().loadAsync('/assets/things/home-electronics/monitor/graphite-l0.glb')
      monitor.scene.position.set(.2,.74,.545)
      monitor.scene.rotation.y=Math.PI
      group.add(monitor.scene)
    }
    gear={id:'H/'+kind,ready:true,powered:true,allowed:true,input:true,open:true,
      keys:Array.from({length:14},(_,i)=>(i-6.5)*21),z:keyboard?100:172,y:keyboard?24:16.5,...options}
    work.device(gear);work.facts.loads=[{id:gear.id,grams:keyboard?600:1600}]
    if(work.s.height===1080){
      other.teleport(x,st!.q.y,z-.35,Math.PI);cam.place(Math.PI,.54)
    }
    record()
    return gear
  }
  function assign(duration=2000,leave=true,until=Infinity){
    const {work,q,group}=st!
    revokedAt=until;work.assign('B')
    return work.work({id:'B',begin:()=>!!owner!.begin(q),seated:()=>!!routine.seat,
      stand:()=>owner!.stand(),release:()=>owner!.cancel('support'),hands:()=>!npc!.body?.controlled,
      fit:(a,b,c,t,side)=>hands(npc!,group,a,b,c,t,side)},duration,leave)
  }
  function position(j:Joint){
    aim=j
    const {base:[u,,v],aim:[a,,c]}=control(st!.work.s,j)
    p.teleport(x+u,st!.q.y,z+v,Math.atan2(u-a,v-c))
    cam.place(p.heading,.54);record()
    return inspect()
  }
  function suspend(){
    const {work}=st!
    const bytes=JSON.stringify({s:work.suspend(),facts:work.facts,device:gear,inventory:inventory.save(),damage:st!.condition.save()})
    reset();return bytes
  }
  async function resume(bytes:string){
    const data=JSON.parse(bytes)
    if(!valid(data.s))throw Error('Invalid saved station')
    await fixture(data.s.desk,data.s.chair,'player',false,data.s,data.damage)
    inventory=fixtureInventory(data.s.chair,false,data.s.desk==='secretary',data.inventory)
    st!.work.bindMove(inventory.move)
    if(data.device)await device(data.device.id.split('/')[1],data.device)
    Object.assign(st!.work.facts,data.facts)
    return inspect()
  }
  async function compareViews(level=selectedDetail(),flight=false){
    record()
    const body=mode==='resident'?npc!:avatar,parent=body.group.parent,shown=body.model.visible
    const replacement=level?await reduced(level):undefined
    const materials=openMaterials(renderer)
    try{
      await materials.ready
      scene.add(body.group);body.model.visible=true
      return compare(renderer,scene,camera,st!.group.position,st!.group,replacement,flight)
    }finally{
      materials.release()
      body.model.visible=shown;body.group.removeFromParent();parent?.add(body.group)
      if(replacement)disposeModel(replacement)
    }
  }
  async function costs(){
    const models=[st!.group],materials=openMaterials(renderer)
    try{
      await materials.ready
      models.push(await reduced(1),await reduced(2))
      return {shared:materials.stats(),runs:[true,false].flatMap(force=>[false,true].map(overlap=>
        stress(scene,renderer,models,force,overlap)))}
    }finally{
      materials.release()
      for(const g of models.slice(1))disposeModel(g)
    }
  }
  async function households(){
    const {room,space,x,z,yaw}=slot
    const rows=(['Waterloo','Kitchener'] as const).flatMap(city=>Array.from({length:6},(_,i)=>({
      city,room:'study-'+i,beneficiary:'resident-'+i,student:i<4,teen:i===4,gamer:i===4,worker:i===0||i===5,
      supplied:i<4?{desk:'full' as const,chair:'task' as const,title:'landlord'}:undefined,
      space,width:6000,depth:3000,draw:()=>0
    })))
    const forward=service.audit(rows)
    if(JSON.stringify(forward)!==JSON.stringify(service.audit([...rows].reverse())))throw Error('Unstable desk allocation')
    reset()
    for(const request of rows){
      const enrolled=await service.enroll(request,{room,x,z,yaw,scene})
      if(!enrolled.ticket)throw Error('No study pair')
      const current=service.publish(enrolled.ticket)
      if(!current.fit.ok||!current.work.canSit())throw Error('Invalid room assignment')
      current.release()
    }
    return forward
  }
  async function delay(){
    let resume!:()=>void
    const gate=new Promise<void>(r=>resume=r)
    const old=service.prepare(slot,ctx.signal,()=>gate).then(t=>service.publish(t),()=>undefined)
    service.tick(1);service.stop(slot.id);service.tick(1)
    st=service.publish(await service.prepare(slot))
    resume()
    if(await old||service.station(slot.id)!==st)throw Error('Stale publication')
    return st.generation
  }
  async function fail(kind:string){
    const before=st
    let rejected=false
    try{
      const t=await service.prepare(slot,ctx.signal,async()=>{
        if(kind==='decode')throw Error('decode')
        if(kind==='timeout')service.tick(45)
      })
      service.publish(t,()=>kind!=='registration')
    }catch{rejected=true}
    if(!rejected||service.station(slot.id)!==before||service.stats().loading)throw Error('Lost predecessor')
    st=service.publish(await service.prepare(slot))
    return st.generation
  }
  async function drain(){
    const r=slot.room
    reset()
    for(let round=0;round<10;round++)for(let i=0;i<10;i++){
      const current=service.publish(await service.prepare(slot))
      current.release();current.release()
    }
    const count=(cells:Map<unknown,unknown[]>)=>Array.from(cells.values()).reduce((n,a)=>n+a.length,0)
    return {...service.stats(),points:count(r.activity.points.cells),barriers:count(r.barriers.grid.cells),cleanup:r.cleanup.length}
  }
  return {audit:households,stats:service.stats,delay,fail,drain,compare:compareViews,stress:costs,async book(on:boolean){
      const {group,work}=st!
      let book=group.getObjectByName('desk-book')
      if(!book&&on){
        const model=await new GLTFLoader().loadAsync('/assets/study-props.glb')
        book=model.scene;book.name='desk-book'
        book.traverse(o=>{if(o.name==='Typing')o.visible=false})
        book.position.set(0,.74,.25);group.add(book)
      }
      if(book)book.visible=on
      work.facts.loads=on?[{id:'book',grams:200}]:[]
    },permit:(allowed:boolean)=>{if(gear)gear.allowed=allowed;revokedAt=Infinity},device,assign,position,suspend,restore:resume,
    grant(f:Partial<Facts>){Object.assign(st!.work.facts,f);return inspect()},
    stop:()=>st!.work.stop(),mobility:()=>st!.work.mobility(),riding:()=>st!.work.riding(),
    impact(part:string,cp:number){
      const result=st!.condition.impact(part,cp)
      if(!st!.work.canSit()&&routine.seat)owner!.cancel('support')
      return result
    },
    transfer(step:Parameters<NonNullable<typeof st>['work']['transfer']>[0],receipt:number){
      const ok=st!.work.transfer(step,receipt)
      st!.refresh()
      if(ok&&step==='grip'){p.teleport(x+2.15,st!.q.y,z-.45,Math.PI);cam.place(Math.PI,.54)}
      if(ok&&step==='place')pose()
      return ok
    },
    record,reset,fixture,prepare:fixture,pose,force,obstacle,input,advanceTo,inspect,capture,
    dispose(){reset();off();events();npc?.releaseRig()}}
}

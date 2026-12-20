import {coverage} from './qa-coverage.ts'
import {trayBatch} from './qa-cost.ts'
import {shared,limits,type Case} from './qa-loads.ts'
// Local loopback only. The student's real pose and scenery stay in the game.
// The test issuer owns a separate graph, clock, obstacles and target tracks.
import {Box3,Euler,Group,Mesh,Matrix4 as M,Object3D,Quaternion as Q,Vector3 as V} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {createInventory,profiles,itemId,type Place} from '../inventory-and-ownership/index.ts'
import {readSocket,sampleBody,type Side} from '../character-animation/rig.ts'
import {resetLayers,smoothWeight} from '../character-animation/layers.ts'
import {basis,blend,defaults,frame,point,rotation,sign,socket,transport} from './profiles.ts'
import {Grips,type Event,type Sweep} from './index.ts'
import type {Load} from './registry.ts'

type Track='walk'|'sip'|'moving'|'shelf'|'carry'|'empty'|'load'
type Setup={track:Track,side:Side,kind:'phone'|'coffee'|'satchel',distance?:number,fault?:string}
const source='grip-qa',actor='player',rate=1.62/1.10
export function fixture(ctx:Context,sceneSweep:Sweep,live:Grips){
  const {player:p,scene,camera}=ctx
  let avatar=ctx.avatar,skin='',serial=0
  let packParts:Object3D|null=null
  function releaseSkin(){
    if(packParts)disposeKit(packParts)
    packParts=null
    if(avatar===ctx.avatar)return
    avatar.releaseRig();avatar.group.removeFromParent()
    avatar.model.traverse(o=>{
      if(o instanceof Mesh)o.geometry.dispose()
      if('isSkinnedMesh' in o)(o as import('three').SkinnedMesh).skeleton.dispose()
    })
    avatar.material.dispose()
    for(const s of [...avatar.shadow,avatar.footShade])s.geometry.dispose()
    ctx.avatar.group.visible=true
    avatar=ctx.avatar;skin=''
  }
  async function loadSkin(path:string){
    clear();releaseSkin()
    const asset=await new GLTFLoader().loadAsync('/'+path)
    if(ctx.signal.aborted){disposeKit(asset.scene);ctx.signal.throwIfAborted()}
    const style=path.split('/').at(-1)!.replace('.glb','')
    if(['student','pedestrian','scholar'].includes(style)){
      const pieces=await new GLTFLoader().loadAsync('/assets/things/held-props-and-grips/pack-'+style+'.glb')
      if(ctx.signal.aborted){disposeKit(asset.scene);disposeKit(pieces.scene);ctx.signal.throwIfAborted()}
      packParts=pieces.scene
    }
    skin=path
    avatar=ctx.city.crowd.createBody(asset.scene,-1).owner('grip-court','reference')
    ctx.avatar.group.visible=false;scene.add(avatar.group)
    return reset()
  }
  function benchmark(pairs:number){
    const v=loads?.trace().samples.at(-1)
    if(!v?.read?.available||v.read.residuals.length!==2)throw Error('no load')
    return trayBatch(body(),new M().fromArray(v.pose),sweep,pairs)
  }
  function visible(value:boolean){avatar.group.visible=group.visible=value}
  function disposeTrial(){
    clear()
    return {...service.audit(),listeners:body().listeners.size,draws:Number(!!group.parent)}
  }
  // Send the old completion through the same binding after a pool switch.
  async function recycle(){
    time=loads?.trace().samples.at(-1)?.time??time
    const old=body(),id=old.id,gen=old.generation
    let released=0,complete!:()=>void
    const stale=avatar.bindings.bindBody(id,gen+1,()=>new Promise(resolve=>{
      complete=()=>resolve({model:avatar.model,release:()=>{released++}})
    }),old.seed,ctx.signal).then(()=>false,()=>true)
    await Promise.resolve()
    avatar.releaseRig();service.finish(time)
    const contacts=service.audit().reservations
    clear()
    avatar.owner('grip-court',++serial);pose(time+.10)
    const current=body()
    complete()
    const rejected=await stale
    ctx.signal.throwIfAborted()
    pose(time+.20)
    if(!rejected||released!==1||body()!==current||current.id===id||old.history.length||
      old.listeners.size||current.listeners.size||contacts||group.parent||avatar.bindings.active.size!==1)throw Error('pool '+skin)
    avatar.releaseRig();avatar.owner('grip-court','reference')
    return {contacts,released,rejected,subscribers:current.listeners.size}
  }
  const floor=(x:number,z:number)=>ctx.physics.height(x,z)
  const group=new Group(),deck=new M(),up=new V(0,1,0)
  let loads:ReturnType<typeof shared>|undefined
  let kit:Object3D|undefined,oldCamera:typeof camera|undefined
  const props=new Group(),obstacle=new M(),extents=new Box3()
  let panel:Object3D|undefined
  let inventory=createInventory(),service=new Grips(inventory)
  let setup:Setup,unit='',time=0,tick=-1,start=0,token='',attempt=0,reason='',bar='',fault=''
  let initial=new M(),shelf=new M(),target=new M(),events:Event[]=[],samples:ReturnType<typeof snapshot>[]=[]
  let restore:(()=>void)[]=[],released=0,deliver:(()=>void)|undefined,remove:(()=>void)|undefined
  let pending:Promise<unknown>|undefined
  const body=()=>avatar.body!
  const list=()=>events.filter(e=>e.type==='attach')
  const mode=()=>defaults.find(v=>v.kind===setup.kind)!
  const draw=(m:M)=>{
    target=m.clone()
    group.position.copy(point(m));group.quaternion.copy(rotation(m))
    group.visible=avatar.group.visible&&avatar.model.visible
    group.updateMatrixWorld(true)
  }
  const sweep:Sweep=(a,b,r,part,level)=>{
    if(panel){
      // Clip the swept centre to the frozen, radius-expanded part in its own frame.
      const start=a.clone().applyMatrix4(obstacle),delta=b.clone().applyMatrix4(obstacle).sub(start)
      let lo=0,hi=1
      for(const axis of ['x','y','z'] as const){
        const x=extents.min[axis]-r-start[axis],y=extents.max[axis]+r-start[axis]
        if(Math.abs(delta[axis])<1e-12){if(x>0||y<0)hi=-1;continue}
        const u=x/delta[axis],v=y/delta[axis]
        lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))
      }
      if(lo<=hi)return {part:bar,fraction:lo}
    }
    return sceneSweep(a,b,r,part,level)
  }
  function pose(t:number,walk=false,run=false){
    const {x,y,z,heading}=p
    const dx=(floor(x+.05,z)-floor(x-.05,z))/.1,dz=(floor(x,z+.05)-floor(x,z-.05))/.1
    const forward=new V(-Math.sin(heading),0,-Math.cos(heading)),belt=forward.clone().multiplyScalar(walk?-(run?3.79:rate)*t:0)
    deck.makeTranslation(belt.x,belt.x*dx+belt.z*dz,belt.z)
    avatar.feet.support={entry:walk?Math.min(1,t/.3):1,direction:forward,probe:(a,b)=>({
      height:y+dx*(a-x)+dz*(b-z),part:'belt',level:'0',revision:1,frame:deck})}
    avatar.pose({x,y,z,heading,elapsed:t,phase:walk?Math.PI*2*(.5-.30/1.10+t/(run?1:1.10)):0,
      grounded:true,land:0,vy:0,moving:walk?1:0,running:run?1:0},floor)
    // Include the same post-solve wrist reset as Life.pose during free roam.
    ctx.city.life.hands.pose(avatar,undefined,t)
    sampleBody(body(),t)
  }
  async function ready(){
    if(kit)return
    const asset=await new GLTFLoader().loadAsync('/assets/things/held-props-and-grips/cup-qa.glb')
    if(ctx.signal.aborted){disposeKit(asset.scene);ctx.signal.throwIfAborted()}
    kit=asset.scene
  }
  async function readyLoads(){
    if(!kit)throw Error('ready first')
    for(const [name,url] of [['Shell','things/held-props-and-grips/loads-qa'],['Books','Books']]){
      if(kit.getObjectByName(name))continue
      const asset=await new GLTFLoader().loadAsync('/assets/'+url+'.glb')
      if(ctx.signal.aborted){disposeKit(asset.scene);ctx.signal.throwIfAborted()}
      kit.add(asset.scene)
    }
  }
  function disposeKit(obj:Object3D){
    obj.traverse(o=>{
      if(o instanceof Mesh){
        o.geometry.dispose()
        for(const material of Array.isArray(o.material)?o.material:[o.material])material.dispose()
      }
    })
  }
  function hide(obj:Object3D){
    const before=obj.visible
    restore.push(()=>{obj.visible=before})
    obj.visible=false
  }
  function clear(){
    loads=undefined;service.dispose()
    panel=undefined;props.clear();props.removeFromParent()
    for(const fn of restore.reverse())fn()
    restore=[];group.clear();group.removeFromParent();group.position.set(0,0,0);group.quaternion.identity()
    avatar.feet.support=undefined;avatar.feet.reset()
    if(oldCamera){camera.copy(oldCamera);oldCamera=undefined}
  }
  function reset(){
    clear()
    inventory=createInventory();service=new Grips(inventory)
    time=start=attempt=released=0;tick=-1;unit=token=reason=bar=fault=''
    remove=deliver=undefined;pending=undefined;events=[];samples=[]
    initial=new M();target=new M()
    service.subscribe({},e=>{
      events.push(e)
      if(e.type==='interrupted')reason=e.cause
    })
    const partner=ctx.people.selected.find(v=>v.id===100064)?.actor?.person
    if(partner)hide(partner.group)
    for(const mesh of ctx.city.satchels.pool)
      if(mesh.visible&&mesh.position.distanceTo(avatar.group.position)<1.6)hide(mesh)
    resetLayers(body());body().history.length=0
    avatar.airWeight=avatar.poseTime=0
    pose(0)
    return {subscriptions:body().listeners.size,feet:avatar.group.position.toArray(),eye:camera.position.toArray()}
  }
  function place(distance=.35){
    const {forward}=basis(body()),edge=body().bones.ArmR.getWorldPosition(new V()).addScaledVector(forward,distance)
    edge.y-=.15
    const q=new Q().setFromAxisAngle(up,p.heading)
    shelf=frame(edge.sub(new V(...mode().patches.R.point).applyQuaternion(q)),q)
    const support=kit!.getObjectByName('shelf')!.clone()
    support.position.copy(point(shelf));support.position.y-=.0755+.006
    support.quaternion.copy(q)
    props.add(support);scene.add(props)
    draw(shelf)
    return shelf.toArray()
  }
  async function stage(input:Setup|Case){
    if(['impact','walk2','run','roll','payload','offer','limits','lost'].includes(input.track)){
      setup=input as Setup
      await readyLoads()
      ctx.signal.throwIfAborted()
      loads=shared({...ctx,avatar},input as Case,kit!,group,draw,inventory,service,sweep,pose,restore,events,skin?packParts:kit)
      return
    }
    input=input as Setup
    setup=input;fault=input.fault??''
    if(input.track==='empty')return
    const {track,kind,side}=input
    const model=kind==='phone'?ctx.city.devices.mobile:kind==='satchel'?ctx.city.satchels.model:kit?.getObjectByName('Cup')
    if(!model)throw Error('missing '+kind)
    if(track!=='load'){
      const visual=model.clone()
      visual.position.set(0,0,kind==='phone'?-.00625:0)
      visual.rotation.set(kind==='phone'?Math.PI/2:0,0,0)
      visual.visible=true
      group.add(visual);scene.add(group)
    }
    const loose=track==='shelf'
    if(loose)place(input.distance)
    const location:Place=loose?{anchor:'shelf',city:'Waterloo',room:'exterior',level:0,
      xyz:point(shelf).toArray(),q:rotation(shelf).toArray(),support:'shelf'}:{actor,slot:side==='L'?'left':'right'}
    const def=kind==='coffee'?{kind,mass:350,size:[90,90,140] as [number,number,number]}:profiles[kind]
    inventory.register(source,1,{units:[{key:kind,def,owner:loose?'unowned':actor,place:location}]})
    unit=itemId(source,kind)
    await service.ready(unit,1)
    ctx.signal.throwIfAborted()
    initial=transport(body(),mode(),side)
    if(!loose&&track!=='load')draw(initial)
  }
  function fail(name:string){fault=name}
  function barrier(name:string){
    panel?.removeFromParent();panel=undefined;bar=name
    if(!bar)return
    const part=kit!.getObjectByName(bar)!.clone()
    extents.setFromObject(part,true)
    part.position.copy(body().bones.ArmR.getWorldPosition(new V())).addScaledVector(basis(body()).forward,.175)
    part.position.y-=.075
    part.rotation.y=p.heading
    props.add(part)
    part.updateWorldMatrix(true,false)
    obstacle.copy(part.matrixWorld).invert()
    panel=part
  }
  function load(replacement=false){
    const profile={...defaults[0],variant:'decode'}
    const loader:Load=()=>new Promise(done=>{
      const finish=()=>done({release:()=>{released++}})
      if(replacement)finish()
      else deliver=finish
    })
    remove=service.register('decoded',1,[profile],loader)
    pending=service.ready(unit,1,'decode').catch(e=>e.message)
  }
  async function drive(action='begin'){
    if(loads)return loads.begin()
    if(action==='load'||action==='restart'){
      load(action==='restart')
      if(action==='restart')await pending
      ctx.signal.throwIfAborted();return
    }
    if(action==='stop'){remove?.();return}
    if(action==='complete'){deliver?.();await Promise.resolve();ctx.signal.throwIfAborted();return}
    if(action==='cancel'){service.cancel(token);return}
    if(action==='stow'){
      return service.release(token,{actor,slot:'pocket1'},'stow',780)
    }
    if(setup.track==='empty')return
    const loose=setup.track==='shelf'
    start=time;reason='';token='grip-'+ ++attempt
    const result=service.begin({actor,owner:source,token,unit,body:body(),generation:body().generation,side:setup.side,
      level:'0',time,stance:'walk',mode:loose?'reach':'held',marker:loose?start+.58:time,
      revision:inventory.get(unit)!.revision,partRevision:1,profileRevision:1,support:loose?'shelf':'belt',
      pose:loose?shelf:undefined,sweep:fault==='missing'?undefined:sweep,lens:loose?()=>camera.position.clone():undefined,
      transaction:()=>({actor,producer:source,serial:inventory.serial(source),expected:{},minute:780,
        changes:[{kind:'hold',id:unit,holder:null}]}),project:draw,
      detach:()=>{if(list().length)group.visible=false}})
    if(!result.ok)reason=result.reason
    return result
  }
  function track(t:number){
    const {side}=setup,s=sign(side),{right,forward}=basis(body())
    if(setup.track==='sip'){
      const k=1-smoothWeight(t/.6)
      const q=new Q().setFromEuler(new Euler(.776,.0,s*.141))
        .slerp(new Q(),1-k).premultiply(new Q().setFromAxisAngle(up,p.heading))
      const lip=socket(body(),'mouth').addScaledVector(forward,.005)
      lip.y-=.12*smoothWeight((t-.6)/.6)
      // Keep the wrist forward of the shoulder even as the cup becomes upright.
      const centre=lip.sub(new V(0,.07,.045).applyQuaternion(q))
      return {pose:frame(centre,q.multiply(new Q().setFromAxisAngle(up,s*1.12)))}
    }
    if(setup.track==='moving'){
      const d=.12*(t<.84?smoothWeight(t/.84):1-smoothWeight((t-.84)/.6))
      return {pose:initial,parent:new M().makeTranslation(...right.multiplyScalar(-s*d).toArray())}
    }
    if(setup.track==='shelf'){
      const age=t-start
      return {pose:age<=.64?shelf:blend(shelf,transport(body(),mode(),side),(age-.64)/.48),
        weight:smoothWeight((age-.19)/.39)}
    }
    return {}
  }
  function snapshot(){
    const h=body(),u=inventory.get(unit),read=service.read(unit),{side}=setup
    const other=side==='R'?'L':'R'
    const normal=new V(0,0,1).applyQuaternion(group.quaternion)
    const v=socket(h,'eyes').sub(group.position).normalize()
    const patch=new V(...mode().patches[side].point).applyMatrix4(target)
    return {time,reason,bar,unit,slot:u&&'slot' in u.place?u.place.slot:null,grip:u?.grip??0,revision:u?.revision,
      hand:service.inspect(actor),read,contact:patch.toArray(),pose:target.toArray(),scale:group.scale.toArray(),
      facing:normal.dot(v),height:group.position.y,relative:group.position.y-socket(h,'mouth').y,
      free:['Arm','Fore','Hand'].flatMap(name=>h.bones[name+other].quaternion.toArray()),
      panel:panel?.matrixWorld.toArray(),subscriptions:h.listeners.size,released,audit:service.audit(),visible:group.visible&&group.parent===scene}
  }
  function step(t:number){
    const dt=t-time
    time=t
    service.advance(dt)
    if(setup.track==='load'){samples.push(snapshot());return}
    const age=t-start
    if(service.read(unit))service.targets(token,{time,partRevision:1,...track(t)})
    pose(t,setup.track==='walk'||setup.track==='empty')
    if(setup.track==='shelf'&&Math.abs(age-.58)<1e-9&&fault.startsWith('residual')){
      // Inject a post-solve owner correction on the real wrist. Place the
      // displaced palm on the outward side of the case and rotate about it.
      const [,d,a]=fault.split('/').map(Number),h=body(),w=h.bones.HandR
      const goal=readSocket(h,'palmR').position!.addScaledVector(basis(h).right,d)
      const q=rotation(shelf.clone().multiply(new M().makeRotationFromQuaternion(new Q(...mode().patches.R.rotation))))
      q.multiply(new Q().setFromAxisAngle(up,a))
      const parent=w.parent!,rest=w.position.clone()
      restore.push(()=>w.position.copy(rest))
      w.quaternion.copy(parent.getWorldQuaternion(new Q()).normalize().invert().multiply(q))
      // Invert the parent's small non-uniform breathing scale. Drive the
      // measured world rotation to the specified error, not the local Euler.
      for(let i=0;i<8;i++){
        w.updateWorldMatrix(true,false)
        w.quaternion.multiply(rotation(w.matrixWorld).invert().multiply(q)).normalize()
      }
      const [,x,y,z]=h.description.sockets.palmR
      w.position.copy(parent.worldToLocal(goal).sub(new V(x,y,z).applyQuaternion(w.quaternion)))
    }
    service.finish(t)
    if(service.read(unit)?.phase==='fitted'&&age+1e-10>=(setup.track==='shelf'?.58:0)){
      const result=service.confirm(token,'contact')
      if(!result.ok)reason=result.reason
    }
    samples.push(snapshot())
  }
  function advanceTo(end:number){
    if(loads)return loads.advanceTo(end)
    if(end<time||!Number.isFinite(end))throw Error('reset before rewind')
    while((tick+1)/60<=end+1e-10){
      const next=++tick/60
      if(setup.track==='shelf'&&time<start+.58&&next>start+.58)step(start+.58)
      step(next)
    }
    if(time+1e-10<end)step(end)
    return snapshot()
  }
  function capture(view:string,render:()=>void){
    if(oldCamera){camera.copy(oldCamera);oldCamera=undefined}
    if(view!=='restore'){
      oldCamera=camera.clone()
      if(view==='wide'||view==='side'){
        if(view==='wide')camera.position.set(42.84,p.y+2.68,37.72)
        else camera.position.set(47.58,p.y+1.07,44.26)
        if(p.x>47&&view==='side'){
          const phone=ctx.city.propHands?.()
          const side=phone?'R':'L',wrist=avatar.bones['Hand'+side].getWorldPosition(new V())
          if(wrist.y-p.y>.72&&(phone||ctx.people.encounters.carrying!==undefined)){
            const {right,forward}=basis(body())
            camera.position.copy(wrist).addScaledVector(right,sign(side)*1.05).addScaledVector(forward,.64)
            camera.position.y+=.24
            camera.lookAt(wrist)
          }else{
            camera.position.set(49.18,p.y+.58,39.65)
            camera.lookAt(47.92,p.y+.38,40.79)
          }
        }else camera.lookAt(46.2345,p.y+.85,42.404)
        camera.fov=55
      }else if(view==='close'){
        const {right,forward}=basis(body())
        const aim=group.position.clone()
        if(setup.kind==='satchel')aim.y+=.306
        if(loads){
          const pack=String(setup.kind)==='pack'
          if(pack)aim.y+=1.31
          camera.position.copy(aim).addScaledVector(right,sign(setup.side)*.54).addScaledVector(forward,.85)
          camera.position.y+=.31
          camera.lookAt(aim);camera.fov=40
        }else{
        const phone=setup.kind==='phone'
        camera.position.copy(aim).addScaledVector(right,sign(setup.side)*(phone?-.47:.51))
          .addScaledVector(forward,phone?-.28:.34)
        camera.position.y+=phone?.23:.16
        camera.lookAt(aim)
        camera.fov=44
        }
      }
    }
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);render()
    return camera.position.toArray()
  }
  const trace=()=>loads?.trace()??{samples,events}
  const unregister=registerCapture('held-props-and-grips',{prepare:reset,ready,target:()=>group.position.toArray(),
    observe:()=>JSON.parse(JSON.stringify(trace())),dispose:clear})
  return {coverage:()=>coverage(ctx,live),benchmark,visible,disposeTrial,loadSkin,recycle,live:(id:string)=>live.read(id),limits,ready,reset,place,stage,drive,advanceTo,barrier,fail,trace,capture,dispose(){
    unregister();clear();releaseSkin()
    if(kit)disposeKit(kit)
    kit=undefined
  }}
}

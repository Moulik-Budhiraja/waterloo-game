import {views} from './views.ts'
import type {Finish,Wear} from './stock.ts'
import {releasePanel} from './drop.ts'
import {initial,type Station} from '../furniture-interactions/fronts.ts'
import {reach} from '../furniture-interactions/reach.ts'
import {smooth} from '../furniture-interactions/motion.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Activity} from '../../actions.ts'
import {outputs,staging,chargePhone} from './links.ts'
import {fixture as carrierFixture} from '../phone-network-and-numbers/fixture.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {Person} from '../../people.ts'
import {Bounds,Walker} from '../../physics.ts'
import {chases} from '../../camera.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import type {Context} from '../feature-modules/index.ts'
import type {setup} from '../furniture-interactions/thing.ts'
import type {Placement,Vec} from '../furniture-asset-contract/index.ts'
import type {DamageModel} from '../damage-model/model.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {loadLevel,readAsset} from '../asset-pipeline/index.ts'
import {electronics as createService,stock,catalogue,passive,hands,type electronics,type Model,type SetHandle} from './index.ts'
import type {controller} from './control.ts'
import {programmes} from './media.ts'

const X=-392.5,Y=3.099,Z=73
const path='/assets/things/home-electronics/'
export function fixture(ctx:Context,seats:ReturnType<typeof setup>,service:ReturnType<typeof electronics>,inventory:Inventory,driver:ReturnType<typeof controller>){
  const {controls,player:p,avatar,physics,city,rooms,camera}=ctx,life=city.life,cam=chases.get(camera)!
  const damage=ctx.get<DamageModel>('damage-model')
  const scene=new T.Scene(),root=new T.Group()
  scene.background=new T.Color(0xb8d5de)
  root.position.set(X,Y,Z)
  const key=new T.DirectionalLight(0xffefdf,2.1)
  key.position.set(X+7.5,Y+2.72,Z+3.8)
  key.target.position.set(X+3.5,Y,Z+1.6)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.05,far:14})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(1024,1024)
  key.shadow.normalBias=.012
  scene.add(key.target)
  scene.add(root,key,new T.HemisphereLight(0xfff8ef,0xd3c0ab,1.72))
  let now=0,generation=0,tv:SetHandle,feeds:ReturnType<typeof programmes>
  let panel:ReturnType<typeof feeds.panel>,cleanup:(()=>void)[]=[],removePane=()=>{}
  let linked=true,held=false,permitted=true,mode='',handoffs=0,refresh=()=>{},residentStep=()=>{},carry=()=>{}
  let fall:(dt:number)=>void=()=>{},settled=false
  let result:ReturnType<typeof outputs>|undefined
  const events:unknown[]=[],notes:number[]=[],arbitration:unknown[]=[]
  function log(event:string,detail?:unknown){events.push({time:now,event,detail})}
  function dispose(){
    if(!cleanup.length)return
    driver.busy()&&controls.clear()
    seats.player.cancel()
    removePane()
    for(const release of cleanup.splice(0).reverse())release()
    key.shadow.dispose();key.shadow.map=null
    root.clear()
  }
  let style:(finish:Finish,wear:Wear)=>void,proof:Awaited<ReturnType<typeof views>>
  async function reset(model:Model,trial=''){
    mode=trial;settled=false;fall=()=>{};held=false;linked=true;permitted=true;result=undefined;handoffs=0;refresh=residentStep=carry=()=>{}
    dispose()
    const room=rooms.active!,oldActivity=room.activity,layers=room.layers,parent=avatar.group.parent!,cast=ctx.people.selected
    cleanup.push(damage.bindOwner("home-electronics"))
    const resolver=cam.safety.resolver,head=cam.head
    cam.safety.resolver=undefined
    cam.head=()=>avatar.bones.Head.getWorldPosition(new T.Vector3())
    cleanup.push(()=>{cam.safety.resolver=resolver;cam.head=head})
    const old={interiorHeight:physics.interiorHeight,soffit:physics.soffit,stairs:physics.stairs,walls:physics.walls,sight:physics.sight,furniture:physics.furniture,headers:physics.headers,viewCast:physics.viewCast,closure:physics.closure}
    const walls=new Bounds(),sight=new Bounds(),furniture=new Bounds()
    Object.assign(physics,{interiorHeight:()=>Y,soffit:()=>Y+3,stairs:[],walls,sight,furniture,headers:new Bounds(),viewCast:()=>1,closure:new Bounds()})
    room.layers=[room];room.activity=new Activity()
    ctx.people.selected=[]
    scene.add(avatar.group)
    cleanup.push(()=>{Object.assign(physics,old);room.activity=oldActivity;room.layers=layers;parent.add(avatar.group);ctx.people.selected=cast})
    controls.clear();life.reset();controls.reconcile?.()
    now=0;generation++;events.length=notes.length=arbitration.length=0
    const desk=!(model in stock),loose=desk&&mode!=='cycle'&&!!mode&&model==='notebook',tube=model==='tube',standing=model==='standing',compact=model==='compact',wall=!desk&&!tube&&!standing
    const info=catalogue[model],z=desk?2-info.size[2]/2000:tube?.27:standing?.20:.04,y=desk?.74:wall?1.2:.7
    const support=desk?'desk':wall?'wall':'cabinet'
    const source='home-electronics/fixture/'+generation
    const slot={depth:tube?480:wall?80:400,width:tube?540:1440,rating:25000,bend:25,vent:100,cable:tube?60:wall?25:80,approved:true}
    if(service.candidate(model,slot)!=='ready')throw Error('Unsupported fixture')
    const placement:Placement={provider:source,key:model,revision:1,owner:loose?'A':'H',permitted:loose?[]:['player','resident'],
      grants:loose&&['loan','revoke','glass'].includes(mode)?[{actor:'player',uses:['hold'],lender:'A'}]:[],
      place:{anchor:source,room:source,level:1,city:'Waterloo',support,xyz:[X+4,Y+y,Z+z],q:[0,0,0,1]}}
    const abort=AbortSignal.any([ctx.signal,AbortSignal.timeout(360000)])
    const asset=readAsset(await (await fetch(path+model+'/manifest.json',{signal:abort})).json())
    const unit=await loadLevel(asset,'graphite',0,abort)
    cleanup.push(unit.release)
    style=(finish,wear)=>service.dress(unit.parts.get('shell') as T.Mesh,finish,wear)
    unit.scene.position.set(4,y,z);root.add(unit.scene)
    const companion:Partial<Record<Model,Model>>={tower:'monitor',monitor:'tower',keyboard:'tower',mouse:'tower',router:'notebook',supply:'notebook',controller:'console'}
    const other=companion[model]
    for(const file of desk?['room','desk',...(other?['shelf']:[])]:['room',mode==='stress'?'rack':tube?'tube':compact?'compact':'panel']){
      const glb=await new GLTFLoader().parseAsync(await (await fetch(path+file+'.glb',{signal:abort})).arrayBuffer(),'')
      root.add(glb.scene)
      glb.scene.traverse(o=>{
        if(!(o instanceof T.Mesh))return
        const m=o.material
        if(desk&&file==='room'){
          o.geometry.computeBoundingBox()
          const c=o.geometry.boundingBox.getCenter(new T.Vector3())
          if(c.z>3&&c.z<4&&c.y<1&&c.y>.1)o.visible=false
        }
        if(m.name==='window'){m.transparent=true;m.opacity=.15;m.depthWrite=false}
        cleanup.push(()=>{o.geometry.dispose();m.dispose()})
      })
    }
    root.traverse(o=>{
      if(o instanceof T.Mesh){o.receiveShadow=true;o.castShadow=o.material.name!=='window'}
    })
    if(!desk)room.activity.seat(X+4,Y,Z+3.4,Math.PI)
    walls.box(X+4,Z-.05,8,.1,0,Y,3)
    for(const sign of [-1,1]){
      walls.box(X+4+sign*4.05,Z+4,.1,8,0,Y,3)
      walls.box(X+4+sign*2.3,Z+8.05,3.4,.1,0,Y,3)
    }
    if(desk)furniture.box(X+4,Z+1.6,1.6,.8,0,Y,.74,false)
    else furniture.box(X+4,Z+3.4,.54,.56,0,Y,.461,false)
    if(!desk&&!compact)furniture.box(X+4,Z+(tube?.24:.2),tube?.54:1.44,tube?.48:.4,0,Y,.7,false)
    const solid=desk?[]:furniture.box(X+4,Z+z,info.size[0]/1000,info.size[2]/1000,0,Y+(wall?1.2-info.size[1]/2000:.7),info.size[1]/1000,false)
    feeds=programmes()
    cleanup.push(feeds.dispose)
    const grille={x:X+4,y:Y+y+(tube?.1:standing?.16:-.25),z:Z+z+info.size[2]/2000}
    async function add(k:Model,x:number,y:number,front:number){
      const a=readAsset(await (await fetch(path+k+'/manifest.json',{signal:abort})).json())
      const file=await loadLevel(a,'graphite',0,abort)
      cleanup.push(file.release)
      file.scene.position.set(x,y,front-catalogue[k].size[2]/2000);root.add(file.scene)
      return file
    }
    const charging=model==='pad'&&mode==='charge'
    const handset=charging?await add('phone',4,.752,1.99):undefined
    const host=other?await add(other,3.55,1.29,1.6):undefined
    const screen=['bar','controller','console'].includes(model)?await add('full',4,1.2,.08):
      model==='keyboard'||model==='mouse'?await add('full',4,1.2,.08):undefined
    if(model==='monitor'||model==='tower'){
      await add('keyboard',4.55,.74,1.95);await add('mouse',4.55,.74,1.65)
    }
    const surface=handset?.parts.get('pane')??screen?.parts.get('pane')??unit.parts.get('pane')??host?.parts.get('pane')
    const lamp=unit.parts.get('circuit') as T.Mesh
    if(desk){
      const m=lamp.material as T.MeshStandardMaterial
      // The status lamp and trim share a draw. Restrict emission to the switch.
      const centre=new T.Vector3(...asset.sockets.find(s=>s.id==='handle')!.center)
      if(passive(model))centre.set(0,model==='controller'?.038:info.size[1]/1000,0)
      m.onBeforeCompile=shader=>{
        shader.uniforms.patchCentre={value:centre}
        shader.vertexShader='varying vec3 housing;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n housing=position;')
        shader.fragmentShader='varying vec3 housing; uniform vec3 patchCentre;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n totalEmissiveRadiance *= 1.0-smoothstep(0.005,0.0065,distance(housing,patchCentre));')
      }
    }
    const tone=(hz:number,duration=.08)=>{
      if(result?.audio==='panel')Object.assign(grille,{x:X+4,y:Y+1,z:Z+.08})
      else if(desk)Object.assign(grille,{x:X+4,y:Y+y+info.size[1]/2000,z:Z+2})
      const d=Math.hypot(p.x-grille.x,p.y+1.5-grille.y,p.z-grille.z)
      if(d<12&&rooms.active===room)ctx.sound.engine?.tone(hz,.025/Math.max(1,d),duration,0,1,grille)
    }
    panel=surface?feeds.panel(surface as T.Mesh,tube,tone,charging||model==='phone'||model==='telephone'):feeds.speaker(tone)
    const initial=Number(['monitor','pad','supply','router'].includes(model))
    function paint(picture:number,audio:number){
      if(!desk)return panel.paint(picture,audio)
      result=outputs(model,!!audio,linked,!loose||mode==='resident')
      const m=lamp.material as T.MeshStandardMaterial
      m.emissive.set((audio||passive(model))&&linked?0x60cb89:0xffa345)
      m.emissiveIntensity=audio||passive(model)?.7:.15
      feeds.status(result.network,charging?0:undefined)
      panel.paint(charging?5:result.picture,result.loop)
    }
    cleanup.push(panel.dispose)
    inventory.register(source,1,{units:[{key:model,place:placement.place,owner:placement.owner,permitted:placement.permitted,grants:placement.grants,
      def:{kind:'home-electronics',mass:info.grams,size:[...info.size] as Vec,hands:hands(model),bins:{},fixed:!desk}}]})
    tv=service.bind(asset,placement,{paint,initial,covered:()=>charging,linked:()=>desk&&linked,loose:()=>loose&&!held,feeding:()=>linked&&(model==='supply'||charging),handoff:()=>{
        if(desk){unit.scene.visible=false;return}
        const step=releasePanel(tv,inventory,720,{height:()=>Y+.7,blocked:(lo,hi)=>lo.z<Z-.001||hi.z>Z+.4||lo.x<X+3.28||hi.x>X+4.72})
        if(!step)throw Error('Panel release refused')
        handoffs++
        for(const side of solid)side.breached=true
        fall=dt=>{
          const state=step(dt)
          unit.scene.position.copy(root.worldToLocal(new T.Vector3(...state.centre)))
          if(state.settled){
            settled=true;fall=()=>{}
            furniture.box(X+4,Z+z,info.size[0]/1000,info.size[2]/1000,0,Y+.7,info.size[1]/1000,false)
            log('settle',state.centre)
          }
        }
      },capacity:w=>w<=1000,
      note:hz=>{notes.push(hz);ctx.sound.engine?.tone(hz,.033,.061,0,1,grille)},
      room:()=>({instance:source,connected:true,required:passive(model)?[]:['operate'],obstacles:[],route:()=>true,
        support:{id:support,ancestors:[],pose:{center:[0,0,0],rotation:[0,0,0,1]},gap:q=>{
          if(desk)return q[1]-Y-.74
          const edge=tube?.27:.72,depth=tube?.48:.4
          if(Math.abs(q[0]-X-4)>edge||!wall&&(q[2]<Z||q[2]>Z+depth))return
          return wall?q[2]-Z:q[1]-Y-.7
        }}}),
      clear:()=>true,project:(k,solid)=>log('projection',[k,solid])})
    refresh=()=>{const state=tv.snapshot();paint(state.pane?state.channel:0,state.channel)}
    function move(t:number){
      if(!held){held=true;log('attach',tv.id)}
      if(t<=640)return
      const [,dx,dy,dz]=avatar.body!.description.sockets.gripR
      const point=avatar.bones.HandR.localToWorld(new T.Vector3(dx,dy,dz))
      unit.scene.position.copy(root.worldToLocal(point)).sub(new T.Vector3(...asset.sockets.find(s=>s.id==='right')!.center))
    }
    carry=()=>{if(held&&!driver.busy())move(1120)}
    cleanup.push(tv.release,driver.attach(tv,log,loose?{allowed:()=>permitted,move,...(mode==='theft'?{theft:{case:source,location:'E'}}:{})}:undefined),seats.subscribe(e=>log(e.event,e.target)),seats.arbitration.subscribe(e=>arbitration.push(e)))
    if(mode==='backing'){
      // Glass loses five points per dose. Use the actual repair ledger to
      // reach 1 CP without modifying the material or replacing the pane.
      force('pane',19)
      const producer='home-electronics',target=tv.keys.pane
      for(const phase of ['booked','working','finished'] as const){
        const change=damage.applyBatch([{producer,serial:damage.next(producer),target,revision:damage.readPart(target)!.revision,
          actor:'technician',incident:source,job:source,cause:'repair',phase,authorizedBy:tv.id,receipt:source+'/'+phase,
          ...(phase==='finished'?{amount:1,clear:true}:{})}])
        if(change.status!=='accepted')throw Error(JSON.stringify(change))
      }
      force('pane',1)
      if(damage.readPart(target)!.cp!==1)throw Error('Glass setup')
    }
    if(mode==='stress'){
      unit.scene.visible=false
      proof=await views(root,scene,camera,feeds,abort,cleanup)
    }
    pose(loose?'rim':'tv')
    if(loose&&mode==='glass')force('glass')
    if(mode==='resident'||mode==='route')residentStep=resident(tv,source)
    if(mode==='empty'){unit.scene.visible=false;permitted=false;tv.detach()}
    return snapshot()
  }
  function pose(kind:string){
    const chair=kind==='chair'
    const [x,y,z]=kind==='rim'?[X+4.15,Y,Z+2.5]:chair?[X+4,Y,Z+2.79]:tv.socket('stance')
    const pos=new T.Vector3(...(chair?[X+4,Y+.616,Z+3.4] as Vec:tv.socket(kind==='rim'?'right':'handle')))
    let yaw=chair?Math.PI:0,pitch=.49,best=Infinity
    p.teleport(x,y,z,yaw)
    life.pose(p,avatar,physics,cam)
    for(const step of [.48,.24,.08,.025,.008]){
      const a=yaw,b=pitch
      for(const i of [-1,0,1])for(const j of [-1,0,1]){
        cam.place(a+i*step,b+j*step);cam.tick(0,p,physics,true,false);camera.updateMatrixWorld()
        const v=pos.clone().project(camera),score=Math.hypot(v.x*1.777,v.y)
        if(score<best){best=score;yaw=cam.yaw;pitch=cam.pitch}
      }
    }
    cam.place(yaw,pitch);record()
    controls.arbitration?.present(cam.yaw,true)
    return snapshot()
  }
  function record(){
    cam.tick(0,p,physics,true,!!life.seat)
    if(!driver.busy()){life.pose(p,avatar,physics,cam);seats.player.draw()}
    camera.updateMatrixWorld();scene.updateMatrixWorld();carry()
  }
  function advance(ms:number,fault?:string){
    while(now<ms){
      const dt=Math.min(ms-now,10)/1000
      now+=dt*1000
      if(now===ms&&fault)force(fault)
      const input=controls.tick(dt,cam)
      seats.tick(dt);feeds.advance(dt)
      if(driver.busy())driver.step(dt)
      else if(!seats.player.step(dt,input))p.elapsed+=dt
      fall(dt);residentStep();service.tick(now);panel.tick();controls.reconcile?.()
    }
    record();controls.arbitration?.present(cam.yaw,true)
    return snapshot()
  }
  function force(kind:string,dose=20){
    if(kind==='unlink'||kind==='connect'){linked=kind==='connect';tv.link();refresh();return}
    if(kind==='backing')return tv.detach()
    if(kind==='revoke'){permitted=false;return}
    if(kind==='entry'){p.teleport(X+4,Y,Z+7.8,0);cam.place(0,.42);record();return}
    if(kind==='cut'||kind==='restore')return tv.setSupply(tv.snapshot().supply+1,kind==='restore')
    if(kind==='pane'||kind==='circuit'||kind==='shell'){
      const producer='home-electronics',serial=damage.next(producer),target=tv.keys[kind]
      const receipt=damage.applyBatch([{producer,serial,target,actor:'player',event:'strike'+serial,incident:'electronics',revision:damage.readPart(target)!.revision,
        point:tv.socket('image'),normal:[0,0,1],zone:'torso',time:now,cause:'explicit',dose:kind==='pane'?dose:200}])
      log('damage',receipt);return receipt
    }
    removePane()
    if(kind==='glass'){
      const [x,y,z]=tv.socket(tv.model==='notebook'&&mode==='glass'?'right':'handle'),grid=physics.sight!
      const b=grid.line([x-.5,z+.312],[x+.5,z+.312],.004,y-.79,y+1.2)
      removePane=()=>{for(const cell of grid.grid.cells.values()){const i=cell.indexOf(b);if(i>=0)cell.splice(i,1)}}
    }
  }
  function input(){
    const v=new T.Vector3(...tv.socket('handle')).project(camera)
    const up=seats.arbitration.tap(v.x,v.y,'touch','scene')
    if(!up)throw Error("Missing tap")
    up(v.x,v.y)
  }
  function stats(){
    return {...service.stats(),...feeds?.stats(),claims:Number(driver.busy())+Number(!!seats.player.read()),
      loops:Number(!!cleanup.length&&(result?result.loop:tv?.snapshot().channel&&tv.ready())),allocations:cleanup.length?6:0}
  }
  function snapshot(){
    const v=inventory.get(tv.id)!
    return {paneCP:tv.keys.pane?damage.readPart(tv.keys.pane)?.cp:undefined,held,handoffs,settled,linked,result,custody:{id:v.id,owner:v.owner,holder:v.holder,grams:v.gross,thefts:v.thefts??[],file:v.id+'/files'},now,events,notes,arbitration,state:tv.snapshot(),seat:!!life.seat,position:[p.x,p.y,p.z],
      winner:seats.arbitration.current().interact?.label,busy:driver.busy(),stats:stats()}
  }
  function capture(renderer:T.WebGLRenderer,view:string){
    const lens=camera.clone()
    lens.fov=68;lens.updateProjectionMatrix()
    let rays:unknown
    if(view==='detail'){
      const [x,y,z]=tv.socket(tv.model in stock?'image':'port')
      lens.fov=50
      if(!(tv.model in stock)){
        const scale=Math.max(.19,...catalogue[tv.model].size.map(n=>n/1000))
        const centre=Z+2-catalogue[tv.model].size[2]/2000
        lens.position.set(x+scale*.38,y+scale*.79,centre+scale*1.32);lens.lookAt(x,y,centre)
      }else if(tv.model==='tube'){
        lens.position.set(x-.27,y+.14,z+.48)
        lens.lookAt(x,y-.02,z)
      }else{
        lens.position.set(x+.99,y+.43,z+1.07)
        lens.lookAt(x,y-.12,z)
      }
    }else if(view==='wide'){
      lens.fov=70;lens.position.set(X+6.8,Y+2.65,Z+6.8);lens.lookAt(X+4,Y+1,Z+2)
    }else if(view==='eyes'){
      const eye=new T.Vector3(0,.09,-.103).applyMatrix4(avatar.bones.Head.matrixWorld)
      const image=tv.layout.sockets.find(s=>s.id==='image')!
      lens.position.copy(eye);lens.lookAt(...image.center);lens.updateMatrixWorld()
      rays=[[0,0],[-1,-1],[-1,1],[1,-1],[1,1]].map(([u,v])=>{
        const end=new T.Vector3(...image.center)
        end.x+=u*image.size[0]/2;end.y+=v*image.size[1]/2
        return {clear:clear(physics,eye,end),ndc:end.project(lens).toArray()}
      })
    }
    lens.updateProjectionMatrix()
    const visible=avatar.group.visible,shadow=renderer.shadowMap.enabled
    renderer.shadowMap.enabled=true
    try{
      if(view==='eyes'||view==='detail'&&!(tv.model in stock))avatar.group.visible=false
      renderer.info.reset()
      renderer.render(scene,lens)
      return {eye:lens.position.toArray(),rays,fov:lens.fov,...renderer.info.render,
        jpg:renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]}
    }finally{avatar.group.visible=visible;renderer.shadowMap.enabled=shadow}
  }
  function resident(h:SetHandle,room:string){
    const api=ctx.get<import('../furniture-asset-contract/index.ts').Furniture>('furniture-asset-contract')
    const person=new Person(avatar.model,2).identify('electronics-fixture','A')
    const walker=new Walker()
    walker.teleport(...h.socket('stance'),0)
    p.teleport(X+4,Y,Z+7.8,0)
    cam.place(0,.42);scene.add(person.group)
    const [x,y,z]=h.socket('handle')
    const s:Station={kind:'switch',key:h.id,room:rooms.active!,x,y:Y,z,a:0,height:y-Y,side:1,width:.012,state:initial()}
    const proof={profile:'adult',minute:720,level:true,reach:true,clear:true,stance:true}
    let ticket:ReturnType<typeof api.reserve>['token']
    function end(reason:string){if(ticket)api.release(ticket,reason);ticket=undefined;log(reason)}
    cleanup.push(()=>{end('exit');person.releaseRig();scene.remove(person.group);person.material.dispose()})
    return ()=>{
      walker.elapsed=now/1000;person.pose(walker,()=>Y,true,'walk')
      if(now===100){
        const point=api.points(h.id,'A','use',proof)[0]
        if(!point||!service.opportunities('A',room,'type').length)return end('replan')
        ticket=api.reserve({actor:'A',target:'operate',id:h.id,producer:'home-electronics',operation:room,expected:point.expected},proof).token
        log(ticket?'begin':'replan')
      }
      if(!ticket)return
      if(mode==='route'&&now>=200)return end('replan')
      const weight=smooth(now-400,150)*(1-smooth(now-550,150))
      person.bones.Spine.rotation.x-=.62*weight
      if(weight){
        const fit=reach(person,physics,s,{x,y,z},weight,'L')
        if(now===550){
          log('fit',[fit?.status,fit?.position,fit?.angle])
          if(fit?.status!=='fit'||!api.contact(ticket,{...proof,actor:'A',target:'operate',confirmed:true}).ok)return end('replan')
          log('commit')
        }
      }
      if(now>=700)end('finish')
    }
  }
  function restore(){
    const id=tv.id
    dispose()
    const restored=createInventory(inventory.save())
    const item=restored.get(id)!
    return {id:item.id,holder:item.holder,owner:item.owner,thefts:item.thefts??[],file:item.id+'/files',desk:restored.at('home-electronics/fixture/'+generation).length}
  }
  function charging(){
    const start=Date.UTC(2026,9,6,16),test=carrierFixture(start)
    const at=start+172800000
    test.advanceTo(at)
    const flat=test.phone.status()!
    const release=chargePhone(test.phone,tv.id,flat.id)
    if(!release)throw Error('unavailable pad')
    const replaced=!!chargePhone(test.phone,'other',flat.id)
    test.advanceTo(at+1800000)
    const half=test.phone.status()!
    feeds.status(true,half.percent)
    release();test.advanceTo(at+1800001)
    const standby=test.phone.status()!
    test.phone.stop()
    return {flat,half,standby,replaced}
  }
  async function retry(){
    const stage=staging(),first=stage.begin(0)
    const asset=readAsset(await (await fetch(path+'full/manifest.json')).json())
    const old=await loadLevel(asset,'graphite',0,ctx.signal)
    const pending=stage.tick(44999),timeout=!stage.tick(45000)
    const second=stage.begin(45010)
    const fresh=await loadLevel(asset,'graphite',0,ctx.signal)
    const installed=stage.finish(second,fresh.release)
    stage.tick(45020)
    const late=stage.finish(first,old.release)
    stage.dispose()
    return {pending,timeout,installed,late}
  }
  function denied(){
    let connected=false,writes=0
    const saved=service.save()
    const session=createService(ctx.get('furniture-asset-contract'),inventory,saved,()=>{
      if(!connected)throw Error('offline')
      writes++
    })
    session.retryCheckpoint()
    const pending=session.stats().dirty
    connected=true
    const retry=session.retryCheckpoint()
    const result={pending,retry,writes,same:JSON.stringify(saved)===JSON.stringify(session.save())}
    session.dispose()
    return result
  }
  function lease(revision:number){
    const release=service.registerFeed(tv.id,revision,{frame:()=>3,audio:()=>3,release:()=>log('release',revision)})
    if(!release)throw Error('feed')
    service.tick(now)
    release();release()
  }
  return {publish:service.publish,measure:(...args:Parameters<typeof proof.measure>)=>proof.measure(...args),pair:(...args:Parameters<typeof proof.pair>)=>proof.pair(...args),style:(...args:Parameters<typeof style>)=>style(...args),denied,restore,charging,retry,lease,reset,pose,force,input,advance,snapshot,capture,settle:record,stats,dispose}
}

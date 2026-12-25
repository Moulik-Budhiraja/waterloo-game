import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Activity} from '../../actions.ts'
import {Bounds} from '../../physics.ts'
import {chases} from '../../camera.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import type {Context} from '../feature-modules/index.ts'
import type {setup} from '../furniture-interactions/thing.ts'
import type {Placement,Vec} from '../furniture-asset-contract/index.ts'
import type {DamageModel} from '../damage-model/model.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {loadLevel,readAsset} from '../asset-pipeline/index.ts'
import {stock,type electronics,type Model,type SetHandle} from './index.ts'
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
  async function reset(model:Model){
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
    const tube=model==='tube',standing=model==='standing',compact=model==='compact',wall=!tube&&!standing
    const info=stock[model],z=tube?.27:standing?.20:.04,y=wall?1.2:.7
    const support=wall?'wall':'cabinet'
    const source='home-electronics/fixture/'+generation
    const slot={depth:tube?480:wall?80:400,width:tube?540:1440,rating:25000,bend:25,vent:100,cable:tube?60:wall?25:80,approved:true}
    if(service.candidate(model,slot)!=='ready')throw Error('Unsupported fixture')
    const placement:Placement={provider:source,key:model,revision:1,owner:'H',permitted:['player','resident'],
      place:{anchor:source,room:source,level:1,city:'Waterloo',support,xyz:[X+4,Y+y,Z+z],q:[0,0,0,1]}}
    const abort=AbortSignal.any([ctx.signal,AbortSignal.timeout(360000)])
    const asset=readAsset(await (await fetch(path+model+'/manifest.json',{signal:abort})).json())
    const unit=await loadLevel(asset,'graphite',0,abort)
    cleanup.push(unit.release)
    unit.scene.position.set(4,y,z);root.add(unit.scene)
    for(const file of ['room',tube?'tube':compact?'compact':'panel']){
      const glb=await new GLTFLoader().parseAsync(await (await fetch(path+file+'.glb',{signal:abort})).arrayBuffer(),'')
      root.add(glb.scene)
      glb.scene.traverse(o=>{
        if(!(o instanceof T.Mesh))return
        const m=o.material
        if(m.name==='window'){m.transparent=true;m.opacity=.15;m.depthWrite=false}
        cleanup.push(()=>{o.geometry.dispose();m.dispose()})
      })
    }
    root.traverse(o=>{
      if(o instanceof T.Mesh){o.receiveShadow=true;o.castShadow=o.material.name!=='window'}
    })
    room.activity.seat(X+4,Y,Z+3.4,Math.PI)
    walls.box(X+4,Z-.05,8,.1,0,Y,3)
    for(const sign of [-1,1]){
      walls.box(X+4+sign*4.05,Z+4,.1,8,0,Y,3)
      walls.box(X+4+sign*2.3,Z+8.05,3.4,.1,0,Y,3)
    }
    furniture.box(X+4,Z+3.4,.54,.56,0,Y,.461,false)
    if(!compact)furniture.box(X+4,Z+(tube?.24:.2),tube?.54:1.44,tube?.48:.4,0,Y,.7,false)
    furniture.box(X+4,Z+z,info.size[0]/1000,info.size[2]/1000,0,Y+(wall?1.2-info.size[1]/2000:.7),info.size[1]/1000,false)
    feeds=programmes()
    cleanup.push(feeds.dispose)
    const grille={x:X+4,y:Y+y+(tube?.1:standing?.16:-.25),z:Z+z+info.size[2]/2000}
    panel=feeds.panel(unit.parts.get('pane') as T.Mesh,tube,hz=>{
      const d=Math.hypot(p.x-grille.x,p.y+1.5-grille.y,p.z-grille.z)
      if(d<12&&rooms.active===room)ctx.sound.engine?.tone(hz,.025/Math.max(1,d),.08,0,1,grille)
    })
    cleanup.push(panel.dispose)
    inventory.register(source,1,{units:[{key:model,place:placement.place,owner:'H',permitted:placement.permitted,
      def:{kind:'home-electronics',mass:info.grams,size:[...info.size] as Vec,hands:2,bins:{},fixed:true}}]})
    tv=service.bind(asset,placement,{paint:panel.paint,capacity:w=>w<=1000,
      note:hz=>{notes.push(hz);ctx.sound.engine?.tone(hz,.033,.061,0,1,grille)},
      room:()=>({instance:source,connected:true,required:['operate'],obstacles:[],route:()=>true,
        support:{id:support,ancestors:[],pose:{center:[0,0,0],rotation:[0,0,0,1]},gap:q=>{
          const edge=tube?.27:.72,depth=tube?.48:.4
          if(Math.abs(q[0]-X-4)>edge||!wall&&(q[2]<Z||q[2]>Z+depth))return
          return wall?q[2]-Z:q[1]-Y-.7
        }}}),
      clear:()=>true,project:(k,solid)=>log('projection',[k,solid])})
    cleanup.push(tv.release,driver.attach(tv,log),seats.subscribe(e=>log(e.event,e.target)),seats.arbitration.subscribe(e=>arbitration.push(e)))
    pose('tv')
    return snapshot()
  }
  function pose(kind:string){
    const chair=kind==='chair'
    const [x,y,z]=chair?[X+4,Y,Z+2.79]:tv.socket('stance')
    const pos=new T.Vector3(...(chair?[X+4,Y+.616,Z+3.4] as Vec:tv.socket('handle')))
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
    camera.updateMatrixWorld();scene.updateMatrixWorld()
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
      panel.tick();controls.reconcile?.()
    }
    record();controls.arbitration?.present(cam.yaw,true)
    return snapshot()
  }
  function force(kind:string){
    if(kind==='cut'||kind==='restore')return tv.setSupply(tv.snapshot().supply+1,kind==='restore')
    if(kind==='pane'||kind==='circuit'||kind==='shell'){
      const producer='home-electronics',serial=damage.next(producer),target=tv.keys[kind]
      const receipt=damage.applyBatch([{producer,serial,target,actor:'player',event:'strike'+serial,incident:'electronics',revision:damage.readPart(target)!.revision,
        point:tv.socket('image'),normal:[0,0,1],zone:'torso',time:now,cause:'explicit',dose:kind==='pane'?20:200}])
      log('damage',receipt);return receipt
    }
    removePane()
    if(kind==='glass'){
      const [x,y,z]=tv.socket('handle'),grid=physics.sight!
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
      loops:Number(!!tv?.snapshot().channel&&tv.ready()),allocations:cleanup.length?2:0}
  }
  function snapshot(){
    return {now,events,notes,arbitration,state:tv.snapshot(),seat:!!life.seat,position:[p.x,p.y,p.z],
      winner:seats.arbitration.current().interact?.label,busy:driver.busy(),stats:stats()}
  }
  function capture(renderer:T.WebGLRenderer,view:string){
    const lens=camera.clone()
    lens.fov=68;lens.updateProjectionMatrix()
    let rays:unknown
    if(view==='detail'){
      const [x,y,z]=tv.socket('image')
      lens.fov=50
      if(tv.model==='tube'){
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
      if(view==='eyes')avatar.group.visible=false
      renderer.render(scene,lens)
      return {eye:lens.position.toArray(),rays,fov:lens.fov,...renderer.info.render,
        jpg:renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]}
    }finally{avatar.group.visible=visible;renderer.shadowMap.enabled=shadow}
  }
  return {reset,pose,force,input,advance,snapshot,capture,settle:record,stats,dispose}
}

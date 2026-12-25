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
  let contacts:ReturnType<typeof deskPose>
  function reset(){
    if(!st)return
    clearDeskPose(avatar);if(npc)clearDeskPose(npc)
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
    // Keep the chase boom on the room side of the ceiling and trim.
    const eye=camera.position
    eye.y=Math.min(eye.y,st!.q.y+2.53)
    eye.x=T.MathUtils.clamp(eye.x,x-2.93,x+2.93)
    eye.z=T.MathUtils.clamp(eye.z,z-2.93,z+depth[st!.fit.desk]/1000-.05)
    camera.updateMatrixWorld()
    controls.reconcile?.()
    const refresh=controls.arbitration?.present
    refresh?.(cam.yaw,true)
  }
  function inspect(){
    const actor=mode==='resident'?other:p
    return {now,mode,revision,contacts:contacts??null,trace:[...trace],seat:!!life.seat,resident:!!routine.seat,
      pos:[actor.x,actor.y,actor.z],fit:st?.fit??null,station:st?.read()??null,
      winner:w.arbitration.current().interact?.label??null}
  }
  async function fixture(desk:Desk='full',chair:Chair='task',who='player',bench=false){
    reset()
    const original=rooms.active!,y=original.y
    const room=Object.assign(Object.create(original),{activity:new Activity(),barriers:new Bounds(),layers:undefined,cleanup:[],screens:[]})
    const selected=ctx.people.selected,stand=p.standY
    const old={furniture:physics.furniture,sight:physics.sight,viewCast:physics.viewCast,walls:physics.walls,headers:physics.headers,closure:physics.closure}
    const back=desk==='secretary'?.826:depth[desk]/1000+.02
    const space={obstacles:[],rear:900,aisle:900,trim:20,ceiling:2600,wallTie:true,gap:()=>0,route:()=>true}
    const ticket=await service.prepare({room,id:'sample',x,z,yaw:0,desk,chair,space,scene})
    rooms.active=room
    // The city controller's mesh query still sees the original RSH chairs.
    // Use the detached floor and the actual installed collision volumes here.
    p.standY=(u,h,v)=>Math.abs(h-y)<.001&&Math.abs(u-x)<2.71&&v>z-2.71&&v<z+back-.29&&
      !physics.blocked(u,y+.11,v,.29,1.74)?y:undefined
    ctx.people.selected=[]
    Object.assign(physics,{furniture:room.barriers,sight:new Bounds(),headers:new Bounds(),closure:new Bounds(),walls:new Bounds(),viewCast:()=>1})
    restore=()=>{p.standY=stand;ctx.people.selected=selected;rooms.active=original;Object.assign(physics,old)}
    st=service.publish(ticket)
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
        float shade=.26*(1.-smoothstep(.03,.46,length(q)));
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
      c.position.set(x+(fit.desk==='left'?1.25:-1.25),q.y+1.23,z-1.68)
      c.lookAt(x,q.y+.53,z-.04)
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
      service.tick(dt)
      w.tick(dt)
      w.player.step(dt,state)
      owner?.step(dt,{...state,jump:false,forward:0,right:0})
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
  return {record,reset,fixture,prepare:fixture,pose,force,obstacle,input,advanceTo,inspect,capture,
    dispose(){reset();off();events();npc?.releaseRig()}}
}

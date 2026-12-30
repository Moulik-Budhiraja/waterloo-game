import {audit} from './audit.ts'
import type {Saved} from './session.ts'
import type {State} from '../physics-and-ragdoll/service.ts'
import {reference,strokes,type Stroke} from './tools.ts'
import {grip,plan,type Request,type Motion} from './motion.ts'
import {parts,profile} from './profiles.ts'
import {smoothWeight} from '../character-animation/layers.ts'
import {Vector3 as V,type Object3D,type Mesh,type WebGLRenderer} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import {labs} from '../physics-and-ragdoll/lab.ts'
import {check,vec,rotation,type Pose,type Vec} from '../physics-and-ragdoll/shapes.ts'
import type {Handle} from '../physics-and-ragdoll/service.ts'
import {SportsEquipment} from './service.ts'
import {kinds,type Kind} from './profiles.ts'
import type {Conditions} from './forces.ts'

export const sports=new WeakMap<Context['physics'],ReturnType<typeof lab>>()
export function lab(ctx:Context){
  const {camera,scene,avatar}=ctx
  const body=()=>labs.get(ctx.physics)!
  const game=()=> (window as unknown as {walk:{update:(dt:number,snap?:boolean)=>void,render:()=>void,renderer:WebGLRenderer}}).walk
  let tools:Object3D|undefined,library:Object3D|undefined,service:SportsEquipment|undefined,env:Conditions={}
  const origin=new V(),objects:Object3D[]=[],forces:object[]=[],handles:Handle[]=[]
  const actions:object[]=[]
  let raised=false,move:((t:number)=>void)|undefined
  let snapStrike:(()=>void)|undefined
  let input:((edge:string)=>unknown)|undefined
  const remove:(()=>void)[]=[]
  const fixtures:(()=>void)[]=[]
  function clear(){
    for(const off of remove.splice(0))off()
    for(const off of fixtures.splice(0))off()
    actions.length=0;snapStrike=move=input=undefined
    service?.dispose();service=undefined
    if(raised)avatar.group.position.y-=.3
    raised=false
    for(const o of objects.splice(0))o.removeFromParent()
    forces.length=handles.length=0
  }
  function borrow(name:string){
    const mesh=library!.getObjectByName(name)!.clone()
    objects.push(mesh);scene.add(mesh)
    return mesh
  }
  function fixture(id:string,pos:Vec,half:Vec,material:string){
    const position=vec(pos).add(origin).toArray()
    const r=body().service.registerBody({owner:'field',id,position,material,mode:'static',parts:[{id,shape:{kind:'box',half}}]})
    check(r.ok,r.ok?'':r.reason)
    fixtures.push(r.remove)
    borrow(id).position.fromArray(position)
    return r.handle
  }
  const api={
    get ready(){return !!service&&body().ready&&!!avatar.body},
    kinds,
    async reset(surface='hard',conditions:Conditions={},glass=false,saved?:Saved){
      clear()
      origin.fromArray(await body().reset('F'))
      library??=(await new GLTFLoader().loadAsync('/assets/things/sports-equipment-physics/field.glb')).scene
      ctx.signal.throwIfAborted()
      for(const kind of kinds)check(library.getObjectByName(kind),'missing '+kind)
      const physics=body().service
      service=new SportsEquipment(physics,undefined,saved)
      env={surface,...conditions}
      if(surface!=='field'){
        raised=true
        avatar.group.position.y+=.3
        origin.y+=.3
        physics.material(surface,{friction:.6,restitution:.2})
        const slab=fixture('slab',[0,-.025,-4],[5,.025,6],surface)
        if(surface==='ice')env.support={body:slab,velocity:[0,0,0],normal:[0,1,0],point:origin.toArray()}
      }else delete env.surface
      if(glass){
        physics.material('glass',{friction:.6,restitution:.2})
        fixture('glass',[0,1.5,-4.005],[5,1.5,.005],'glass')
      }
      service.supplySurface(b=>{
        if(env.support&&b.position[1]-origin.y>.06)return {...env,support:undefined}
        return env
      })
      service.actions.on(e=>actions.push(e))
      service.trace=f=>forces.push(f)
      return origin.toArray()
    },
    save(){return {saved:service!.save(),state:service!.read(handles[0])!}},
    async restore({saved,state}:{saved:Saved,state:State}){
      const {kind,transfer}=saved.objects[0]
      await api.reset('hard',{},false,saved)
      return api.place(kind,vec(state.position).sub(origin).toArray(),state.velocity,state.spin,state.orientation,true,false,transfer)
    },
    cancel(token:string){return service!.cancel(token)},
    stop:clear,
    restart:()=>api.reset(),
    predict(seconds:number){return service!.predict(handles[0],seconds)},
    audit(owners:string[]){
      const areas=body().audit(),objects=service!.audit()
      body().traceSteps(false);service!.trace=undefined
      return {areas,objects,...audit(service!,body().service,origin.toArray(),owners)}
    },
    async failLoad(){
      const old=service!
      const failure=await old.load(async()=>{throw Error('fixture unavailable')})
      let finish!:()=>void,released=0
      const pending=old.load(async()=>{
        await new Promise<void>(resolve=>{finish=resolve})
        return {definition:{owner:'field',id:'late',kind:'tennis',position:origin.toArray()},dispose:()=>{released++}}
      })
      api.stop();api.stop();await api.restart()
      api.place('tennis',[1,2,-3],[0,0,-1])
      api.advance(.5);finish()
      const late=await pending
      const [b]=api.advance(.5)
      return {failure,late,released,count:api.count(),travel:origin.z-b!.position[2]-3}
    },
    grid(bare=false){
      body().traceSteps(false)
      service!.trace=undefined
      for(const off of remove.splice(0))off()
      handles.length=0
      for(const o of objects.splice(0))o.removeFromParent()
      for(let i=0;i<24;i++){
        if(bare){
          const p=profile(kinds[i%12])
          const r=body().service.registerBody({id:p.kind+i,owner:'sports',parts:parts(p),mass:p.mass,
            position:vec([-3.75+1.5*(i%6),2,-2-2*Math.floor(i/6)]).add(origin).toArray(),velocity:[0,0,-1],spin:[2,0,0]})
          check(r.ok,r.ok?'':r.reason)
          remove.push(r.remove);handles.push(r.handle);continue
        }
        const r=api.place(kinds[i%12],[-3.75+1.5*(i%6),2,-2-2*Math.floor(i/6)],[0,0,-1],[2,0,0])
        check(r.ok,r.ok?'':r.reason)
      }
    },
    visible(show:boolean){for(const o of objects)if(o.name!=='slab')o.visible=show},
    count(){return [objects.length,handles.length,body().service.states().filter(b=>b.owner==='sports'||b.owner==='stroke'||b.owner==='field'&&b.id!=='slab').length]},
    actor(){return avatar.body&&avatar.body.description},
    environment(change:Conditions){Object.assign(env,change)},
    command(index:number,source:string,value:number){return service?.brush(handles[index],source,value)},
    place(kind:Kind,position:Vec,velocity:Vec=[0,0,0],spin:Vec=[0,0,0],orientation?:Pose['orientation'],gravity=true,held=false,durable?:number){
      check(service,'reset first')
      let mesh:Object3D,center:V
      const writePose=(pose:Pose)=>{
        mesh.quaternion.copy(rotation(pose.orientation))
        mesh.position.fromArray(pose.position).sub(center.clone().applyQuaternion(mesh.quaternion))
      }
      const r=service.register({kind,id:kind+handles.length,owner:'sports',position:vec(position).add(origin).toArray(),
        velocity,spin,orientation,gravity,writePose,authority:durable===undefined?undefined:{
          revision:1,profileRevision:1,transfer:durable,holder:held?'0':undefined,acquire:()=>true,returnBody:()=>{}
        },mode:held?'held':'awake'})
      if(!r.ok)return r
      remove.push(r.dispose);handles.push(r.handle)
      const b=service.read(r.handle)!
      mesh=borrow(kind);center=vec(b.center);writePose(b)
      return {ok:true as const,body:b}
    },
    cue(kind:Kind,motion:Motion,route='mouse',speed=10,gap=2,cancel=-1,reason='cancel'){
      check(service,'reset first')
      const resident=route==='resident',stone=motion==='stone',p=profile(kind)
      if(resident)check(body().resident(1.6,-3,.3),'missing resident')
      const rig=resident?body().service.throws!.targets.residents![0].actor!.person.body!:avatar.body!
      const root=rig.root!,bones=rig.bones,home=root.position.clone()
      if(resident)root.rotation.y=0
      const hips=bones.Hips.position.clone()
      if(stone){
        move=t=>{
          const u=1-smoothWeight((t-.7)/.3)
          root.position.copy(home);root.position.z-=2.5*Math.min(t,.49)
          bones.Hips.position.copy(hips);bones.Hips.position.y-=.50*u
          bones.Spine.rotation.x=-1.50*u
          for(const s of ['L','R']){
            bones['Thigh'+s].rotation.x=1.17*u
            bones['Shin'+s].rotation.x=-2.2*u
            bones['Foot'+s].rotation.x=1.03*u
          }
        }
        move(0)
        fixtures.push(body().service.beforeStep((_,tick)=>move?.(tick/120),'tick'))
      }
      const patch=bones.ArmR.getWorldPosition(new V()).add(new V(0,-.10,-.35))
      let serial=0,owner=''
      const req:Request={actor:resident?'321':'0',body:rig,side:route==='left'?'L':'R',motion,
        serial:'',object:handles[0],revision:1,allowed:()=>true,aim:()=>({heading:0,velocity:stone?[0,0,-2.5]:[0,0,0]}),
        patch:()=>patch,commit:op=>{if(op==='held'&&owner)return false;owner=op==='held'?'actor':'';return true},
        interrupt:t=>cancel>=0&&t>=cancel-1e-9?reason:undefined,
        reaction:(impulse,angular,point)=>actions.push({kind:'reaction',impulse,angular,point})}
      const receive=plan(p,motion)!.receive
      const {center,orientation}=grip(req,p,0,req.aim())
      const pos=receive?patch.clone().add(new V(0,0,-gap-p.radius)):center
      const placed=api.place(kind,pos.sub(origin).toArray(),[0,0,receive?speed:0],undefined,orientation.toArray(),!receive,!receive,route==='session'?0:undefined)
      check(placed.ok,placed.ok?'':placed.reason)
      req.object=handles[0]
      if(route==='far')patch.x+=2
      input=edge=>edge==='up'?false:service!.act({...req,serial:route+(++serial)})
      return input('down')
    },
    async strike(motion:Stroke,variant='normal'){
      check(service,'reset first')
      tools??=(await new GLTFLoader().loadAsync('/assets/things/sports-equipment-physics/implements.glb')).scene
      const resident=variant==='resident',serve=motion==='serve',left=variant==='left'
      const physics=body().service,[kind,,hit]=strokes[motion]
      if(resident)check(body().resident(1.6,-3,.3),'missing resident')
      const rig=resident?physics.throws!.targets.residents![0].actor!.person.body!:avatar.body!
      const root=rig.root!,home=root.position.clone()
      root.rotation.y=0
      const aim=()=>{
        const heading=variant==='turn'?Math.PI/2*smoothWeight((physics.tick/120-.21)/.29):0
        if(variant==='turn')root.rotation.y=heading
        return {heading}
      }
      const req:Request={actor:resident?'321':'0',body:rig,side:left?'L':'R',motion,serial:motion,object:handles[0],
        revision:1,allowed:()=>true,aim,commit:()=>true,
        reaction:(impulse,angular,point)=>actions.push({kind:'reaction',impulse,angular,point}),
        interrupt:t=>variant==='cancel'&&t>=.3-1e-9||variant==='vacuum'&&t>=.21?'cancel':undefined}
      const target=vec(reference(motion)).add(home).sub(origin)
      if(left)target.x*=-1
      const pos=serve?grip({...req,motion:'toss',side:left?'R':'L'},profile(kind),0,aim()).center.sub(origin):target.clone()
      if(variant==='miss')pos.x+=2
      if(variant==='toe')pos.x+=.12
      if(variant==='spin')pos.x+=.038
      const feed=variant==='feed'||variant==='spin'
      if(feed)pos.z-=hit*5
      const placed=api.place(kind,pos.toArray(),[0,0,feed?5:0],variant==='spin'?[12,35,0]:undefined,undefined,serve||motion==='hockey',serve,variant==='session'?0:undefined)
      check(placed.ok,placed.ok?'':placed.reason)
      req.object=handles[0]
      // Fixed event stills use the completed solver sample for both meshes.
      // The normal renderer interpolates one step behind the driven rig.
      const ball=objects.at(-1)!
      snapStrike=()=>{
        const b=service!.read(handles[0])!
        ball.quaternion.copy(rotation(b.orientation))
        ball.position.copy(vec(b.position).sub(vec(b.center).applyQuaternion(ball.quaternion)))
        const sample=actions.at(-1)
        if(sample&&'kind' in sample&&sample.kind==='finished')return
        const tool=physics.states().find(b=>b.owner==='stroke')
        if(tool)req.writeTool?.({position:vec(tool.position).sub(vec(tool.center).applyQuaternion(rotation(tool.orientation))).toArray(),
          orientation:tool.orientation})
      }
      const name=serve||motion==='badminton'?'racket':motion
      if(name!=='kick'&&name!=='palm'){
        const tool=tools.getObjectByName(name)!.clone()
        objects.push(tool);scene.add(tool)
        req.writeTool=p=>{
          tool.visible=!!p
          if(p){tool.position.fromArray(p.position);tool.quaternion.copy(rotation(p.orientation))}
        }
      }
      if(['ceiling','wall','glass','door'].includes(variant)){
        const ceiling=variant==='ceiling'
        const position=ceiling?new V(0,2.105,0):new V(target.x,1.5,target.z+profile(kind).radius+.105)
        const half:Vec=ceiling?[1.5,.005,1.5]:[1.5,1.5,.005]
        const panel=physics.registerBody({owner:'field',id:variant,position:position.add(origin).toArray(),
          mode:'static',material:variant==='glass'?'glass':'wall',parts:[{id:variant,shape:{kind:'box',half}}]})
        check(panel.ok,panel.ok?'':panel.reason)
        fixtures.push(panel.remove)
        const mesh=borrow('glass');mesh.scale.x=.3;mesh.position.copy(position)
        if(ceiling)mesh.rotation.x=Math.PI/2
      }
      input=edge=>edge==='up'?false:service!.act(req)
      return input('down')
    },
    shift(){
      const p=vec(service!.read(handles[0])!.position)
      p.x++
      return service!.placeFree(handles[0],p.toArray())
    },
    press(edge:string){return input?.(edge)},
    advance(seconds:number,hz=60){
      while(seconds>1e-10){
        const dt=Math.min(seconds,1/hz)
        move?.(body().time+dt);game().update(dt);move?.(body().time);seconds-=dt
      }
      return handles.map(h=>service!.read(h))
    },
    trace(){return {...body().trace(),actions:actions.slice(),forces:forces.slice(),origin:origin.toArray()}},
    record(view='normal',lossless=false){
      snapStrike?.()
      const before=camera.clone()
      try{
        camera.fov=view==='wide'?65:55
        if(view==='wide'){
          camera.position.set(8+Math.min(1,body().time),6,6).add(origin)
          camera.lookAt(new V(0,1,-3).add(origin))
        }else if(view==='side'){
          camera.position.set(3,1.4,-.6).add(origin)
          camera.lookAt(new V(0,1.2,-.4).add(origin))
        }else if(view==='close'){
          const target=objects.find(o=>kinds.includes(o.name as Kind))!.position
          camera.position.copy(target).add(new V(.48,.25,objects.some(o=>o.name==='puck')?-.5:.5))
          camera.lookAt(target)
        }
        camera.updateProjectionMatrix()
        game().render()
        return game().renderer.domElement.toDataURL(lossless?'image/png':'image/jpeg',.94)
      }finally{camera.copy(before);camera.updateMatrixWorld()}
    },clear
  }
  sports.set(ctx.physics,api)
  ctx.onCleanup(()=>{
    clear();sports.delete(ctx.physics)
    for(const group of [library,tools])group?.traverse(o=>{
      const mesh=o as Mesh
      mesh.geometry?.dispose()
      if(mesh.material&&!Array.isArray(mesh.material))mesh.material.dispose()
    })
  })
  return api
}

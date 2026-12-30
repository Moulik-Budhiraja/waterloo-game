import {stress,measure} from './stress.ts'
import {grid} from './coverage.ts'
import {Scene,Matrix4,Vector3,type WebGLRenderer} from 'three'
import {chases} from '../../camera.ts'
import {Walker} from '../../physics.ts'
import type {Context} from '../feature-modules/index.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {furniture} from '../furniture-asset-contract/index.ts'
import {createResolver} from '../interaction-arbitration/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {homeLights,type Ticket,type Unit} from './service.ts'
import {operator,type Actor,type Event} from './operator.ts'
import {activities} from './activity.ts'
import type {Style} from './stock.ts'
import {room,X,Y,Z} from './room.ts'

export function laboratory(ctx:Context){
  const {controls,camera:c,avatar}=ctx,cam=chases.get(c)!
  const original=controls.arbitration!,parent=avatar.group.parent!
  let current:ReturnType<typeof run>|undefined
  function run(style:Style,kelvin:number,extra:boolean,ten:boolean){
    const floor=style==='floor',desk=style==='desk'||style==='clip',plate=desk||style==='string'?1.4:0
    const r=room(style,extra,ten),scope=new AbortController(),signal=scope.signal,events:Event[]=[]
    const resolver=createResolver(controls.activity!)
    let now=0,access=true,error=0,revision=0,power=true,actor:Actor={id:'player',body:avatar,p:ctx.player}
    let resident:Actor|undefined,unit:Unit|undefined,serial=0
    const player=actor
    const origin={x:player.p.x,y:player.p.y,z:player.p.z,heading:player.p.heading,yaw:cam.yaw,pitch:cam.pitch}
    const savedCamera=c.clone()
    controls.clear()
    controls.arbitration={...original,service:resolver,edge(slot,down,control,device='keyboard'){
      resolver.input({slot,down,device,control})
    },cancel:reason=>resolver.cancel(reason),present:()=>present()}
    window.addEventListener('blur',()=>resolver.cancel('blur'),{signal})
    function pin(){
      actor.p.teleport(X+plate,Y,floor?Z+.46:Z-1.54,0)
      cam.place(0,.23)
      r.scene.add(actor.body.group)
      actor.body.group.visible=true
    }
    pin()
    const pots=grid([X-3,Y+2.7432,Z-2],6,5,10)
    const ticket:Ticket={id:'qa/dry/main',branch:'lighting',city:ten?'Kitchener':'Waterloo',additional:ten?pots.slice(1):undefined,level:1,room:'dry',plate:[X+plate,Y+1.27,Z-2],
      style,kelvin,cut:true,outlet:([x,y,z])=>(x===X||x===X+1)&&y===Y&&z===Z,lead:desk?1000:0,tableHeight:['pendant','chandelier'].includes(style)?.75:undefined,
      dome:ten?pots[0]:floor?[X,Y,Z]:desk?[X+(style==='clip'?-.48:-.49),Y+.74,Z-1.845]:style==='string'?[X,Y+2.25,Z-2]:[X,Y+2.75,Z],owner:'household',permitted:['player','R'],power:true,scene:r.scene,supported:()=>true,route:()=>access}
    const inventory=createInventory(undefined,()=>{},signal),damage=new DamageModel()
    const api=furniture(signal,{inventory,damage})
    const work=operator(ctx,api,resolver,r.physics,player,()=>now,e=>events.push(e),()=>error)
    const plans=activities(work)
    const other={...ticket,id:'qa/dry/ceiling',branch:'dome',style:'dome' as const,dome:[X,Y+2.75,Z] as Ticket['dome'],kelvin:3000}
    function service(saved?:unknown){return homeLights(api,r.host.service,signal,()=>{},saved,()=>now,inventory)}
    let live=service()
    async function stage(finish?:()=>Promise<void>){
      if(extra)await live.attach(other,signal)
      const next=await live.attach(ticket,signal,finish)
      signal.throwIfAborted()
      unit=next;work.add(next);record()
    }
    function remove(){
      if(unit)work.remove(unit)
      unit=undefined;live.release(ticket.id)
    }
    function present(){
      const p=actor.p
      const refresh=resolver.present, result=refresh({actor:'player',item:'fists',time:now,revision:controls.activity!.read().revision,serial:++serial,
        feet:{x:p.x,y:p.y,z:p.z},lens:c.position.clone(),ray:c.getWorldDirection(new Vector3()),yaw:cam.yaw,
        matrix:new Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).toArray(),fov:c.fov,
        width:960,height:540,device:'keyboard',clear:(a,b)=>clear(r.physics,a,b)})
      return result.interact?.label
    }
    function record(){
      actor.body.pose(actor.p,()=>Y,true,'walk');work.draw()
      const previous=cam.safety.resolver
      cam.safety.resolver=undefined
      try{
        const pos=floor?new Vector3(...(unit?.origin??ticket.dome)).add(new Vector3(0,.9,.036)):new Vector3(X+plate,Y+1.27,Z-1.964)
        let yaw=0,pitch=.49,best=Infinity
        function place(a:number,b:number){
          cam.place(a,b);cam.tick(0,actor.p,r.physics,true,false);c.updateMatrixWorld()
        }
        for(const step of [.48,.24,.08,.025,.008]){
          const a=yaw,b=pitch
          for(const i of [-1,0,1])for(const j of [-1,0,1]){
            place(a+i*step,b+j*step)
            const q=pos.clone().project(c),score=Math.hypot(q.x*1.777,q.y)
            if(score<best){best=score;yaw=cam.yaw;pitch=cam.pitch}
          }
        }
        place(yaw,pitch)
      }finally{cam.safety.resolver=previous}
      return present()
    }
    function camera(renderer:WebGLRenderer,wide:boolean|string=false,flight=false,full=false){
      const saved=c.clone(),destination=new Scene()
      let release:(()=>void)|undefined
      try{
        if(typeof wide==='string'&&wide.startsWith('up')){
          c.up.set(0,0,-1);c.position.set(X,Y+Number(wide.slice(2)),Z);c.lookAt(X,Y,Z);c.fov=55
        }else if(typeof wide==='string'){
          c.position.set(X,Y+1.36,Z+(wide==='outside'?8:Number(wide)));c.lookAt(X,Y+1.36,Z);c.fov=55
        }else if(wide){c.position.set(X+2.6,Y+1.70,Z+2.6);c.lookAt(X,Y+1.55,Z-.5);c.fov=68}
        c.updateProjectionMatrix()
        r.paint(actor.p)
        // Reference uses the complete origin directly. No uncertified reduced
        // asset is eligible in the automatic path.
        if(flight&&!full){
          destination.background=r.scene.background
          for(const child of [...r.scene.children])if(!unit!.surfaces.includes(child)){
            // The rig owns skinned buffers. Keep that exact pose for the second draw.
            destination.add(child===actor.body.group?child:child.clone())
          }
          release=unit!.retain(destination)
        }
        renderer.render(release?destination:r.scene,c)
        return renderer.domElement.toDataURL().split(',')[1]
      }finally{if(actor.body.group.parent===destination)r.scene.add(actor.body.group);release?.();c.copy(saved);c.updateMatrixWorld()}
    }
    function cost(renderer:WebGLRenderer){
      r.paint(actor.p)
      return measure(renderer,()=>renderer.render(r.scene,c))
    }
    function stats(){
      const p=actor.p
      const sources=r.host.service.current().sources
      return {now,...unit?.read(),style,kelvin,live:sources.filter(s=>s.effectiveCandela).length,
        dome:live.read(other.id)?.cd,position:unit&&inventory.get(unit.body.id)?.place,
        sources:sources.map(s=>[s.id,s.effectiveCandela,s.kelvin,s.position]),
        outside:live.window(r.opening,{x:X,y:Y+1.36,z:Z+8}),jamb:live.window(r.opening,{x:X+6,y:Y+1.36,z:Z+8}),feet:[p.x,p.y,p.z],controls:live.audit(ticket.city).length,
        heads:r.host.service.current().sources.length,inventory:inventory.audit(),winner:resolver.current().interact?.label,
        lux:r.host.service.at({x:X,y:Y+1.629,z:Z,level:1},{x:0,y:1,z:0}).lux,
        eye:c.position.toArray(),cost:unit?.cost,events:[...events]}
    }
    let atContact:string|undefined
    let resolveOld:()=>void,old:Promise<unknown>
    function damageHead(i:number,repair:boolean){
      const producer='furniture-asset-contract',target=unit!.body.keys['lens'+i]
      function terms(){
        const serial=damage.next(producer)
        return {producer,serial,target,actor:'R',incident:'qa',revision:damage.readPart(target)!.revision,
          authorizedBy:unit!.body.id,receipt:'receipt'+serial,job:'replace'}
      }
      if(!repair)return damage.applyBatch([{producer,target,actor:'R',serial:damage.next(producer),revision:damage.readPart(target)!.revision,incident:'qa',event:'break',point:[0,0,0],normal:[1,0,0],
        zone:'torso',time:now,cause:'explicit',dose:100}])
      damage.beginRepair(terms());damage.advanceRepair({...terms(),phase:'working'})
      return damage.finishRepair({...terms(),amount:100,clear:true,replacement:true})
    }
    let inference:ReturnType<typeof r.host.service.register>,claim:ReturnType<typeof live.claimBay>
    function bays(step:number){
      if(step===0){
        const a={id:'first',key:'bay1',world:'waterloo',level:1,position:{x:X,y:Y+1.5,z:Z+3},
          kind:'point' as const,rangeM:6,candela:60,kelvin:3000,inferred:true,evidence:{all:'simulation'}}
        inference=r.host.service.register('fallback')
        inference.replace(1,[a,{...a,id:'second',key:'bay2'}])
        claim=live.claimBay('window',a)
      }
      if(step===1)claim.withdraw(2)
      if(step===2){let stale=false;try{claim.withdraw(1)}catch{stale=true}if(!stale)throw Error('Accepted stale pane')}
      if(step===3)claim.dispose()
      return r.host.service.current().sources.filter(s=>s.inferred&&s.effectiveCandela).map(s=>s.id)
    }
    return {pin,stage,record,camera,cost,stress:(renderer:WebGLRenderer,style:'dome'|'string',forced:boolean,reference=false)=>stress(renderer,api,signal,style,forced,reference),stats,remove,trace:()=>events.slice(),damageHead,bays,screen:r.screen,
      park:(x=-2,z=0)=>{actor.p.teleport(X+x,Y,Z+z,0);record()},
      read:(lux:number)=>plans.start(actor,unit!,{activity:'read',lux,twilight:1},1),
      depart:()=>plans.leave(actor,unit!,2),
      compete:()=>work.request(player,unit!,true,1,99),
      share:()=>plans.start(player,unit!,{activity:'read',lux:0,twilight:1},100),
      connect:(v:boolean,lead=0)=>unit!.connect(v,lead),
      move:(solo=false)=>unit!.relocate([X+1,Y,Z],{team:solo?['R']:['player','R'],grams:6200,minute:1320,clear:true}),
      barrier(kind:string){r.barrier(kind);record()},
      actor(){
        resident??={id:'R',p:new Walker(),body:ctx.people.createBody(ctx.people.models[0],0).identify('home-light','R')}
        avatar.group.visible=false;actor=resident;pin();record()
      },
      plan:(desired=true,n=1)=>work.request(actor,unit!,desired,unit!.read().revision,n),
      advanceTo(ms:number){
        while(now<ms){
          const dt=Math.min(10,ms-now)
          const input=controls.tick(dt/1000,cam)
          work.step(dt,input,()=>{
            if(atContact==='access')access=false
            if(atContact==='hand')error=.006
            if(atContact==='supply'){power=false;live.setSupply(ticket.branch,false,++revision)}
            atContact=undefined
          })
          now+=dt;actor.p.elapsed+=dt/1000;controls.reconcile?.()
        }
        return stats()
      },
      supply(value:boolean){power=value;return live.setSupply(ticket.branch,value,++revision)},
      tie(kind:string){atContact=kind},
      fault(kind:string){access=kind!=='access';error=kind==='hand'?.006:0},
      async delay(){
        await new Promise<void>(ready=>{
          old=stage(()=>new Promise<void>(resolve=>{resolveOld=resolve;ready()})).then(()=>false,e=>e.name==='AbortError')
        })
      },
      async settle(){resolveOld();return old},
      reject:()=>stage(async()=>{throw Error('rejected finish')}),
      save(){
        const bytes=JSON.stringify({version:1,data:live.save()})
        localStorage.setItem('qa.home-lights',bytes)
        return localStorage.getItem('qa.home-lights')===bytes
      },
      async reload(){
        remove();live.stop()
        const saved=JSON.parse(localStorage.getItem('qa.home-lights')!)
        if(saved.version!==1)throw Error('Invalid save')
        live=service(saved.data)
        if(revision)live.setSupply(ticket.branch,power,revision)
        await stage()
      },
      dispose(){
        work.dispose();resolver.dispose();controls.arbitration=original;controls.clear()
        live.stop();api.clear();scope.abort();r.dispose()
        resident?.body.group.removeFromParent();parent.add(avatar.group);avatar.group.visible=true
        player.p.teleport(origin.x,origin.y,origin.z,origin.heading)
        cam.place(origin.yaw,origin.pitch);c.copy(savedCamera);c.updateMatrixWorld()
        avatar.pose(player.p,()=>origin.y,true,'walk')
      }}
  }
  function reset(){current?.dispose();current=undefined}
  const active=()=>{
    if(!current)throw Error('Stage the room first')
    return current
  }
  return {reset,pin:()=>active().pin(),actor:()=>active().actor(),plan:(desired=true,n=1)=>active().plan(desired,n),
    advanceTo:(ms:number)=>active().advanceTo(ms),supply:(power:boolean)=>active().supply(power),
    fault:(kind:string)=>active().fault(kind),barrier:(kind:string)=>active().barrier(kind),
    save:()=>active().save(),reload:()=>active().reload(),trace:()=>active().trace(),stats:()=>active().stats(),
    camera:(renderer:WebGLRenderer,wide=false)=>active().camera(renderer,wide),
    reference:()=>({origin:[X,Y,Z],level:1,wide:[2.6,1.70,2.6],target:[0,1.55,-.5]}),
    async stage(mode='normal',style:Style='dome',kelvin=3000,extra=false){
    reset();current=run(style,kelvin,extra,mode==='ten')
    if(mode==='delay')await current.delay()
    else if(mode==='reject')await current.reject()
    else await current.stage()
    return current.stats()
  },get active(){return current!}}
}

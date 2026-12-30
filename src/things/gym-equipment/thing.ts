import {Vector3,Mesh} from 'three'
import {resetHands} from '../character-animation/hands.ts'
import {chases} from '../../camera.ts'
import type {Person} from '../../people.ts'
import type {Barrier,Input,Walker} from '../../physics.ts'
import type {Room} from '../../room.ts'
import type {Thing,Context} from '../feature-modules/index.ts'
import type {Furniture,Placement} from '../furniture-asset-contract/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {InteractionArbitration,Handle,View} from '../interaction-arbitration/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {adapter,action,space,type Action} from '../interaction-arbitration/live.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {bind,entries,metres,side,stance} from './binding.ts'
import {barriers} from './collision.ts'
import {loader} from './loading.ts'
import {dropWeight} from './recovery.ts'
import {mechanism,load,dispose} from './mechanism.ts'
import {Station,tracks,type Kind,type Event} from './station.ts'

export const gyms=new WeakMap<Walker,ReturnType<typeof setup>>()
type Slot={key:string,kind:Kind,room:Room,x:number,y:number,z:number,yaw:number,powered:boolean}
type Saved={key:string,kind:Kind,slot:string,serial:number,rolled:boolean,unresolved:boolean}
export function accepts(value:unknown){
  return Array.isArray(value)&&new Set(value.map(v=>v?.key)).size===value.length&&value.every(v=>v&&
    typeof v.key==='string'&&v.key.trim()&&Object.hasOwn(tracks,v.kind)&&/^rack-[123]-[1-7]$/.test(v.slot)&&
    typeof v.unresolved==='boolean'&&typeof v.rolled==='boolean'&&Number.isSafeInteger(v.serial)&&v.serial>=0)
}
function setup(ctx:Context){
  const {player:p,avatar,scene,rooms,physics,controls}=ctx
  const api=ctx.get<Furniture>('furniture-asset-contract'),inv=ctx.get<Inventory>('inventory-and-ownership')
  const activity=ctx.get<PlayerActivity>('player-activity-state'),arb=ctx.get<InteractionArbitration>('interaction-arbitration')
  const saved=new Map(((ctx.saved??[]) as Saved[]).map(v=>[v.key,v]))
  const live=new Map<string,NonNullable<Awaited<ReturnType<typeof attach>>>>()
  const pending=loader(name=>load(name as Kind),dispose,ctx.signal),listeners=new Set<(event:Event)=>void>()
  let serial=0,resident:Person|undefined
  const qaMode=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
  function remove(room:Room,barriers:Barrier[]){
    for(const cell of room.barriers.grid.cells.values())for(const wall of barriers){
      const i=cell.indexOf(wall)
      if(i>=0)cell.splice(i,1)
    }
  }
  async function attach(spec:Slot){
    const {key,kind:k,room:r,x,y,z,yaw}=spec
    const loaded=await pending.acquire(key,k,()=>rooms.active===r)
    if(!loaded)return
    const {resource:model,serial:gen}=loaded
    live.get(key)?.close()
    model.position.set(x,y,z);model.rotation.y=yaw;model.updateMatrixWorld(true)
    const s=new Station(k),rig=mechanism(model,s),prev=saved.get(key)
    s.power=spec.powered;s.rolled=prev?.rolled??false;s.serial=prev?.serial??0
    let slot=prev?.slot??'rack-2-4'
    const base=rig.world(stance(k)),aim=rig.world(entries[k]),[w,,d]=tracks[k]
    const placement:Placement={provider:'gym-equipment/'+key,key,revision:1,owner:'venue',permitted:['player','resident'],
      place:{anchor:key,city:'Waterloo',room:r.l.b.ref||String(r.l.b.id),level:r.level,xyz:[x,y,z],support:'floor',q:model.quaternion.toArray()}}
    const stock=bind(api,inv,k,placement,{
      room:()=>({instance:key,support:{id:'floor',pose:{center:[0,0,0],rotation:[0,0,0,1]},ancestors:[],gap:point=>point[1]-y},
        obstacles:[],required:[],connected:rooms.active===r,route:()=>rooms.active===r}),
      ready:()=>s.eligible&&(s.phase==='idle'||s.phase==='entry'),perform:()=>true,dismount:()=>s.end(true)
    })
    s.empty=!stock.ready(slot)
    const {id}=stock.handle
    let held=false,closed=false,glass:Barrier[]=[],token:string|undefined,ticket:ReturnType<Furniture["reserve"]>["token"],handle:Handle|undefined
    let original={x:p.x,y:p.y,z:p.z,a:p.heading},errors:ReturnType<typeof rig.draw>=[]
    let loose:ReturnType<typeof dropWeight>,returnBlocked=false
    const weight=()=>model.getObjectByName('dumbbell-'+slot.slice(5))!
    const fallen=()=>{
      const place=inv.get(stock.children(slot)[0])?.place
      return place&&'xyz' in place&&place.anchor.startsWith(key+'/loose/')?place:undefined
    }
    function placeBack(){
      if(returnBlocked||!s.empty||!s.permitted||!s.support||s.phase!=='idle'||!fallen()||loose&&!loose.sample().settled)return false
      if(!stock.transfer('player','return',slot))return false
      loose?.remove();loose=undefined;s.empty=false;weight().quaternion.identity();persist();return true
    }
    function force(){
      if(!held||k!=='dumbbell-rack'||!physics.bodies||!returnBlocked)return false
      const node=weight()
      loose=dropWeight(physics.bodies,inv,placement,stock.children(slot)[0],s.actor,
        {position:node.getWorldPosition(new Vector3()).toArray(),orientation:model.quaternion.toArray()})
      if(!loose)return false
      held=false;s.empty=true;s.end(true);persist()
      return true
    }
    const solids=barriers(r,model)
    scene.add(model)
    const evidence=()=>({profile:'adult',minute:Math.floor(ctx.clock.current().minute),level:rooms.active===r,
      reach:true,stance:true,clear:!glass.length&&s.eligible})
    function persist(){
      saved.set(key,{key,kind:k,slot,serial:s.serial,rolled:s.rolled,unresolved:held||!stock.ready(slot)})
      ctx.checkpoint()
    }
    function begin(actor:string,h?:Handle,selected=slot):false|'pending'{
      if(closed||s.phase!=='idle'||!s.eligible||!stock.ready(selected)||rooms.active!==r||glass.length)return false
      const player=actor==='player'
      const start=player?new Vector3(p.x,p.y+.95,p.z):rig.world([-stance(k)[0],950,stance(k)[2]])
      const end=player?base.clone().add(new Vector3(0,.95,0)):start
      if(!solids.clear(start,end,.32))return false
      for(const other of live.values()){
        if(other.s.actor===actor)return false
        if(!other.s.actor||other.r!==r)continue
        const [ow,,od]=tracks[other.s.kind]
        if(other.model.position.distanceTo(model.position)<(Math.hypot(ow,od)+Math.hypot(w,d))/2000+.7)return false
      }
      const mm=player?1000*Math.hypot(p.x-base.x,p.z-base.z):0
      if(mm>1770||player&&(!p.grounded||activity.read().hands||ctx.city.life.product||!avatar.body))return false
      if(player&&!clear(physics,{x:p.x,y:p.y+1.374,z:p.z},aim))return false
      const point=api.points(id,actor,'use',evidence()).find(a=>a.id==='exercise')
      if(point?.reason!=='ready')return false
      ticket=api.reserve({id,actor,operation:String(++serial),producer:'gym-equipment',target:'exercise',expected:point.expected},evidence()).token
      if(!ticket)return false
      if(player){
        token=activity.begin('use',{owner:'life',target:key,hands:2,movement:'cancel-on-move'})
        if(!token){api.release(ticket,'busy');ticket=undefined;return false}
        original={x:p.x,y:p.y,z:p.z,a:p.heading}
      }else{
        resident??=ctx.people.createBody(ctx.people.models[0],0).identify('gym-equipment','resident')
        scene.add(resident.group);resident.group.visible=true
      }
      const body=player?avatar.body:resident?.body
      if(body)resetHands(body)
      slot=selected;handle=h
      s.begin(actor,mm)
      return 'pending' as const
    }
    s.accept=event=>{
      if(!ticket||!s.eligible||!stock.ready(slot)||rooms.active!==r||glass.length)return false
      // Sample the actual loaded rig at the marker even when a large
      // simulation step crosses both entry and settlement.
      draw()
      if(event==='commit'&&!s.rolled&&(!errors.length||errors.some(patch=>
        !Number.isFinite(patch.mm)||patch.mm>5.000001||(patch.angle??0)>.05236)))return false
      if(event==='contact'){
        if(handle&&!handle.report('contact'))return false
        return api.contact(ticket,{...evidence(),actor:s.actor,target:'exercise',confirmed:true}).ok
      }
      const effect=()=>{
        if(!stock.transfer(s.actor,'hold',slot))return false
        held=stock.children(slot).length>0
        return true
      }
      return token?!!activity.commit(token,{effect}):effect()
    }
    s.onEvent=e=>{
      if(e.event==='commit'){handle?.report('commit');persist()}
      if(e.event==='miss'&&s.phase==='entry')handle?.report('miss')
      if(e.event==='cancel'){handle?.report('cancel','withdraw');handle=undefined}
      if(e.event==='stop'&&token)activity.recover(token)
      if(e.event==='vacated'){
        if(held){
          held=!stock.transfer(e.actor,'return',slot)
          s.empty=!stock.ready(slot)
        }
        if(ticket)api.release(ticket,'exit')
        ticket=undefined
        if(e.actor==='resident'&&resident)resident.group.visible=false
        if(e.actor==='player'&&rooms.active===r)Object.assign(p,{x:original.x,y:original.y,z:original.z,heading:original.a})
        if(token)activity.finish(token)
        token=undefined;persist()
      }
      if(e.event==='finish'){handle?.report('finish');handle=undefined}
      if(['hit','cycle','contact'].includes(e.event))ctx.sound.engine?.piano(e.event==='hit'?86:192,.034,.075,0,aim,'effects')
      for(const listener of listeners)try{listener(e)}catch{/* isolate observers */}
    }
    function offers(v:View):Action[]{
      if(closed||rooms.active!==r)return []
      if(s.actor==='player'&&s.phase==='work'){
        const context={owner:'life',token}
        const out=[action(key,'stop','Stop exercising',240,()=>s.end(),{intent:'cancel',context})]
        if(k==='punching-bag')out.push(action(key,'strike','Punch bag',240,()=>s.punch(),{slot:'primary',item:v.item,intent:'cancel',context}))
        return out
      }
      if(s.empty&&k==='dumbbell-rack'&&fallen()&&!returnBlocked&&s.permitted&&s.support){
        const target=weight().getWorldPosition(new Vector3())
        return [action(key,'return','Return dumbbell',160,placeBack,{intent:'use',context:{owner:'life',target:key,hands:1},space:space(base,1.77,.79,0,.16,target)})]
      }
      if(s.phase!=='idle'||!s.eligible||v.item!=='fists'||!p.grounded||!ctx.city.life.permits())return []
      const options=k==='dumbbell-rack'?Array.from({length:21},(_,i)=>'rack-'+(1+Math.floor(i/7))+'-'+(1+i%7)):[slot]
      return options.map(selected=>{
        const target=k==='dumbbell-rack'?rig.socket('grip-'+selected.slice(5)):aim
        return action(key+'/'+selected,'exercise',s.rolled?'Unroll mat':'Exercise',160,h=>begin('player',h,selected),
          {generation:gen,revision:s.revision,intent:'use',context:{owner:'life',target:key,hands:2},
           space:space(base,1.77,.79,0,k==='dumbbell-rack'?.16:.32,target)})
      })
    }
    function draw():void{
      if(!s.actor){
        rig.sample(slot)
        if(k==='dumbbell-rack'&&s.empty){
          const drop=loose?.sample(),position=drop?.state?.position??fallen()?.xyz
          if(position){
            const obj=weight()
            obj.visible=true;obj.position.copy(model.worldToLocal(new Vector3(...position)))
            const rotation=drop?.state?.orientation??fallen()?.q
            if(rotation)obj.quaternion.fromArray(rotation).premultiply(model.quaternion.clone().invert())
          }
        }
        solids.update()
        return
      }
      const person=s.actor==='player'?avatar:resident!
      if(person===resident)person.pose({x:base.x,y,z:base.z,heading:yaw,phase:0,moving:0,running:0,elapsed:s.now/1000,grounded:true,land:0,vy:0},()=>y)
      errors=rig.draw(person,slot,(a,b)=>solids.clear(a,b,.055)&&clear(physics,a,b))
      solids.update()
    }
    function step(dt:number,input:Input){
      if(rooms.active!==r){close();return false}
      const player=s.actor==='player'
      if(player&&(input.forward||input.right||input.jump||token!==activity.read().action?.token)){
        input.jump=false;s.end()
      }
      s.advanceTo(Math.round((s.now+1000*dt)*1e6)/1e6)
      if(player){p.elapsed+=dt;p.speed=p.moving=p.running=0}
      return player
    }
    function pane(on:boolean){
      remove(r,glass);glass=[]
      if(on){
        const g=base.clone().lerp(aim,.45)
        glass=r.barriers.box(g.x,g.z,1.3,.02,Math.atan2(base.x-aim.x,base.z-aim.z),y,2.2,true,r.l)
      }
    }
    function close(){
      if(closed)return
      closed=true
      const index=r.cleanup.indexOf(close)
      if(index>=0)r.cleanup.splice(index,1)
      s.end(true)
      if(s.actor)s.vacate()
      loose?.sample();loose?.remove()
      stock.handle.release()
      solids.dispose();remove(r,glass);dispose(model);live.delete(key)
    }
    function read(){return {key,slot,barriers:solids.count(),phase:s.phase,actor:s.actor,cycles:s.cycles,now:s.now,angle:s.angle,elapsed:s.elapsed,
      settled:loose?.sample().settled,children:stock.children(slot).map(id=>({id,place:inv.get(id)?.place})),errors,trace:s.history,revision:s.revision,base,aim}}
    const instance={s,step,draw,read,offers,begin,close,pane,model,r,rig,force,cradle:(blocked:boolean)=>returnBlocked=blocked}
    live.set(key,instance)
    r.cleanup.push(close)
    return instance
  }
  const query=(v:View)=>[...live.values()].flatMap(a=>a.offers(v))
  ctx.onCleanup(arb.register(adapter('gym-equipment',query,()=>{})))
  const stop=()=>{for(const a of live.values())a.s.end()}
  window.addEventListener('blur',stop)
  function reset(){
    pending.clear()
    for(const a of live.values())a.close()
    controls.clear()
  }
  ctx.onCleanup(()=>{window.removeEventListener('blur',stop);reset();resident?.releaseRig();resident?.group.removeFromParent();gyms.delete(p)})
  const first=()=>[...live.values()][0]
  const qa=qaMode?{
    reset,async place(kind:Kind,rolled=false){
      reset()
      const r=rooms.active!
      if(r.l.b.ref!=='CIF'||r.level!==1||!new URLSearchParams(location.search).has('gym'))throw Error('Use the isolated CIF bay')
      const [x,z]=r.world(60.19,25.16),a=r.yaw-Math.PI/2,y=r.y+.016
      const yaw=a-side(kind)*Math.PI/2
      p.teleport(x,y,z,a)
      const origin=new Vector3(x,y,z).sub(new Vector3(...metres(stance(kind))).applyAxisAngle(new Vector3(0,1,0),yaw))
      const inst=await attach({kind,room:r,x:origin.x,y,z:origin.z,yaw,key:'cif-qa-'+kind,powered:true})
      if(!inst)return false
      inst.s.rolled=rolled
      const aim=inst.rig.world(entries[kind])
      const cam=chases.get(ctx.camera)!
      let low=-.38,high=1.22
      for(let i=0;i<12;i++){
        const pitch=(low+high)/2
        cam.place(a,pitch);cam.tick(0,p,physics,true)
        cam.camera.updateMatrixWorld()
        if(aim.clone().project(cam.camera).y<0)low=pitch
        else high=pitch
      }
      inst.draw()
      return true
    },
    actor:(on:boolean)=>on?first().begin('resident'):first().s.end(),
    grant:(value:boolean)=>first().s.permitted=value,supply:(value:boolean)=>first().s.power=value,
    force:()=>first().force(),cradle:(on:boolean)=>first().cradle(on),
    block:(on:boolean)=>first().pane(on),condition:(gap:number)=>first().s.gap=gap,
    fail:(what:'support'|'slot'|'stack'|'miss'|'exit')=>{
      const s=first().s
      if(what==='support')s.support=false
      if(what==='slot')s.empty=true
      if(what==='stack')s.stackStop=s.stackStop===90?Infinity:90
      if(what==='miss')s.sleeveOffset=50
      if(what==='exit')s.obstructed=true
    },
    advanceTo:(ms:number)=>{const a=first();a.s.advanceTo(ms);a.draw();return a.read()},
    capture:()=>first().read(),trace:()=>first().s.history,detail:(show:boolean)=>first().model.visible=show,
    counters:()=>{let triangles=0;first().model.traverse(o=>{if(o instanceof Mesh)triangles+=o.geometry.index.count/3});return {bindings:live.size,triangles,pending:pending.count()}}
  }:undefined
  return {qa,attach,catalogue:tracks,offers:query,read:(key:string)=>live.get(key)?.read(),
    request:(key:string)=>live.get(key)?.begin('resident'),end:(key:string)=>live.get(key)?.s.end(),
    subscribe(fn:(e:Event)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    save:()=>[...saved.values()],step(dt:number,input:Input){let busy=false;for(const a of live.values())busy=a.step(dt,input)||busy;return busy},
    draw(){for(const a of live.values())a.draw()}}
}
export default {id:'gym-equipment',scope:'world',version:1,accepts,
  requires:['furniture-asset-contract','furniture-interactions','interaction-arbitration','inventory-and-ownership','player-activity-state','character-animation'],
  setup(ctx){const service=setup(ctx);gyms.set(ctx.player,service);return {service,save:service.save}}
} satisfies Thing

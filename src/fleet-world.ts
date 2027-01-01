import {ref,literal} from './things/localized-text-system/index.ts'
import {label as words,relabel,verbatim} from './things/localized-text-system/city.ts'
import {fleetGates} from './things/junction-control-and-signal-timing/fleet.ts'
import {trafficLight} from './streets.ts'
import {route} from './fleet-route.ts'
import {wrap} from './geo.ts'
import {Approach} from './fleet-contact.ts'
import {Person} from './people.ts'
import {suspension} from './fleet-grade.ts'
import * as T from 'three'
import {loadCold} from './things/level-of-detail/cold.ts'
import {local} from './geo.ts'
import {actions,applyFleet,initial,settle,stops,value,type Stop,type State} from './fleet.ts'
import type {CampusProps} from './site.ts'
import type {Motors} from './motors.ts'
import type {Walker} from './physics.ts'
import {rolling,chassisShade} from './motors.ts'
import {key,CityState} from './city-state.ts'
// Seconds the scripted drive stands still before it gives the controls back:
// behind something that will not move, and for any other reason. The longest
// red light lasts 62 s, so a light or a queue of cars gets more than that.
const fixedWait=6,anyWait=90
export async function installFleet(site:CampusProps,motors:Motors,p:Walker,sellerModel:T.Group,wallet:CityState,watching:(x:number,y:number,z:number)=>boolean,minute:()=>number,camera:import('./camera.ts').Chase,avatar:Person,activity?:()=>import('./things/player-activity-state/index.ts').PlayerActivity|undefined){
  const names=['sedan','utility','hatch']
  const [asset,{scene:packet},...visitors]=await Promise.all(['fleet','fleet-exchange',...names.map(n=>'visitor-'+n)].map(n=>loadCold('/assets/'+n+'.glb')))
  const geometry=(asset.scene.getObjectByName('fleet') as T.Mesh).geometry
  const park=suspension(geometry,site.plan.terrain)
  rolling(geometry,0,false,1)
  const car=new T.InstancedMesh(geometry,motors.bins[0].material,1)
  const shade=chassisShade(1)
  car.setColorAt(0,new T.Color(0xe5eaef))
  car.castShadow=car.receiveShadow=true;car.frustumCulled=false
  motors.group.add(car,shade)
  function load():State{
    const state=structuredClone(wallet.data.fleet??initial())
    state.cash.resident=Math.round(wallet.data.cash*100)
    return state
  }
  let state=load(),busy=false,error=false,blocked=false
  const seller=new Person(sellerModel,3).resident(['fleet','seller'])
  const buyer=new Person(sellerModel,5).resident(['fleet','buyer'])
  packet.visible=false
  motors.group.add(seller.group,buyer.group,packet)
  let exchange:{elapsed:number,revision:number,finish:(ok:boolean)=>void}|undefined
  const hand=new T.Vector3()
  const door=(stop:Stop)=>{
    const [x,,z,a]=stops[stop]
    return local(x,z,a,-1.41,0)
  }
  const approach=new Approach(),stranger=new Person(sellerModel,8).resident(['fleet','stranger'])
  stranger.group.visible=false
  motors.group.add(stranger.group)
  const points=(Object.keys(stops) as Stop[]).map(stop=>{
    const [,,,,x,y,z]=stops[stop]
    const q=site.interact(x,y,z,'',()=>void use(stop),1.22)
    q.repeat=true
    const [u,v]=door(stop)
    const spare=site.interact(u,site.plan.terrain.at(u,v),v,'',()=>void use(stop),.85)
    spare.repeat=true
    return {stop,q,spare}
  })
  const [ax,az]=local(stops.plaza[4],stops.plaza[6],.5,1.65,0)
  const alternative=site.interact(ax,stops.plaza[5],az,words('fleet-world.action.drive-to-petro-1-km'),()=>void use('plaza',true),.76)
  alternative.repeat=true
  const clean=(['plaza','return'] as const).map(stop=>{
    const [,,,yaw,x,y,z]=stops[stop]
    const [u,v]=local(x,z,yaw,-1.65,0)
    const q=site.interact(u,y,v,words('fleet-world.action.get-sale-papers-20'),()=>void use(stop,true),.76)
    q.repeat=true
    return {stop,q}
  })
  const visitorShade=chassisShade(1)
  const visitorsByBody=visitors.map(({scene},i)=>{
    const geometry=(scene.getObjectByName('visitor-'+names[i]) as T.Mesh).geometry
    const pose=suspension(geometry,site.plan.terrain)(stops.return)
    rolling(geometry,i,false,1)
    const mesh=new T.InstancedMesh(geometry,motors.bins[0].material,1)
    mesh.name='visitor-'+names[i]
    mesh.setColorAt(0,new T.Color(0x314759))
    mesh.setMatrixAt(0,pose)
    mesh.castShadow=mesh.receiveShadow=true
    motors.group.add(mesh)
    return {mesh,pose}
  })
  motors.group.add(visitorShade)
  function sync(){
    const shape=state.visitor?.shapeEstimate
    const body=!state.visitor?-1:shape==='utility'?1:shape==='hatch'?2:0
    visitorShade.visible=body>=0
    visitorsByBody.forEach(({mesh,pose},i)=>{
      mesh.visible=i===body
      if(mesh.visible){
        visitorShade.setMatrixAt(0,pose)
        visitorShade.instanceMatrix.needsUpdate=true
      }
    })
    const {stage,location,ml}=state
    seller.group.visible=stage<2
    buyer.group.visible=stage===11||stage===12&&!state.plate
    const matrix=park(stops[location])
    for(const mesh of [car,shade]){
      mesh.setMatrixAt(0,matrix);mesh.instanceMatrix.needsUpdate=true
      mesh.visible=escape.length>0&&state.missing||!state.missing&&(stage<7||stage>=8)
    }
    for(const {stop,q} of clean)q.radius=stop===location&&stage===6&&!state.missing&&!state.keyInside ? .76 : -1
    alternative.radius=(stage===0&&state.asked&&!state.offered||stage===3||stage===1&&!state.disputed) ? .76 : -1
    const amount=1800000
    relabel(alternative,stage===0?(state.refused?ref('fleet.offer.refuse',{amount}):ref('fleet.offer.lower',{amount:1600000})):
      stage===1?words('fleet.offer.odometer'):words('fleet-world.action.drive-to-petro-1-km'))
    const first=!state.asked?words('fleet.offer.ask'):state.offered?words('fleet.offer.inspect'):
      ref(state.refused?'fleet.offer.repeat':'fleet.offer.initial',{amount})
    const sold=ref('fleet.sale.balance',{amount:state.cash.resident})
    const labels=[first,
      state.disputed?words('fleet.purchase.verify'):ref('fleet.purchase.buy',{amount}),
      ref('fleet.purchase.register',{amount:246400}),words('fleet.route.shell'),
      ref('fleet.route.refuel',{fuel:ml/1000,amount:1434}),
      state.occupied.return?ref('fleet.route.occupied',{name:literal(state.occupied.return)}):words('fleet.route.park'),
      words(state.missing?'fleet.keys.missing':state.keyInside?'fleet.keys.spare':'fleet.keys.store'),
      ref('fleet.repair.loss',{amount:state.incident?.value??0}),
      ref('fleet.repair.estimate',{amount:60000}),ref('fleet.repair.pay',{amount:64000}),
      ref('fleet.sale.papers',{amount:2000}),ref('fleet.sale.offer',{amount:value(state)}),
      state.plate?sold:words('fleet.sale.register'),sold]
    const field=exchange?words('fleet.sale.exchange'):blocked?words('fleet.route.blocked'):error?words('fleet.sale.retry'):labels[stage]
    for(const {stop,q,spare} of points){
      const atDoor=stage===6&&!state.missing
      q.radius=stop===location&&!atDoor?1.22:-1
      spare.radius=stop===location&&atDoor ? .85 : -1
      relabel(q,field);relabel(spare,field)
    }
  }
  let trip:ReturnType<typeof route>=[],distance=0,speed=0,finish:((arrived:boolean)=>void)|undefined
  let mark=0,held=0,fixed=0
  let pose=stops[state.location],zoom=camera.distance
  let escape:ReturnType<typeof route>=[],travelled=0
  function depart(dt:number){
    if(!escape.length)return
    if(!state.missing){escape=[];return}
    const {curve,length,reverse}=escape[0]
    const next=Math.min(length,travelled+dt*(reverse?2:5))
    const {x,z}=curve.getPointAt(next/length)
    const y=site.plan.terrain.at(x,z),t=curve.getTangentAt(next/length)
    const yaw=Math.atan2(-t.x,-t.z)+(reverse?Math.PI:0)
    const a=pose[3]+T.MathUtils.clamp(wrap(yaw-pose[3]),-dt*1.4,dt*1.4)
    const [u,v]=local(x,z,a,0,reverse?2.1:-2.1)
    if(site.physics.vehicles.blocked(u,y+.16,v,.96,1.22)||Math.hypot(p.x-u,p.z-v)<1.45)return
    travelled=next;pose=[x,y,z,a]
    if(next===length){escape.shift();travelled=0}
    if(!escape.length||Math.hypot(x-p.x,z-p.z)>85){
      escape=[];car.visible=shade.visible=false
    }else draw()
  }
  function end(arrived:boolean){
    distance=speed=mark=held=fixed=0
    camera.distance=zoom;finish?.(arrived);finish=undefined
  }
  function step(dt:number){
    const leg=trip[0]
    if(!leg)return false
    p.elapsed+=dt
    const {curve,length,reverse}=leg
    // Creeping forward does not start the wait again.
    if(Math.abs(distance-mark)>2){mark=distance;held=fixed=0}
    held+=dt
    const limit=distance<155||length-distance<70?5:13
    speed=Math.min(limit,speed+dt*3,Math.sqrt(7*(length-distance))+.25)
    const stop=leg.signal
    const reader=fleetGates.get(site.physics)
    if(fixed>fixedWait||held>anyWait){
      // The car goes back to its bay, so it is no longer in the junction.
      reader?.('',0)
      trip=[];end(false)
      return true
    }
    const proceed=stop&&(reader?.(stop.movement,stop.at-distance)??(trafficLight(p.elapsed,stop.group,36)==='green'))
    if(stop&&distance<=stop.at&&!proceed){
      speed=Math.min(speed,Math.sqrt(7*Math.max(0,stop.at-distance)),(stop.at-distance)/dt)
    }
    const next=Math.min(length,distance+speed*dt)
    const {x,z}=curve.getPointAt(next/length),y=site.plan.terrain.at(x,z)
    const tangent=curve.getTangentAt(next/length)
    const yaw=Math.atan2(-tangent.x,-tangent.z)+(reverse?Math.PI:0)
    const a=pose[3]+T.MathUtils.clamp(wrap(yaw-pose[3]),-dt*1.4,dt*1.4)
    const [fx,fz]=local(x,z,a,0,reverse?2.1:-2.1)
    if(site.physics.vehicles.blocked(fx,y+.16,fz,.96,1.22)){
      speed=0
      // Traffic moves on. A bike left in the lane never does.
      fixed=site.physics.vehicles.blocked(fx,y+.16,fz,.96,1.22,false,true)?fixed+dt:0
      return true
    }
    if(stop&&next>stop.at)reader?.(stop.movement,stop.at-next)
    if(next===length)reader?.('',0)
    distance=next
    pose=[x,y,z,a]
    p.teleport(x,y,z,a)
    camera.yaw+=wrap(a-camera.yaw)*(1-Math.exp(-dt*4))
    if(next===length){
      trip.shift();distance=speed=0
      if(!trip.length)end(true)
    }
    return true
  }
  function draw(){
    if(!trip.length&&!escape.length)return
    const matrix=park(pose)
    for(const mesh of [car,shade]){
      mesh.setMatrixAt(0,matrix);mesh.instanceMatrix.needsUpdate=true
    }
  }
  async function use(stop:Stop,alternate=false,loss=false){
    if(busy||state.location!==stop||!actions[state.stage]||(state.stage===12&&state.plate))return
    const owner='transport',a=activity?.()
    const token=loss?undefined:a?.begin('enter',{owner,subtype:'fleet',target:stop,movement:'owner-controlled'})
    if(activity&&!loss&&!token)return
    busy=true;error=blocked=false
    try{
      const revision=state.revision
      if(state.stage===3||state.stage===5){
        const to=state.stage===3?(alternate?'petro':'shell'):(state.occupied.return?'plaza':'return')
        settle(load(),{id:'preview',revision,action:actions[state.stage],stop:to,minute:minute(),epoch:state.epoch})
        pose=stops[stop]
        trip=route(site.plan.data.drives!,stop,to)
        zoom=camera.distance;camera.distance=8
        camera.place(pose[3],.34)
        const {x,z,heading}=p
        if(!await new Promise<boolean>(done=>finish=done)){
          // No trip was made, so record none. Step out where it began.
          blocked=true;pose=stops[stop];sync()
          p.teleport(x,site.physics.height(x,z),z,heading)
          camera.place(heading,.21)
          return
        }
      }
      if((state.stage===1&&!alternate&&!state.disputed)||state.stage===11){
        // Check the price and title before either party offers the packet.
        settle(load(),{id:'preview',revision,action:actions[state.stage],minute:minute(),epoch:state.epoch})
        const accepted=await new Promise<boolean>(finish=>{
          exchange={elapsed:0,revision,finish}
          sync()
        })
        if(!accepted){sync();return}
      }
      const commit=()=>{
        if(token&&(!a||a!==activity?.()||!a.can('enter',{owner,token}).allowed))return
        const latest=load()
        if(latest.revision!==revision){state=latest;return}
        const dest=latest.stage===3&&alternate?'petro':latest.stage===5&&latest.occupied.return?'plaza':undefined
        const action=loss?'loss':latest.stage===0&&!latest.offered?(!latest.asked?'talk':alternate?'low':'offer'):
          latest.stage===6&&!alternate&&!latest.missing?(latest.keyInside?'takeKey':'leaveKey'):
          alternate&&latest.stage===6?'packet':latest.disputed?'correct':alternate&&latest.stage===1?'challenge':actions[latest.stage]
        const next=settle(latest,
          {
            stop:dest,
            id:crypto.randomUUID?.()??Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),revision,action,minute:minute(),epoch:latest.epoch})
        const apply=()=>{
          if(!applyFleet(wallet,latest,next))return false
          wallet.record(ref('fleet-world.event.civic-action',{action:verbatim(action)}))
          return true
        }
        if(!(wallet.fleetTransfer?wallet.fleetTransfer(next,apply):apply()))throw Error('Vehicle transfer unavailable')
        state=next
        if(loss){
          pose=stops[stop];travelled=0
          escape=route(site.plan.data.drives!,stop,'shell')
        }
      }
      if(navigator.locks)await navigator.locks.request(key,commit)
      else commit()
      sync()
      if(stop!==state.location){
        const [,,,a,x,,z]=stops[state.location]
        const yaw=a+(state.stage===6?Math.PI:Math.PI/2)
        p.teleport(x,site.physics.height(x,z),z,yaw)
        camera.place(yaw,.21)
      }
    }catch{error=true;sync()}
    finally{if(token)a?.finish(token);busy=false}
  }
  site.animate(dt=>{
    depart(dt)
    const partner=seller.group.visible?seller:buyer
    if(partner.group.visible){
      const [,,,yaw,u,,v]=stops[state.location]
      const [sx,sz]=local(u,v,yaw,-.98,0)
      const sy=site.plan.terrain.at(sx,sz)
      partner.pose({x:sx,y:sy,z:sz,heading:Math.atan2(sx-p.x,sz-p.z),elapsed:p.elapsed,phase:0,running:0,moving:0,land:0,vy:0,grounded:true},
        (x,z)=>site.plan.terrain.at(x,z),true,'talk')
    }
    if(exchange){
      const [,,,,u,,v]=stops[state.location]
      const valid=state.revision===exchange.revision&&Math.hypot(p.x-u,p.z-v)<=1.22&&partner.group.visible
      exchange.elapsed+=dt
      packet.visible=valid
      if(!valid||exchange.elapsed>=2.3){
        packet.visible=false
        exchange.finish(valid)
        exchange=undefined
      }
    }
    const [x,,z,a]=stops[state.location]
    const ground=(u:number,v:number)=>site.plan.terrain.at(u,v)
    const clear=(u:number,v:number)=>{
      const [X,Z]=local(x,z,a,u,v)
      return !site.physics.blocked(X,ground(X,Z)+.14,Z,.27,1.55)
    }
    const [dx,dz]=door(state.location)
    const exposed=state.keyInside&&state.owner==='resident'&&Math.hypot(p.x-x,p.z-z)>14&&
      !watching(dx,ground(dx,dz)+1,dz)
    const take=approach.step(dt,exposed,clear)
    stranger.group.visible=approach.distance>0
    if(stranger.group.visible){
      const [X,Z]=local(x,z,a,-1.41,approach.distance-5)
      stranger.pose({x:X,y:ground(X,Z),z:Z,heading:a+(approach.contact?-Math.PI/2:Math.PI),
        elapsed:p.elapsed,phase:approach.distance*4.6,running:0,moving:approach.contact?0:1,
        land:0,vy:0,grounded:true},ground,true,approach.contact?'talk':'walk')
    }
    if(take&&!busy)void use(state.location,false,true)
  })
  window.addEventListener('storage',e=>{if(e.key===key){const fresh=new CityState().data
    if(wallet.money)wallet.data.fleet=fresh.fleet
    else wallet.data=fresh
    state=load();sync()}})
  sync()
  function handoff(){
    if(avatar.body?.controlled)return
    if(!exchange||!packet.visible)return
    const partner=state.stage===1?seller:buyer
    const yaw=partner.group.rotation.y
    avatar.group.rotation.y=yaw+Math.PI
    const t=T.MathUtils.smoothstep(exchange.elapsed,.45,1.85)
    const received=partner===seller?t:1-t
    // Opposite hands meet under the folder. Extend the giver's arm
    // while the recipient draws the packet toward their body.
    for(const [person,side,reach] of [[partner,'R',received],[avatar,'L',1-received]] as const){
      person.bones['Arm'+side].rotation.set(.28+.51*reach,0,0)
      person.bones['Fore'+side].rotation.set(1.27-.48*reach,0,0)
    }
    partner.bones.HandR.getWorldPosition(packet.position)
    avatar.bones.HandL.getWorldPosition(hand)
    packet.position.lerp(hand,received)
    packet.position.y+=.052
    packet.rotation.y=yaw
  }
  return {get position(){return [...pose]},approach,stranger,packet,seller,buyer,handoff,read:load,step,draw,get moving(){return trip.length>0},collide(){
    if(trip.length)return
    if(state.visitor){
      const [x,y,z,a]=stops.return,b=site.physics.vehicles
      b.box(x,z,1.94,4.83,a,y-.12,1.96)
      b.line(local(x,z,a,0,-1.445),local(x,z,a,0,1.445),.97,y-.12,y+1.84)
    }
    if(!car.visible||escape.length)return
    const [x,y,z,a]=stops[state.location],b=site.physics.vehicles
    if(Math.hypot(x-p.x,z-p.z)>35)return
    b.box(x,z,2.076,4.64,a,y-.1,1.55)
    b.line(local(x,z,a,0,-1.282),local(x,z,a,0,1.282),1.038,y-.1,y+1.45)
  }}
}

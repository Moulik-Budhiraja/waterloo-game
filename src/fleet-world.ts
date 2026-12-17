import {trafficLight} from './streets.ts'
import {route} from './fleet-route.ts'
import {wrap} from './geo.ts'
import {Approach} from './fleet-contact.ts'
import {Person} from './people.ts'
import {suspension} from './fleet-grade.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {local} from './geo.ts'
import {actions,initial,settle,stops,value,type Stop,type State} from './fleet.ts'
import type {CampusProps} from './site.ts'
import type {Motors} from './motors.ts'
import type {Walker} from './physics.ts'
import {rolling,chassisShade} from './motors.ts'
import {key,CityState} from './city-state.ts'
const money=(n:number)=>'$'+(n/100).toLocaleString('en-CA',{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2})
export async function installFleet(site:CampusProps,motors:Motors,p:Walker,sellerModel:T.Group,wallet:CityState,watching:(x:number,y:number,z:number)=>boolean,minute:()=>number,camera:import('./camera.ts').Chase){
  const loader=new GLTFLoader()
  const names=['sedan','utility','hatch']
  const [asset,...visitors]=await Promise.all(['fleet',...names.map(n=>'visitor-'+n)].map(n=>loader.loadAsync('/assets/'+n+'.glb')))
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
  let state=load(),busy=false,error=''
  const seller=new Person(sellerModel,3)
  const [sx,sz]=local(stops.plaza[4],stops.plaza[6],.5,-.88,0)
  const sy=site.plan.terrain.at(sx,sz)
  motors.group.add(seller.group)
  const approach=new Approach(),stranger=new Person(sellerModel,8)
  stranger.group.visible=false
  motors.group.add(stranger.group)
  const points=(Object.keys(stops) as Stop[]).map(stop=>{
    const [,,,,x,y,z]=stops[stop]
    const q=site.interact(x,y,z,'',()=>void use(stop),1.22)
    q.repeat=true
    return {stop,q}
  })
  const [ax,az]=local(stops.plaza[4],stops.plaza[6],.5,1.65,0)
  const alternative=site.interact(ax,stops.plaza[5],az,'Drive to Petro · 1 km',()=>void use('plaza',true),.76)
  alternative.repeat=true
  const clean=(['plaza','return'] as const).map(stop=>{
    const [,,,yaw,x,y,z]=stops[stop]
    const [u,v]=local(x,z,yaw,-1.65,0)
    const q=site.interact(u,y,v,'Get sale papers · $20',()=>void use(stop,true),.76)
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
    const matrix=park(stops[location])
    for(const mesh of [car,shade]){
      mesh.setMatrixAt(0,matrix);mesh.instanceMatrix.needsUpdate=true
      mesh.visible=escape.length>0&&state.missing||!state.missing&&(stage<7||stage>=10)
    }
    for(const {stop,q} of clean)q.radius=stop===location&&stage===6&&!state.missing&&!state.keyInside ? .76 : -1
    alternative.radius=(stage===0&&state.asked&&!state.offered||stage===3||stage===1&&!state.disputed) ? .76 : -1
    alternative.label=stage===0?'Offer $16,000':stage===1?'Check seller’s 62,000 km claim':'Drive to Petro · 1 km'
    const first=!state.asked?'Talk to seller':state.offered?'Agreed · Inspect Civic LX':state.refused?'No, I need $18,000 · Offer $18,000':'I need $18,000 for my Civic · Offer $18,000'
    const labels=[first,state.disputed?'Rollback flagged · Verify service file':'84,000 km · Buy for $18,000','2 keys · Register $2,464',
      'Drive to Shell · 1 km',ml/1000+' L · Add 10 L for $14.34',state.occupied.return?state.occupied.return+' took 10 · Park in 6':'Park at plaza · Bay 10',
      state.missing?'Report missing Civic':state.keyInside?'Retrieve spare key':'Leave spare key inside','Loss '+money(state.incident?.value??0)+' · Verify recovery','Damage · Approve $600 estimate',
      'Pay repair bill · $640','84,002 km · Get sale papers $20','Sell for '+money(value(state)),
      'Sold · Balance '+money(state.cash.resident)]
    for(const {stop,q} of points){
      q.radius=stop===location?1.22:-1
      q.label=error||labels[stage]
    }
  }
  let trip:ReturnType<typeof route>=[],distance=0,speed=0,finish:(()=>void)|undefined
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
  function step(dt:number){
    const leg=trip[0]
    if(!leg)return false
    p.elapsed+=dt
    const {curve,length,reverse}=leg
    const limit=distance<155||length-distance<70?5:13
    speed=Math.min(limit,speed+dt*3,Math.sqrt(7*(length-distance))+.25)
    const stop=leg.signal
    if(stop&&distance<=stop.at&&trafficLight(p.elapsed,stop.group,36)!=='green'){
      speed=Math.min(speed,Math.sqrt(7*Math.max(0,stop.at-distance)),(stop.at-distance)/dt)
    }
    const next=Math.min(length,distance+speed*dt)
    const {x,z}=curve.getPointAt(next/length),y=site.plan.terrain.at(x,z)
    const tangent=curve.getTangentAt(next/length)
    const yaw=Math.atan2(-tangent.x,-tangent.z)+(reverse?Math.PI:0)
    const a=pose[3]+T.MathUtils.clamp(wrap(yaw-pose[3]),-dt*1.4,dt*1.4)
    const [fx,fz]=local(x,z,a,0,reverse?2.1:-2.1)
    if(site.physics.vehicles.blocked(fx,y+.16,fz,.96,1.22)){speed=0;return true}
    distance=next
    pose=[x,y,z,a]
    p.teleport(x,y,z,a)
    camera.yaw+=wrap(a-camera.yaw)*(1-Math.exp(-dt*4))
    if(next===length){
      trip.shift();distance=speed=0
      if(!trip.length){camera.distance=zoom;finish?.();finish=undefined}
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
    if(busy||state.location!==stop||!actions[state.stage])return
    busy=true;error=''
    try{
      const revision=state.revision
      if(state.stage===3||state.stage===5){
        const to=state.stage===3?(alternate?'petro':'shell'):(state.occupied.return?'plaza':'return')
        settle(load(),{id:'preview',revision,action:actions[state.stage],stop:to,minute:minute(),epoch:state.epoch})
        pose=stops[stop]
        trip=route(site.plan.data.drives!,stop,to)
        zoom=camera.distance;camera.distance=8
        camera.place(pose[3],.34)
        await new Promise<void>(done=>finish=done)
      }
      const commit=()=>{
        const latest=load()
        if(latest.revision!==revision){state=latest;return}
        const dest=latest.stage===3&&alternate?'petro':latest.stage===5&&latest.occupied.return?'plaza':undefined
        const action=loss?'loss':latest.stage===0&&!latest.offered?(!latest.asked?'talk':alternate?'low':'offer'):
          latest.stage===6&&!alternate&&!latest.missing?(latest.keyInside?'takeKey':'leaveKey'):
          alternate&&latest.stage===6?'packet':latest.disputed?'correct':alternate&&latest.stage===1?'challenge':actions[latest.stage]
        const next=settle(latest,{stop:dest,id:crypto.randomUUID?.()??Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),revision,action,minute:minute(),epoch:latest.epoch})
        const data=wallet.data
        data.fleet=next
        data.cash=next.cash.resident/100
        data.keys=data.keys.filter(k=>k!==next.vin)
        if(next.owner==='resident'&&next.keys.resident)data.keys.push(next.vin)
        wallet.record('Civic · '+action)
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
    }catch(e){error=e instanceof Error?e.message:'Retry';sync()}
    finally{busy=false}
  }
  site.animate(dt=>{
    depart(dt)
    if(seller.group.visible){
      seller.pose({x:sx,y:sy,z:sz,heading:Math.atan2(sx-p.x,sz-p.z),elapsed:p.elapsed,phase:0,running:0,moving:0,land:0,vy:0,grounded:true},
        (x,z)=>site.plan.terrain.at(x,z),true,'talk')
    }
    const [x,,z,a]=stops[state.location]
    const ground=(u:number,v:number)=>site.plan.terrain.at(u,v)
    const clear=(u:number,v:number)=>{
      const [X,Z]=local(x,z,a,u,v)
      return !site.physics.blocked(X,ground(X,Z)+.14,Z,.27,1.55)
    }
    const [dx,dz]=local(x,z,a,-1.41,0)
    const exposed=state.keyInside&&state.owner==='resident'&&Math.hypot(p.x-x,p.z)>14&&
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
  window.addEventListener('storage',e=>{if(e.key===key){wallet.data=new CityState().data;state=load();sync()}})
  sync()
  return {approach,stranger,read:load,step,draw,get moving(){return trip.length>0},collide(){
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

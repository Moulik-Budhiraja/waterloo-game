import {gallery} from './gallery.ts'
import {electronics,catalogue,hands} from '../home-electronics/index.ts'
import {readAsset} from '../asset-pipeline/index.ts'
import type {Placement,Vec} from '../furniture-asset-contract/index.ts'
import {lighting,legacy,electronic} from './consumers.ts'
import {pool,spread} from './pool.ts'
import {water,L,type Tank} from './water.ts'
import {Shape,Path,ShapeGeometry,Scene,Matrix4,Vector3,BoxGeometry,Mesh,MeshStandardMaterial,HemisphereLight,PointLight,type WebGLRenderer} from 'three'
import {chases} from '../../camera.ts'
import {Walker,Bounds,type Physics} from '../../physics.ts'
import type {Context} from '../feature-modules/index.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {furniture} from '../furniture-asset-contract/index.ts'
import {createResolver} from '../interaction-arbitration/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {homeLights,type Unit} from '../home-lighting-fixtures/service.ts'
import {registry} from '../night-light-rendering/index.ts'
import {operator,type Actor,type Event} from './operator.ts'
import {bay,suite,impact} from './room.ts'
import {zone,climate,fitBay,type Button,type System,type Bay} from './climate.ts'
import {mount,type Panel} from './panel.ts'
import {initial,graph,type Key,type Notice} from './index.ts'
import {initial as defaults,type Station} from '../furniture-interactions/fronts.ts'
import {available} from '../furniture-interactions/water.ts'
const X=-379.511470,Y=3.099,Z=81.553753
export function laboratory(ctx:Context){
  const {controls,camera:c,avatar}=ctx,cam=chases.get(c)!
  const original=controls.arbitration!,parent=avatar.group.parent!
  let current:ReturnType<typeof run>|undefined
  function run(key:Key|Button,mode:string,temp=20){
    const tank=mode.endsWith('-tank'),pump=key==='pump-enable'
    const basement=mode==='basement'
    const hvac=basement||tank||pump||['furnace','boiler','strip'].includes(mode)
    const scene=new Scene(),walls=new Bounds(),closure=new Bounds(),host=registry({trace:()=>[]})
    const surfaces:Mesh<BoxGeometry,MeshStandardMaterial>[]=[]
    function box(x:number,y:number,z:number,w:number,h:number,d:number,color:number){
      const o=new Mesh(new BoxGeometry(w,h,d),new MeshStandardMaterial({color,roughness:.8}))
      o.position.set(X+x,Y+y,Z+z);scene.add(o);surfaces.push(o)
    }
    let floor:Mesh<ShapeGeometry,MeshStandardMaterial>|undefined
    if(pump){
      const shape=new Shape()
      shape.moveTo(-4,0);shape.lineTo(4,0);shape.lineTo(4,-7);shape.lineTo(-4,-7);shape.closePath()
      const hole=new Path();hole.absarc(0,-1.5,.25,0,2*Math.PI,true);shape.holes.push(hole)
      floor=new Mesh(new ShapeGeometry(shape,48),new MeshStandardMaterial({color:0x80817c,roughness:.8}))
      floor.rotation.x=-Math.PI/2;floor.position.set(X,Y,Z);scene.add(floor)
      box(-.09,.55,1.5,.04,1.1,.04,0xb9bfc1)
      box(-.37,1.1,1.5,.6,.04,.04,0xb9bfc1)
      box(-.65,1.1,.74,.04,.04,1.48,0xb9bfc1)
      box(-.65,1.1,.02,.08,.08,.04,0x575859)
      box(-.14,1.27,.02,.075,.1,.04,0x575859)
      box(-.075,1.27,.01,.08,.01,.01,0x30363a)
    }else box(0,-.05,3.5,8,.1,7,0x80817c)
    box(0,3.05,3.5,8,.1,7,0xe6e5df)
    if(key==='selector'){
      for(const side of [-1,1])box(side*2.2,1.5,-.05,3.6,3,.1,0xafa99d)
      box(0,.5,-.05,.8,1,.1,0xafa99d);box(0,2.3,-.05,.8,1.4,.1,0xafa99d)
      box(0,.974,-.04,.9,.052,.32,0xd5cdbf);box(0,1.318,-.01,.8,.026,.08,0x536477)
      box(0,1.4655,-.04,.8,.269,.014,0xc2d8db)
      Object.assign(surfaces.at(-1)!.material,{transparent:true,opacity:.35})
    }else box(0,1.5,-.05,8,3,.1,0xafa99d)
    for(const side of [-1,1]){
      box(side*4.05,1.5,3.5,.1,3,7,0xb2b5ae);box(side*2.3,1.5,7.05,3.4,3,.1,0xafaca2)
      walls.line([X+side*4,Z],[X+side*4,Z+7],.001,Y,Y+3)
      walls.line([X+side*.6,Z+7],[X+side*4,Z+7],.001,Y,Y+3)
    }
    walls.line([X-4,Z],[X+4,Z],.001,Y,Y+3)
    const terminal=hvac?undefined:walls.line([X-.19,Z+.044],[X+.19,Z+.044],.044,Y+.95,Y+1.69)
    if(mode==='glass')closure.line([X-.5,Z+.342],[X+.5,Z+.342],.004,Y,Y+2)
    if(mode==='glass'){
      box(0,1,.342,1,2,.008,0xc2d8db)
      Object.assign(surfaces.at(-1)!.material,{transparent:true,opacity:.26,roughness:.11})
    }
    const bulb=new PointLight(0xffe6c0,0,6)
    bulb.position.set(X+(hvac?1:-1.6),Y+2.78,Z+1.6)
    scene.add(new HemisphereLight(0xfffaf0,0xbfcbdc,1.15),bulb)
    const physics={walls,closure,current:{doors:[]},stairs:[],cameraLimit:(x:number,y:number,z:number,a:number,b:number,d:number,n:number)=>
      Math.min(n,b>0?(Y+2.9-y)/b:n),viewCast:()=>1,blocked:(x:number,y:number,z:number)=>[walls,closure].some(b=>b.blocked(x,y,z,.3,1.89))} as unknown as Physics
    const scope=new AbortController(),signal=scope.signal,events:Event[]=[],changes:Notice[]=[]
    const resolver=createResolver(controls.activity!)
    let now=0,actor:Actor={id:'player',body:avatar,p:ctx.player},resident:Actor|undefined,serial=0
    const player=actor
    const origin={x:player.p.x,y:player.p.y,z:player.p.z,heading:player.p.heading,yaw:cam.yaw,pitch:cam.pitch}
    const savedCamera=c.clone()
    controls.clear()
    controls.arbitration={...original,service:resolver,edge(slot,down,control,device='keyboard'){
      if(down&&slot==='interact'&&!resolver.current().interact&&!clear(physics,{x:player.p.x,y:Y+1.62,z:player.p.z},point().aim))
        work.request(player,point(),point().verb()!,g.stats().revision,++serial)
      resolver.input({slot,down,device,control})
    },cancel:reason=>resolver.cancel(reason),present:()=>present()}
    const inventory=createInventory(undefined,()=>{},signal),damage=new DamageModel(),api=furniture(signal,{inventory,damage})
    const work=operator(ctx,api,resolver,physics,player,()=>now,e=>events.push(e),()=>mode==='miss'?.006:0)
    const seed=initial('qa/panel',{electric:true,account:true,block:true,water:true,waterAccount:true,gas:true,gasAccount:true},mode==='strip'?['dry']:[])
    if(basement||tank||pump||mode==='boiler'){
      const w=seed.water=water(basement?'electric-tank':tank?mode as Tank:undefined,pump)
      w.floor.cells=64
      if(w.pit){w.pit.volume=40*L;w.pit.inflow=6000}
      if(mode==='wet')w.floor.contacts.push({branch:'outlets',index:0,mm:2})
    }
    if(hvac&&!tank&&!pump)seed.climate=climate(basement?'furnace':mode as System,mode==='boiler'&&temp===19?[zone('dry'),zone('second')]:[zone('dry',temp,key==='selector')],temp)
    const g=graph(seed)
    const cells=Array.from({length:64},(_,i)=>({column:i%8,row:Math.floor(i/8),edges:[i-8,i-1,i+1,i+8]}))
    const films=seed.water&&pool(scene,spread(cells,0).map(i=>[
      X+(tank?-.875:.625)+cells[i].column*.25,Y,Z+(tank?.7:.625)+cells[i].row*.25]))
    if(basement)for(const x of [-1.73,-1.47])box(x,2.49,.1335,.022,.022,.267,0xc1c5c8)
    if(tank)box(.08,.54,.567,.012,1.08,.012,0x75b8c6)
    const jet=tank?surfaces.at(-1):undefined
    function paintFlow(){
      const w=g.read().water
      if(!w)return
      panel.paint()
      films?.paint(w)
      if(jet)jet.visible=g.supply('water')&&(w.failed.includes('feed')||w.tank!.open&&w.failed.some(k=>k==='inlet'||k==='vessel'))
    }
    const lights=homeLights(api,host.service,signal,()=>{},undefined,()=>now,inventory)
    let panel:Panel|Awaited<ReturnType<typeof suite>>,unit:Unit
    const point=()=>panel.controls.find(u=>u.key===key)!
    const tap={key:'qa/tap',kind:'sink',state:defaults()} as Station
    const devices=electronics(api,inventory,undefined,()=>{})
    const records=new Map<string,ReturnType<typeof devices.bind>>()
    const leases:ReturnType<typeof electronic>[]=[]
    async function clients(){
      for(const model of ['full','router','phone'] as const){
        const response=await fetch('/assets/things/home-electronics/'+model+'/manifest.json',{signal})
        const asset=readAsset(await response.json())
        signal.throwIfAborted()
        const info=catalogue[model],fixed=model==='full',support=fixed?'wall':'desk',provider='qa/'+model
        const place:Placement['place']={city:'Waterloo',room:provider,level:1,anchor:support,support,
          xyz:[0,fixed?1.2:.74,fixed?.04:0],q:[0,0,0,1]}
        const p={provider,place,key:model,owner:'H',permitted:['player'],revision:1}
        inventory.register(provider,1,{units:[{key:model,place,owner:p.owner,permitted:p.permitted,
          def:{kind:'home-electronics',mass:info.grams,size:[...info.size] as Vec,hands:hands(model),bins:{},fixed}}]})
        const h=devices.bind(asset,p,{initial:1,paint(){},note(){},project(){},clear:()=>true,
          capacity:w=>!!g.previewLoad(h.id,'outlets',w),room:()=>({instance:provider,connected:true,required:['operate'],obstacles:[],route:()=>true,
          support:{id:support,ancestors:[],pose:{center:[0,0,0],rotation:[0,0,0,1]},gap:q=>fixed?q[2]:q[1]-.74}})})
        records.set(model,h)
        if(model!=='phone')leases.push(electronic(g,h.id,devices,'player',1,()=>{throw Error('Rejected feed')}))
      }
    }
    async function stage(){
      panel=hvac?await suite(api,g,scene,signal,[X,Y,Z],key as Button,walls):await mount(api,{terminal,id:'qa/panel',city:'Waterloo',level:1,owner:'household',permitted:['player','R'],xyz:[X,Y+.95,Z],scene,
        route:()=>true,room:()=>({instance:'dry',support:{id:'wall',pose:{center:[0,0,0],rotation:[0,0,0,1]},ancestors:[],gap:p=>p[2]-Z},
          connected:true,obstacles:[],required:[key],route:()=>true})},g,signal)
      signal.throwIfAborted()
      panel.controls.forEach(work.add)
      unit=await lights.attach({id:'qa/lamp',branch:'lights',city:'Waterloo',level:1,room:'dry',plate:[X+(hvac?3:-1.6),Y+1.27,Z],
        dome:[X+(hvac?1:-1.6),Y+3,Z+1.6],owner:'household',permitted:['player'],power:true,scene,supported:()=>true,route:()=>true},signal)
      signal.throwIfAborted()
      unit.commit('player')
      g.on(e=>changes.push(e))
      lighting(g,'lights',lights)
      legacy(g,tap,'water',{supply:(s,v)=>{s.state.power=v}})
      if(mode==='clients')await clients()
      if(key==='lights')g.commitLoad(g.previewLoad('outlet','outlets',100))
      pin();return record()
    }
    function pin(){
      actor.p.teleport(point().aim.x,Y,point().aim.z+.46,0)
      cam.place(0,.23);scene.add(actor.body.group);actor.body.group.visible=true
    }
    let observing=false,evicted=false
    function observe(){
      observing=true
      actor.p.teleport(X,Y,Z+3,0)
      cam.place(0,.23)
      return record()
    }
    function present(){
      const p=actor.p
      const refresh=resolver.present, result=refresh({actor:'player',item:'fists',time:now,revision:controls.activity!.read().revision,serial:++serial,
        feet:{x:p.x,y:p.y,z:p.z},lens:c.position.clone(),ray:c.getWorldDirection(new Vector3()),yaw:cam.yaw,
        matrix:new Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).toArray(),fov:c.fov,
        width:960,height:540,device:'keyboard',clear:(a,b)=>clear(physics,a,b)})
      return result.interact?.label
    }
    function record(){
      actor.body.pose(actor.p,()=>Y,true,'walk');work.draw()
      const previous=cam.safety.resolver
      cam.safety.resolver=undefined
      try{
        const pos=new Vector3().copy(point().aim)
        let yaw=0,pitch=.49,best=Infinity
        function place(a:number,b:number){
          cam.place(a,b);cam.tick(0,actor.p,physics,true,false);c.updateMatrixWorld()
        }
        if(observing){place(0,.23);return present()}
        if(hvac){
          place(0,.23)
          c.lookAt(pos);c.updateMatrixWorld()
          return present()
        }
        for(const step of [.48,.24,.08,.025,.008,.003,.001,.0003]){
          const a=yaw,b=pitch
          for(const i of [-1,0,1])for(const j of [-1,0,1]){
            place(a+i*step,b+j*step)
            const q=pos.clone().project(c),score=Math.hypot(q.x*1.777,q.y)
            if(score<best){best=score;yaw=cam.yaw;pitch=cam.pitch}
          }
        }
        place(yaw,pitch);c.lookAt(pos);c.updateMatrixWorld()
      }finally{cam.safety.resolver=previous}
      return present()
    }
    function camera(renderer:WebGLRenderer,wide:boolean|string=false,tier=0,capture=true){
      paintFlow()
      if(panel.select(tier)!==0)throw Error('Unloaded detail')
      const saved=c.clone()
      try{
        if(wide==='close'&&pump){
          c.position.set(X+.013,Y+.74,Z+1.59);c.lookAt(X,Y,Z+1.5);c.fov=54;actor.body.group.visible=false
        }else if(wide==='back'){c.position.set(X,Y+1.4,Z-3);c.lookAt(X,Y+1.15,Z);c.fov=55}
        else if(wide==='close'&&hvac){
          const p=point().aim,offset=tank?.65:key==='selector'?.85:key==='power'?1.1:key==='wheel'?.9:.22
          c.position.set(X+.055,p.y+.03,p.z+offset);c.lookAt(X,p.y+(offset<.3?.026:0),p.z);c.fov=48
          actor.body.group.visible=false
        }else if(wide==='close'){c.position.set(X+.065,Y+1.32,Z+.426);c.lookAt(X,Y+1.32,Z);c.fov=102}
        else if(wide){c.position.set(X+2.8,Y+2.55,Z+5.8);c.lookAt(X,Y+1,Z+.6);c.fov=65}
        c.updateProjectionMatrix()
        bulb.intensity=unit.read().cd?14:0
        renderer.render(scene,c)
        return !capture?'':renderer.domElement.toDataURL().split(',')[1]
      }finally{actor.body.group.visible=true;c.copy(saved);c.updateMatrixWorld()}
    }
    function stats(){
      return {now,winner:resolver.current().interact?.label,events,changes,router:!!records.get('router')?.load(),tv:!!records.get('full')?.load(),
        battery:records.get('phone')?.snapshot().channel,water:available(tap),lamp:unit.read(),
        lights:g.supply('lights'),outlets:g.supply('outlets'),state:g.read(),...g.stats()}
    }
    function source(k:Parameters<typeof g.setSource>[0],v:boolean,r?:number){return g.setSource(k,v,r??g.read().gates[k].revision+1)}
    return {observe,impact,repairLoop:g.repairLoop,breaches:g.breaches,liquid:g.liquid,failure:g.failure,hot:(n:number)=>g.draw(n,now,++serial),
      async unloaded(ms:number,returning=false){
        if(!evicted){
          work.cancel()
          panel.controls.forEach(work.remove);panel.release();evicted=true
        }
        const remote=graph(g.read())
        remote.advance(ms);now=ms;g.restore(remote.read())
        if(returning){
          panel=await suite(api,g,scene,signal,[X,Y,Z],key as Button,walls)
          panel.controls.forEach(work.add);evicted=false
        }
      },gallery:()=>gallery(api,signal),fitBay:(patch:Partial<Bay>)=>fitBay({...bay,...patch}),fault:g.fault,stage,stats,record,camera,aim:record,source,trace:()=>events.slice(),room:()=>[X,Y,Z],damage:g.damage,force:g.confirmed,
      draw:(length:number,bend:number,watts:number)=>g.route(length,bend,true)&&!!g.previewLoad('test','outlets',watts),
      drain:(v:boolean)=>tap.state.drain=v,
      actor(){
        resident??={id:'R',p:new Walker(),body:ctx.people.createBody(ctx.people.models[0],0).identify('utilities','R')}
        avatar.group.visible=false;actor=resident;pin();record()
      },
      request:()=>work.request(actor,point(),point().verb()!,g.stats().revision,1),
      advanceTo(ms:number){
        while(now<ms){
          const dt=Math.min(10,ms-now),input=controls.tick(dt/1000,cam)
          g.advance(now+dt)
          work.step(dt,input,()=>{if(mode==='loss')source('block',false)})
          now+=dt;actor.p.elapsed+=dt/1000;controls.reconcile?.()
        }
        return stats()
      },
      checkpoint(){localStorage.setItem('qa.utilities',JSON.stringify(g.read()))},
      reload(){work.cancel();g.restore(JSON.parse(localStorage.getItem('qa.utilities')!));if(!evicted)panel.paint()},
      dispose(){
        work.dispose();resolver.dispose();controls.arbitration=original;controls.clear()
        leases.forEach(l=>l.release());devices.dispose();panel?.release();lights.stop();api.clear();scope.abort();host.stop()
        films?.release();floor?.geometry.dispose();floor?.material.dispose()
        for(const m of surfaces){m.geometry.dispose();m.material.dispose()}
        resident?.body.group.removeFromParent();parent.add(avatar.group);avatar.group.visible=true
        player.p.teleport(origin.x,origin.y,origin.z,origin.heading)
        cam.place(origin.yaw,origin.pitch);c.copy(savedCamera);c.updateMatrixWorld()
        avatar.pose(player.p,()=>origin.y,true,'walk')
      }}
  }
  function reset(){current?.dispose();current=undefined}
  const active=()=>{if(!current)throw Error('No utility room');return current}
  return {reset,dispose:reset,room:()=>active().room(),aim:()=>active().aim(),actor:()=>active().actor(),
    camera:(...args:Parameters<ReturnType<typeof run>['camera']>)=>active().camera(...args),
    source:(...args:Parameters<ReturnType<typeof run>['source']>)=>active().source(...args),
    damage:(...args:Parameters<ReturnType<typeof run>['damage']>)=>active().damage(...args),
    force:(...args:Parameters<ReturnType<typeof run>['force']>)=>active().force(...args),
    draw:(...args:Parameters<ReturnType<typeof run>['draw']>)=>active().draw(...args),
    advanceTo:(ms:number)=>active().advanceTo(ms),checkpoint:()=>active().checkpoint(),reload:()=>active().reload(),
    trace:()=>active().trace(),stats:()=>active().stats(),async stage(key:Key|Button='lights',mode='normal',temp=20){
    reset();current=run(key,mode,temp);return current.stage()
  },get active(){return current!}}
}

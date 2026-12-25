import {DamageModel,type Saved as ModelSave} from '../damage-model/model.ts'
import {DoorMaterials,type Work} from './damage.ts'
import {accepts,type Saved} from './mechanism.ts'
import type {Vec} from './fit.ts'
import {storefrontCut} from './storefront.ts'
import type {StorefrontKit} from '../door-handling/providers.ts'
import {InstancedMesh,Matrix4,Mesh,Scene,Quaternion,Vector3,type WebGLRenderer} from 'three'
import {local} from '../../geo.ts'
import {exterior} from '../audio-system/panes.ts'
import {Bounds} from '../../physics.ts'
import {mounts} from '../door-handling/mounts.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {finishPose,resetTravel} from '../character-animation/thing.ts'
import type {DoorHandling} from '../door-handling/thing.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Volume} from '../door-handling/hinge.ts'
import type {ExteriorDoors} from './index.ts'
import {id,point,type Cut,type Frame,type Stock} from './fit.ts'

type Game={grass:{mesh:import('three').InstancedMesh},terrain:import('../../terrain.ts').Terrain,arch:import('../../buildings.ts').Architecture,chase:import('../../camera.ts').Chase,
  life:import('../../life.ts').Life,render():void,freeze():void}
type Options={stock?:Stock,hand?:1|-1,panels?:2|4|6,paint?:number,storm?:boolean,sides?:0|1|2,head?:boolean,locked?:boolean,
  insert?:'diamond'|'rectangle',screen?:boolean,grid?:boolean,host?:boolean,actor?:boolean,visit?:'house'|'garage'|'lobby'|'shop',
  laminated?:boolean,reload?:{doors:Saved[],model:ModelSave,serial:number},liveDamage?:boolean,
  exitOnly?:boolean,glazed?:boolean,legacy?:boolean,credential?:boolean}
export function fixture(ctx:Context,service:ExteriorDoors){
  const {player:p,physics,controls,camera,avatar}=ctx
  const win=window as unknown as {walk:Game,exteriorDoorsQA?:unknown}
  const refreshResolver=controls.arbitration!.present
  const handling=ctx.get<DoorHandling>('door-handling')
  let kitRows=new Map<string,{generation:number,q:number,revision:number}>()
  let kitRegistrations=0
  const kit:StorefrontKit={
    bind(_owner,_rev,rows){
      kitRegistrations++
      const generations=rows.map(r=>[r.key,r.provider.read(r.key)?.generation] as const)
      let live=true
      return {ready:Promise.resolve(),release(){
        if(!live)return
        live=false;kitRegistrations--
        for(const [key,generation] of generations)if(kitRows.get(key)?.generation===generation)kitRows.delete(key)
      }}
    },
    apply(key,revision,snapshot){kitRows.set(key,{generation:snapshot.generation,q:snapshot.q,revision})},
    subscribe(){return ()=>{}}
  }
  let serial=0,revision=0,force:number|undefined=0,actor=false
  let session:{materials:DoorMaterials,saved:Saved[]}|undefined
  let retry:(()=>unknown)|undefined
  let lease:ReturnType<typeof service.bind>|undefined,resetHost:(()=>void)|undefined
  let obstruction:(()=>void)|undefined,volumes:Volume[]=[]
  const events:unknown[]=[]
  const unsubscribe=service.subscribe('',n=>{
    if(n.event==='changed'&&service.live().some(r=>r.bank.operator&&r.bank.generation===n.generation))return
    events.push(n)
    if(events.length>256)events.splice(0,128)
  })
  const current=()=>{
    const r=service.live().find(v=>v.fixture)
    if(!r)throw Error('No fitted bay')
    return r
  }
  function restore(){
    if(!lease&&!resetHost)return
    obstruction?.();obstruction=undefined
    controls.arbitration?.cancel('reset')
    lease?.release();lease=undefined;retry=undefined
    if(session){session.materials.dispose();session.materials.model.stop();session=undefined}
    resetHost?.();resetHost=undefined
    volumes=[];events.length=0
  }
  function mask(at:Frame,width:number,id=220675428){
    const game=win.walk,l=ctx.plan.layouts.find(l=>l.b.id===id)!
    const model=game.arch.live.get(l)
    if(!model?.near)throw Error('Host unavailable')
    const walls=physics.walls,original=model.group.visible,copy=new Bounds()
    const home=mounts(model.group).filter(m=>m.mode==='fixed').flatMap(m=>m.leaves.map(q=>({q,enabled:q.enabled})))
    for(const {q} of home)q.enabled=false
    for(const [key,list] of walls.grid.cells)copy.grid.cells.set(key,list.filter(w=>w.owner!==l))
    // Only the fixture gets a level floor. Keep the real grade data and
    // materials intact, and restore the exact terrain geometry on release.
    const restoreTiles:(()=>void)[]=[]
    for(const {mesh} of game.terrain.tiles.values()){
      const geometry=mesh.geometry
      geometry.computeBoundingBox()
      if(!geometry.boundingBox||geometry.boundingBox.distanceToPoint(new Vector3(at.x,at.y,at.z))>9)continue
      const temp=geometry.clone(),pos=temp.getAttribute('position')
      for(let i=0;i<pos.count;i++){
        const [u,v]=local(0,0,-at.yaw,pos.getX(i)-at.x,pos.getZ(i)-at.z)
        if(Math.abs(u)<6.85&&v> -8.25&&v<2.9)pos.setY(i,Math.min(pos.getY(i),at.y-.03))
      }
      mesh.geometry=temp
      restoreTiles.push(()=>{if(mesh.geometry===temp)mesh.geometry=geometry;temp.dispose()})
    }
    // The existing meadow follows the real plan, which has a different
    // footprint. Hide individual tufts under this test room, and only
    // restore entries that have not since been recycled by terrain travel.
    const lawn=game.grass.mesh,instances=lawn.instanceMatrix
    const tufts:[number,number,number,number][]=[]
    for(let i=0;i<lawn.count;i++){
      const j=i*16+12,x=instances.array[j],y=instances.array[j+1],z=instances.array[j+2]
      const [u,v]=local(0,0,-at.yaw,x-at.x,z-at.z)
      if(Math.abs(u)>4.23||v< -5.63||v>.34&&!(Math.abs(u)<width/2+.23&&v<.83))continue
      tufts.push([j,x,y,z])
      instances.array[j+1]=-1000
    }
    if(tufts.length){
      instances.needsUpdate=true
      restoreTiles.push(()=>{
        for(const [j,x,y,z] of tufts)if(instances.array[j]===x&&instances.array[j+2]===z&&instances.array[j+1]===-1000)
          instances.array[j+1]=y
        instances.needsUpdate=true
      })
    }
    const corner=(u:number,v:number)=>local(at.x,at.z,at.yaw,u,v)
    for(const side of [-1,1]){
      copy.line(corner(side*(width/2+.07),0),corner(side*4,0),.07,at.y,at.y+3,true)
      copy.line(corner(side*3.93,0),corner(side*3.93,-5.4),.07,at.y,at.y+3,true)
    }
    copy.line(corner(-4,-5.33),corner(4,-5.33),.07,at.y,at.y+3,true)
    const old={x:p.x,y:p.y,z:p.z,yaw:p.heading,show:avatar.group.visible,camera:camera.clone()}
    // Camera visibility alone does not remove the shell's window planes
    // from the shared acoustic and rigid-body queries.
    // A shop's interior group is independent from its facade. Keep the
    // old exit lamp, room floor and seating out of the isolated stock bay.
    const room=ctx.rooms.live.get(l)
    const rooms=(room?.layers??(room?[room]:[])).map(r=>({group:r.group,visible:r.group.visible}))
    for(const r of rooms)r.group.visible=false
    const panes=exterior.get(model.group)
    exterior.delete(model.group)
    // Assisted footsteps also need the temporary grade. The lobby's
    // original landing rises under the control and would lift the shoulder
    // during the reach even though the stock slab is level.
    const previousHeight=physics.height,own=Object.hasOwn(physics,'height')
    const floor=(x:number,z:number)=>{
      const [u,v]=local(0,0,-at.yaw,x-at.x,z-at.z)
      return Math.abs(u)<=4&&v>=-5.4&&v<=.6?at.y:previousHeight.call(physics,x,z)
    }
    physics.height=floor
    model.group.visible=false;physics.walls=copy
    return ()=>{
      for(const restore of restoreTiles)restore()
      if(panes&&!exterior.has(model.group))exterior.set(model.group,panes)
      model.group.visible=original
      for(const r of rooms)r.group.visible=r.visible
      for(const {q,enabled} of home)q.enabled=enabled
      if(physics.walls===copy)physics.walls=walls
      if(physics.height===floor){
        if(own)physics.height=previousHeight
        else Reflect.deleteProperty(physics,'height')
      }
      avatar.group.visible=old.show
      p.teleport(old.x,old.y,old.z,old.yaw);resetTravel(avatar)
      game.life.pose(p,avatar,physics,game.chase);finishPose(avatar,p.elapsed)
      camera.copy(old.camera);camera.updateMatrixWorld(true)
    }
  }
  function goal(name='main',socket='grip-out'){
    const {bank}=current(),leaf=bank.named(name)!
    const sockets=bank.sockets(leaf)
    const target=sockets.find(o=>o.socket.id===socket)??(socket==='grip-out'?sockets[0]:undefined)
    if(!target&&bank.operator?.sensor)return point(bank.frame,leaf.m,leaf.q,[0,1,0])
    const s=target?.socket,q=target?.carrier
    if(!s||!q)throw Error('Unknown socket '+name+' '+socket)
    return point(bank.frame,q.m,q.q,s.center)
  }
  function aim(name='main',u=-.19,v=.37,socket='grip-out'){
    const {bank}=current(),a=goal(name,socket),game=win.walk
    const yaw=bank.frame.yaw+(v<0?Math.PI:0)
    const [x,z]=local(a.x,a.z,yaw,u,Math.abs(v))
    p.teleport(x,bank.frame.y,z,yaw)
    resetTravel(avatar);game.life.pose(p,avatar,physics,game.chase);finishPose(avatar,p.elapsed)
    game.chase.distance=2.7;game.chase.place(yaw,.095)
    game.chase.tick(0,p,physics,false,false)
    camera.lookAt(a);camera.updateMatrixWorld(true)
    controls.arbitration?.service.advance(p.elapsed)
    refreshResolver(yaw,true)
    return inspect()
  }
  async function reset(input:Options={}){
    restore()
    const game=win.walk
    game.freeze();controls.clear();service.street.update(false)
    const garage=input.visit==='garage'
    const [x,z]=garage?[-621.046,707.925]:[-625.50,704.96]
    const frame={x,y:garage?5.719270:6.015514,z,yaw:-.587558}
    const lobby=input.visit==='lobby',shop=input.visit==='shop'
    const id=lobby?202840540:shop?2100280106:220675428
    if(lobby)Object.assign(frame,{x:592.281,y:10.8114,z:-388.530,yaw:2.032087})
    if(shop)Object.assign(frame,{x:510.272,y:13.85,z:-600.963,yaw:-1.074})
    actor=input.actor??false
    const {stock='wood',sides=0,head=false,hand=1,panels=6,paint=0,locked=false}=input
    const entry=stock==='wood'||stock==='steel'
    const cut:Cut={city:'Waterloo',building:'qa-220675428',unit:'fixture',level:1,opening:garage?'garage':'walk',
      route:'flat-bay',floor:'stock',source:'2026-12-13 map, QA stock',confidence:'fixture',ready:true,frame,
      width:entry?.9204+.30*sides:stock==='french'?1.8408:1.80975,height:entry?2.044+(head?.35:0):stock==='french'?2.044:2.0193,
      role:entry?'front':'patio',stock,hand,sides,head,panels,paint,locked,screen:input.screen,insert:input.insert,
      storm:input.storm??!!input.screen,grid:input.grid,trim:.045,recess:.22,authorize:()=>true}
    if(stock==='rolling'||stock==='sectional')Object.assign(cut,{role:'garage',width:2.7432,height:2.1336,
      depth:2.7436,overhead:.48,trim:.152,keySwitch:true,glazed:input.glazed,paired:(id:string)=>id==='fixture'})
    if(stock==='service')Object.assign(cut,{role:'service',width:1,height:2.144,exitOnly:input.exitOnly,glazed:input.glazed})
    if(stock==='lobby'||stock==='sensor')Object.assign(cut,{role:'lobby',width:stock==='lobby'?1.896:2,height:2.284,
      trim:stock==='lobby'?.8025:1.02,credential:()=>!!input.credential})
    if(stock==='shop')Object.assign(cut,{role:'shop',width:1.261,height:2.284,storefront:kit})
    cut.building='qa-'+id
    if(input.legacy){
      const l=ctx.plan.layouts.find(l=>l.b.id===id)!,model=game.arch.live.get(l)!
      Object.assign(cut,storefrontCut(l,model,model.panels[0],{ready:true,route:'shop',floor:'ground',source:'game panel',
        confidence:'authored',storefront:kit,locked:false}))
      const visible=avatar.group.visible
      resetHost=()=>{avatar.group.visible=visible}
    }else resetHost=mask(frame,cut.width,id)
    try{
      cut.laminated=input.laminated
      cut.authorizeRepair=actor=>actor==='crew'
      if(!input.liveDamage){
        if(input.reload&&!accepts(input.reload.doors))throw Error('Bad QA door save')
        const model=new DamageModel(input.reload?.model)
        session={materials:new DoorMaterials(model),saved:input.reload?.doors??[]}
        if(input.reload)serial=Math.max(serial,input.reload.serial)
      }
      lease=service.bind('qa',++revision,[cut],{fixture:true,session,manual:!input.host,bucket:force,occupants:()=>actor?
        [{id:'player',x:p.x,y:p.y,z:p.z,r:.30,h:1.74},...volumes]:volumes})
      await lease.ready
      const {bank}=current()
      // A frozen QA run steps the same mechanism at exact event times.
      // Reinstall at each requested pose, including fractional solver ticks.
      if(!input.host)bank.drive=undefined
      avatar.group.visible=actor
      if(actor){
        if(stock==='service'&&input.exitOnly)return aim('main',-.19,-.37,'grip-in')
        if(stock==='lobby')return aim('main',-.19,.35,'press-out')
        if(bank.operator?.garage)return aim('main',-.19,.37,'key-out')
        if(stock!=='sensor')return aim(input.storm?'storm':'main')
      }
      return inspect()
    }catch(e){restore();throw e}
  }
  function inspect(){
    const {bank,model,sound}=current()
    const vehicle=service.solver.states().find(s=>s.owner==='home-test'&&s.id==='car')
    const winner=controls.arbitration?.service.current().interact
    const [u,v]=local(0,0,-bank.frame.yaw,p.x-bank.frame.x,p.z-bank.frame.z)
    const op=bank.operator,legacy=bank.assembly.cut.legacy
    const shop=legacy?win.walk.arch.live.get(ctx.plan.layouts.find(l=>l.b.id===2100280106)!)!.panels[0]:undefined
    return {time:bank.time,vehicle:vehicle?.position??null,generation:bank.generation,power:op?.power??false,coupled:op?.coupled??false,clearance:op?.clearance??null,indicator:op?.indicator??null,
      kit:kitRegistrations,kitPose:kitRows.get(bank.named('main')!.m.key)??null,legacy:!shop?null:{count:shop.parts!.length,
        children:shop.parts![0].children.length,yaw:shop.parts![0].rotation.y-shop.yaw,q:shop.open,prints:+!!shop.notice},
      owner:handling.read(bank.named('main')!.m.key)?.owner??null,parts:bank.parts(bank.named('main')!.m.key),
      audio:sound.stats(),frame:bank.frame,feet:[p.x,p.y,p.z],u,v,grounded:p.grounded,offer:winner?.key??null,control:winner?.label??null,
      bodies:service.solver.states().filter(s=>s.owner===id).length,draws:model.draws,
      triangles:bank.leaves.reduce((n,p)=>n+p.m.triangles,0),events:bank.operator?events.slice(-24):events.slice(),
      hp:bank.damage?.materials.model.hp,
      leaves:Object.fromEntries(bank.leaves.map(({m,q,revision,locked,target,blocked,hold,breached,jammed,detached,mass})=>[m.name,
        {q,revision,locked,target,blocked,hold,breached,jammed,detached,mass,angle:q*m.arc,distance:q*m.track,provider:handling.read(m.key)?.q??null}]))}
  }
  function snap(q:number,name='main'){
    if(!(q>=0&&q<=1))throw Error('Invalid pin')
    const r=current(),p=r.bank.named(name)!
    r.bank.pin(p,q)
    r.bodies.snap();service.refresh()
    return inspect()
  }
  function contact(name='main',action:'grip'|'release'|'hold'|'lock'|'bolts'='grip',side:1|-1=1){
    const {bank}=current(),p=bank.named(name)!
    const part=action==='lock'?'bolt':action==='bolts'?'edge':p.m.track?'pull':name==='passive'?'frame':'lever'
    return handling.request(p.m.key,p.revision,'fixture',++serial,{generation:bank.generation,side,part,
      phase:action==='hold'||action==='release'?action:'contact'})
  }
  function advance(end:number){
    const row=current(),{bank}=row
    if(!Number.isFinite(end)||bank.time>end+1e-9||end-bank.time>20)throw Error('Invalid QA time')
    const before=bank.leaves.map(s=>s.q)
    for(;bank.time<end-1e-9;){
      const dt=Math.min(actor?1/120:1/30,end-bank.time)
      bank.advance(dt)
      if(actor){
        p.elapsed+=dt
        win.walk.life.pose(p,avatar,physics,win.walk.chase);finishPose(avatar,p.elapsed)
        controls.arbitration!.service.advance(p.elapsed)
      }
      service.update(dt)
    }
    if(bank.leaves.some((s,i)=>s.q!==before[i]))row.bodies.snap()
    if(actor)refreshResolver(bank.frame.yaw,true)
    return inspect()
  }
  function fault(mode:'clear'|'unlock'|'partition'|'blur'|'focus'|'unload'){
    obstruction?.();obstruction=undefined
    if(mode==='blur'||mode==='focus')window.dispatchEvent(new Event(mode))
    if(mode==='unload'){restore();return}
    if(mode==='unlock')return contact('main','lock',-1)
    if(mode!=='partition')return
    const a=service.input.attempt!
    const shoulder=avatar.body!.bones['Arm'+a.choice.arm].getWorldPosition(new Vector3())
    const target=goal()
    const orientation=new Quaternion().setFromUnitVectors(new Vector3(0,0,1),target.clone().sub(shoulder).normalize())
    const obstacle=service.solver.registerBody({owner:'home-test',id:'partition',mode:'static',group:'door-stop',
      position:shoulder.lerp(target,.5).toArray(),orientation:orientation.toArray(),
      parts:[{id:'partition',shape:{kind:'box',half:[.08,.08,.003]}}]})
    if(!obstacle.ok)throw Error(obstacle.reason)
    obstruction=obstacle.remove
  }
  const late:(()=>void)[]=[]
  async function replace(stall=false){
    const cut={...current().bank.assembly.cut,stage:stall?()=>new Promise<void>(resolve=>late.push(resolve)):undefined}
    const replacement=service.bind('qa',++revision,[cut],{fixture:true,session,manual:true,occupants:()=>volumes})
    try{
      await replacement.ready
      lease=replacement
      current().bank.drive=undefined
      return 'ready'
    }catch(e){replacement.release();if(stall)return 'failed';throw e}
  }
  function receipts(){
    const {bank}=current(),d=bank.damage!
    return Object.fromEntries(bank.leaves.map(p=>[p.m.name,{
      parts:Object.fromEntries(d.snapshot(p).map(c=>[c.name,c])),
      releases:d.history(p)?.releases??[],shapes:p.m.boxes.map(b=>b.id),sockets:p.m.sockets.map(s=>s.id)
    }]))
  }
  function line(name='main',u=0,h=1.40,depth=.32){
    const {bank}=current(),leaf=bank.named(name)!
    const from=point(bank.frame,leaf.m,leaf.q,[u,h,depth]).toArray()
    const to=point(bank.frame,leaf.m,leaf.q,[u,h,-depth]).toArray()
    return {from,to}
  }
  const api={
    peak(renderer:WebGLRenderer){
      const {pack}=current().stock.materials
      const scenes=[new Scene(),new Scene()],instances:InstancedMesh[]=[]
      const groups=[8,32,160],results=[]
      const lens=camera.clone()
      lens.position.set(0,18,85);lens.lookAt(0,18,0);lens.updateMatrixWorld()
      const gl=renderer.getContext(),pixel=new Uint8Array(4)
      try{
        for(const scene of scenes){
          let start=0
          for(const n of groups){
            for(const mesh of api.shell()){
              if(!(mesh instanceof Mesh))continue
              const batch=new InstancedMesh(mesh.geometry,mesh.material,n)
              for(let i=0;i<n;i++){
                const j=start+i
                batch.setMatrixAt(i,new Matrix4().makeTranslation((j%20-9.5)*4,Math.floor(j/20)*4,0))
              }
              scene.add(batch);instances.push(batch)
            }
            start+=n
          }
          renderer.info.reset()
          renderer.render(scene,lens)
          gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          const {calls,triangles}=renderer.info.render
          results.push({calls,triangles})
        }
        return {results,groups,bytes:pack?.bytes,compressed:pack?.compressed,mips:pack?.arrays.map(a=>a.mipmaps?.length)}
      }finally{for(const mesh of instances)mesh.dispose()}
    },
    forceLevel(full:boolean){return service.live().reduce((sum,r)=>sum+r.model.forceLevel(full),0)},
    pairedCost(enabled:boolean){
      return api.shell().map(mesh=>{
        const m=mesh as import('three').Mesh
        m.visible=enabled&&m.geometry.drawRange.count>0
        return {name:m.name,triangles:m.geometry.drawRange.count/3,shadow:m.castShadow,
          bytes:Object.values(m.geometry.attributes).reduce((n,a)=>n+a.array.byteLength,m.geometry.index!.array.byteLength)}
      })
    },
    async census(){service.street.update();return {...await service.street.ready(),rows:service.audit('Waterloo')}},reset,fit:reset,aim,snap,inspect,advance,contact,fault,restore,receipts,
    archive(){
      const {bank}=current()
      if(!session)throw Error('Only the isolated session can be exported')
      return JSON.parse(JSON.stringify({doors:bank.save(),model:session.materials.model.save(),serial}))
    },
    reload(input:Options){
      return reset({...input,reload:api.archive()})
    },
    threshold(occupied:boolean){
      const {x,y,z}=current().bank.frame
      volumes=occupied?[{x,y,z,r:.30,h:1.70,id:'walker'}]:[]
    },
    replay:()=>retry?.(),
    along(name:string,u:number,h:number){
      const {from,to}=line(name,u,h),filter={owner:id,actors:false}
      return {rays:service.solver.ray(from,to,filter).map(v=>v.part),
        sweeps:service.solver.sweep({kind:'sphere',radius:.055},{position:from},{position:to},filter).map(v=>v.part)}
    },
    blow(cause:'fist'|'kick'|'tool',name='main',u=0,h=1.40,dose=20,bare=true){
      const {bank,bodies}=current(),{from,to}=line(name,u,h,.40)
      const [contact]=service.solver.ray(from,to,{owner:id,actors:false})
      const p=contact&&bank.leaves.find(q=>bodies.handle(q)===contact.body)
      if(!p)return {status:'miss'}
      const c=bank.damage!.surface(p,contact.part)
      if(!c)return {status:'miss'}
      const {generation}=bank,{revision}=p,n=++serial,direction=new Vector3(...to).sub(new Vector3(...from)).normalize().toArray()
      const base={part:c.name,generation,producer:'exterior-qa',incident:'stroke/'+n,point:contact.point,direction}
      retry=cause==='kick'?()=>handling.request(p.m.key,revision,'player',n,{...base,phase:'impact',
        strength:dose,velocity:direction,retention:'kick',material:c.def.profile}):
        ()=>service.apply(p.m.key,revision,{...base,phase:'impact',cause,dose,bare,actor:'player',revision,serial:n})
      return retry()
    },
    // Inject a measured point on a named component for the destructive
    // inventory pass. Gameplay contacts and the reach test use the solver.
    part(name:string,part:string,dose=200){
      const {bank}=current(),p=bank.named(name)!,box=p.m.boxes.find(b=>b.part===part)
      if(!box)return {status:'miss'}
      return service.apply(p.m.key,p.revision,{actor:'tool',generation:bank.generation,producer:'inventory',part,
        incident:'inventory/'+ ++serial,serial,revision:p.revision,phase:'impact',cause:'tool',dose,
        direction:[0,0,-1],point:point(bank.frame,p.m,p.q,box.center).toArray()})
    },
    repair(name:string,part:string,phase:Exclude<Work['phase'],'impact'>,job='job',replacement=true,amount=100){
      const {bank}=current(),p=bank.named(name)!,{revision}=p
      const receipt={actor:'crew',generation:bank.generation,producer:'crew',part,job,phase,replacement,amount,
        revision,incident:'job/'+ ++serial,serial}
      retry=()=>service.apply(p.m.key,revision,receipt)
      return retry()
    },
    takeover(model:string){
      const {bank,sound}=current(),p=bank.named(model)!,events:string[]=[]
      const release=sound.bind(e=>events.push(e.cue))
      const before=sound.stats()
      bank.cue(p,'impact')
      release()
      return {before,after:sound.stats(),events}
    },
    effect(name='main'){
      const {bank,sound}=current()
      bank.cue(bank.named(name)!,'impact')
      return sound.stats()
    },
    position(u:number,v:number){
      const {bank}=current(),{frame}=bank
      const [x,z]=local(frame.x,frame.z,frame.yaw,u,v)
      p.teleport(x,frame.y,z,frame.yaw)
      resetTravel(avatar);win.walk.life.pose(p,avatar,physics,win.walk.chase);finishPose(avatar,p.elapsed)
      win.walk.chase.place(frame.yaw,0);win.walk.chase.tick(0,p,physics,false,false)
      return inspect()
    },
    replace,
    async obsolete(){for(const resolve of late.splice(0))resolve();await Promise.resolve();return inspect()},
    forceBucket(n?:number){force=n},
    command(part:string,side:1|-1=-1,remote?:number){
      const {bank}=current(),leaf=bank.leaves.find(q=>q.m.mass&&bank.parts(q.m.key).includes(part))??bank.named('main')!
      const [x,z]=local(bank.frame.x,bank.frame.z,bank.frame.yaw,bank.assembly.options.width/2+.35,(remote??0)-.095)
      const intent={generation:bank.generation,side,part,phase:remote===undefined?'contact' as const:'motor' as const,
        origin:remote===undefined?undefined:{x,z,y:bank.frame.y+2.04,approach:true,inside:false}}
      return handling.request(leaf.m.key,leaf.revision,'fixture',++serial,intent)
    },
    power(value:boolean){const {bank}=current();service.power(bank.named('main')!.m.key,value);return inspect()},
    grant(){const {bank}=current();return service.grant(bank.named('main')!.m.key,'fixture',1,bank.time+5)},
    sensor(v:number,speed=-2,permitted=true){
      const {bank}=current(),{frame}=bank,[x,z]=local(frame.x,frame.z,frame.yaw,0,v)
      const body={x,z,y:frame.y,r:.30,h:1.70,id:'walker',velocity:speed,connected:true,visible:true,eligible:permitted}
      volumes=[body]
      return service.sensor(bank.named('main')!.m.key,body)
    },
    vehicle(present:boolean){
      const {bank}=current(),{frame}=bank
      obstruction?.();obstruction=undefined
      volumes=present?[{id:'car',x:frame.x,y:frame.y,z:frame.z,r:.9,h:1.8}]:[]
      if(!present)return
      const cube=service.solver.registerBody({owner:'home-test',id:'car',mode:'static',group:'door-stop',accepts:['home','solid'],
        position:[frame.x,frame.y+.9,frame.z],orientation:new Quaternion().setFromAxisAngle(new Vector3(0,1,0),frame.yaw).toArray(),
        parts:[{id:'body',shape:{kind:'box',half:[.9,.9,.9]}}]})
      if(!cube.ok)throw Error(cube.reason)
      obstruction=cube.remove
    },
    occupancy(present:boolean){
      const {frame}=current().bank,[x,z]=local(frame.x,frame.z,frame.yaw,0,.64)
      volumes=present?[{x,y:frame.y,z,r:.30,h:1.70,id:'walker'}]:[]
    },
    probe(u=0,v=0){
      const {bank}=current(),{frame}=bank,[x,z]=local(frame.x,frame.z,frame.yaw,u,v)
      const body={x,z,y:frame.y,r:.29,h:1.74,id:'probe'}
      const hits=service.solver.overlap({kind:'capsule',radius:.29,halfLength:.58},{position:[x,frame.y+.87,z]},{owner:id,actors:false})
      return {clear:bank.aperture(bank.named('main')!.m.key,body),solver:hits.filter(h=>!h.part.includes('sill')).map(h=>h.part),
        grid:!!physics.homeDoors?.blocked(x,frame.y+.14,z,.29,1.56)}
    },
    shell:()=>current().model.parent.children.filter(o=>o.name.startsWith(id+'/')),
    registrations:()=>({bodies:service.solver.states().filter(s=>s.owner===id).length,banks:service.live().length,
      providers:controls.arbitration?.service.registered??0,kit:kitRegistrations,applied:kitRows.size})
  }
  win.exteriorDoorsQA=api
  const remove='__take' in window?registerCapture(id,{
    async prepare(params){await reset(params as Options);return inspect()},
    async ready(){current()},target(){return goal().toArray()},observe:()=>lease?inspect():null,dispose:restore
  }):()=>{}
  return ()=>{restore();unsubscribe();remove();if(win.exteriorDoorsQA===api)delete win.exteriorDoorsQA}
}

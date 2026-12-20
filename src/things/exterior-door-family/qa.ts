import {Quaternion,Vector3} from 'three'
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

type Game={terrain:import('../../terrain.ts').Terrain,arch:import('../../buildings.ts').Architecture,chase:import('../../camera.ts').Chase,
  life:import('../../life.ts').Life,render():void,freeze():void}
type Options={stock?:Stock,hand?:1|-1,panels?:2|4|6,paint?:number,storm?:boolean,sides?:0|1|2,head?:boolean,locked?:boolean,
  insert?:'diamond'|'rectangle',screen?:boolean,grid?:boolean,host?:boolean,actor?:boolean,visit?:'house'|'garage'}
export function fixture(ctx:Context,service:ExteriorDoors){
  const {player:p,physics,controls,camera,avatar}=ctx
  const win=window as unknown as {walk:Game,exteriorDoorsQA?:unknown}
  const refreshResolver=controls.arbitration!.present
  const handling=ctx.get<DoorHandling>('door-handling')
  let serial=0,revision=0,force:number|undefined=0,actor=false
  let lease:ReturnType<typeof service.bind>|undefined,resetHost:(()=>void)|undefined
  let obstruction:(()=>void)|undefined,volumes:Volume[]=[]
  const events:unknown[]=[]
  const unsubscribe=service.subscribe('',n=>events.push(n))
  const current=()=>{
    const r=service.live().find(v=>v.fixture)
    if(!r)throw Error('No fitted bay')
    return r
  }
  function restore(){
    if(!lease&&!resetHost)return
    obstruction?.();obstruction=undefined
    controls.arbitration?.cancel('reset')
    lease?.release();lease=undefined
    resetHost?.();resetHost=undefined
    volumes=[];events.length=0
  }
  function mask(at:Frame,width:number){
    const game=win.walk,l=ctx.plan.layouts.find(l=>l.b.id===220675428)!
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
    const corner=(u:number,v:number)=>local(at.x,at.z,at.yaw,u,v)
    for(const side of [-1,1]){
      copy.line(corner(side*(width/2+.07),0),corner(side*4,0),.07,at.y,at.y+3,true)
      copy.line(corner(side*3.93,0),corner(side*3.93,-5.4),.07,at.y,at.y+3,true)
    }
    copy.line(corner(-4,-5.33),corner(4,-5.33),.07,at.y,at.y+3,true)
    const old={x:p.x,y:p.y,z:p.z,yaw:p.heading,show:avatar.group.visible,camera:camera.clone()}
    // Camera visibility alone does not remove the shell's window planes
    // from the shared acoustic and rigid-body queries.
    const panes=exterior.get(model.group)
    exterior.delete(model.group)
    model.group.visible=false;physics.walls=copy
    return ()=>{
      for(const restore of restoreTiles)restore()
      if(panes&&!exterior.has(model.group))exterior.set(model.group,panes)
      model.group.visible=original
      for(const {q,enabled} of home)q.enabled=enabled
      if(physics.walls===copy)physics.walls=walls
      avatar.group.visible=old.show
      p.teleport(old.x,old.y,old.z,old.yaw);resetTravel(avatar)
      game.life.pose(p,avatar,physics,game.chase);finishPose(avatar,p.elapsed)
      camera.copy(old.camera);camera.updateMatrixWorld(true)
    }
  }
  function goal(name='main',socket='grip-out'){
    const {bank}=current(),q=bank.named(name)!
    const s=q.m.sockets.find(s=>s.id===socket)
    if(!s)throw Error('Unknown socket '+name+' '+socket)
    return point(bank.frame,q.m,q.q,s.center)
  }
  function aim(name='main',u=-.19,v=.37,socket='grip-out'){
    const {bank}=current(),a=goal(name,socket),game=win.walk
    const yaw=bank.frame.yaw
    const [x,z]=local(a.x,a.z,yaw,u,v)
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
    game.freeze();controls.clear()
    const garage=input.visit==='garage'
    const [x,z]=garage?[-621.046,707.925]:[-625.50,704.96]
    const frame={x,y:garage?5.719270:6.015514,z,yaw:-.587558}
    actor=input.actor??false
    const {stock='wood',sides=0,head=false,hand=1,panels=6,paint=0,locked=false}=input
    const entry=stock==='wood'||stock==='steel'
    const cut:Cut={city:'Waterloo',building:'qa-220675428',unit:'fixture',level:1,opening:garage?'garage':'walk',
      route:'flat-bay',floor:'stock',source:'2026-12-13 map, QA stock',confidence:'fixture',ready:true,frame,
      width:entry?.9204+.30*sides:stock==='french'?1.8408:1.80975,height:entry?2.044+(head?.35:0):stock==='french'?2.044:2.0193,
      role:entry?'front':'patio',stock,hand,sides,head,panels,paint,locked,screen:input.screen,insert:input.insert,
      storm:input.storm??!!input.screen,grid:input.grid,trim:.045,recess:.22,authorize:()=>true}
    resetHost=mask(frame,cut.width)
    try{
      lease=service.bind('qa',++revision,[cut],{fixture:true,manual:!input.host,bucket:force,occupants:()=>actor?
        [{id:'player',x:p.x,y:p.y,z:p.z,r:.30,h:1.74},...volumes]:volumes})
      await lease.ready
      const {bank}=current()
      // A frozen QA run steps the same mechanism at exact event times.
      // Reinstall at each requested pose, including fractional solver ticks.
      if(!input.host)bank.drive=undefined
      avatar.group.visible=actor
      if(actor)return aim(input.storm?'storm':'main')
      return inspect()
    }catch(e){restore();throw e}
  }
  function inspect(){
    const {bank,model,sound}=current()
    const winner=controls.arbitration?.service.current().interact
    const [u,v]=local(0,0,-bank.frame.yaw,p.x-bank.frame.x,p.z-bank.frame.z)
    return {time:bank.time,audio:sound.stats(),frame:bank.frame,feet:[p.x,p.y,p.z],u,v,grounded:p.grounded,offer:winner?.key??null,control:winner?.label??null,
      bodies:service.solver.states().filter(s=>s.owner===id).length,draws:model.draws,
      triangles:bank.leaves.reduce((n,p)=>n+p.m.triangles,0),events:events.slice(),
      leaves:Object.fromEntries(bank.leaves.map(({m,q,revision,locked,target,blocked,hold})=>[m.name,
        {q,revision,locked,target,blocked,hold,angle:q*m.arc,distance:q*m.track,provider:handling.read(m.key)?.q??null}]))}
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
  const api={reset,fit:reset,aim,snap,inspect,advance,contact,fault,restore,
    forceBucket(n?:number){force=n},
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
      providers:controls.arbitration?.service.registered??0})
  }
  win.exteriorDoorsQA=api
  const remove='__take' in window?registerCapture(id,{
    async prepare(params){await reset(params as Options);return inspect()},
    async ready(){current()},target(){return goal().toArray()},observe:()=>lease?inspect():null,dispose:restore
  }):()=>{}
  return ()=>{restore();unsubscribe();remove();if(win.exteriorDoorsQA===api)delete win.exteriorDoorsQA}
}

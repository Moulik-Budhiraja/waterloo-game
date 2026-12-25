import {parts,rotation} from './fit.ts'
import {calls} from './surfaces.ts'
import type {Context} from '../feature-modules/index.ts'
import type {createReach} from './service.ts'
import {readPose,readSocket} from '../character-animation/rig.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {Vector3,WebGLRenderer} from 'three'
import type {Chase} from '../../camera.ts'
type Walk={update:(dt:number,snap?:boolean)=>void,render:()=>void,chase:Chase,renderer:WebGLRenderer,
  go:(x:number,z:number,yaw:number,pitch:number)=>Promise<unknown>}
export function fixture(ctx:Context,s:ReturnType<typeof createReach>){
  const {rooms,avatar,player:p,controls,scene}=ctx
  const game=()=>(window as unknown as {walk:Walk}).walk
  const events:unknown[]=[],resolver:unknown[]=[]
  let elapsed=0,origin=0,key='A',goal=new Vector3()
  ctx.onCleanup(s.subscribe(e=>events.push({...e,ms:Math.round((e.time-origin)*1000)})))
  ctx.onCleanup(controls.arbitration!.service.subscribe(e=>{
    if(e.event!=='reject')resolver.push(e)
  }))
  function snapshot(){
    const body=avatar.body!,w=game(),room=rooms.active
    const pose=readPose(body,p.elapsed),q=goal.clone().project(ctx.camera)
    return JSON.parse(JSON.stringify({elapsed,key,events,resolver,origin,feet:[p.x,p.y,p.z],heading:p.heading,
      chase:[w.chase.yaw,w.chase.pitch],eye:ctx.camera.position.toArray(),projection:[q.x*480,q.y*270],
      action:controls.activity!.read().action,offer:controls.arbitration!.service.current().interact,
      proof:ctx.city.life.validatedAt,card:ctx.city.life.watcard?.parent?.name??null,visible:ctx.city.life.watcard?.visible,
      pose,pad:readSocket(body,'fingertipR').position?.toArray(),state:s.read(),...s.debug(),
      bowls:room?.group.children.filter(m=>m.name==='My Pantry turntable').map(m=>m.rotation.y),
      lamps:room?.group.children.filter(m=>m.name==='My Pantry light').map(m=>m.visible)}))
  }
  function drawPair(){
    const w=game(),c=ctx.camera.clone()
    w.render()
    const counts=()=>{
      const {render,memory}=w.renderer.info
      return [render.calls,render.triangles,memory.textures]
    }
    const chase=w.renderer.domElement.toDataURL(),front=counts()
    c.position.set(-460.514151,8.9,134.461788)
    c.lookAt(-458.600462,7.9,136.549536)
    if(key==='ION'){
      c.position.set(86.4,8.24,-338.4)
      c.lookAt(83.35,7.1,-337.4)
    }
    c.fov=56;c.updateProjectionMatrix();c.updateMatrixWorld()
    w.renderer.info.reset();w.renderer.render(scene,c)
    return {chase,wide:w.renderer.domElement.toDataURL(),front,back:counts()}
  }
  async function reset(station='A',reuse=false,history=false){
    s.reset()
    if(!history)events.length=resolver.length=0
    const w=game(),l=ctx.plan.layouts.find(l=>l.b.id===1246717243)!,d=l.doors[0]
    if(station==='ION'){
      const yaw=.6153658647387135
      await w.go(83.48869916419618,-337.1021314011582,yaw,.28)
      w.chase.distance=4.85;w.chase.place(yaw+.68,.53)
      key=station;goal.set(83.266046,7.342397,-337.642289)
      origin=p.elapsed;elapsed=0;avatar.feet.reset()
      w.update(0,true);w.update(0,true);w.render()
      return snapshot()
    }
    if(!reuse)await w.go(d.x,d.z,d.yaw,.14)
    const r=rooms.load(l,1)
    await r.ready;if(rooms.active!==r)rooms.enter(r)
    const shift=station==='B'?1.425:0,yaw=r.yaw+Math.PI
    const [x,z]=r.world(-21.217+shift,19.526),[u,v]=r.world(-21.497+shift,20.326)
    p.teleport(x,r.y,z,yaw-.3)
    key=station;goal.set(u,r.y+1.271,v)
    w.chase.distance=2.7;w.chase.place(yaw,.35)
    origin=p.elapsed;elapsed=0
    avatar.feet.reset()
    w.update(0,true);w.update(0,true);if(!reuse)w.render()
    return snapshot()
  }
  function approach(family:string){
    const r=rooms.active!,w=game()
    const list=family==='lift'?r.elevators.flatMap(l=>calls.get(l)??[]):
      [...new Set([...r.activity.points.cells.values()].flat())].filter(q=>q.product==='drink')
    const tried=[]
    for(const q of list){
      const part=parts.get(q)
      if(!part)continue
      const {center,yaw}=part
      for(const depth of [.5,.42,.57]){
        const point=new Vector3(-.19,0,depth).applyMatrix4(rotation(yaw)).add(center)
        if(ctx.physics.blocked(point.x,q.y+.14,point.z,.291,1.56))continue
        p.teleport(point.x,q.y,point.z,yaw)
        goal.copy(center);elapsed=0;origin=p.elapsed
        avatar.feet.reset();w.chase.distance=2.7;w.chase.place(yaw,.35)
        w.update(0,true);w.update(0,true)
        const {offer,reason}=snapshot()
        tried.push([q.label,depth,offer?.verb,reason])
        if(offer?.point&&center.distanceTo(new Vector3().copy(offer.point))<.001){
          events.length=resolver.length=0
          return {offer,tried}
        }
      }
    }
    return {tried}
  }
  function advanceTo(ms:number){
    if(!Number.isInteger(ms)||ms<elapsed)throw Error('Invalid time')
    while(elapsed<ms){
      const step=Math.min(ms-elapsed,10)
      game().update(step/1000);elapsed+=step
    }
    return snapshot()
  }
  function press(down=true){controls.arbitration!.edge('interact',down,'KeyE','keyboard')}
  const api={approach,reset,press,advanceTo,snapshot,drawPair,measure:()=>s.benchmark(goal),obstacle:s.obstacle,invalidate:s.invalidate,
    probe:s.probe,stop:s.stop,restart:s.restart}
  if('__take' in window)ctx.onCleanup(registerCapture('reach-and-press',{
    prepare:params=>reset((params as {station?:string})?.station),
    async ready(){if(!avatar.body||key!=='ION'&&!rooms.active)throw Error('Reach fixture unavailable')},
    target:()=>goal.toArray(),observe:snapshot,dispose:()=>s.obstacle('')
  }))
  return api
}

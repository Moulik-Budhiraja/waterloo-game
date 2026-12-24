import {CircleGeometry,Color,InstancedMesh,Matrix4,MeshBasicMaterial,PerspectiveCamera,Vector3,type Object3D} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Vec} from '../physics-and-ragdoll/service.ts'
import {graphics} from '../material-library/bridge.ts'
import {isKind,type Kind} from './kinds.ts'
import type {Contact,Feel,Resolver} from './resolve.ts'
import type {Holds} from './replace.ts'
import type {GroundMaterials} from './thing.ts'

// Marker colours for the test control only. The game never draws them.
const colours:Readonly<Record<Kind,number>>={
  asphalt:0x3b4252,concrete:0xd8dee9,pavers:0xbf616a,gravel:0xffa500,stoneDust:0xe5c07b,dirt:0x7a4a21,mud:0x3e2410,
  grass:0x2ea043,sand:0xffe066,wood:0xa0522d,steel:0x00bcd4,ice:0x9be7ff,snow:0xffffff,turf:0x00ff7f,litter:0x8a7a2a,
  tile:0xc792ea,carpet:0x7e57c2,bed:0x1e66f5
}
type Pose=readonly [number,number,number,number]
type Cue={t:number,forward?:number,right?:number,run?:number|boolean,jump?:number|boolean}
type Step=Feel&{time:number,side:'left'|'right',landing:boolean,layer:string,x:number,y:number,z:number}
type Game={
  go(x:number,z:number,yaw:number,pitch:number):Promise<boolean>
  freeze(value?:boolean):void
  update(dt:number,snap?:boolean):void
  terrain:{loadStart(x:number,z:number,r:number):Promise<void>}
  motors:{group:Object3D}
}
const tick=1/60

export function groundFeel(ctx:Context,ground:Resolver,standing:()=>Feel|null,
  {kinds,refine,replace}:GroundMaterials,holder:Holds['holder']){
  const {player:p,controls,signal,scene,people}=ctx
  const game=()=>(window as unknown as {walk:Game}).walk
  let marks:InstancedMesh<CircleGeometry,MeshBasicMaterial>|undefined
  let camera:PerspectiveCamera|undefined
  let cues:Cue[]=[],steps:Step[]=[],time=0,next=0,generation=0,frozen=false
  const shown=new Map<Object3D,boolean>()
  function unmark(){
    if(!marks)return
    marks.removeFromParent();marks.geometry.dispose();marks.material.dispose();marks.dispose();marks=undefined
  }
  function look(){
    const bridge=graphics.get(ctx.gfx)
    if(bridge&&camera&&bridge.camera===camera)bridge.camera=undefined
    camera=undefined
  }
  function hold(c:Cue){
    for(const k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])controls.keys.delete(k)
    if(c.forward)controls.keys.add(c.forward>0?'KeyW':'KeyS')
    if(c.right)controls.keys.add(c.right>0?'KeyD':'KeyA')
    if(c.run)controls.keys.add('ShiftLeft')
    if(c.jump)controls.input.jump=true
  }
  function clear(){
    generation++
    ground.force()
    unmark();look()
    cues=[];steps=[];time=next=0
    for(const [o,value] of shown)o.visible=value
    shown.clear()
    if(!frozen)return
    frozen=false
    controls.clear()
    if(!signal.aborted)game().freeze(false)
  }
  const api={
    kinds,refine,replace,
    at(contact?:Contact){return contact?ground.at(contact):standing()},
    force(value?:{kind?:Kind}){
      if(value?.kind!==undefined&&!isKind(value.kind))throw Error('Unknown ground kind '+value.kind)
      ground.force(value?.kind)
    },
    async reset([x,z,yaw,pitch]:Pose,seed=138){
      signal.throwIfAborted()
      clear()
      const token=generation,walk=game()
      walk.freeze();frozen=true
      controls.clear()
      const take=(window as unknown as {__take?:{seed:number}}).__take
      if(take)take.seed=seed>>>0
      if(!await walk.go(x,z,yaw,pitch))throw Error('Arrival rejected')
      await walk.terrain.loadStart(x,z,200)
      signal.throwIfAborted()
      if(token!==generation)throw Error('Cancelled reset')
      for(const o of [people.group,walk.motors.group]){shown.set(o,o.visible);o.visible=false}
      p.elapsed=p.phase=0
      controls.clear()
      walk.update(0,true)
      return standing()
    },
    script(list:Cue[]){
      if(!list.every(c=>Number.isFinite(c.t)&&c.t>=0))throw Error('Invalid ground script')
      cues=list.map(c=>({...c})).sort((a,b)=>a.t-b.t)
      time=next=0;steps=[]
    },
    advance(seconds:number){
      if(!frozen||!(seconds>=0))throw Error('Reset the ground test first')
      const {update}=game()
      for(let n=Math.round(seconds/tick);n>0;n--){
        while(next<cues.length&&cues[next].t<=time+1e-9)hold(cues[next++])
        const before=Math.floor(p.phase/Math.PI),grounded=p.grounded
        update(tick)
        time+=tick
        const count=Math.floor(p.phase/Math.PI),landing=p.grounded&&!grounded
        if(!p.grounded||!landing&&(count===before||p.speed<=.275))continue
        const across=count%2?.15:-.15
        const x=p.x+across*Math.cos(p.heading),z=p.z-across*Math.sin(p.heading)
        const feel=ground.at({x,y:p.y,z,room:ctx.rooms.active})
        steps.push({...feel,time,side:count%2?'right':'left',landing,layer:holder('foot-layer')??ctx.id,x,y:p.y,z})
      }
      return time
    },
    trace:()=>({time,position:[p.x,p.y,p.z],speed:p.speed,steps:steps.map(s=>({...s}))}),
    view(position:Vec,target:Vec,fov=55){
      look()
      const bridge=graphics.get(ctx.gfx)
      if(!bridge)throw Error('No renderer')
      camera=new PerspectiveCamera(fov,ctx.camera.aspect,ctx.camera.near,ctx.camera.far)
      camera.position.fromArray(position);camera.lookAt(new Vector3().fromArray(target))
      camera.updateMatrixWorld()
      ctx.gfx.sky.position.copy(camera.position)
      bridge.camera=camera
    },
    dots(points:Contact[],radius=.2){
      unmark()
      const feels=points.map(c=>ground.at(c))
      if(!feels.length)return feels
      marks=new InstancedMesh(new CircleGeometry(radius,20).rotateX(-Math.PI/2),new MeshBasicMaterial({toneMapped:false}),feels.length)
      marks.name='Ground kind marks';marks.frustumCulled=false
      const m=new Matrix4(),c=new Color()
      for(const [i,f] of feels.entries()){
        const {x,z,y=ctx.physics.height(x,z)}=points[i]
        marks.setMatrixAt(i,m.makeTranslation(x,y+.04,z))
        marks.setColorAt(i,c.set(colours[f.kind]))
      }
      scene.add(marks)
      return feels
    },
    clear
  }
  return api
}

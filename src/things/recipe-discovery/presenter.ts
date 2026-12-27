import {Group,Mesh,Vector3 as V,Matrix4,type Object3D} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {Person} from '../../people.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Crafting} from '../crafting-system/index.ts'
import type {Stage} from './lessons.ts'
import {lamp,rover,teams} from './projects.ts'
import {reach} from '../electronics-bench/reach.ts'
import {fitContact} from '../character-animation/hands.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import type {Perception} from './index.ts'
import {space} from '../held-props-and-grips/impact.ts'

const ease=(t:number)=>{const u=Math.min(1,Math.max(0,t));return u*u*(3-2*u)}
const zero=new V()
export function presenter(ctx:Context,c:Crafting){
  const physics=ctx.get<PhysicsService>('physics-and-ragdoll')
  const parts=new Map<string,Mesh>()
  let loading:Promise<void>|undefined,closed=false
  function dispose(){
    for(const mesh of parts.values()){
      mesh.geometry.dispose()
      for(const m of [mesh.material].flat())m.dispose()
    }
    parts.clear()
  }
  ctx.onCleanup(()=>{closed=true;dispose()})
  function load(){
    return loading??=fetch('/assets/things/recipe-discovery/study.glb',{signal:ctx.signal})
      .then(r=>r.arrayBuffer()).then(bytes=>new GLTFLoader().parseAsync(bytes,'')).then(({scene})=>{
        scene.traverse(o=>{if(o instanceof Mesh)parts.set(o.name,o)})
        if(closed)dispose()
      }).catch(error=>{loading=undefined;if(!closed)console.warn('Study parts unavailable',error)})
  }
  function present(stage:Stage,speaker?:Person){
    if(!parts.size||closed)return
    const demo=!!stage.meeting,light=stage.product===lamp,p=ctx.player,root=new Group()
    let parent:Object3D|undefined
    if(demo){
      if(!speaker?.body)return
      const pos=speaker.group.getWorldPosition(new V())
      // Keep the tray in the demonstrator's reach on sloping pavements.
      const span=Math.hypot(p.x-pos.x,p.z-pos.z),arm=Math.min(.5,.58/Math.max(span,.01))
      root.position.set(pos.x+(p.x-pos.x)*arm,pos.y+1.20,pos.z+(p.z-pos.z)*arm)
      root.rotation.y=Math.atan2(p.x-pos.x,p.z-pos.z)
      parent=ctx.scene
    }else{
      const s=c.station(stage.station!)
      if(!s)return
      parent=ctx.rooms.active?.group.children.find(o=>o.getObjectByName('part__bed__workshop__l0')&&
        o.localToWorld(new V(0,1.05,.375)).distanceTo(s.point)<.001)
      if(!parent)return
      root.position.set(.018,.95,.17)
    }
    // A single vertex-colour batch, with rigid socket ranges from the GLB.
    const assembly=new Map([['desk-fan','fan'],['portable-radio','radio'],['alarm-clock','clock'],
      ['line-following-robot','robot'],['doorbell','bell']]).get(stage.product)
    const book=stage.book
    const jig=demo&&!book&&!light&&stage.product!==rover&&!assembly?
      teams.get(stage.product)??c.result(stage.product)!.routes[0].discipline:undefined
    const names=[demo?'holder':'mat',...book?['volume','leaf']:jig?[jig+'Fixture',jig+'Piece']:light?['shell','lens','button']:
      assembly?[assembly+'Base',assembly+'Cover',assembly+'Insert']:['carrier','scanner','plug'],'pointer']
    const [width,depth,height]=c.result(stage.product)!.def.size.map(v=>v/1000)
    const base=height*.4,centre=demo?0:.095,back=demo?0:-.065
    if(names.some(n=>!parts.has(n)))return
    const objects=names.map(n=>parts.get(n)!)
    const geo=mergeGeometries(objects.map(o=>o.geometry)),body=new Mesh(geo,objects[0].material)
    body.castShadow=body.receiveShadow=true
    root.add(body);parent.add(root);root.updateWorldMatrix(true,true)
    const at=(v:V)=>root.localToWorld(v.clone())
    const forward=at(new V(0,0,1)).sub(at(zero)),yaw=Math.atan2(forward.x,forward.z)
    const hand=!demo?reach(ctx,stage.station!,yaw):undefined
    let tip=new V(),joint=new V(),closedTrack=false,undo:(()=>void)|undefined
    let t=0,gripError=0
    const top=jig==='autonomy'?.026:jig==='cooking'?.022:.025
    const joints=jig?[[-.019,.014,0],[0,top-.003,0],[-.017,top,0],[.017,top,0]]:book?[[.03,.013,-.034],[.04,.013,-.017],[.104,.015,-.013],[.104,.015,.015]]:
      assembly?[[centre,height,back],[centre,height,0],[centre,height-.008,0],[centre+.009,base+.004,back+.022]]:
      light?demo?[[0,.018,-.005],[0,.030,0],[.005,.018,.013],[.034,.0175,0]]:
      [[.034,.0175,0],[0,.030,0],[.034,.0175,0],[.005,.018,.013]]:
      [[-.05,.014,.026],[0,.032,-.01],[0,.033,.023],[.02,.032,-.01]]
    function draw(seconds:number){
      t=seconds
      const m=new Map<string,Matrix4>()
      const offset=(id:string,x:number,y:number,z=0)=>m.set(id,new Matrix4().makeTranslation(x,y,z))
      if(book){
        const open=stage.book?Math.min(1,t/.2)*.5+Math.max(0,Math.min(1,(t-.2)/.15))*.5:1
        m.set('leaf',new Matrix4().makeRotationZ(-Math.PI*(1-open)).setPosition(0,.031*(1-open),0))
      }else if(jig){
        const u=ease((t-.5)/.6)
        const bottom=jig==='cooking'?.013:.014
        offset(jig+'Piece',-.091*(1-ease((u-.25)*2)),(.04+bottom)*ease(4*u)-.04*ease((u-.75)*4)-bottom)
      }else if(assembly){
        const u=ease((t-.5)/.6),v=ease((t-1.1)/.6)
        const lift=(f:number,start:number)=>.04*ease(4*f)-(.04+start)*ease((f-.75)*4)
        offset(assembly+'Base',centre,0,back)
        offset(assembly+'Cover',centre-(demo?0:width+.02)*ease((u-.25)*2),demo?.04*u:lift(u,base),back)
        offset(assembly+'Insert',centre,lift(v,base+.005),back+(demo?.025:depth/2+.08)*ease((v-.25)*2))
      }else if(!demo){
        const u=ease((t-.5)/.60),v=ease((t-1.1)/.60)
        offset('lens',-.10*ease((u-.25)*2),.04*ease(4*u)-.058*ease((u-.75)*4))
        offset('button',.055*ease(v*1.4),.022*ease(v*4)-.0325*ease((v-.7)/.3))
      }else if(light){
        const u=ease((t-.5)/.6),v=ease((t-1.1)/.35)-ease((t-1.7)/.4)
        const loose=1-u+v
        offset('lens',-.10*ease((loose-.25)*2),.04*ease(4*loose)-.058*ease((loose-.75)*4))
        offset('button',-.003*ease((t-2.15)/.15),0)
      }else{
        const scan=ease((t-.5)/.6),plug=ease((t-1.1)/.6)
        const lift=(u:number,h:number)=>-.001*h+(.04+.001*h)*ease(4*u)-.04*ease((u-.75)*4)
        m.set('scanner',new Matrix4().makeRotationY(.35*Math.sin(Math.PI*ease((t-1.7)/.6)))
          .setPosition(-.118*(1-ease((scan-.25)*2)),lift(scan,10),0))
        offset('plug',.11*(1-ease((plug-.25)*2)),lift(plug,20))
      }
      function socket(i:number){
        const target=new V(...joints[i])
        if(assembly&&(i===1||i===2))target.x-=centre
        const name=book?'':jig?i===0?'':jig+'Piece':assembly?i===1?assembly+'Cover':i===2?assembly+'Insert':'':light?i===1?'lens':!demo&&i===2||demo&&i===3?'button':'':i===2?'plug':i===1||i===3?'scanner':''
        const matrix=m.get(name)
        return matrix?target.applyMatrix4(matrix):target
      }
      const n=Math.min(3,Math.floor((t+1e-9)/.6)),phase=t-n*.6
      const point=socket(n)
      joint.copy(at(point))
      const end=socket(Math.max(n-1,0)).lerp(point,ease(phase/.35))
      end.y+=(.065*(1-ease((phase-.35)/.15)+ease((phase-.5)/.10)))
      tip.copy(at(end))
      if(stage.book)end.set(.146,.015,.028)
      offset('pointer',end.x,end.y,end.z)
      const position=geo.attributes.position,normal=geo.attributes.normal,tmp=new V()
      let start=0
      for(const [i,name] of names.entries()){
        const from=objects[i].geometry.attributes,matrix=m.get(name)
        if(matrix)for(let j=0;j<from.position.count;j++){
          tmp.fromBufferAttribute(from.position,j).applyMatrix4(matrix)
          position.setXYZ(start+j,tmp.x,tmp.y,tmp.z)
          tmp.fromBufferAttribute(from.normal,j).transformDirection(matrix)
          normal.setXYZ(start+j,tmp.x,tmp.y,tmp.z)
        }
        start+=from.position.count
      }
      position.needsUpdate=normal.needsUpdate=true
      const grip=at(end.clone().add(new V(0,demo?.135:.095,0)))
      if(hand){
        const fitted=hand.apply('R',grip,ease(t/.3))
        gripError=fitted?.position??Infinity
      }else if(speaker?.body){
        undo?.()
        const rig=speaker.body,b=rig.bones,arms=['ArmR','ForeR','HandR','ArmL','ForeL','HandL'].map(k=>b[k])
        const before=arms.map(b=>b.quaternion.clone())
        for(const side of ['R','L'] as const){
          const frame=new Matrix4().makeRotationY(yaw+Math.PI).multiply(new Matrix4().makeRotationX(1.2))
            .setPosition(side==='R'?grip:at(new V(.018,-.084,0)))
          const fitted=fitContact(rig,{side,socket:'grip',level:'1',part:'sample',object:stage.product,
            revision:1,frame,sweep:(a,b)=>clear(ctx.physics,a,b)?undefined:0},1)
          if(side==='R')gripError=fitted.position??Infinity
        }
        const after=arms.map(b=>b.quaternion.clone())
        undo=()=>arms.forEach((b,i)=>{if(b.quaternion.equals(after[i]))b.quaternion.copy(before[i])})
      }
    }
    function observation():Perception|undefined{
      const rig=ctx.avatar.body
      if(!rig||rig.released||closedTrack||!parent?.parent&&parent!==ctx.scene||!parent.visible||!root.visible)return
      const eye=rig.bones.Head.localToWorld(new V(0,.12,-.10))
      const point=joint.clone(),projected=point.clone().project(ctx.camera),here=space(ctx)
      const other=speaker?.body?.bones.Head.localToWorld(new V(0,.12,-.1))
      // Walls and door leaves are in the room query. Loose props and
      // moving bystanders can also cross either line of sight mid-stroke.
      const open=(from:V)=>clear(ctx.physics,from,point)&&!physics.ray(from.toArray(),point.toArray(),{
        sensors:false,test:b=>b.id!==stage.unit&&
          !((b.owner.startsWith('rig/')||b.owner==='throw-target')&&
            (b.id===rig.id||b.id==='player'||b.id===speaker?.body?.id))
      }).some(hit=>hit.fraction<1-1e-6)
      if(demo&&(!other||other.y<=point.y||other.distanceTo(point)>3||!open(other)))return
      return {kind:'world',revision:1,front:eye.y>point.y,awake:true,present:true,loaded:true,
        observer:here,object:here,eye,point,x:projected.x,y:projected.y,depth:-point.clone().applyMatrix4(ctx.camera.matrixWorldInverse).z,
        barrier:open(eye)?'clear':'blocked'}
    }
    draw(0)
    return {show:(on:boolean)=>{root.visible=on},pose:draw,observation,gap:()=>Math.max(gripError,tip.distanceTo(joint)),
      measure:()=>({seconds:t,tip:tip.toArray(),joint:joint.toArray(),gripError,triangles:geo.index!.count/3,view:observation()}),
      close(){if(closedTrack)return;closedTrack=true;hand?.restore();undo?.();root.removeFromParent();geo.dispose()}}
  }
  return {load,present,ready:()=>parts.size>0}
}

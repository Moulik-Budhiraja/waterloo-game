import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import type {Context} from '../feature-modules/index.ts'
import type {Furniture,Definition,Room,Vec} from '../furniture-asset-contract/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {openMaterials} from '../material-library/resources.ts'
import {candidate,room,recipe,mount,storeFit,origin,item,type Data} from './index.ts'
import {model,type Pose} from './render.ts'

export function fixture(w:any,ctx:Context,f:Furniture,inventory:Inventory,ready:()=>Promise<Data>){
  const renderer:T.WebGLRenderer=w.renderer
  const scene=new T.Scene(),anchor=new T.Vector3(-390.091959,3.099,71.183208)
  const stage=new T.Group()
  stage.position.copy(anchor);scene.add(stage)
  scene.background=new T.Color(0xc4ced1)
  const camera=ctx.camera.clone()
  const handles:Awaited<ReturnType<typeof model>>[]=[]
  const blocks:T.Mesh<T.BoxGeometry,T.MeshStandardMaterial>[]=[]
  const events:unknown[]=[]
  let current:Definition,defs:Definition[]=[],data:Data,ms=0
  let materials:ReturnType<typeof openMaterials>|undefined
  const get=(k:string)=>defs.find(d=>d.data.family===k)!
  const actor=clone(ctx.avatar.group)
  actor.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=true})
  const sun=new T.DirectionalLight(0xffefd5,2.1)
  sun.position.set(-3,5,4)
  sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-2.6,right:2.6,bottom:-2.6,top:2.6,near:.5,far:15})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00015
  sun.shadow.normalBias=.002
  function block(x:number,y:number,z:number,a:number,b:number,c:number,color:number){
    const o=new T.Mesh(new T.BoxGeometry(a,b,c),new T.MeshStandardMaterial({color}))
    o.receiveShadow=true;o.castShadow=y>0;o.position.set(x,y,z);stage.add(o);blocks.push(o)
  }
  function drain(){
    for(const h of handles.splice(0))h.release()
    for(const b of blocks.splice(0)){b.geometry.dispose();b.material.dispose()}
    stage.clear();ms=0
  }
  async function add(d:Definition,x=0,y=0,z=0,cover=0){
    const h=await model(d,materials!,ctx.signal,cover)
    h.mesh.castShadow=h.mesh.receiveShadow=true;handles.push(h);h.mesh.position.set(x,y,z);stage.add(h.mesh)
    return h
  }
  async function reset(name:string,cover=0,person='P'){
    drain()
    data=await ready()
    defs=f.catalogue().filter(d=>d.asset.item===item)
    current=defs.find(d=>d.asset.model===name)!
    materials??=openMaterials(renderer)
    await materials.ready
    const k=current.data.family,table=current.data.supports[0]==='table'
    const side=k==='bike'||k==='trainer'
    const [,,depth]=current.data.size
    const z=table?.38-depth/2000:k==='mat'?-.06:0
    const y=table?.74:k==='guitar'?.08:k==='stick'?.028:0
    const x=k==='game'?.14:0
    block(0,-.05,0,12,.1,12,0xba966f)
    block(0,1.5,-6.05,12,3,.1,0xe8e4d8)
    block(-6.05,1.5,0,.1,3,12,0xdedbd1)
    block(0,.065,-5.98,12,.13,.04,0x825836)
    block(-5.98,.065,0,.04,.13,12,0x825836)
    if(table){
      block(0,.715,0,1.2,.05,.8,0xb67746)
      for(const a of [-.54,.54])for(const b of [-.34,.34])block(a,.345,b,.055,.69,.055,0x493732)
    }
    stage.add(sun,sun.target,new T.HemisphereLight(0xfff9ed,0xc4bbaf,1.65))
    await add(current,x,y,z,cover)
    const alt=current.data.variant==='hoop'||['cutaway','flared'].includes(current.data.variant)
    const paired=(key:string)=>defs.filter(d=>d.data.family===key)[Number(alt)]
    if(k==='guitar')await add(paired('stand'))
    if(k==='stand')await add(paired('guitar'),0,.08)
    if(k==='stick')await add(paired('frame'))
    if(k==='frame')await add(paired('stick'),0,.028)
    if(k==='bag')await add(get('skates'),-.195,.04)
    const stance=current.asset.sockets.find(s=>s.id==='stance-near')!.center
    actor.position.set(x+stance[0],0,z+stance[2]);actor.rotation.set(0,side?Math.PI/2:0,0)
    actor.visible=true;actor.name=person;stage.add(actor)
    events.push({name,person,ms,phase:'ready'})
    return {model:name,stance:actor.position.toArray(),cost:handles[0].cost}
  }
  function draw(view='N'){
    camera.copy(ctx.camera)
    const k=current.data.family,side=k==='bike'||k==='trainer'
    const p=actor.position
    const target=new T.Vector3(0,Math.max(.08,current.data.size[1]*.0005+handles[0].mesh.position.y),handles[0].mesh.position.z)
    if(view==='B'){camera.position.set(3.5,2.7,4.5);target.set(0,.8,0);camera.fov=60}
    else if(view==='detail'){
      const radius=Math.max(...current.data.size)/1000
      const distance=Math.max(.62,radius*1.62)
      camera.position.set(side?distance:distance*.36,target.y+distance*(k==='game'?1.25:.56),target.z+distance*(side?.42:1));camera.fov=42
    }else camera.position.set(p.x+(side?.95:1.53),2.16,p.z+(side?-1.53:.95))
    camera.position.add(anchor);camera.lookAt(target.add(anchor));camera.updateProjectionMatrix();camera.updateMatrixWorld()
    actor.visible=view!=='detail'
    const shadows=renderer.shadowMap.enabled
    try{renderer.shadowMap.enabled=true;renderer.render(scene,camera)}
    finally{renderer.shadowMap.enabled=shadows}
    return renderer.info.render.calls
  }
  function capture(view:string){
    draw(view)
    return renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]
  }
  function advance(to:number){
    if(to<ms)throw Error('Reset before rewind')
    while(ms<to)ms=Math.min(to,ms+10)
  }
  function command(at:number){
    advance(at)
    const d=current
    const check=(gap=0,obstacles:Room['obstacles']=[])=>candidate(f,d,room(d,gap,obstacles))
    if(at===100)return check().ok&&d.asset.levels[0].bounds.every((n,i)=>n*1000<=d.data.size[i]+.001)
    if(at===200)return check(1).ok
    if(at===300)return check(2).reasons.includes('unsupported')
    if(at===400)return check(-1).reasons.includes('penetration')
    if(at===500){
      const exits=d.asset.sockets.filter(s=>s.id.startsWith('path-'))
      const cubes=exits.map(s=>({id:s.id,type:'box' as const,kind:'solid' as const,center:s.center,size:[.01,.01,.01] as Vec,rotation:origin.rotation}))
      return !check(0,cubes).ok&&exits.every((_,i)=>!check(0,[cubes[i]]).points.find(p=>p.exit.includes(exits[i].id)))
    }
    if(at===600)return get('stand').data.size[1]-80-get('guitar').data.size[1]===40
    if(at===700){
      const {asset,extension}=recipe(data.rows.find(r=>r.model===d.asset.model)!,data.recipe)
      extension.levels[1].find(s=>s.id===extension.points[0].targets.hand)!.center[0]+=.002
      const result=f.define(asset,extension)
      return !result.ok&&result.errors[0].reason.includes('socket mismatch')
    }
    throw Error('Unknown observation')
  }
  function deployment(at:number){
    advance(at)
    const game=get('game'),mat=get('mat'),stand=get('stand'),guitar=get('guitar')
    if(at===100){
      const cells=[38,392].map(y=>({x:-177,y,z:-45,grams:game.data.dryGrams,volume:game.data.size.reduce((a,b)=>a*b),fit:storeFit(game,[335,335,370],10000)}))
      return cells.every(c=>c.fit)&&cells[0].y+game.data.size[1]<cells[1].y&&cells.reduce((s,c)=>s+c.grams,0)===2000&&cells.reduce((s,c)=>s+c.volume,0)===9828000
    }
    if(at===200)return !storeFit(game,[335,335,250],10000)&&game.data.size[2]-250>=20
    if(at===300)return candidate(f,mat,room(mat)).ok
    if(at===400||at===500)return candidate(f,mat,room(mat,0,[{id:'wall',kind:'solid',type:'box',
      center:[at===400?.509:.510,1,-.84],size:[.01,2,2.2],rotation:origin.rotation}])).ok===(at===500)
    if(at===600)return (600-game.data.size[0]*2)/2===20&&candidate(f,game,room(game)).ok&&f.define(game.asset,game.data).ok
    if(at===700)return mount(stand,guitar)&&!mount(stand,guitar,2099)
    return false
  }
  function release(){drain();sun.shadow.dispose();materials?.release();materials=undefined}
  return {reset,fixture:deployment,pose:(state:Pose)=>handles[0].pose(state),draw,capture,advance,command,
    fail:(cause:string)=>events.push({ms,cause,phase:'failed'}),release,trace:()=>events.slice(),drain,
    stats:()=>({handles:handles.length,ms,installed:!!inventory&&!!f,models:defs.map(d=>d.asset.model)})}
}

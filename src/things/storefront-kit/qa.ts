import {stress} from './stress.ts'
import * as T from 'three'
import type {Layout} from '../../layout.ts'
import type {Context} from '../feature-modules/index.ts'
import type {ExteriorDoors} from '../exterior-door-family/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {building,contact,fixed,hours,key,mounts,moving,panes} from './index.ts'
import {build} from './bind.ts'
import {assemble,lazeez,surveyed,type Schedule} from './families.ts'
import {conditions,staging} from './state.ts'
import {projection} from './project.ts'
import {local} from '../../geo.ts'

export function controls(ctx:Context,l:Layout,views:ReturnType<typeof import('./detail.ts').stream>,census:(city:string)=>unknown,consumer:ReturnType<typeof import('./consumer.ts').channel>['consumer']){
  const doors=ctx.get<ExteriorDoors>('exterior-door-family')
  const arch=()=>ctx.sound.architecture!,model=()=>arch().live.get(l)!,panel=()=>model().panels[0]
  const banks=()=>doors.live().filter(r=>Number(r.bank.assembly.cut.building)===building)
  const e=l.edges[0]
  function inspect(){
    const d=panel(),obj=d.parts![0]
    return {key,parts:[...fixed,...moving].map(p=>p.id),mounts,base:l.b.base,width:e.length,u:e.door!.t-e.length/2,
      q:d.open,yaw:obj.rotation.y-d.yaw,banks:banks().length,leaf:+obj.visible+Number(model().bank?.visible??false),
      room:ctx.rooms.live.get(l)?.group.visible??null,hinge:obj.position.toArray(),matrix:obj.matrixWorld.toArray()}
  }
  function snapDoor(q:number){
    if(!(q>=0&&q<=1)||banks().length!==1)throw Error('Invalid door pin or missing provider')
    const r=banks()[0]
    r.bank.pin(r.bank.named('main')!,q)
    r.bodies.snap();doors.refresh()
    panel().parts![0].updateMatrixWorld(true)
    return inspect()
  }
  function swap(bank:boolean){
    if(panel().open!==0)throw Error('Moving leaf')
    model().bank!.visible=bank
    panel().parts![0].visible=!bank
    return inspect()
  }
  async function ready(){
    await ctx.rooms.live.get(l)?.ready
    doors.street.update()
    const status=await doors.street.ready()
    if(!banks().length)throw Error('Missing live leaf '+JSON.stringify(status))
  }
  function contribution(){
    const renderer=graphics.get(ctx.gfx)!.renderer,glass=arch().shopGlass
    const mesh=model().group.children.find((m):m is T.Mesh=>m instanceof T.Mesh&&m.material===glass.material)!
    const field=hours(panes,true)!,index=panes.findIndex(p=>p.id===field.id)
    const geom=mesh.geometry.clone()
    geom.setDrawRange(index*6,6)
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-.24,.24,.20,-.20,.01,4)
    const [x,z]=local(e.x,e.z,e.yaw,field.center[0],1.053)
    camera.position.set(x,l.b.base+1.45,z);camera.rotation.y=e.yaw
    const target=new T.WebGLRenderTarget(120,100,{type:T.FloatType,samples:0})
    const surface=new T.Mesh(geom,glass.material),copy=surface.clone()
    const wall=model().group.children.find((m):m is T.Mesh=>m instanceof T.Mesh&&m.material===ctx.gfx.walls)!
    const depth=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
    scene.add(new T.Mesh(wall.geometry,depth),surface,copy)
    const ink=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1)
    ink.needsUpdate=true
    const saved=renderer.getRenderTarget(),clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
    const mode=renderer.toneMapping,auto=renderer.autoClear
    try{
      renderer.autoClear=true;renderer.setRenderTarget(target);renderer.toneMapping=T.NoToneMapping
      const sample=(white:boolean)=>{
        renderer.setClearColor(white?0xffffff:0)
        renderer.render(scene,camera)
        const pixels=new Float32Array(120*100*4)
        renderer.readRenderTargetPixels(target,0,0,120,100,pixels)
        return pixels
      }
      const run=(count:number,print=false)=>{
        surface.visible=count>0;copy.visible=count>1;glass.print(print?ink:null)
        const black=sample(false),white=sample(true)
        let min=Infinity,max=-Infinity,n=0
        for(let y=0;y<100;y++)for(let x=0;x<120;x++){
          if(print&&(x<21||x>=99||y<19||y>=81))continue
          for(let c=0;c<3;c++){
            const i=(120*y+x)*4+c,d=white[i]-black[i]
            min=Math.min(d,min);max=Math.max(d,max)
          }
          n++
        }
        return {min,max,n}
      }
      const result={id:field.id,clear:run(1),removed:run(0),ink:run(1,true),duplicate:run(2)}
      copy.position.set(-3*Math.sin(e.yaw),0,-3*Math.cos(e.yaw))
      camera.far=5;camera.updateProjectionMatrix()
      return {...result,banks:run(2)}
    }finally{
      glass.print(null);renderer.setRenderTarget(saved);renderer.setClearColor(clear,alpha)
      renderer.toneMapping=mode;renderer.autoClear=auto
      ink.dispose();depth.dispose();geom.dispose();target.dispose()
    }
  }
  function reset(){if(banks().length){snapDoor(0);swap(false)}arch().shopGlass.print(null)}
  let snapshot=conditions(),project=projection(ctx,l,snapshot),revision=0
  const events:string[]=[]
  let clock=0
  const timers=new Map<()=>void,number>()
  const pending=staging<{release():void}>(name=>events.push(name),(fn,dt)=>{
    timers.set(fn,clock+dt);return ()=>timers.delete(fn)
  })
  function advance(seconds:number){
    const end=clock+seconds*1000
    for(;;){
      const next=[...timers.entries()].sort((a,b)=>a[1]-b[1])[0]
      if(!next||next[1]>end)break
      clock=next[1];timers.delete(next[0]);next[0]()
    }
    clock=end
    return {events,pending:timers.size,generation:pending.inspect().generation}
  }
  function condition(id:string,patch:Parameters<typeof snapshot.apply>[2]){
    project.sync()
    const changed=snapshot.apply(++revision,id,patch)
    project.sync(true)
    const row=project.records()?.find(r=>r.p.id===id)
    return {changed,shapes:row?.walls.filter(w=>!w.breached).length,ordinal:row?.face?.of,state:snapshot.save()}
  }
  function restore(){
    arch().coatShopGlass('dry',1);pending.dispose();project.release();snapshot=conditions();project=projection(ctx,l,snapshot)
    revision=0;clock=0;events.length=0
  }
  async function visit(id:number,q?:number){
    const layout=ctx.plan.layouts.find(a=>a.b.id===id)!
    await ctx.rooms.live.get(layout)?.ready
    doors.street.update()
    const status=await doors.street.ready()
    const live=doors.live().filter(r=>Number(r.bank.assembly.cut.building)===id)
    if(q!==undefined){
      if(!live.length)throw Error('Unregistered door '+id+JSON.stringify(status))
      for(const r of live){r.bank.pin(r.bank.named('main')!,q);r.bodies.snap()}
      doors.refresh()
    }
    const d=arch().live.get(layout)?.panels[0]
    return {frames:surveyed(layout),banks:live.length,status,room:ctx.rooms.live.get(layout)?.group.visible,
      q:d?.open,yaw:d?.parts?.[0].rotation.y! - d?.yaw!,right:d?.rightHinge,scale:d?.parts?.[0].scale.y}
  }
  async function renderFixture(schedule:Schedule){
    const renderer=graphics.get(ctx.gfx)!.renderer
    const fixture=await build({...schedule,key:'isolated',floor:1,at:[0,0,0],yaw:0},arch().shopGlass.material,ctx.signal)
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,16/9,.01,100)
    const sky=new T.HemisphereLight(0xf4f8ff,0x958a75,1.9),sun=new T.DirectionalLight(0xfff5df,2.2)
    sun.position.set(4,7,4)
    scene.background=new T.Color(0xb9c9da)
    scene.add(sky,sun,fixture.group)
    const canvas=renderer.domElement
    const box=schedule.family==='box'
    camera.position.set(box?5:3,box?3.4:1.7,box?11:6)
    camera.lookAt(0,box?3.2:1.9,0)
    const saved=renderer.getRenderTarget(),auto=renderer.autoClear
    let weight:number|undefined
    try{
      renderer.autoClear=true
      if(box&&schedule.depth){
        const ortho=new T.OrthographicCamera(-.2,.2,.18,-.18,.01,8)
        ortho.position.set(-.5,1.55,1)
        const target=new T.WebGLRenderTarget(96,84,{type:T.FloatType,samples:0})
        try{
          renderer.setRenderTarget(target)
          const read=(value:number)=>{
            scene.background=new T.Color(value)
            renderer.render(scene,ortho)
            const pixels=new Float32Array(96*84*4)
            renderer.readRenderTargetPixels(target,0,0,96,84,pixels)
            return pixels
          }
          const black=read(0),white=read(0xffffff)
          let error=0
          for(let i=0;i<black.length;i++)if(i%4!==3)error=Math.max(error,Math.abs(white[i]-black[i]-.6724))
          if(error>.01)throw Error('Transmission deviation '+error)
          weight=white[0]-black[0]
        }finally{target.dispose()}
        scene.background=new T.Color(0xb9c9da)
      }
      renderer.setRenderTarget(null);renderer.render(scene,camera)
      return {image:canvas.toDataURL('image/png'),weight}
    }finally{renderer.setRenderTarget(saved);renderer.autoClear=auto;fixture.release()}
  }
  const rejected:string[]=[],interaction:object[]=[]
  ctx.onCleanup(doors.subscribe('',event=>{
    if(event.key.includes('39606058')&&event.event!=='changed')interaction.push(event)
    if(interaction.length>128)interaction.shift()
  }))
  const offInput=ctx.controls.arbitration?.service.subscribe(e=>{
    if(e.slot==='interact'&&e.event!=='reject')interaction.push(e)
    if(interaction.length>128)interaction.shift()
  })
  if(offInput)ctx.onCleanup(offInput)
  function grip(id:number){
    const layout=ctx.plan.layouts.find(a=>a.b.id===id)!
    const d=arch().live.get(layout)?.panels[0],obj=d?.parts?.[0]
    const active=doors.live().find(r=>Number(r.bank.assembly.cut.building)===id)
    const leaf=active?.bank.named('main')
    const socket=leaf&&doors.read(leaf.m.key)?.sockets.find(s=>s.id==='grip-out')?.center
    const recipe=id===39606058?lazeez.find(p=>p.id==='pull'):id===building?moving.find(p=>p.id==='leaf-pull'):undefined
    if(!obj||!socket||!recipe)return
    const pull=obj.localToWorld(new T.Vector3(...recipe.center)),target=new T.Vector3(...socket)
    const eye=ctx.camera.position,player=ctx.player
    return {socket,pull:pull.toArray(),offset:pull.distanceTo(target),grounded:player.grounded,
      heading:player.heading,yaw:d.yaw,cast:ctx.physics.viewCast?.(eye.x,eye.y,eye.z,socket[0],socket[1],socket[2])}
  }
  function aim(id:number){
    const active=doors.live().find(r=>Number(r.bank.assembly.cut.building)===id)
    const bank=active?.bank,leaf=bank?.named('main')
    if(!bank||!leaf)throw Error('Missing active door')
    const point=doors.read(leaf.m.key)?.sockets.find(s=>s.id==='grip-out')?.center
    if(!point)throw Error('Missing pull')
    ctx.camera.lookAt(point[0],point[1],point[2]);ctx.camera.updateMatrixWorld(true)
    const refreshResolver=ctx.controls.arbitration?.present
    rejected.length=0
    const off=ctx.controls.arbitration?.service.subscribe(event=>{
      if(event.event==='reject'&&event.reason?.includes('exterior-door-family'))rejected.push(event.reason)
    })
    try{refreshResolver?.(bank.frame.yaw,true)}finally{off?.()}
    return ctx.controls.arbitration?.service.current().interact?.label
  }
  return {aim,grip,interaction:()=>interaction.splice(0),rejections:()=>rejected.slice(),hostFixture:assemble,visit,condition,restore,advance,restart:pending.start,fault:pending.stop,
    coating:arch().coatShopGlass,renderFixture,
    prepare:()=>({key}),ready,target:():[number,number,number]=>[e.x,l.b.base+1.45,e.z],
    observe:()=>model()?.panels[0]?.parts?.[0]?inspect():{key,loaded:false},
    dispose:()=>{restore();if(model()?.panels[0]?.parts)reset()},reset,install:ready,inspect,contact,snapDoor,swap,
    isolate:contribution,contribution,pin:snapDoor,pose:()=>ctx.camera.clone(),
    stress:()=>stress(graphics.get(ctx.gfx)!.renderer,arch().displayGlass,ctx.signal),
    census,consumer,overlap:views.stats,forceLevel:views.force,refresh:views.sync,
    pairedCost:()=>({...graphics.get(ctx.gfx)!.renderer.info.render})}
}

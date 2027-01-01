import {action,adapter} from '../interaction-arbitration/live.ts'
import {coverage} from './coverage.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Residents} from '../resident-model/index.ts'
import type {Perception} from '../perception/index.ts'
import {evaluate} from '../character-animation/base.ts'
import {Box3,BoxGeometry,Mesh,MeshStandardMaterial,Ray,Vector3 as V} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {pairedProfile} from './carry.ts'
import {createInventory,itemId,profiles,type Batch} from '../inventory-and-ownership/index.ts'
import {fixed} from '../localized-text-system/screen.ts'
import {defaults,both,type Point,type Profile} from '../held-props-and-grips/profiles.ts'
import {space} from '../held-props-and-grips/impact.ts'
import type {Pickup} from './index.ts'

const sizes:Record<string,[Point,number,number,number]>={
  box:[[340,220,240],2000,.679002,0xbf905e],laptop:[[320,24,220],1000,.784483,0x788593],
  bag:[[340,260,120],400,1.110547,0],
  coffee:[[90,144,90],350,.722331,0xe6b579],wallet:[[110,20,85],120,.786431,0x86492e],
  book:[[190,35,250],500,.779087,0x25677e],phone:[[75,10,150],180,.297012,0x233048]
}
type Walk={update:(dt:number,snap?:boolean)=>void,render:()=>void,chase:{distance:number,place:(yaw:number,pitch:number)=>void}}
const game=()=>(window as unknown as {walk:Walk}).walk
// A missing or retired rig has no measured palm transform. The solver uses
// Infinity to reject that fit. Keep the status and any actual measurements.
export function fitTrace(f:NonNullable<Pickup['lastFit']>){
  if(f.status!=='missing'&&f.status!=='stale')return f
  const measured=(n:number)=>n===Infinity?null:n
  return {...f,position:measured(f.position),angle:measured(f.angle),gap:measured(f.gap)}
}
export function fixture(ctx:Context,service:Pickup){
  const {player:p,scene,camera}=ctx
  let uses=0,left=false,gen=0,start=0,remove:(()=>void)|undefined,allowed=true,revision=1,fault=0,kind='',id=''
  let graph=createInventory(),panel:Box3|undefined,root:Mesh,table:Mesh,obstacleMesh:Mesh|undefined
  const events:unknown[]=[]
  const off=service.subscribe({},e=>events.push({...e,time:e.time-start}))
  const box=(x:number,y:number,z:number,color:number)=>new Mesh(new BoxGeometry(x,y,z),new MeshStandardMaterial({color}))
  function obstacle(name=''){
    obstacleMesh?.removeFromParent();obstacleMesh?.geometry.dispose();(obstacleMesh?.material as MeshStandardMaterial|undefined)?.dispose()
    panel=undefined;obstacleMesh=undefined
    if(!name)return
    if(name==='lap'||name==='exits'){
      const m=obstacleMesh=box(name==='lap'?1.1:2.4,name==='lap'?1.1:.16,name==='lap'?1.1:2.4,0x883344)
      m.position.copy(name==='lap'?new V(36.029,6.40,41.315):new V(p.x,p.y+.14,p.z))
      scene.add(m);panel=new Box3().setFromObject(m);return
    }
    const floor=name==='floor',exit=name==='exit'
    const m=obstacleMesh=exit?box(.09,.035,.09,0x883344):box(1,floor?.01:1,floor?1:.01,0x9caeb9)
    if(name==='glass'){m.material.transparent=true;m.material.opacity=.25}
    m.position.copy(root.position).lerp(new V(p.x,p.y+1.374,p.z),.5)
    if(exit)m.position.set(p.x+.32,p.y+1.31,p.z-.29)
    scene.add(m);panel=new Box3().setFromObject(m)
  }
  function reset(){
    remove?.();remove=undefined;obstacle()
    for(const m of [root,table])if(m){
      m.removeFromParent()
      if(m!==root||!['bag','coffee'].includes(kind)){m.geometry.dispose();(m.material as MeshStandardMaterial).dispose()}
    }
    uses=0;left=false;service.fits=[];events.length=0;fault=0;revision=1;allowed=true;service.lastFit=undefined
  }
  let align=false
  function aim(bench=false){
    const w=game()
    w.chase.distance=bench?4.85:2.7
    w.chase.place(bench?.8849697571:0,bench?.78:sizes[kind][2])
    align=!bench
    w.update(0,true)
    align=false
  }
  function focus(){
    if(align){
      camera.lookAt(root.position)
      camera.updateMatrixWorld()
    }
  }
  function stage(name:string){
    const foreign=['taking','permitted','lost'].includes(name),variant=name
    if(foreign)name='coffee'
    const bag=name==='bag',ground=name==='ground'||bag,ordinary=name==='ordinary'||name==='natural'
    if(['heavy','large','fixed','occupied','natural'].includes(name))name='box'
    if(ground&&!bag)name='coffee'
    if(variant==='ordinary')name='phone'
    const distance=variant==='ordinary'?.67:variant==='natural'?.78:.50
    reset()
    kind=name
    const [size,mass,,color]=sizes[kind],shelf=kind==='phone',cup=kind==='coffee'
    const [x,y,z]=size.map(n=>n/1000),top=ground?ctx.physics.height(p.x+.25101321,p.z-distance):p.y+(shelf?1.1:.74)
    p.heading=-Math.PI/2
    table=box(.90,.03,.42,0x71878c)
    table.position.set(p.x+.25101321,top-.015,p.z-distance-.06)
    root=bag?ctx.city.satchels.model!.clone():cup?ctx.city.life.hands.model('coffee').clone():box(x,y,z,color)
    root.visible=true;root.position.set(table.position.x,top+(bag?.009:y/2),p.z-distance);root.rotation.set(0,bag?Math.PI/2:0,0)
    scene.add(root)
    if(!ground)scene.add(table)
    const paired=bag||kind==='box'||kind==='laptop'
    const profile:Profile=paired?pairedProfile(bag?'bag':kind==='box'?'box':'laptop',[x,y,z]):cup?defaults[1]:{...defaults[0],kind,mode:shelf?'phone':'book',centre:shelf?[.16,-.10,.34]:[.22,-.32,.24],
      parts:[{part:'edge',centre:[0,0,0],size:[x,y,z]}],
      patches:both(s=>({...defaults[0].patches.R,part:'edge',point:[s*x/2,y/2,shelf?.044:0],
        pad:[-s*.030,-.088,-.012],rotation:[Math.SQRT1_2,0,0,Math.SQRT1_2]}))}
    graph=createInventory()
    const issuer='pickup-qa'
    id=itemId(issuer,kind)
    const units:Batch['units']=[{key:kind,owner:foreign?residents.resolve('city',100064)!:'player',permitted:variant==='permitted'?['player']:[],def:{...bag?profiles.satchel:{kind,size,mass},
      hands:paired?2:1,use:issuer,fixed:variant==='fixed'},
      place:{...space(ctx),anchor:'fixture',xyz:root.position.toArray(),q:root.quaternion.toArray()}}]
    if(variant==='large')units[0].def.size=[1201,220,240]
    if(variant==='heavy')units[0].def.mass=20001
    if(bag||variant==='occupied')units.push({key:'inside',owner:'player',def:profiles.wallet,
      place:bag?{parent:id,slot:'main'}:{actor:'player',slot:'left'}})
    graph.register(issuer,1,{units})
    if(variant==='lost'){
      const req={actor:units[0].owner,producer:issuer,serial:1,minute:0,expected:{},changes:[{id,kind:'lose' as const,case:'lost',location:'table'}]}
      const plan=graph.preview(req)
      if(plan.status!=='valid'||graph.commit({...req,expected:plan.expected}).status!=='committed')throw Error('loss')
    }
    graph.bindUse(issuer,unit=>{if(unit===id)uses++})
    start=p.elapsed
    remove=service.register(issuer,++gen,[{id,generation:gen,inventory:graph,issuer,profile,root,promptText:fixed('interaction.prompt.pick-up'),
      support:{top,kind:ground?'ground':shelf?'shelf':'table'},available:()=>allowed,revision:()=>revision,residual:side=>left&&side==="R"?0:fault,
      blocked:b=>!!panel?.intersectsBox(b),arm:(a,b,r)=>{
        if(!panel)return false
        const q=panel.clone().expandByScalar(r)
        const at=new Ray(a,b.clone().sub(a).normalize()).intersectBox(q,new V())
        return q.containsPoint(a)||!!at&&at.distanceTo(a)<=a.distanceTo(b)
      }}])
    if(ordinary){
      const w=game(),d=Math.hypot(.25101321,distance),front=Math.sqrt(d*d-.42*.42),drop=1.6-(shelf?1.105:.85)
      const pitch=Math.atan2(drop,front)+Math.asin(2.7*.18*Math.tan(55*Math.PI/360)/Math.hypot(drop,front))
      w.chase.distance=2.7
      w.chase.place(Math.asin(.42/d)-Math.atan2(.25101321,distance),pitch)
      w.update(0,true)
    }else aim()
    return trace()
  }
  function trace(){
    const u=graph.get(id),activity=ctx.controls.activity?.read()
    return {kind,uses,thefts:u?.thefts??null,loss:u?.loss??null,owner:u?.owner??null,sight:sight??null,
      strike:ctx.city.strike,seat:!!ctx.city.life.seat,running:p.running,speed:p.speed,arm:ctx.avatar.bones.ArmL.quaternion.toArray(),
      fits:service.fits.map(fitTrace),gross:u?.gross??null,held:graph.held('player').map(v=>[v.id,v.grip]),time:p.elapsed-start,events:[...events],
      fit:service.lastFit?fitTrace(service.lastFit):null,pose:root?.matrixWorld.toArray()??null,feet:[p.x,p.y,p.z],
      revision:u?.revision??null,place:u?.place??null,grip:u?.grip??null,selection:graph.selection('player'),hands:activity?.hands??null,
      winner:ctx.controls.arbitration?.service.current().interact?.key??null,action:activity?.action??null}
  }
  function gait(){
    const {phase,moving,running}=p
    try{
      return [1.10,.34].map((cycle,j)=>{
        const rows=[]
        for(let i=0;i<=24;i++){
          p.phase=i*Math.PI/12;p.moving=1;p.running=j
          evaluate.call(ctx.avatar,p,(x,z)=>ctx.physics.height(x,z),true,'walk',false)
          service.draw()
          const {arm,fits}=trace()
          rows.push({t:cycle*i/24,arm,fits})
        }
        return rows
      })
    }finally{Object.assign(p,{phase,moving,running});game().update(0,true)}
  }
  function advanceTo(time:number){
    const w=game(),samples=[]
    for(let left=start+time-p.elapsed;left>1e-9;left=start+time-p.elapsed){
      const dt=Math.min(left,1/60),before=p.elapsed
      w.update(dt)
      if(service.held('player'))samples.push({time:p.elapsed-start,fits:service.fits})
      if(p.elapsed<=before)throw Error('Stopped game clock')
    }
    return {...trace(),samples}
  }
  function capture(wide:boolean|string=false){
    const old=camera.clone()
    try{
      if(wide==='close'){
        camera.position.copy(root.position).add(new V(.75,.51,-.74))
        camera.lookAt(root.position.clone().add(new V(-.04,.045,.03)))
        camera.fov=42;camera.updateProjectionMatrix();camera.updateMatrixWorld()
      }else if(wide){
        if(space(ctx).city==='Kitchener'){
          camera.position.set(p.x+2.43,p.y+5.4,p.z+5.22);camera.lookAt(p.x,p.y+.4,p.z)
        }else{camera.position.set(39,11,46);camera.lookAt(36.57,6,40.78)}
        camera.fov=55;camera.updateProjectionMatrix();camera.updateMatrixWorld()
      }
      game().render()
      return ctx.scene.uuid
    }finally{camera.copy(old);camera.updateMatrixWorld()}
  }
  const residents=ctx.get<Residents>('resident-model')
  let sight:unknown
  const original=service.prepare
  let removeScene:(()=>void)|undefined
  function witness(mode:string){
    sight=undefined;removeScene?.();service.prepare=original
    if(mode==='live')return
    const test=ctx.get<Perception>('perception'),world='pickup-court',who=residents.resolve('city',100065)!
    removeScene=test.registerScene(e=>e.world!==world?undefined:({light:()=>1,hits:()=>mode==='glass'||mode==='wall'?[{id:'pane',kind:mode==='glass'?'clear':'wall'}]:[]}))
    service.prepare=(sample,t)=>{
      const face=sample.points.find(v=>v.role==='face')!
      face.mask=mode==='masked'
      const receipt=test.prepare({...sample,world},new Map(mode==='none'?[]:[[who,{world,x:p.x,y:p.y,z:p.z-2.5,
        yaw:mode==='away'?0:Math.PI,unconscious:mode==='down'}]]),t)
      receipt.numbers.set(who,100065)
      const commit=receipt.commit
      receipt.commit=()=>{
        const ok=commit(),v=receipt.facts.get(who)?.visible
        sight={ok,duplicate:commit(),transfer:v?.action==='transfer',face:!!v?.points.some(v=>v.role==='face')}
        return ok
      }
      return receipt
    }
  }
  async function skin(path:string){
    reset()
    const model=(await new GLTFLoader().loadAsync('/'+path)).scene,a=ctx.avatar
    ctx.signal.throwIfAborted()
    const helmet=a.bones.Head.getObjectByName('PlayerHelmet')
    const generation=a.body!.generation+1
    a.releaseRig();a.model.removeFromParent();a.model=model;a.group.add(model)
    model.traverse(o=>{if(o instanceof Mesh){o.material=a.material;o.castShadow=true;o.receiveShadow=true}})
    a.body=await a.bindings.bindBody('student',generation,model,37,ctx.signal)
    Object.assign(a.bones,a.body.bones)
    if(helmet)a.bones.Head.add(helmet)
    game().update(0,true)
  }
  function cost(n:number){
    service.toggle(n>=0)
    if(!n||n<0)return
    reset()
    const issuer='remote',rows=Array.from({length:n},(_,i)=>({key:String(i),owner:'player',def:profiles.phone,
      place:{...space(ctx),anchor:String(i),xyz:[p.x+120,p.y,p.z] as Point,q:[0,0,0,1]}}))
    graph=createInventory();graph.register(issuer,1,{units:rows})
    const mesh=ctx.city.life.hands.model('coffee').clone()
    mesh.position.set(p.x+120,p.y,p.z)
    remove=service.register(issuer,++gen,rows.map(({key})=>({id:itemId(issuer,key),root:mesh,inventory:graph,generation:gen,
      profile:defaults[1],promptText:fixed('interaction.prompt.pick-up'),support:{kind:'table',top:p.y-.072},available:()=>{throw Error('remote visit')},
      revision:()=>1,blocked:()=>false,arm:()=>false})))
  }
  function bag(stage:boolean,calibrate=true){
    const e=ctx.people.encounters,bags=ctx.city.satchels,id=100064
    if(stage){
      const b={id,x:p.x+.25101321,y:ctx.physics.height(p.x+.25101321,p.z-.5),z:p.z-.5,angle:Math.PI/2}
      if(!e.property?.('drop',b))throw Error('No resident drop')
      e.bags.set(id,b);bags.last.delete(id);bags.air.delete(id)
    }
    const b=e.bags.get(id)!
    kind='bag';root=bags.model!.clone()
    root.position.set(b.x,b.y+.18,b.z)
    p.heading=-Math.PI/2;if(calibrate)aim()
    return trace()
  }
  // Re-expose the original immediate service edge for the migration replay.
  // Modern cooler and physical panel offers remain in the ordinary game.
  let retireCounter:(()=>void)|undefined
  function legacyCounter(){
    retireCounter?.()
    const r=ctx.rooms.active,life=ctx.city.life
    if(!r)return
    const q=[...new Set([...r.activity.points.cells.values()].flat())].filter(v=>v.product==='drink')
      .sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]
    if(!q)return
    const w=(window as unknown as {walk:{chase:import('../../camera.ts').Chase,site:import('../../actions.ts').Activity}}).walk
    retireCounter=ctx.controls.arbitration!.service.register(adapter('original-counter',()=>{
      if(r!==ctx.rooms.active||life.product||life.motion||Math.hypot(q.x-p.x,q.z-p.z)>q.radius)return []
      return [action('drink','serve',q.label,240,()=>life.execute(p,w.chase,ctx.rooms,w.site,ctx.people,ctx.sound,
        {...q,point:q,order:true}),{intent:'use',context:{owner:'life',hands:1}})]
    },()=>ctx.controls.afterAction?.()))
  }
  return {coverage:()=>coverage(ctx),legacyCounter,bag,skin,cost,witness,assisted:(v:boolean)=>service.assisted=v,gait,focus,reset,stage,aim,actors:()=>ctx.people.selected.map(a=>a.id),obstacle,permission:(v:boolean)=>{allowed=v;revision++},
    interrupt:()=>service.input(true),clock:()=>p.elapsed-start,advanceTo,trace,capture,dispose:()=>{reset();retireCounter?.();removeScene?.();off()},
    simulateFailure:(why:string)=>{
      if(why==='left'){left=true;fault=.006}
      if(why==='miss')fault=.006
      if(why==='replace')revision++
      if(why==='take'){
        const q={actor:'player',producer:'competing',serial:1,minute:720,expected:{[id]:graph.get(id)!.revision},
          changes:[{id,kind:'move' as const,place:{anchor:'removed',offsite:true as const}}]}
        const preview=graph.preview(q)
        if(preview.status!=='valid'||graph.commit({...q,expected:preview.expected}).status!=='committed')throw Error('competing transfer')
        root.visible=false
      }
    }}
}

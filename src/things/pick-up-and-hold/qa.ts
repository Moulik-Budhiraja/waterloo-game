import {Box3,BoxGeometry,Mesh,MeshStandardMaterial,Ray,Vector3 as V} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {createInventory,itemId} from '../inventory-and-ownership/index.ts'
import {defaults,both,type Point,type Profile} from '../held-props-and-grips/profiles.ts'
import {space} from '../held-props-and-grips/impact.ts'
import type {Pickup} from './index.ts'

const sizes:Record<string,[Point,number,number,number]>={
  coffee:[[90,144,90],350,.722331,0xe6b579],wallet:[[110,20,85],120,.786431,0x86492e],
  book:[[190,35,250],500,.779087,0x25677e],phone:[[75,10,150],180,.297012,0x233048]
}
type Walk={update:(dt:number,snap?:boolean)=>void,render:()=>void,chase:{distance:number,place:(yaw:number,pitch:number)=>void}}
const game=()=>(window as unknown as {walk:Walk}).walk
export function fixture(ctx:Context,service:Pickup){
  const {player:p,scene,camera}=ctx
  let gen=0,start=0,remove:(()=>void)|undefined,allowed=true,revision=1,fault=0,kind='',id=''
  let graph=createInventory(),panel:Box3|undefined,root:Mesh,table:Mesh,obstacleMesh:Mesh|undefined
  const events:unknown[]=[]
  const off=service.subscribe({},e=>events.push({...e,time:e.time-start}))
  const box=(x:number,y:number,z:number,color:number)=>new Mesh(new BoxGeometry(x,y,z),new MeshStandardMaterial({color}))
  function obstacle(name=''){
    obstacleMesh?.removeFromParent();obstacleMesh?.geometry.dispose();(obstacleMesh?.material as MeshStandardMaterial|undefined)?.dispose()
    panel=undefined;obstacleMesh=undefined
    if(!name)return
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
      if(m!==root||kind!=='coffee'){m.geometry.dispose();(m.material as MeshStandardMaterial).dispose()}
    }
    events.length=0;fault=0;revision=1;allowed=true;service.lastFit=undefined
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
    const ground=name==='ground',ordinary=name==='ordinary'
    if(ground)name='coffee'
    if(ordinary)name='phone'
    const distance=ordinary?.67:.50
    reset()
    kind=name
    const [size,mass,,color]=sizes[kind],shelf=kind==='phone',cup=kind==='coffee'
    const [x,y,z]=size.map(n=>n/1000),top=ground?ctx.physics.height(p.x+.25101321,p.z-distance):p.y+(shelf?1.1:.74)
    p.heading=-Math.PI/2
    table=box(.90,.03,.42,0x71878c)
    table.position.set(p.x+.25101321,top-.015,p.z-distance-.06)
    root=cup?ctx.city.life.hands.model('coffee').clone():box(x,y,z,color)
    root.visible=true;root.position.set(table.position.x,top+y/2,p.z-distance);root.rotation.set(0,0,0)
    scene.add(root)
    if(!ground)scene.add(table)
    const profile:Profile=cup?defaults[1]:{...defaults[0],kind,mode:shelf?'phone':'book',centre:shelf?[.16,-.10,.34]:[.22,-.32,.24],
      parts:[{part:'edge',centre:[0,0,0],size:[x,y,z]}],
      patches:both(s=>({...defaults[0].patches.R,part:'edge',point:[s*x/2,y/2,shelf?.044:0],
        pad:[-s*.030,-.088,-.012],rotation:[Math.SQRT1_2,0,0,Math.SQRT1_2]}))}
    graph=createInventory()
    const issuer='pickup-qa'
    id=itemId(issuer,kind)
    graph.register(issuer,1,{units:[{key:kind,owner:'player',def:{kind,size,mass,hands:1},
      place:{...space(ctx),anchor:'fixture',xyz:root.position.toArray(),q:[0,0,0,1]}}]})
    start=p.elapsed
    remove=service.register(issuer,++gen,[{id,generation:gen,inventory:graph,profile,root,promptText:'Pick up '+kind,
      support:{top,kind:ground?'ground':shelf?'shelf':'table'},available:()=>allowed,revision:()=>revision,residual:()=>fault,
      blocked:b=>!!panel?.intersectsBox(b),arm:(a,b,r)=>{
        if(!panel)return false
        const q=panel.clone().expandByScalar(r)
        const at=new Ray(a,b.clone().sub(a).normalize()).intersectBox(q,new V())
        return q.containsPoint(a)||!!at&&at.distanceTo(a)<=a.distanceTo(b)
      }}])
    if(ordinary){
      const w=game(),d=Math.hypot(.25101321,distance),front=Math.sqrt(d*d-.42*.42),drop=1.6-1.105
      const pitch=Math.atan2(drop,front)+Math.asin(2.7*.18*Math.tan(55*Math.PI/360)/Math.hypot(drop,front))
      w.chase.distance=2.7
      w.chase.place(Math.asin(.42/d)-Math.atan2(.25101321,distance),pitch)
      w.update(0,true)
    }else aim()
    return trace()
  }
  function trace(){
    const u=graph.get(id)
    return {kind,time:p.elapsed-start,events:[...events],fit:service.lastFit,pose:root?.matrixWorld.toArray(),feet:[p.x,p.y,p.z],
      revision:u?.revision,place:u?.place,grip:u?.grip,selection:graph.selection('player'),hands:ctx.controls.activity?.read().hands,
      winner:ctx.controls.arbitration?.service.current().interact?.key,action:ctx.controls.activity?.read().action}
  }
  function advanceTo(time:number){
    const w=game()
    for(let left=start+time-p.elapsed;left>1e-9;left=start+time-p.elapsed){
      const dt=Math.min(left,1/60),before=p.elapsed
      w.update(dt)
      if(p.elapsed<=before)throw Error('Stopped game clock')
    }
    return trace()
  }
  function capture(wide:boolean|string=false){
    const old=camera.clone()
    try{
      if(wide==='close'){
        camera.position.copy(root.position).add(new V(.72,.44,.27))
        camera.lookAt(root.position.clone().add(new V(-.08,.10,.04)))
        camera.fov=42;camera.updateProjectionMatrix();camera.updateMatrixWorld()
      }else if(wide){camera.position.set(39,11,46);camera.lookAt(36.57,6,40.78);camera.fov=55;camera.updateProjectionMatrix();camera.updateMatrixWorld()}
      game().render()
      return ctx.scene.uuid
    }finally{camera.copy(old);camera.updateMatrixWorld()}
  }
  return {focus,reset,stage,aim,actors:()=>ctx.people.selected.map(a=>a.id),obstacle,permission:(v:boolean)=>{allowed=v;revision++},
    interrupt:()=>service.input(true),clock:()=>p.elapsed-start,advanceTo,trace,capture,dispose:()=>{reset();off()},
    simulateFailure:(why:string)=>{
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

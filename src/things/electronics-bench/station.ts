import {Vector3 as V,type Object3D} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Crafting,Station,Event} from '../crafting-system/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {AudioService,Handle} from '../audio-system/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {beacon,type Reading} from './beacon.ts'
import {equipmentTools,shelfReason} from './city.ts'
import {reach} from './reach.ts'
import {testUnit,reading,chirp,click,travel,ease} from './index.ts'
import {fit,type Kit} from './fit.ts'

export function mount(ctx:Context,c:Crafting,inv:Inventory,base:Station,kit:Kit){
  const room=ctx.rooms.active
  if(!room||room.l.b.ref!==base.place.room||room.level!==base.place.level)return
  // The physical owner attaches the checked full export before announcing ready.
  const target=new V().copy(base.point)
  let scene:Object3D|undefined
  for(const child of room.group.children){
    if(child.getObjectByName('part__bed__workshop__l0')&&child.localToWorld(new V(0,1.05,.375)).distanceTo(target)<.001){
      scene=child;break
    }
  }
  if(!scene)return
  const rig=fit(scene,kit),at=(x:number,y:number,z:number)=>rig.root.localToWorld(new V(x,y,z))
  const aim=at(-.30,1.02,.29),front=at(0,0,.335)
  const terminal=room.barriers.grid.at(front.x,front.z)?.find(w=>w.partition?.w===1.2&&
    Math.hypot((w.a[0]+w.b[0])/2-front.x,(w.a[1]+w.b[1])/2-front.z)<.001)
  const id=base.id,unit=base.input.unit
  // The owner's movement box includes empty air in front of the instrument
  // rack. Keep the solid lip up to the deck so stock on the mat is reachable.
  const top=terminal?.top
  if(terminal)terminal.top=base.base.y+.90
  let method='',servo=false,test='',remote:Reading|undefined,testing=1
  const receiver={id,point:aim,
    available:()=>{
      const state=base.sample?.('player',0)
      return !!testing&&!!state?.permitted&&!!state.power&&state.run!==false&&ctx.rooms.active===room&&
        !busy&&!active&&!inv.contents(unit).some(v=>'parent' in v.place&&v.place.slot==='input')
    },
    display:(n?:Reading)=>{remote=n;if(n!==undefined)test=''}
  }
  // The manual host starts its voice first. Until it offers a replacement
  // selector, use the click only on hosts that did not sound this stroke.
  const audio=ctx.get<AudioService>('audio-system')
  let ownerSound=false
  const unlisten=audio.observe(event=>{
    if(event.phase==='start'&&event.owner==='makerspace-equipment'&&event.key===id+'/solder')ownerSound=true
  })
  let voice:Handle|undefined,cue=chirp
  try{voice=audio.register(ctx.id,id+'/meter',{asset:{instrument:(context,dest,time,offset)=>cue(context,dest,time,offset)},point:aim,gain:.1,r:2,R:32,send:1,priority:0})}catch{}
  let active:string|undefined,count=0,failed=false,readingId='',value='',busy=false,probe=0
  const job=()=>active?c.job(active):undefined
  const gap=()=>{
    const status=job()
    if(!status)return 0
    const cycle=status.elapsed%.6
    return Math.max(0,(base.sample?.(status.actor,0)?.tip??0)-.12*(ease(cycle/.35)-ease((cycle-.35)/.15)))
  }
  const sample:Station['sample']=(actor,i)=>{
    const state=base.sample?.(actor,i)
    if(!state)return
    const status=job()
    if(status&&Math.abs(status.elapsed-(.6*i+.5))<1e-8)state.tip=rig.pose(status,state.tip??0)
    if(busy)state.open=false
    return state
  }
  let installed:Station|undefined,ironLevel=1
  let borrowed:string[]=[]
  const process:Station['process']=request=>{
    const item=c.result(request.product)
    const reason=item&&shelfReason(item)
    return reason?{reason}:base.process?.(request)
  }
  function equip(level:number,meter=level,iron=level){
    if(active||busy||![1,2,3].includes(level)||![meter,iron].every(v=>Number.isInteger(v)&&v>=0&&v<=level))return false
    c.updateStation(id,{tools:equipmentTools(id,level,meter,iron,base.tools),sample,process})
    installed=c.station(id);testing=meter;ironLevel=iron
    if(!meter){value='';test='';remote=undefined}
    return true
  }
  equip(base.tools.find(t=>t.capability==='soldering')?.level??1)
  // Equipment owns the component health. Invalidate only bills that actually
  // borrow the lost part. Defer an unrelated refit until the slot is released.
  let refit:(()=>void)|undefined
  function condition(level:number,meter:number,iron:number){
    if(active&&(!meter&&borrowed.includes('electrical-testing')||!iron&&borrowed.includes('soldering')))c.cancel(active)
    if(active||busy)refit=()=>{refit=undefined;equip(level,meter,iron)}
    else{refit=undefined;equip(level,meter,iron)}
  }
  const candidate=(actor:string)=>testUnit(inv,unit,actor,ctx.clock.current().minute)
  function inspect(actor:string){
    const state=base.sample?.(actor,0)
    if(!testing||!state?.open||!state.permitted||!state.power||active||!terminal||ctx.rooms.active!==room)return
    const p=ctx.player,shoulder=new V(p.x,p.y+1.374,p.z)
    if(!clear(ctx.physics,shoulder,aim,terminal)||!clear(ctx.physics,shoulder,at(-.202,.926,.19),terminal))return
    const item=candidate(actor),text=item&&reading(item.def.kind,item.def.condition)
    if(item&&text)return {item,text}
  }
  const forward=aim.clone().sub(at(-.30,1.02,0))
  const hand=reach(ctx,id,Math.atan2(forward.x,forward.z),terminal)
  let fitError:number|undefined
  function withdraw(){hand.restore();busy=false;probe=0;if(!active)refit?.()}
  function gesture(t:number,side:'L'|'R',gap:number){
    probe=travel(t)*(1-gap/.03)
    const result=hand.apply(side,at(-.202,.996+.03*(1-probe),.19),travel(t))
    fitError=result?.position
    return result&&result.status!=='blocked'&&result.status!=='missing'
  }
  // The owner's draw also fits both hands. Unwind both layers at the end
  // of a frozen frame, even when the animation mixer has not ticked.
  let resetArms:(()=>void)|undefined
  function change(e:Event){
    const body=ctx.avatar.body
    if(e.type==='begin'&&e.actor==='player'&&body&&!body.controlled){
      const arms=['Spine','ArmL','ForeL','HandL','ArmR','ForeR','HandR'].map(name=>body.bones[name])
      const initial=arms.map(j=>j.quaternion.clone())
      resetArms=()=>{
        if(body!==ctx.avatar.body||body.released||body.controlled)return
        arms.forEach((j,i)=>j.quaternion.copy(initial[i]))
        ctx.avatar.group.updateMatrixWorld(true)
      }
    }
    if(e.type==='started'){
      active=e.job;count=0;failed=false;test='';remote=undefined
      const [product,route]=JSON.parse(e.route!)
      method=route;servo=method==='servo'
      borrowed=c.result(product)?.routes.find(r=>r.id===route)?.needs.map(n=>n.capability)??[]
    }
    if(e.type==='stroke'){
      count++
      const total=Math.round((job()?.total??0)/.6)
      if(!ownerSound&&(method.startsWith('wire')||!method.startsWith('solder')&&count>total-2)){
        cue=click;voice?.move(rig.tip());voice?.setGain(.09);voice?.start({})
      }
      ownerSound=false
    }
    if(e.type==='result'){
      failed=e.result?.outcome==='failed'
      if(!method.startsWith('solder'))test=failed?'OL':'0.4 Ω'
    }
    if(e.type==='cancel'||e.type==='miss')count=0
    if(e.type==='finish'||e.type==='cancel'){hand.restore();resetArms?.();resetArms=undefined;active=undefined;if(!failed)count=0
      // Crafting forbids station revisions while delivering a notification.
      if(refit)queueMicrotask(()=>{if(!ctx.signal.aborted&&c.station(id)===installed&&!active&&!busy)refit?.()})
    }
  }
  function draw(){
    const items=inv.contents(unit),input=candidate('player'),power=base.sample?.('player',0)?.power
    if(!power||!input||readingId!==input.id+'/'+input.revision)value=''
    const light=items.some(v=>'parent' in v.place&&v.place.slot==='output'&&v.def.kind==='bike-tail-light')
    const pack=items.some(v=>v.def.kind==='battery-pack'),card=items.some(v=>v.def.kind==='led-strip')
    const result=items.find(v=>'parent' in v.place&&v.place.slot==='output')
    const loose=inv.at(base.place.anchor).filter(v=>'xyz' in v.place&&v.place.room===base.place.room&&
      v.place.level===base.place.level&&v.place.city===base.place.city&&target.distanceTo(new V(...v.place.xyz))<.7)
    const stock=loose.map(v=>v.def.kind)
    const extra=loose.find(v=>v.def.kind==='battery-pack')
    const centre=extra&&'xyz' in extra.place?rig.root.worldToLocal(new V(...extra.place.xyz)):undefined
    const spare=centre&&Math.abs(centre.y-.912)<.001&&Math.abs(centre.x)<=.305&&Math.abs(centre.z-.05)<=.19?centre:undefined
    if(result?.def.kind===beacon)servo=c.product(result.id)?.history?.route===JSON.stringify([beacon,'servo'])
    if(!power||busy||!testing)test=''
    rig.draw(job(),gap(),count,failed,remote!==undefined?String(remote):test||value||'--',probe,
      !!input&&!active&&!failed&&(!card||busy),light,pack,card,{method,servo,output:result?.def.kind??'',stock,spare,size:result?.def.size,linked:remote!==undefined,iron:!!ironLevel,meter:!!testing,
        bundles:items.filter(v=>v.def.kind==='wire-bundle').length})
    const work=job()
    if(work?.actor==='player'){
      const weight=ease(work.elapsed/.35)*ease((work.total-work.elapsed)/.1)
      const result=hand.apply('R',rig.head.localToWorld(new V(0,1.125,0)),weight,at(-.13,.926,.155))
      fitError=result?.position
    }
  }
  const stop=c.subscribe({station:id},change)
  draw()
  return {id,base,aim,panel:at(.37,1.05,.375),receiver,equip,condition,terminal,inspect,draw,gesture,withdraw,rig,get fitError(){return fitError},get gap(){return .03*(1-probe)},get value(){return remote!==undefined?String(remote):test||value},get ready(){return voice?.ready},
    reserve(actor:string,serial:number){
      if(busy||!inspect(actor))return
      const guard=base.guard?.(actor,'meter-'+serial)
      if(!guard||typeof guard==='string')return
      busy=true;remote=undefined;test=''
      return guard
    },
    commit(key:string,text:string){
      readingId=key;value=text
      if(text==='0.4 Ω'){cue=chirp;voice?.move(aim);voice?.setGain(.1);voice?.start({})}
    },
    dispose(){
      refit=undefined;withdraw();stop();unlisten();voice?.dispose();rig.dispose()
      if(terminal&&top!==undefined)terminal.top=top
      if(c.station(id)===installed)c.updateStation(id,{tools:base.tools,sample:base.sample,process:base.process})
    }}
}
export type Bench=NonNullable<ReturnType<typeof mount>>

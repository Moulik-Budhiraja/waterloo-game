import type {Context} from '../feature-modules/index.ts'
import type {Crafting} from '../crafting-system/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {local} from '../../geo.ts'
import type {Demo} from './view.ts'

const samples=[
  {product:'camera-mount',model:'cradle',start:5,sign:-1},
  {product:'gear-set',model:'wheel',start:1,sign:1},
  {product:'hinge-pair',model:'lid',start:0,sign:1}
]

export function targets(ctx:Context,c:Crafting,inv:Inventory){
  let active:{key:string,state:Demo}|undefined
  const disabled=new Set<string>()
  function selected(){
    const item=inv.get(inv.selection('player'))
    return item?.grip&&item.holder==='player'?item:undefined
  }
  function show(id:string){
    const item=selected(),sample=samples.find(a=>a.product===item?.def.kind)
    if(!sample||!item||disabled.has(sample.product))return
    const station=c.station(id)
    if(!station||station.family!=='3d-printer'||station.place.room!==ctx.rooms.active?.l.b.ref||
      station.place.level!==ctx.rooms.active.level)return
    const sampleNow=station.sample?.('player',0)
    if(!sampleNow?.permitted||!sampleNow.open)return
    const key=JSON.stringify([id,item.id])
    let state=active?.key===key?active.state:undefined
    if(!state){
      const used=inv.history(item.id).some(e=>e.terms.changes.some(change=>{
        if(change.id!==item.id||change.kind!=='update'||!change.cause)return false
        try{return JSON.parse(change.cause).target==='printer-'+sample.model}catch{return false}
      }))
      state={model:sample.model,value:sample.start+(used?sample.sign*c.result(sample.product)!.effect.by:0),phase:0}
      active={key,state}
    }
    return state
  }
  // Sweep the whole leaf, not just the end pose. Sample transverse strips
  // every 2 mm and two degrees (under 1.4 mm at the outer edge).
  function strip(id:string,angle:number,r:number,side:number){
    const s=c.station(id)!,place=inv.get(s.output.unit)!.place
    if(!('xyz' in place))throw Error('Unplaced printer')
    const [x,z]=local(s.base.x,s.base.z,2*Math.atan2(place.q[1],place.q[3]),.19+side,-.013+r*Math.cos(angle))
    return {x,y:s.base.y+.902+r*Math.sin(angle),z}
  }
  function sweep(id:string){
    for(let i=0;i<=55;i++)for(let j=0;j<=20;j++){
      const a=i*Math.PI/90,r=j*.002
      if(!clear(ctx.physics,strip(id,a,r,-.02),strip(id,a,r,.02)))return false
    }
    return true
  }
  for(const sample of samples){
    const p=c.result(sample.product)!
    let current:Demo|undefined
    ctx.onCleanup(c.registerVessel({id:'printer-'+sample.model,use:p.use,on:p.effect.on,
      read(){
        current=undefined
        if(selected()?.def.kind!==sample.product)return
        const room=ctx.rooms.active
        for(const s of c.near(ctx.player)){
          if(s.family!=='3d-printer'||s.place.room!==room?.l.b.ref||s.place.level!==room.level||
            !s.sample?.('player',0)?.open||!clear(ctx.physics,ctx.camera.position,s.point))continue
          current=show(s.id)
          if(!current||current.value!==sample.start||sample.model==='lid'&&!sweep(s.id))continue
          const point=strip(s.id,0,0,0)
          point.y+=sample.model==='wheel'?.038:sample.model==='cradle'?.019:0
          if(clear(ctx.physics,ctx.camera.position,point))return {point,open:true}
        }
      },
      mix(work){if(current)current.value+=sample.sign*work.effect.by}
    }))
  }
  return {show,strip,advance(dt:number){
    const d=active?.state
    if(d)d.phase=(d.phase+2*Math.PI*dt*(d.model==='wheel'?d.value:1))%(2*Math.PI)
  },replace(product:string){
    disabled.add(product)
    return ()=>disabled.delete(product)
  }}
}

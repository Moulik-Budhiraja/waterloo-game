import {channel} from './consumer.ts'
import {inventory,surfaces} from './coverage.ts'
import {exterior} from '../audio-system/panes.ts'
import {stream} from './detail.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Detail} from '../level-of-detail/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {building,fits,fixed,key,mounts,moving,panes} from './index.ts'
import type {DamageModel} from '../damage-model/model.ts'
import {assemble,lazeez} from './families.ts'
import {conditions,accepts} from './state.ts'
import {handoff} from './signs.ts'
import {registry} from './bind.ts'
import {projection} from './project.ts'
import {controls} from './qa.ts'

export default {
  id:'storefront-kit',version:1,scope:'world',accepts,requires:['damage-model','level-of-detail','exterior-door-family','material-library'],
  setup(ctx){
    const l=ctx.plan.layouts.find(l=>fits(l))
    if(!ctx.sound.architecture)return {}
    const fronts=inventory(ctx.plan.layouts),views=stream(ctx,ctx.get<Detail>('level-of-detail'),fronts)
    const layouts=new Map(ctx.plan.layouts.filter(a=>a.b.shop).map(a=>[a.b.id,a]))
    function fields(id:string){
      const row=fronts.find(f=>f.key===id)
      if(!row)return
      const model=ctx.sound.architecture?.live.get(layouts.get(row.building)!)
      return surfaces(row,model&&exterior.get(model.group)||[]).filter(p=>!damage.readPart(p.support)?.broken)
    }
    const state=conditions(accepts(ctx.saved)?ctx.saved:undefined),view=l&&projection(ctx,l,state)
    const damage=ctx.get<DamageModel>('damage-model')
    const listeners=new Set<(event:{key:string,revision:number,id:string})=>void>()
    let delivering=false
    function apply(host:string,revision:number,id:string,patch:Parameters<typeof state.apply>[2]){
      if(!view||delivering||host!==key||!state.apply(revision,id,patch))return false
      view.sync(true)
      if(id===mounts.hours&&!available(id))service.print(null)
      ctx.checkpoint()
      delivering=true
      try{
        for(const f of [...listeners])if(listeners.has(f))try{f({key,revision,id})}catch(error){console.error(error)}
      }finally{delivering=false}
      return true
    }
    function reflect(){
      for(const {p,face} of view?.records()??[]){
        if(!face)continue
        const part=damage.readPart('shell:'+building+'/0/pane/'+face.of)
        if(!part)continue
        const prior=state.read(p.id)?.state
        if(part.broken&&prior!=='missing')apply(key,state.save().revision+1,p.id,{state:'missing'})
        else if(!part.broken&&prior==='missing')apply(key,state.save().revision+1,p.id,{state:'repaired',approved:true,occupied:false})
        else if((part.state==='damaged'||part.state==='failing')&&prior!=='cracked')
          apply(key,state.save().revision+1,p.id,{state:'cracked'})
        else if(part.state==='marked'&&prior!=='marked')apply(key,state.save().revision+1,p.id,{state:'marked'})
        else if(part.state==='sound'&&(prior==='cracked'||prior==='marked'))apply(key,state.save().revision+1,p.id,{state:'intact'})
      }
    }
    ctx.onCleanup(damage.subscribe(events=>{
      if(events.some(e=>(e.kind==='partChanged'||e.kind==='repairChanged')&&e.target.startsWith('shell:'+building+'/0/pane/')))reflect()
    }))
    ctx.onCleanup(()=>{view?.release();listeners.clear()})
    const binding=registry(ctx.scene,ctx.sound.architecture.displayGlass)
    ctx.onCleanup(binding.dispose)
    const available=(id:string)=>!['missing','detached'].includes(state.read(id)?.state??'')
    const exchange=channel()
    ctx.onCleanup(exchange.dispose)
    const service={
      consumer:exchange.consumer,publish:exchange.publish,
      audit:(city:string)=>fronts.filter(f=>f.city===city),surfaces:fields,
      bind:binding.bind,installed:binding.installed,onGeneration:binding.subscribe,
      handoff(signs:Parameters<typeof handoff>[0],owner:string,revision:number){
        const rows=binding.installed(owner)
        if(!rows)throw Error('Frontage not ready')
        return handoff(signs,owner,revision,[...rows.values()])
      },
      frontage:(id:string)=>fronts.find(f=>f.key===id),
      forUnit:(unit:number)=>fronts.filter(f=>f.unit===unit),
      parts:(id:string)=>id===key?[...fixed,...moving].filter(p=>available(p.id)):
        fronts.find(f=>f.key===id&&f.print)?lazeez:fields(id),
      mounts:(id:string)=>id===key?{...mounts,panes:panes.filter(p=>available(p.id)),
        hours:!available(mounts.hours)?undefined:mounts.hours}:fields(id),
      assemble,apply,subscribe(f:Parameters<typeof listeners.add>[0]){listeners.add(f);return ()=>listeners.delete(f)},
      print:(texture:Parameters<NonNullable<typeof ctx.sound.architecture>['shopGlass']['print']>[0])=>ctx.sound.architecture?.shopGlass.print(!available(mounts.hours)?null:texture)
    }
    ctx.onCleanup(()=>service.print(null))
    if(l&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=controls(ctx,l,views,service.audit,service.consumer)
      Object.assign(window,{storefrontQA:qa})
      ctx.onCleanup(()=>{Reflect.deleteProperty(window,'storefrontQA');qa.dispose()})
      if('__take' in window)ctx.onCleanup(registerCapture('storefront-kit',qa))
    }
    let last:object|undefined
    return {service,save:state.save,update(){
      const group=l&&ctx.sound.architecture?.live.get(l)?.group
      if(group!==last){last=group;view?.sync();reflect()}
      views.sync()
    }}
  }
} satisfies Thing

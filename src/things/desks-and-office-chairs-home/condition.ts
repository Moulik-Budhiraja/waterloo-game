import {DamageModel} from '../damage-model/model.ts'
import {stock} from './parts.ts'
import type {Station} from './station.ts'

export function condition(work:Station,id:string,damage:DamageModel){
  const source='desks-and-office-chairs-home/'+id
  const hit=source+'/impact',repair=source+'/repair'
  const off=[damage.bindOwner(hit),damage.bindOwner(repair)]
  const keys=new Map<string,string>()
  for(const name of [work.s.desk,work.s.chair]){
    const owner=source+'/'+name
    for(const {id:part} of stock[name].parts){
      const key=owner+'/'+part
      const profile=/^(pad|pan|pipe|mesh)/.test(part)?'upholstery':/^(tyre|rocker|fork)/.test(part)?'plastic':
        /^(column|piston|stay|strut|post|spoke|beam)/.test(part)?'steel':'wood'
      keys.set(part,key)
      off.push(damage.registerPart({key,owner,source,kind:'furniture',profile},{
        clear:()=>!work.riding().occupied,project:v=>{work.impact(part,v.cp)}
      }))
      const cp=damage.readPart(key)!.cp
      if(cp<100)work.impact(part,cp)
    }
  }
  return {save:()=>damage.save(),dispose(){for(const fn of off.reverse())fn()},
    impact(part:string,cp:number){
      const target=keys.get(part)
      if(!target||cp!==0&&cp!==100)return false
      const read=()=>damage.readPart(target)!
      if(read().cp===cp)return true
      if(!cp){
        for(let i=0;i<2&&read().cp;i++){
        const serial=damage.next(hit)
        if(damage.applyBatch([{target,producer:hit,serial,actor:'player',event:'hit'+serial,incident:'hit'+serial,
          revision:read().revision,point:[0,.46,0],normal:[0,1,0],zone:'torso',time:0,cause:'explicit',dose:200}]).status!=='accepted')return false
        }
      }else{
        const terms=()=>({target,producer:repair,actor:'player',revision:read().revision,authorizedBy:read().owner,
          serial:damage.next(repair),incident:'repair',job:'replace',receipt:'repair'+damage.next(repair)})
        if(damage.beginRepair(terms()).status!=='accepted'||damage.advanceRepair({...terms(),phase:'working'}).status!=='accepted'||
          damage.finishRepair({...terms(),amount:100,replacement:true,clear:true}).status!=='accepted')return false
      }
      work.impact(part,read().cp)
      return read().cp===cp
    }}
}

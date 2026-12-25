import type {Context} from '../feature-modules/index.ts'
import type {Perception,Vec,Sample} from '../perception/index.ts'
import type {Request,View} from '../inventory-and-ownership/index.ts'
import {allowed} from '../inventory-and-ownership/rights.ts'

export function custody(u:View,producer:string,serial:number,minute:number):Request|undefined{
  const {id,owner,place}=u,actor='player'
  if(!('xyz' in place)||u.holder||u.sealedBy||owner==='unresolved'||owner==='unowned')return
  const changes:Request['changes']=[]
  if(!u.loss&&!allowed(u,actor,'pickup',minute))changes.push({kind:'take',id,holder:null,
    case:JSON.stringify([producer,serial,id]),location:place.anchor,place:{actor,slot:'right'}})
  changes.push({kind:'hold',id,holder:null})
  return {actor,producer,serial,minute,changes,expected:{[id]:u.revision}}
}

export type Prepare=(sample:Sample,time:number)=>ReturnType<Perception['prepare']>
export function observe(ctx:Context,prepare:Prepare,hand:Vec,object:Vec,owner:string,bag?:number,noticed?:()=>void){
  const p=ctx.player,point=({x,y,z}:Vec)=>({x,y,z})
  const pending=prepare({world:'waterloo',revision:0,action:'transfer',actor:'player',
    participants:[owner],level:ctx.rooms.active?.level??0,
    points:[{...point(hand),role:'hand',detail:'action'},{...point(object),role:'object',detail:'action'},
      {x:p.x,y:p.y+1.38,z:p.z,role:'torso'},
      {x:p.x,y:p.y+1.58,z:p.z,role:'face',detail:'face',normal:{x:-Math.sin(p.heading),y:0,z:-Math.cos(p.heading)}}],
    ...(bag===undefined?{}:{sound:{...point(hand),kind:'fabric'}})},p.elapsed)
  return ()=>{
    const witnesses=new Set<number>()
    if(pending.commit())for(const [who,f] of pending.facts){
      const n=pending.numbers.get(who)
      if(f.visible?.action!=='transfer'||!f.visible.points.some(p=>p.role==='face'))continue
      if(who===owner){noticed?.();continue}
      if(n!==undefined&&n!==bag)witnesses.add(n)
    }
    return [...witnesses]
  }
}

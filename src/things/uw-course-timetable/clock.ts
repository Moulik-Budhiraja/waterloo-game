import type {GameClock,Participant,Receipt} from '../game-clock/index.ts'
import {max} from '../game-clock/calendar.ts'
import {scope} from '../performance-budget/index.ts'
import {owner,type Input,type Index} from './schedule.ts'
import {boundary,releasing,type Circulation,type Signal} from './flows.ts'
import type {ReceiptRef} from './save.ts'

export type TermView={data:Index,table:Circulation,source:string,input?:Input}
type Draft={instant:number,revision:string,released:string[],admitted:string[]}
type Hooks={
  current:()=>TermView|undefined
  following?:(prior:TermView)=>TermView
  switchTerm:(next:TermView)=>void
  publish:(records:Signal[],table:Circulation,skipped:boolean)=>void
  acknowledge:(receipt:Receipt)=>void
}

// Only the clock journal owns skipped time. Rebuild missing acknowledgements
// from committed receipts on startup without re-emitting corridor effects.
export function receiptRefs(clock:GameClock,previous:ReceiptRef[]){
  const {transaction,receipts}=clock.save()
  const refs=receipts.filter(([, ,r])=>r.crossed.some(e=>e.owner===owner))
    .map(([, ,r])=>({owner:r.owner!,id:r.id!,reached:r.reached}))
  const seen=new Set(previous.map(r=>r.owner+'/'+r.id))
  return {transaction,receipts:refs,recovered:refs.filter(r=>!seen.has(r.owner+'/'+r.id)).length}
}

export function connectClock(clock:GameClock,hooks:Hooks){
  // A preview may populate the cache, never the visible term or draft.
  let future:TermView|undefined
  function at(t:number){
    let view=hooks.current()
    while(view&&t>=view.data.last&&hooks.following){
      if(future?.data.first!==view.data.last)future=hooks.following(view)
      if(future.data.first!==view.data.last||future.data.last<=view.data.last)throw Error('Discontinuous teaching terms')
      view=future
    }
    return view
  }
  function next(after:number,through:number){
    const view=at(after)
    if(!view)return
    const rollover=hooks.following&&view.data.last<=through?view.data.last:undefined
    const instant=view.table.next(after,through)
    return rollover!==undefined&&(instant===undefined||rollover<=instant)?rollover:instant
  }
  let state:Draft={instant:clock.now().instant,revision:'',released:[],admitted:[]}
  const adapter:Participant<Draft>={
    due:(from,to)=>next(from,to)!==undefined,
    snapshot:()=>({...state,revision:hooks.current()?.data.revision??''}),
    nextBoundary(after,through){
      const instant=next(after,through)
      if(instant===undefined)return null
      const {data,table}=at(instant)!
      const edges=table.edges.get(instant)??[]
      const result=[]
      // One clock entry per phase. The stable meeting order is held by the
      // term index. Avoid copying every booking into the clock's save.
      if(instant===data.first||edges.some(e=>releasing(e.kind)))
        result.push({id:'release',instant,kind:'end' as const,payload:data.revision})
      if(edges.some(e=>!releasing(e.kind)))
        result.push({id:'admit',instant,kind:'start' as const,payload:data.revision})
      return result
    },
    advance(_from,through,draft,view){
      if(view.now.instant!==through)throw Error('Clock cursor mismatch')
      draft.instant=through
      draft.released=[];draft.admitted=[]
    },
    reduce(event,draft,view){
      const term=at(event.instant)!
      if(view.now.instant!==event.instant||event.payload!==term.data.revision)throw Error('Stale academic boundary')
      draft.revision=term.data.revision
      const release=event.kind==='end'
      for(const e of term.table.edges.get(event.instant)??[])if(releasing(e.kind)===release)
        (release?draft.released:draft.admitted).push(e.booking.allocation)
    },
    validate:(draft,view)=>draft.instant===view.now.instant&&draft.instant<=max&&!!draft.revision,
    commit(draft){state=draft},
    restore(original){state=original}
  }
  const leave=clock.participate(owner,adapter)
  try{
    const off=clock.subscribe(owner,message=>{
      if(!('reached' in message))return
      const skipped=message.owner!=='clock'||message.id!=='tick'
      let last=-1
      for(const e of message.crossed){
        if(e.owner!==owner||last===e.instant)continue
        last=e.instant
        const term=at(last)
        if(!term)continue
        if(term!==hooks.current())hooks.switchTerm(term)
        scope(owner,'publish',()=>hooks.publish(boundary(last,term.table.edges.get(last)??[],term.data.revision),
          term.table,skipped))
      }
      if(skipped&&last>=0)hooks.acknowledge(message)
    })
    return {stop(){off();leave();future=undefined},invalidate(){future=undefined;clock.invalidate()}}
  }catch(error){leave();throw error}
}

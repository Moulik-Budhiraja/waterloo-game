import {effort} from './policy.mjs'

// Fill deficits against live leases, even when only one slot opens. Borrow
// any unused capacity immediately. Contributors keep their own machine budget.
const weights={expand:3,new:1,audit:2,repair:2}
export const lane=t=>t.checks||t.role==='review'?'audit':t.fixes||/^(fix-|follow-|release-)|-(repair|integration|placement)$/.test(t.id)?'repair':
 /^(sector-|reach-)/.test(t.id)?'expand':'new'

function dispatch(tasks,ready,count){
 const groups=Object.groupBy(ready,lane)
 const active={expand:0,new:0,audit:0,repair:0}
 for(const t of tasks)if(t.stage==='Running'&&t.pool!=='community'&&!t.owner?.includes('Community'))active[lane(t)]++
 // Reviews and repairs are inserted at the front of the board.
 groups.audit?.reverse()
 groups.repair?.reverse()
 // Finish fieldwork before starting more surveys.
 const priority=t=>['build','place'].includes(t.role)?0:t.role==='plan'?2:1
 groups.expand?.sort((a,b)=>priority(a)-priority(b))
 const result=[]
 while(result.length<count){
  const fresh=['expand','new'].filter(k=>groups[k]?.length)
  const backlog=['audit','repair'].filter(k=>groups[k]?.length)
  const pool=fresh.length&&(active.expand+active.new<4||!backlog.length)?fresh:backlog
  const next=pool
   .sort((a,b)=>(active[a]+1)/weights[a]-(active[b]+1)/weights[b])[0]
  if(!next)break
  result.push(groups[next].shift())
  active[next]++
 }
 return result
}
export function offers({tasks,hostLimit},host=false,available=host?hostLimit:tasks.length){
 const ready=tasks.filter(t=>t.ready&&t.pool!==(host?'community':'host')&&['astra','opus','fable'].includes(t.model))
 const selected=host?dispatch(tasks,ready,available):ready.slice(0,available)
 return selected.map(({id,role,model})=>({
   id,target:model==='astra'?{providerInstanceId:'codex',model:'gpt-6.3-astra',options:{reasoningEffort:effort(role,model)}}
    :{providerInstanceId:'claudeAgent',model:model==='fable'?'claude-fable-5-2':'claude-opus-5-5',options:{effort:effort(role,model)}}
  }))
}

import {effort,pick} from './policy.mjs'

// Fill deficits against live leases, even when only one slot opens. Borrow
// any unused capacity immediately. Contributors keep their own machine budget.
const weights={expand:3,new:1,audit:2,repair:2}
export const lane=t=>t.checks||t.role==='review'?'audit':t.fixes||/^(fix-|follow-|release-)|-(repair|integration|placement)$/.test(t.id)?'repair':
 /^(sector-|reach-)/.test(t.id)?'expand':'new'

// Reserve every third repair start for the oldest eligible row, even under
// continuous urgent arrivals. A retry takes a new ticket. Unticketed legacy
// rows go first, retaining their previous relative order.
function repairPicker(tasks,repairs,turn){
 const waiting=new Set(),release=new Set(),byId=new Map()
 for(const t of tasks){
  if(t.pool==='community')continue
  byId.set(t.id,t)
  if(t.stage==='Pending')for(const id of t.deps??[])waiting.add(id)
  if(t.releaseBlocker||t.id.startsWith('release-'))release.add(t.id)
 }
 repairs.reverse().sort((a,b)=>(a.repairTicket??0)-(b.repairTicket??0))
 // Only the current repair may inherit priority. Old attempts can still
 // point back to the same parent. Visit each row once per priority class.
 function currentFixes(roots){
  const seen=new Set(),leaves=new Set()
  for(const id of roots){
   let row=byId.get(id)
   while(row&&!seen.has(row)){
    seen.add(row)
    if(!row.repair){
     leaves.add(row)
     break
    }
    const child=byId.get(row.repair)
    if(child?.fixes!==row.id)break
    row=child
   }
  }
  return t=>leaves.has(t)
 }
 const priorities=[currentFixes(release),currentFixes(waiting),null]
 return ()=>{
  const priority=priorities[turn++%priorities.length]
  const index=priority?repairs.findIndex(priority):0
  return repairs.splice(Math.max(index,0),1)[0]
 }
}

function dispatch(tasks,ready,count,repairTurn){
 const groups=Object.groupBy(ready,lane)
 const active={expand:0,new:0,audit:0,repair:0}
 for(const t of tasks)if(t.stage==='Running'&&t.pool!=='community'&&!t.owner?.includes('Community'))active[lane(t)]++
 // Reviews are inserted at the front of the board.
 groups.audit?.reverse()
 const pickRepair=groups.repair&&repairPicker(tasks,groups.repair,repairTurn)
 // Finish fieldwork before starting more surveys.
 const priority=t=>['build','place'].includes(t.role)?0:t.role==='plan'?2:1
 groups.expand?.sort((a,b)=>priority(a)-priority(b))
 // Builds unlock every item that depends on them, so start ready builds
 // before more specs.
 groups.new?.sort((a,b)=>priority(a)-priority(b))
 const result=[]
 while(result.length<count){
  const fresh=['expand','new'].filter(k=>groups[k]?.length)
  const backlog=['audit','repair'].filter(k=>groups[k]?.length)
  const pool=fresh.length&&(active.expand+active.new<4||!backlog.length)?fresh:backlog
  const next=pool
   .sort((a,b)=>(active[a]+1)/weights[a]-(active[b]+1)/weights[b])[0]
  if(!next)break
  result.push(next==='repair'?pickRepair():groups[next].shift())
  active[next]++
 }
 return result
}
// Provider selection only changes how an eligible board model is launched in T3.
function target(role,model,astraProvider){
 const level=effort(role,model)
 if(model!=='astra')return {providerInstanceId:'claudeAgent',model:model==='fable'?'claude-fable-5-2':'claude-opus-5-6',options:{effort:level}}
 const id='gpt-6.3-astra'
 return astraProvider==='pi'
  ?{providerInstanceId:'pi',model:'openai-codex/'+id,options:{thinking:level}}
  :{providerInstanceId:'codex',model:id,options:{reasoningEffort:level}}
}
export function offers({tasks,hostLimit,repairTurn=0},host=false,available=host?hostLimit:tasks.length,models,astraProvider='codex'){
 if(!['codex','pi'].includes(astraProvider))throw Object.assign(Error('Invalid Astra provider: expected codex or pi'),{status:400})
 const ready=tasks.filter(t=>t.ready&&t.pool!==(host?'community':'host')&&['astra','opus','fable'].includes(pick(t,models)))
 const selected=host?dispatch(tasks,ready,available,repairTurn):ready.slice(0,available)
 return selected.map(t=>({id:t.id,target:target(t.role,pick(t,models),astraProvider)}))
}

import {effort} from './policy.mjs'
// T3 owns the agent lifecycle. This module just pairs eligible queue entries
// with T3 options. Claim inside the child so a failed launch holds no slot.
export function offers({tasks,hostLimit},host=false,available=host?hostLimit:tasks.length){
 const ready=tasks.filter(t=>t.ready&&t.pool!==(host?'community':'host')&&['astra','opus','fable'].includes(t.model))
 // When slots turn over singly, offer a model before another audit if the
 // host has more non-modelling work running. Neither class reserves slots.
 if(host){
  const balance=tasks.reduce((n,t)=>t.stage==='Running'&&t.pool==='host'?n+(t.model==='fable'?1:-1):n,0)
  if(balance<0)ready.sort((a,b)=>Number(b.model==='fable')-Number(a.model==='fable'))
 }
 return ready.slice(0,available).map(({id,role,model})=>({
   id,target:model==='astra'?{providerInstanceId:'codex',model:'gpt-6.3-astra',options:{reasoningEffort:effort(role,model)}}
    :{providerInstanceId:'claudeAgent',model:model==='fable'?'claude-fable-5-2':'claude-opus-5-5',options:{effort:effort(role,model)}}
  }))
}

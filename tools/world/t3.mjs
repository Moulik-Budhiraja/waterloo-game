import {effort} from './policy.mjs'
// T3 owns the agent lifecycle. This module just pairs eligible queue entries
// with T3 options. Claim inside the child so a failed launch holds no slot.
export function offers({tasks,hostLimit},host=false,available=host?hostLimit:tasks.length){
 return tasks.filter(t=>t.ready&&t.pool!==(host?'community':'host')&&['astra','opus'].includes(t.model))
  .slice(0,available).map(({id,role,model})=>({
   id,target:model==='astra'?{providerInstanceId:'codex',model:'gpt-6.3-astra',options:{reasoningEffort:effort(role,model)}}
    :{providerInstanceId:'claudeAgent',model:'claude-opus-5-5',options:{effort:effort(role,model)}}
  }))
}

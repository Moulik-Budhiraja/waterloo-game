// Offline experiment. Only the three named modules change, in memory, in this process.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'

const changes={
 'cli.mjs':[
  ["call('offers',await device())",
   "call('offers',{...await device(),models:!key&&process.env.WORLD_MODELS?models:undefined})"]
 ],
 'queue.mjs':[
  ["if(t.stage==='Pending'&&lane(t)==='repair')",
   "if(t.stage==='Pending'&&t.pool!=='host')t.communityTicket??=seq\n  if(t.stage==='Pending'&&lane(t)==='repair')"],
  ["delete t.repairTicket","delete t.repairTicket\n  delete t.communityTicket"],
  ["offers(board(state),admin,free)","offers(board(state),admin,free,admin?undefined:models)"]
 ],
 't3.mjs':[
  ["available=host?hostLimit:tasks.length)","available=host?hostLimit:tasks.length,models)"],
  ["t.pool!==(host?'community':'host')",
   "(host?t.pool!=='community':(['any','community'].includes(t.pool)&&(!models||models.includes(t.model))))"],
  ["ready.slice(0,available)",
   "ready.sort((a,b)=>(a.communityTicket??0)-(b.communityTicket??0)).slice(0,available)"]
 ]
}
const files=new Map(Object.entries(changes).map(([name,edits])=>[new URL('../../'+name,import.meta.url).href,edits]))
registerHooks({load(url,context,next){
 const result=next(url,context)
 if(!files.has(url))return result
 let source=result.source.toString()
 for(const [before,after] of files.get(url)){
  assert.equal(source.split(before).length,2,'Recheck source before replaying '+url+' '+before)
  source=source.replace(before,after)
 }
 return {...result,source}
}})

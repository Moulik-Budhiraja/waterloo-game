import {advance} from './revisions.mjs'
import {lane,offers} from './t3.mjs'
import {effort,leaseMs,limit,pick} from './policy.mjs'

export {leaseMs}
const maxRun=60*60_000
const names={astra:'Astra 6.3',opus:'Opus 5.6',fable:'Fable 5.2',neon:'Neon'}
const label=(model,level)=>[model].flat().map(m=>names[m]).join(' or ')+' · '+(level[0].toUpperCase()+level.slice(1))
export const visual=t=>['build','place'].includes(t.role)
const gameplay=t=>/^(?:fix-)?(?:system-.*-play|routines-.*-build|city-(?:delivery|drive|encounters))/.test(t.id)
const playBrief=' Demonstrate free roam. Each input must express one ordinary action. Never bind an outcome like “shove and take” or “help move books” to a button. Resolve contact, ownership, sightlines, memory and interruptions from current world state. Let residents reveal actual needs in conversation before a separate offer and acceptance. Exercise a refusal or a miss, an interruption and a different response to the same input. Supply a replayable regression test, start coordinates, inputs, outcomes and evidence from the running game. Include three lines in your report beginning “Trigger:”, “Alternative:” and “Aftermath:” describing what you tried and observed.'
const playReview=' Replay the interaction in the running game without forcing outcomes. Block a combined action, an unsolicited chore prompt, fixed reactions, invisible transfers or unearned rewards. Repeat with a changed precondition and verify refusal, interruption, ownership and later consequences. Check the actual regression test and record the replay and both outcomes.'
const scope=' Verify the specific claimed change, its integration, immediate surroundings and one neighbouring case. Block missing evidence, failures of that outcome or any regression. For an unrelated pre-existing problem, report a separate final line beginning “Follow-up:” with location, reproduction and correction. Do not reject a passing change solely for that independent problem.'
const focus=' Run focused tests for the affected features. Leave the full suite to the combined release. For a measurement or investigation, a reproducible finding with evidence is a valid result even when it identifies a defect.'
const views=['approach','bench','reverse','wide','control','overhead']
const valid=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n
const allowedId=s=>valid(s,80)&&/^[a-zA-Z0-9_-]+$/.test(s)
function requireThat(ok,message,status=400){
 if(!ok)throw Object.assign(Error(message),{status})
}
const choice=models=>Array.isArray(models)&&models.length>1&&new Set(models).size===models.length&&models.every(m=>Object.hasOwn(names,m))
function graph(tasks){
 const byId=new Map(tasks.map(t=>[t.id,t]))
 requireThat(byId.size===tasks.length,'Duplicate task')
 const seen=new Set(),path=new Set(),held=new Set()
 function visit(id){
  if(seen.has(id))return
  requireThat(!path.has(id),'Circular dependency at '+id)
  const t=byId.get(id)
  requireThat(t,'Missing dependency '+id)
  requireThat(Array.isArray(t.deps)&&t.deps.every(allowedId)&&new Set(t.deps).size===t.deps.length,'Invalid prerequisite list')
  path.add(id)
  t.deps.forEach(visit)
  path.delete(id)
  seen.add(id)
  if(t.stage==='Blocked'||(t.stage==='Pending'&&t.deps.some(q=>held.has(q))))held.add(id)
 }
 for(const t of tasks)visit(t.id)
 return {byId,held}
}
// Wishlist tasks carry their item, step and milestone. They run one way:
// an accepted spec releases its builds and a submitted build is final.
// Evals of the guides, outside the board, decide whether the output is good.
const steps=['spec','build']
function create({place,releaseBlocker,id,title,instructions,role,deps=[],refs=[],view='approach',models,model=models?.[0]??'astra',pool='any',item,step,milestone}){
 requireThat(allowedId(id)&&valid(title,120)&&valid(instructions,8000),'Missing or invalid task fields')
 requireThat(item===undefined||allowedId(item)&&steps.includes(step)&&(milestone===undefined||Number.isSafeInteger(milestone)&&milestone>=1&&milestone<=12),'Invalid wishlist item')
 requireThat(views.includes(view)&&['any','community','host'].includes(pool),'Invalid view or pool')
 requireThat(Array.isArray(refs)&&refs.length<=30&&refs.every(r=>valid(r,1500)),'Invalid references')
 if(place){
  requireThat(valid(place.name,80)&&[place.x,place.z].every(n=>Number.isFinite(n)&&Math.abs(n)<=10000),'Invalid place')
  place={name:place.name,x:place.x,z:place.z}
 }
 requireThat(models===undefined||choice(models)&&models[0]===model,'Invalid model list')
 let level
 try{for(const m of models??[])effort(role,m);level=effort(role,model)}catch(e){requireThat(false,e.message)}
 const wish=item===undefined?{}:{item,step,...(milestone?{milestone}:{})}
 return {...(releaseBlocker===true?{releaseBlocker:true}:{}),...(place?{place}:{}),...wish,id,title,instructions,role,deps,refs,view,model,...(models?{models}:{}),pool,level,owner:label(models??model,level),stage:'Pending',notes:instructions}
}
export function board(state,now=Date.now()){
 const {byId,held}=graph(state.tasks)
 const tasks=state.tasks.map(({lease,submission,...t})=>{
  const waiting=t.deps.filter(id=>byId.get(id).stage!=='Done')
  const ready=t.stage==='Pending'&&!waiting.length
  if(submission){delete t.demo;delete t.context}
  const original=byId.get(t.checks)
  const archived=t.retired||t.checks&&['Blocked','Done'].includes(t.stage)&&(original?.audit!==t.id||original?.repair||original?.stage==='Done')
  return {...t,archived:!!archived,needsDemo:visual(t)&&(!t.demo||!t.context),waiting,ready,held:t.stage==='Pending'&&held.has(t.id),expires:lease?.expires}
 })
 const devices=new Set(state.tasks.filter(t=>t.lease).map(t=>t.lease.machine??(t.lease.admin?'original-host':t.lease.worker))).size
 // Count a repaired deliverable once, regardless of the number of attempts.
 const work=tasks.filter(t=>!t.checks&&!t.fixes)
 const done=work.filter(t=>t.stage==='Done')
 const progress={total:work.length,done:done.length,hour:done.filter(t=>t.completedAt>now-3600000).length,
  sectors:work.filter(t=>/^sector--?\d+_-?\d+$/.test(t.id)).length,
  built:work.filter(t=>visual(t)&&t.stage==='Done'&&t.completedAt>now-3600000).length,
  items:new Set(work.filter(t=>t.step==='spec').map(t=>t.item)).size,
  specced:work.filter(t=>t.step==='spec'&&t.stage==='Done').length,
  finished:work.filter(t=>t.step==='build'&&!t.milestone&&t.stage==='Done').length}
 return {progress,repairTurn:state.repairTurn??0,world:state.world&&{head:state.world.head,mirror:state.world.mirror},tasks,hostLimit:limit,hostActive:state.tasks.filter(t=>t.lease?.admin).length,devices,history:state.history.slice(-100).reverse()}
}
// Without a write, only the clock changes the board: a claim expires or finished
// work leaves the last hour. Cover any other use of the time in board() here too.
export function steadyUntil(board,now){
 let until=Infinity
 for(const t of board.tasks){
  if(t.expires<until)until=t.expires
  const leaves=t.completedAt+3600000
  if(leaves>now&&leaves<until)until=leaves
 }
 return until
}
export function apply(state,op,payload={},admin=false,now=Date.now(),actor){
 const log=(t,note)=>{
  if(t.stage==='Done')t.completedAt=now
  const seq=(state.history.at(-1)?.seq??0)+1
  if(t.stage==='Pending'&&lane(t)==='repair')t.repairTicket??=seq
  state.history.push({seq,id:t.id,stage:t.stage,note,at:now})
  if(state.history.length>500)state.history.shift()
 }
 const audit=t=>{
  requireThat(t.demo&&t.context,'Two views required for review',409)
  const id='qa-'+crypto.randomUUID()
  const job=create({id,place:t.place,role:'review',pool:'host',title:('Visual check · '+t.title).slice(0,120),
   refs:['https://world.moulik.dev'+t.demo,'https://world.moulik.dev'+t.context,...(t.refs||[]).slice(0,28)],
   instructions:'Independently inspect both actual images and the newest applicable primary source for '+t.id+'. Check the underlying output in the previous runs folder if present. Compare geometry, proportions, physical contacts, material scale, lighting and text. Check neighbouring surfaces, travel clearance and a second viewpoint. For transport check grade, tracks, curbs and walking height. Report the URL, measured differences, uncertainties and any defect. Mark this audit Done only when the evidence demonstrates a pass. Otherwise mark Blocked with a specific repair. Never approve the original task.'+(gameplay(t)?playReview:'')})
  job.checks=t.id
  t.audit=id
  state.tasks.unshift(job);log(job,'Independent visual check requested')
  return {id}
 }
 const reset=(t,note)=>{
  delete t.lease;delete t.submission;delete t.audit;delete t.demo;delete t.context;delete t.comparison
  delete t.repairTicket
  if(t.models){t.model=t.models[0];t.level=effort(t.role,t.model)}
  t.stage='Pending';t.notes=t.instructions;t.owner=label(t.models??t.model,t.level)
  log(t,note)
 }
 for(const t of state.tasks)if(t.lease?.expires<=now)reset(t,'Claim expired. Available again.')
 for(const t of state.tasks)if(t.stage==='Pending'&&t.level==='low'&&t.model!=='neon'&&t.role){
  t.level=effort(t.role,t.model);t.owner=label(t.model,t.level)
 }
 // Existing block model jobs may already be queued. Preserve active leases
 // and review assignments when switching pending modelling work to Claude.
 for(const t of state.tasks)if(t.stage==='Pending'&&t.role==='build'&&t.model==='astra'&&
   /^(?:fix-)?sector--?\d+_-?\d+-model(?:-1)?$/.test(t.id)){
  t.model='fable';t.level=effort(t.role,t.model);t.owner=label(t.model,t.level)
 }
 if(op==='board')return board(state,now)
 requireThat(payload&&typeof payload==='object','Invalid body')
 const {id,token,stage,summary}=payload
 if(op==='claim'||op==='offers'){
  const {models=Object.keys(names),count=1,worker}=payload
  requireThat(allowedId(worker)&&Array.isArray(models)&&models.length&&models.every(m=>Object.hasOwn(names,m)),'Invalid worker or models')
  const capacity=admin?limit:Number.MAX_SAFE_INTEGER
  requireThat(Number.isSafeInteger(count)&&count>0&&count<=capacity,'Invalid worker count')
  const {machine=worker,slots=capacity}=payload
  requireThat(allowedId(machine)&&Number.isSafeInteger(slots)&&slots>=1&&slots<=capacity,'Invalid machine or slot count')
  const running=state.tasks.filter(({lease})=>lease?.admin===admin&&(admin||(lease.actor===actor&&lease.machine===machine)))
  const free=Math.max(0,slots-running.length)
  if(op==='offers')return offers(board(state),admin,free,payload.models,payload.astraProvider)
  requireThat(!state.world||payload.protocol===1,'Update the Waterloo Walk helper from GitHub before claiming work',409)
  if(!free)return []
  const {byId}=graph(state.tasks)
  const eligible=state.tasks.filter(t=>t.stage==='Pending'&&(!id||t.id===id)&&pick(t,models)
   &&(t.pool==='any'||t.pool===(admin?'host':'community'))&&t.deps.every(q=>byId.get(q).stage==='Done'))
  return eligible.slice(0,Math.min(free,count)).map(t=>{
   const token=crypto.randomUUID()
   const play=visual(t)&&gameplay(t)
   t.lease={base:state.world?.head,worker,machine,actor,token,admin,play,expires:now+leaseMs,deadline:now+maxRun}
   // Advance only on actual host starts. Repeated polls must offer the same turn.
   if(admin&&lane(t)==='repair')state.repairTurn=(state.repairTurn??0)+1
   // Record the model that does the work, not the task's default.
   t.model=pick(t,models);t.level=t.models?effort(t.role,t.model):t.level
   t.stage='Running';t.owner=label(t.model,t.level)+(admin?'':' · Community')
   log(t,t.owner+' started work')
   const inputs=t.deps.map(q=>{const {id,title,notes}=byId.get(q);return {id,title,result:notes}})
   if(t.checks){
    const source=byId.get(t.checks)
    if(source)inputs.push({id:source.id,title:source.title,result:source.notes,revision:source.revision})
   }
   if(t.item)return {id:t.id,token,base:t.lease.base,expires:t.lease.expires,title:t.title,instructions:t.instructions+focus,role:t.role,model:t.model,effort:t.level,refs:t.refs,item:t.item,step:t.step,milestone:t.milestone,inputs}
   return {id:t.id,token,base:t.lease.base,expires:t.lease.expires,title:t.title,instructions:t.instructions+focus+(t.checks?scope:'')+(play?playBrief:'')+(t.checks&&gameplay({id:t.checks})&&!t.instructions.includes(playReview)?playReview:'')+(visual(t)?'\nOpen and inspect the actual result. Upload demo (close) and context (distinct wide or reverse) with the CLI. Check physical scale, lighting, stretched textures, clipping and one unrequested neighbouring case. Include a specific comparison with an https reference in your report. Compare to the newest relevant real photo or plan, cite its URL, describe visible discrepancies, unsupported text and seams, and note inferred details. For streets and paths capture the complete junction and the next connection on both sides, in addition to eye-level views. Match the reference orientation and check both walking and visible surfaces, markings, seams and transitions.':'') ,role:t.role,model:t.model,effort:t.level,refs:t.refs,place:t.place,inputs}
  })
 }
 const t=state.tasks.find(t=>t.id===id)
 if(['heartbeat','submit','release'].includes(op)){
  // The reply to a saved submission can be lost. Repeating it returns the
  // same result while the task is still at the stage it set.
  const saved=op==='submit'&&state.results?.find(r=>r.token===token&&r.id===id&&r.admin===admin&&r.actor===actor)
  if(saved&&saved.result.stage===t?.stage){
   requireThat(saved.stage===stage&&(t.submission?.summary??t.notes)===summary,'A different report is already saved for this claim. Ask a maintainer to reopen the task to change it',409)
   return saved.result
  }
  requireThat(t?.lease&&t.lease.token===token&&t.lease.admin===admin&&t.lease.actor===actor,'Invalid or expired claim',409)
  if(op==='heartbeat'){
   t.lease.expires=Math.min(now+leaseMs,t.lease.deadline)
   return {expires:t.lease.expires}
  }
  if(op==='release'){reset(t,'Worker released the task');return {stage:t.stage}}
  requireThat(['Done','Blocked','In review'].includes(stage)&&valid(summary,4000),'Missing or invalid result')
  if(visual(t)&&stage!=='Blocked'){
   if(t.lease.play)for(const label of ['Trigger','Alternative','Aftermath']){
    requireThat(summary.split('\n').some(line=>line.startsWith(label+':')&&line.slice(label.length+1).trim().length>=12),'Describe the gameplay replay on a separate '+label+': line',409)
   }
   requireThat(t.demo&&t.context,'Submit a demo photograph and a distinct context view first',409)
   requireThat(/https:\/\/[^\s]+/.test(summary)&&summary.length>=60,'Report your comparison with a real reference URL',409)
  }
  if(t.checks&&stage==='Done'&&t.lease.base)requireThat(!payload.head,'Review the existing change without editing it',409)
  if(t.checks&&stage==='Done')requireThat(/https:\/\/[^\s]+/.test(summary)&&summary.length>=80,'Describe the independent comparison and cite a reference',409)
  const synced=!!t.lease.base
  if(synced&&stage!=='Blocked')advance(state.world,t,payload,visual(t))
  delete t.lease
  if(!admin&&!synced){
   t.submission={stage,summary}
   t.stage='In review';t.notes='Community result received. Waiting for a maintainer to verify it.'
  }else{
   // A wishlist build is final when submitted. Nothing grades it on the board.
   t.stage=t.item?(stage==='Blocked'?'Blocked':'Done'):stage==='Done'&&(visual(t)||t.fixes)?'In review':stage
   t.notes=summary
  }
  log(t,t.notes)
  if((admin||synced)&&visual(t)&&t.stage==='In review')audit(t)
  if(admin&&synced&&t.checks&&t.stage==='Done'&&t.level==='high'){
   const source=state.tasks.find(row=>row.id===t.checks&&row.audit===t.id)
   if(source?.stage==='In review'&&source.revision&&!source.submission&&!source.repair&&source.demo&&source.context){
    const url=summary.match(/https:\/\/[^\s]+/)[0]
    const comparison=summary.length<=1600?summary:(url.slice(0,750)+' '+summary.slice(0,840))
    apply(state,'review',{id:source.id,stage:'Done',comparison,summary:source.notes},true,now,actor)
    const issue=summary.match(/^Follow-up:\s*(.+)$/im)?.[1]?.trim()
    if(issue){
     const job=create({id:'follow-'+t.id,place:source.place,role:'build',title:('Follow-up · '+issue).slice(0,120),
      instructions:'Reproduce this independent issue found during '+t.id+'. Fix only the verified defect, add a regression check and capture both in-game views. '+issue,refs:source.refs})
     state.tasks.push(job);log(job,'Separate issue found while reviewing '+source.id)
    }
   }
  }
  const result=synced?{stage:t.stage,synced,revision:t.revision}:{stage:t.stage}
  ;(state.results??=[]).push({id,token,admin,actor,stage,result})
  if(state.results.length>100)state.results.shift()
  return result
 }
 requireThat(admin,'Maintainer access required',403)
 if(op==='recover'){
  const byId=new Map(state.tasks.map(t=>[t.id,t]))
  const repairs=[]
  // Repair the actual submission when its independent check failed.
  // Keep the failed report and evidence until a replacement is accepted.
  for(const t of state.tasks){
   if(t.checks||t.submission||t.pool==='community'||t.repair||t.id.startsWith('fix-')||!t.place||t.item||t.retired)continue
   const failed=byId.get(t.audit)
   if(t.stage!=='Blocked'&&!(t.stage==='In review'&&failed?.stage==='Blocked'))continue
   if(!t.instructions)continue
   const related=byId.get(t.id+'-integration')||byId.get(t.id+'-repair')
   if(related){t.repair=related.id;related.fixes=t.id;continue}
   const reason=failed?.notes||t.notes
   const job=create({id:'fix-'+t.id.slice(0,64)+'-1',role:visual(t)?'build':t.role,model:t.model==='fable'?'fable':'astra',pool:state.world?'any':'host',
    title:('Repair · '+t.title).slice(0,120),place:t.place,refs:t.refs,
    instructions:'Reproduce and resolve the failure for '+t.id+'. Inspect the previous runs and latest game source. Supply the corrected implementation and regression test as a reviewable diff plus both rendered views for visual work. Verify the specific failure and a neighbouring case. If evidence is missing, find a credible primary source and document uncertainty. Do not mark an unverified change complete. Original task: '+t.instructions.slice(0,3000)+'\nFindings: '+reason.slice(0,3800)})
   if(byId.has(job.id))continue
   t.repair=job.id;job.fixes=t.id
   repairs.push(job);log(job,'Repair requested for '+t.title)
  }
  for(const t of state.tasks){
   if(!t.fixes||!t.id.startsWith('fix-')||t.submission||t.pool==='community')continue
   const audit=byId.get(t.audit)
   if(t.stage!=='Blocked'&&!(t.stage==='In review'&&audit?.stage==='Blocked'))continue
   if(t.retry)continue
   t.retry=1
   t.instructions=t.instructions.slice(0,4700)+'\nNew findings: '+(audit?.notes||t.notes).slice(0,3000)
   reset(t,'Second repair requested')
  }
  state.tasks.unshift(...repairs)
  return {repairs:repairs.map(t=>t.id)}
 }
 if(op==='retire'){
  requireThat(Array.isArray(payload.ids)&&payload.ids.length&&payload.ids.length<=1000&&valid(summary,500),'Expected task IDs and a reason')
  const rows=payload.ids.map(id=>state.tasks.find(t=>t.id===id))
  requireThat(rows.every(t=>t&&!t.item&&t.stage!=='Running'&&t.stage!=='Done'),'Only unfinished legacy tasks that are not running can be retired',409)
  for(const t of rows){
   delete t.lease;delete t.submission
   t.retired=true;t.stage='Blocked';t.notes=summary
   log(t,summary)
  }
  return {retired:rows.map(t=>t.id)}
 }
 if(op==='models'){
  requireThat(Array.isArray(payload.ids)&&payload.ids.length&&payload.ids.length<=1000&&choice(payload.models),'Expected task IDs and at least two models')
  const rows=payload.ids.map(id=>state.tasks.find(t=>t.id===id))
  requireThat(rows.every(t=>t?.item),'Only wishlist tasks can offer a choice of models',409)
  // A task claimed since the planner read the board keeps its worker's model.
  const open=rows.filter(t=>t.stage==='Pending')
  try{for(const t of open)for(const m of payload.models)effort(t.role,m)}catch(e){requireThat(false,e.message)}
  for(const t of open){
   t.models=[...payload.models];t.model=t.models[0];t.level=effort(t.role,t.model);t.owner=label(t.models,t.level)
   log(t,'Open to '+t.models.map(m=>names[m]).join(' or '))
  }
  return {models:open.map(t=>t.id)}
 }
 if(op==='record'){
  const item=create({...payload.task,pool:'host',role:'build',deps:[]})
  graph([...state.tasks,item])
  item.stage='In review';item.owner='Maintainer'
  state.tasks.push(item);log(item,'Submitted for visual review')
  return {id:item.id}
 }
 if(op==='add'){
  requireThat(Array.isArray(payload.tasks)&&payload.tasks.length>0&&payload.tasks.length<=100&&payload.tasks.every(Boolean),'Expected 1 to 100 tasks')
  const batch=payload.tasks.map(create)
  graph([...state.tasks,...batch])
  state.tasks.push(...batch)
  for(const task of batch)log(task,'Added to the queue')
  return {added:batch.map(t=>t.id)}
 }
 requireThat(t,'Unknown task',404)
 if(op==='audit'){
  requireThat(visual(t)&&['Blocked','In review'].includes(t.stage)&&!t.audit&&!t.submission,'Expected unreviewed host work',409)
  return audit(t)
 }
 if(op==='depends'){
  requireThat(t.stage==='Pending','Only pending tasks can change prerequisites',409)
  graph(state.tasks.map(row=>row===t?{...t,deps:payload.deps}:row))
  t.deps=payload.deps;log(t,'Prerequisites updated')
  return {deps:t.deps}
 }
 if(op==='inspect')return {...(t.submission||{stage:t.stage,summary:t.notes}),...(t.demo?{demo:t.demo}:{}),...(t.context?{context:t.context}:{})}
 if(op==='review'){
  requireThat(['In review','Blocked'].includes(t.stage)&&['Done','Blocked','Pending'].includes(stage)&&valid(summary,4000),'Invalid review')
  if(stage==='Done'&&visual(t)){
   requireThat(t.demo&&t.context,'A demo photograph and context view are required for visual work',409)
   requireThat(valid(payload.comparison,1600)&&payload.comparison.trim().length>=30&&/https:\/\/[^\s]+/.test(payload.comparison),'Provide the real reference URL and comparison',409)
   if(!t.submission)requireThat(state.tasks.some(r=>r.id===t.audit&&r.checks===t.id&&r.stage==='Done'),'Independent visual review has not passed',409)
   t.comparison=payload.comparison
  }
  if(stage==='Pending'){
   requireThat(!t.audit||!state.tasks.some(q=>q.id===t.audit&&['Running','Pending'].includes(q.stage)),'Finish the outstanding audit first',409)
   requireThat(t.instructions,'Enqueue a new task for historical work')
   t.instructions=(t.instructions.split('\nReviewer feedback: ')[0]+'\nReviewer feedback: '+summary)
   reset(t,summary)
  }else{
   delete t.submission;t.stage=stage;t.notes=summary;log(t,summary)
  }
  if(stage==='Done'&&t.fixes){
   let child=t
   while(child.fixes){
    const original=state.tasks.find(q=>q.id===child.fixes&&q.repair===child.id)
    if(!original||!['In review','Blocked'].includes(original.stage))break
    original.stage='Done';original.notes='Corrected and verified in '+t.id+'. '+summary
    if(t.demo)Object.assign(original,{demo:t.demo,context:t.context,comparison:t.comparison})
    log(original,'Accepted repair '+t.id)
    child=original
   }
  }
  return {stage:t.stage}
 }
 requireThat(false,'Unknown action',404)
}

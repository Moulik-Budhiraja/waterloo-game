import {effort,limit} from './policy.mjs'

export const leaseMs=15*60_000
const maxRun=60*60_000
const names={astra:'Astra 6.3',opus:'Opus 5.5',neon:'Neon'}
const label=(model,level)=>names[model]+' · '+(level[0].toUpperCase()+level.slice(1))
export const visual=t=>['build','place'].includes(t.role)
const views=['approach','bench','reverse','wide','control','overhead']
const valid=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n
const allowedId=s=>valid(s,80)&&/^[a-zA-Z0-9_-]+$/.test(s)
function requireThat(ok,message,status=400){
 if(!ok)throw Object.assign(Error(message),{status})
}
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
function create({place,id,title,instructions,role,deps=[],refs=[],view='approach',model='astra',pool='any'}){
 requireThat(allowedId(id)&&valid(title,120)&&valid(instructions,8000),'Missing or invalid task fields')
 requireThat(views.includes(view)&&['any','community','host'].includes(pool),'Invalid view or pool')
 requireThat(Array.isArray(refs)&&refs.length<=30&&refs.every(r=>valid(r,1500)),'Invalid references')
 if(place){
  requireThat(valid(place.name,80)&&[place.x,place.z].every(n=>Number.isFinite(n)&&Math.abs(n)<=10000),'Invalid place')
  place={name:place.name,x:place.x,z:place.z}
 }
 let level
 try{level=effort(role,model)}catch(e){requireThat(false,e.message)}
 return {...(place?{place}:{}),id,title,instructions,role,deps,refs,view,model,pool,level,owner:label(model,level),stage:'Pending',notes:instructions}
}
export function board(state){
 const {byId,held}=graph(state.tasks)
 const tasks=state.tasks.map(({lease,submission,...t})=>{
  const waiting=t.deps.filter(id=>byId.get(id).stage!=='Done')
  const ready=t.stage==='Pending'&&!waiting.length
  if(submission){delete t.demo;delete t.context}
  return {...t,needsDemo:visual(t)&&(!t.demo||!t.context),waiting,ready,held:t.stage==='Pending'&&held.has(t.id),expires:lease?.expires}
 })
 return {tasks,limit,history:state.history.slice(-100).reverse()}
}
export function apply(state,op,payload={},admin=false,now=Date.now()){
 const log=(t,note)=>{
  const seq=(state.history.at(-1)?.seq??0)+1
  state.history.push({seq,id:t.id,stage:t.stage,note,at:now})
  if(state.history.length>500)state.history.shift()
 }
 const audit=t=>{
  requireThat(t.demo&&t.context,'Two views required for review',409)
  const id='qa-'+crypto.randomUUID()
  const job=create({id,place:t.place,role:'review',pool:'host',title:('Visual check · '+t.title).slice(0,120),
   refs:['https://world.moulik.dev'+t.demo,'https://world.moulik.dev'+t.context,...(t.refs||[]).slice(0,28)],
   instructions:'Independently inspect both actual images and the newest applicable primary source for '+t.id+'. Check the underlying output in the previous runs folder if present. Compare geometry, proportions, physical contacts, material scale, lighting and text. Check neighbouring surfaces, travel clearance and a second viewpoint. For transport check grade, tracks, curbs and walking height. Report the URL, measured differences, uncertainties and any defect. Mark this audit Done only when the evidence demonstrates a pass. Otherwise mark Blocked with a specific repair. Never approve the original task.'})
  job.checks=t.id
  t.audit=id
  state.tasks.unshift(job);log(job,'Independent visual check requested')
  return {id}
 }
 const reset=(t,note)=>{
  delete t.lease;delete t.submission;delete t.audit;delete t.demo;delete t.context;delete t.comparison
  t.stage='Pending';t.notes=t.instructions;t.owner=label(t.model,t.level)
  log(t,note)
 }
 for(const t of state.tasks)if(t.lease?.expires<=now)reset(t,'Claim expired. Available again.')
 for(const t of state.tasks)if(t.stage==='Pending'&&t.level==='low'&&t.model!=='neon'&&t.role){
  t.level=effort(t.role,t.model);t.owner=label(t.model,t.level)
 }
 if(op==='board')return board(state)
 requireThat(payload&&typeof payload==='object','Invalid body')
 const {id,token,stage,summary}=payload
 if(op==='claim'){
  const {models=['astra','opus','neon'],count=1,worker}=payload
  requireThat(allowedId(worker)&&Array.isArray(models)&&models.length&&models.every(m=>Object.hasOwn(names,m)),'Invalid worker or models')
  requireThat(Number.isInteger(count)&&count>0&&count<=limit,'Invalid worker count')
  const running=state.tasks.filter(t=>t.lease)
  const free=limit-running.length
  if(!free)return []
  const {byId}=graph(state.tasks)
  const eligible=state.tasks.filter(t=>t.stage==='Pending'&&(!id||t.id===id)&&models.includes(t.model)
   &&(t.pool==='any'||t.pool===(admin?'host':'community'))&&t.deps.every(q=>byId.get(q).stage==='Done'))
  return eligible.slice(0,Math.min(free,count)).map(t=>{
   const token=crypto.randomUUID()
   t.lease={worker,token,admin,expires:now+leaseMs,deadline:now+maxRun}
   t.stage='Running';t.owner=label(t.model,t.level)+(admin?'':' · Community')
   log(t,t.owner+' started work')
   const inputs=t.deps.map(q=>{const {id,title,notes}=byId.get(q);return {id,title,result:notes}})
   return {id:t.id,token,expires:t.lease.expires,title:t.title,instructions:t.instructions+(visual(t)?'\nOpen and inspect the actual result. Upload demo (close) and context (distinct wide or reverse) with the CLI. Check physical scale, lighting, stretched textures, clipping and one unrequested neighbouring case. Include a specific comparison with an https reference in your report. Compare to the newest relevant real photo or plan, cite its URL, describe visible discrepancies, unsupported text and seams, and note inferred details. For streets and paths capture the complete junction and the next connection on both sides, in addition to eye-level views. Match the reference orientation and check both walking and visible surfaces, markings, seams and transitions.':'') ,role:t.role,model:t.model,effort:t.level,refs:t.refs,place:t.place,inputs}
  })
 }
 const t=state.tasks.find(t=>t.id===id)
 if(['heartbeat','submit','release'].includes(op)){
  requireThat(t?.lease&&t.lease.token===token&&t.lease.admin===admin,'Invalid or expired claim',409)
  if(op==='heartbeat'){
   t.lease.expires=Math.min(now+leaseMs,t.lease.deadline)
   return {expires:t.lease.expires}
  }
  if(op==='release'){reset(t,'Worker released the task');return {stage:t.stage}}
  requireThat(['Done','Blocked','In review'].includes(stage)&&valid(summary,4000),'Missing or invalid result')
  if(visual(t)&&stage!=='Blocked'){
   requireThat(t.demo&&t.context,'Submit a demo photograph and a distinct context view first',409)
   requireThat(/https:\/\/[^\s]+/.test(summary)&&summary.length>=60,'Report your comparison with a real reference URL',409)
  }
  if(t.checks&&stage==='Done')requireThat(/https:\/\/[^\s]+/.test(summary)&&summary.length>=80,'Describe the independent comparison and cite a reference',409)
  delete t.lease
  if(!admin){
   t.submission={stage,summary}
   t.stage='In review';t.notes='Community result received. Waiting for a maintainer to verify it.'
  }else{
   t.stage=stage==='Done'&&['build','place'].includes(t.role)?'In review':stage
   t.notes=summary
  }
  log(t,t.notes)
  if(admin&&visual(t)&&t.stage==='In review')audit(t)
  return {stage:t.stage}
 }
 requireThat(admin,'Maintainer access required',403)
 if(op==='record'){
  const item=create({...payload.task,pool:'host',role:'build',deps:[]})
  graph([...state.tasks,item])
  item.stage='In review';item.owner='Maintainer'
  state.tasks.push(item);log(item,'Submitted for visual review')
  return {id:item.id}
 }
 if(op==='add'){
  requireThat(Array.isArray(payload.tasks)&&payload.tasks.length>0&&payload.tasks.length<=100,'Expected 1 to 100 tasks')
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
  return {stage:t.stage}
 }
 requireThat(false,'Unknown action',404)
}

import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {load,tasks} from './wishlist.mjs'
import {milestones} from './spec.mjs'

const repo=fileURLToPath(new URL('../../',import.meta.url))
export const dimensions={
 spec:['completeness','concreteness','references','direction','fun','buildability','testability'],
 build:['spec','look','feel','integration','craft']
}
// The bar for letting the board run unreviewed. Every case averages at least
// 4 with no score under 3, and graders agree with Moulik within one point on
// at least 80% of the scores he rated, across at least five rated outputs.
export const bar={mean:4,floor:3,agreement:.8,rated:5}

// The guides version is the content of the direction page and every guide.
export function guides(root=repo){
 const files=['design/direction.md',...readdirSync(join(root,'design/guides')).filter(f=>f.endsWith('.md')).sort().map(f=>'design/guides/'+f)]
 const hash=createHash('sha256')
 for(const f of files)hash.update(f+'\0'+readFileSync(join(root,f),'utf8')+'\0')
 return hash.digest('hex').slice(0,12)
}
export function checkCases(cases,items){
 const byId=new Map(items.map(t=>[t.id,t])),errors=[],seen=new Set()
 if(!Array.isArray(cases)||!cases.length)return ['cases.json must hold a non-empty array']
 for(const c of cases){
  if(!byId.has(c?.item))errors.push('Unknown wishlist item '+c?.item)
  if(seen.has(c?.item))errors.push('Repeated case '+c.item)
  seen.add(c?.item)
  if(typeof c?.build!=='boolean')errors.push(c?.item+' needs build: true or false')
  if(typeof c?.why!=='string'||c.why.length<10)errors.push(c?.item+' needs a reason in why')
 }
 return errors
}
export function checkGrade(g){
 const errors=[],dims=dimensions[g?.stage]
 if(!dims)return ['stage must be spec or build']
 if(typeof g.case!=='string')errors.push('missing case')
 if(typeof g.grader!=='string'||!g.grader)errors.push('missing grader')
 for(const d of dims)if(![1,2,3,4,5].includes(g.scores?.[d]))errors.push('score '+d+' must be 1 to 5')
 if(!Array.isArray(g.defects))errors.push('defects must be an array')
 else for(const d of g.defects)if(!['major','minor'].includes(d?.severity)||typeof d.what!=='string'||!['curator','builder','lister','direction'].includes(d.guide))errors.push('defect needs severity, what and guide')
 if(typeof g.summary!=='string')errors.push('missing summary')
 return errors
}
// Briefs match the board's task instructions, pointed at the run folder.
export function brief(item,run,stage,spec){
 const path='design/evals/runs/'+run+'/specs/'+item.id+'.md'
 const note=' This is an eval run, so write and read the spec at '+path+' instead of design/specs. Where a dependency spec does not exist yet, use that dependency\'s want line in design/wishlist as its contract and state your assumptions under Interfaces. Do not read anything else in design/evals.'
 if(stage==='spec')return tasks(item)[0].instructions.replaceAll('design/specs/'+item.id+'.md',path)+note
 const steps=spec&&milestones(spec)
 if(!Array.isArray(steps)||!steps.length)throw Error('The run has no usable spec for '+item.id)
 const m=steps[0]
 return 'Build milestone 1 of '+steps.length+' for wishlist item '+item.id+': '+m.title+'. '+m.goal+' Follow design/guides/builder.md. The spec is '+path+'.'+note+' Commit your work on this branch and do not submit to the board.'
}
export function prepare(name,{root=repo,date=new Date().toISOString().slice(0,10)}={}){
 const items=load(join(root,'design/wishlist')),cases=JSON.parse(readFileSync(join(root,'design/evals/cases.json'),'utf8'))
 const errors=checkCases(cases,items)
 if(errors.length)throw Error(errors.join('\n'))
 const id=date+'-'+name,dir=join(root,'design/evals/runs',id)
 if(existsSync(dir))throw Error('Run '+id+' already exists')
 for(const sub of ['briefs','specs','grades','captures'])mkdirSync(join(dir,sub),{recursive:true})
 const byId=new Map(items.map(t=>[t.id,t]))
 for(const c of cases)writeFileSync(join(dir,'briefs',c.item+'.spec.md'),brief(byId.get(c.item),id,'spec')+'\n')
 writeFileSync(join(dir,'run.json'),JSON.stringify({id,created:date,guides:guides(root),cases},null,1)+'\n')
 return id
}
// Builder briefs need the run's specs, so they are written once those exist.
export function prepareBuilds(id,root=repo){
 const dir=join(root,'design/evals/runs',id),run=JSON.parse(readFileSync(join(dir,'run.json'),'utf8'))
 const byId=new Map(load(join(root,'design/wishlist')).map(t=>[t.id,t])),written=[]
 for(const c of run.cases.filter(c=>c.build)){
  const file=join(dir,'specs',c.item+'.md')
  if(!existsSync(file))continue
  writeFileSync(join(dir,'briefs',c.item+'.build.md'),brief(byId.get(c.item),id,'build',readFileSync(file,'utf8'))+'\n')
  written.push(c.item)
 }
 return written
}
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN
const fixed=n=>Number.isNaN(n)?'n/a':n.toFixed(2)
export function grades(dir){
 const folder=join(dir,'grades')
 if(!existsSync(folder))return []
 return readdirSync(folder).filter(f=>f.endsWith('.json')).sort().map(f=>{
  const g=JSON.parse(readFileSync(join(folder,f),'utf8')),errors=checkGrade(g)
  if(errors.length)throw Error(f+': '+errors.join(', '))
  return g
 })
}
export function summarise(list,ratings=[],run){
 const out={stages:{},cases:{},ready:true,reasons:[]}
 for(const [stage,dims] of Object.entries(dimensions)){
  const rows=list.filter(g=>g.stage===stage)
  if(!rows.length)continue
  out.stages[stage]=Object.fromEntries(dims.map(d=>[d,mean(rows.map(g=>g.scores[d]))]))
  // A case graded by both providers averages their scores per dimension.
  for(const [name,set] of Object.entries(Object.groupBy(rows,g=>g.case))){
   const scores=dims.map(d=>mean(set.map(g=>g.scores[d])))
   out.cases[name+' '+stage]={mean:mean(scores),min:Math.min(...scores),major:Math.max(...set.map(g=>g.defects.filter(d=>d.severity==='major').length)),graders:set.length}
  }
 }
 for(const [key,c] of Object.entries(out.cases)){
  if(c.mean<bar.mean)out.reasons.push(key+' averages '+fixed(c.mean))
  if(c.min<bar.floor)out.reasons.push(key+' has a score of '+c.min)
 }
 const rated=ratings.filter(r=>r.run===run),pairs=[]
 for(const r of rated){
  const g=list.find(g=>g.case===r.case&&g.stage===r.stage)
  if(g)for(const [d,v] of Object.entries(r.scores??{}))if(d in g.scores)pairs.push(Math.abs(v-g.scores[d]))
 }
 out.rated=rated.length
 out.agreement=pairs.length?pairs.filter(x=>x<=1).length/pairs.length:NaN
 if(rated.length<bar.rated)out.reasons.push('Moulik has rated '+rated.length+' of the '+bar.rated+' outputs needed')
 else if(!(out.agreement>=bar.agreement))out.reasons.push('graders agree with Moulik on '+Math.round(out.agreement*100)+'% of scores')
 if(!Object.keys(out.cases).length)out.reasons.push('no grades yet')
 out.ready=!out.reasons.length
 const defects=list.flatMap(g=>g.defects.map(d=>({...d,case:g.case,stage:g.stage})))
 out.defects=Object.groupBy(defects.filter(d=>d.severity==='major'),d=>d.guide)
 return out
}
export function report(id,root=repo){
 const runs=join(root,'design/evals/runs'),dir=join(runs,id)
 const run=JSON.parse(readFileSync(join(dir,'run.json'),'utf8'))
 const ratingsFile=join(root,'design/evals/ratings.json')
 const ratings=existsSync(ratingsFile)?JSON.parse(readFileSync(ratingsFile,'utf8')):[]
 const now=summarise(grades(dir),ratings,id)
 const earlier=readdirSync(runs).filter(r=>r<id&&existsSync(join(runs,r,'grades'))).sort().at(-1)
 const before=earlier&&summarise(grades(join(runs,earlier)),ratings,earlier)
 const lines=['# Eval report '+id,'','Guides version '+run.guides+(guides(root)===run.guides?'.':', and the guides have changed since this run.'),'',
  now.ready?'The guides clear the bar for running the board without review.':'The guides do not clear the bar yet: '+now.reasons.join('; ')+'.','']
 for(const [stage,scores] of Object.entries(now.stages)){
  lines.push('## '+stage[0].toUpperCase()+stage.slice(1)+' scores','')
  for(const [d,v] of Object.entries(scores)){
   const prev=before?.stages?.[stage]?.[d]
   lines.push('- '+d+': '+fixed(v)+(prev===undefined?'':' (was '+fixed(prev)+' in '+earlier+')'))
  }
  lines.push('')
 }
 lines.push('## Cases','')
 for(const [key,c] of Object.entries(now.cases))lines.push('- '+key+': mean '+fixed(c.mean)+', lowest '+c.min+', '+c.major+' major defects')
 lines.push('','## Agreement with Moulik','',now.rated?'Rated outputs: '+now.rated+'. Scores within one point: '+(Number.isNaN(now.agreement)?'n/a':Math.round(now.agreement*100)+'%')+'.':'No ratings for this run yet.','')
 lines.push('## Major defects by guide','')
 for(const [guide,rows] of Object.entries(now.defects)){
  lines.push('### '+guide,'')
  for(const d of rows)lines.push('- '+d.case+' '+d.stage+': '+d.what+(d.rule?' Proposed rule: '+d.rule:''))
  lines.push('')
 }
 const text=lines.join('\n')
 writeFileSync(join(dir,'report.md'),text)
 return {text,summary:now}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [op,arg]=process.argv.slice(2)
 if(op==='check'){
  const errors=checkCases(JSON.parse(readFileSync(join(repo,'design/evals/cases.json'),'utf8')),load())
  const runs=join(repo,'design/evals/runs')
  if(existsSync(runs))for(const r of readdirSync(runs))try{grades(join(runs,r))}catch(e){errors.push(r+': '+e.message)}
  if(errors.length){console.error(errors.map(e=>'- '+e).join('\n'));process.exitCode=1}
  else console.log('Eval cases and grades are valid')
 }else if(op==='prepare'){
  const id=prepare(arg||'run')
  console.log('Prepared design/evals/runs/'+id+'. Start one curator per brief in briefs/, then run: node tools/world/evals.mjs builds '+id)
 }else if(op==='builds'){
  console.log('Builder briefs written for: '+(prepareBuilds(arg).join(', ')||'none'))
 }else if(op==='report'){
  console.log(report(arg).text)
 }else console.error('Use check, prepare NAME, builds RUN or report RUN')
}

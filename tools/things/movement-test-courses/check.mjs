import {existsSync,mkdirSync,mkdtempSync,readFileSync,realpathSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {relative,join,dirname,basename,isAbsolute,sep} from 'node:path'
import {randomUUID} from 'node:crypto'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {parseArgs,isDeepStrictEqual as same} from 'node:util'
import {original} from '../capture-harness/compare.mjs'
import {withStagedViews,withViewBuild} from '../../build.mjs'
import {record,replay} from '../capture-harness/run.mjs'
import {courses,required,coverage,inventory} from './routes.mjs'
import {measureSite} from './measure.mjs'
import {walking,physics,walkingGrade,physicsGrade} from './performance.mjs'
import {anchors,auditAnchor} from './anchors.mjs'
import {adapter,catalog,ids,inputDigest,schedule,sha} from './cases.mjs'
import {compare,measure,diagnose,clearCourseFailures,rejectedStart} from './compare.mjs'
import {inspect,match,json} from './evidence.mjs'
import {mutations,siteMutations} from './mutations.mjs'

const baseline=new URL('reviewed.json',import.meta.url)
const inherited=[
  'Walking on the M1 Air under load +0.252–0.741 ms/step vs 0.25, isolated +0.161.',
  'Earlier grid and fall +17.833/+4.413 ms/update vs 3 each. Fatal sleep 0/15 at 30 s. Left palm 0.142 m vs 0.005.',
]
export function revisions(){
  const digest=path=>sha(readFileSync(path))
  return {
    map:digest('public/assets/campus.json'),geometry:digest('public/assets/arts-steps.glb'),
    ramp:digest('src/arts-steps.ts'),shoes:digest('src/things/player-controller/feet.ts'),
    controller:digest('src/things/player-controller/controller.ts'),
    collision:digest('src/things/player-controller/sweep.ts'),
    ...Object.fromEntries(['physics.ts','main.ts','life.ts','ion-day.ts','transit.ts','math-theatres.ts','aquatics.ts',
      'west-plan.ts','west-dock.ts','park-lake-plan.ts','things/physics-and-ragdoll/world.ts',
      'things/jump-and-landing/flight.ts','things/jump-and-landing/arc.ts'].map(path=>[path,digest('src/'+path)])),
    capture:digest('src/things/capture-harness/browser.mjs')
  }
}
export function reviewed(cases){
  const data=json(baseline)
  if(data.version!==1||Object.keys(data.cases).length!==ids.length)throw Error('Invalid baseline inventory')
  for(const c of cases){
    const old=data.cases[c.id]
    if(!old||old.replayVerified!==true||old.id!==c.id||old.terminal!=='idle'||old.levels?.length!==9||
      old.input!==inputDigest(c)||old.config!==c.fixtures[adapter].config||
      old.caseDigest!==sha(JSON.stringify(c))||!old.events?.length||!old.intervals?.length||!old.stops?.length)
      throw Error('Missing or incompatible reviewed baseline: '+c.id)
  }
  return data
}

export async function evaluate(c,dir,old,trace=c.id+'/record'){
  const file=take=>join(dir,take,'manifest.json')
  const discovery=await inspect(file('trace'))
  const recording=await inspect(file('record'),{views:true})
  const repeat=await inspect(file('replay'))
  const comparison=json(join(dir,'replay/comparison.json'))
  const exact=match(discovery,recording,repeat,comparison)
  const expected={...c,stills:schedule(c,discovery.rows),video:recording.m.case.video}
  if(!same(c,discovery.m.case)||!same(expected,recording.m.case)||!same(expected,repeat.m.case))
    throw Error('Missing observations or changed case in '+c.id)
  const {feet,config,...fixture}=recording.m.start.fixtures[adapter]
  const arts=ids.includes(c.id)
  const {feet:prior,config:previousConfig,...identity}=arts?old.initial:discovery.m.start.fixtures[adapter]
  // Early captures bind the configuration in the case but do not echo it
  // in prepare(). Require the current observer to echo the exact digest.
  if(config!==old.config||(previousConfig!==undefined&&previousConfig!==config)||
    !same(fixture,identity)||feet.length!==3||feet.some((v,i)=>Math.abs(v-prior[i])>.001))
    throw Error('Different starting fixture for '+c.id)
  const {summary,first}=(arts?measure:measureSite)(c,recording.rows)
  const mechanical=arts?compare(old,summary):auditAnchor(old,summary,recording.m.start)
  // A broken or truncated baseline cannot serve as a positive mutation
  // control. Preserve its real failure and skip only the synthetic copies.
  const damage=first||mechanical.first?[]:arts?mutations(c,recording.rows,summary):siteMutations(c,recording.rows)
  const checks=[first,mechanical.first,discovery.first,recording.first,repeat.first]
  if(!exact.ok){
    const ticks=[exact.discoveryDifference,exact.normalizedDifference].filter(t=>t>=0)
    checks.push({step:ticks.length?2*Math.min(...ticks):0,event:'capture replay',
      expected:'matching motion, normalized rows and pixels',actual:exact,unit:'capture'})
  }
  if(damage.some(d=>!d.ok))checks.push({step:0,event:'mutation self-test',expected:true,actual:damage,unit:'test'})
  const bad=checks.filter(Boolean).sort((a,b)=>a.step-b.step)[0]
  const result=bad?'failed':'passed',m=recording.m
  return {id:c.id,result,first:bad?diagnose(c,recording.rows,bad,trace):null,
    build:m.build,assets:m.assets,profile:m.profile,fixture:m.start.fixtures,initial:m.start,
    rows:recording.rows.length,samples:m.stats.samples,hostMs:m.elapsed,
    exact,measurements:summary,baseline:old,mechanical,damage,
    inheritedPaving:arts?{result:summary.approach.violations.length?'failed':'passed',
      limitsMetres:{drift:.005,penetration:.002,swing:.015},samples:summary.approach.violations.length}:undefined}
}

export async function collect(c,dir,video=false){
  mkdirSync(dir)
  const trace=await record(c,join(dir,'trace'))
  console.log(c.id,'discovery complete')
  const stills=schedule(c,(await inspect(trace)).rows)
  const manifest=await record({...c,stills,video},join(dir,'record'))
  console.log(c.id,'recorded',stills.length,'stills per view')
  await replay(manifest,join(dir,'replay'))
}

// A failed preflight never becomes a capability. Preserve a separate
// diagnostic of the unchanged PAC pose for the deck geometry owner.
export function approach(c){
  if(c.id!=='pac-pad')throw Error('No diagnostic for '+c.id)
  return {...structuredClone(c),id:'pac-pad-approach',stills:[0,18,19,60,78,102,114,120],
    wait:c.wait.map(g=>g===adapter+'/site'?adapter+'/approach':g)}
}
async function rejected(c,dir,message,incoming,base=c.id){
  const first={step:0,event:'site readiness',expected:'clear site',actual:message,unit:'state'}
  const failure={id:c.id,result:'failed',first}
  if(c.id==='pac-pad'&&message.includes('"reason":"blocked"')&&message.includes('"normal":[0,1,0]')){
    const diagnostic=approach(c),path=join(dir,'approach')
    if(!incoming)await record(diagnostic,path)
    const file=join(path,'manifest.json')
    await original(file)
    const {m,rows,first:view}=await inspect(file,{views:true})
    if(!same(diagnostic,m.case))throw Error('Invalid PAC diagnostic')
    const {summary}=measureSite(c,rows)
    failure.approach={result:'diagnostic only',view,summary,trace:join(base,'approach','trace.jsonl')}
  }
  failure.first=rejectedStart(c,first,failure.approach?.trace)
  return failure
}

export function withdrawal(observed,expected=required){
  const withheld=expected.includes('mc-chair')?'mc-chair':expected[0]
  const missing=coverage(observed.filter(id=>id!==withheld),expected).lost
  const restored=coverage(observed,expected).lost
  return {withheld,missing,restored,ok:missing.length===1&&missing[0]===withheld&&!restored.length}
}

export async function check({out,case:id,video=false,compare:incoming}){
  if(!out||!isAbsolute(out)||id&&!inventory.includes(id))throw Error('Use --out /new/path [--case arts-up] [--video | --compare /capture/root]')
  const dest=join(realpathSync(dirname(out)),basename(out)),source=realpathSync('.')
  if(existsSync(dest)||dest===source||dest.startsWith(source+sep))throw Error('Expected a new directory outside source')
  if(incoming&&(!isAbsolute(incoming)||video))throw Error('Compare takes a recording directory and no video option')
  clearCourseFailures()
  const all=courses(),base=reviewed(catalog()),sites=anchors(all)
  const caps=coverage(all.map(c=>c.id))
  const conditional=caps.integrations.find(c=>c.id===id)
  const selected=all.filter(c=>!id||c.id===id||id==='mc-occupied'&&c.id==='mc-chair'||conditional?.controls.includes(c.id))
  const work=mkdtempSync(join(dirname(dest),'.courses-'))
  try{
    const result={version:2,milestone:2,mode:incoming?'compare':'record',coverage:id?'partial':'incomplete',inherited,
      selected:id??'all',families:caps.families,integrations:caps.integrations,lost:caps.lost,
      baseline:{...base,cases:undefined,siteParent:sites.parent},current:revisions(),cases:[]}
    async function run(root){
      const reports=[]
      if(!id){
        // No camera or trace work during the walking timer. Each owner arm
        // launches in isolation only after the preceding browser closes.
        const metrics=incoming??work
        const cost=incoming?json(join(metrics,'walking.json')):await walking(root,work)
        result.walking={...cost,grade:walkingGrade(cost)}
        result.physics={}
        for(const arm of ['legacy','bound'])result.physics[arm]=incoming?
          physicsGrade(json(join(metrics,arm,'checks.json')),arm):await physics(root,work,arm)
      }
      for(const c of selected){
        const dir=join(incoming??work,c.id)
        if(incoming){
          if(existsSync(join(dir,'rejected.json'))){
            reports.push(await rejected(c,dir,json(join(dir,'rejected.json')).message,true,relative(dest,dir)))
            continue
          }
          for(const take of ['trace','record','replay'])await original(join(dir,take,'manifest.json'))
        }else{
          console.log('Recording',c.id)
          try{await collect(c,dir,video)}catch(error){
            // A readiness regression is evidence about this particular site.
            // Keep the other routes running, but never swallow cancellation,
            // browser loss, a failed write or an invalid capture.
            if(!/Invalid site |Missing lip|Berth fixture refused|Lost ION service|Missing inferred rim|Missing receiving van|Arts site, owner/.test(error.message))throw error
            const message=error.message.split('\n')[0]
            writeFileSync(join(dir,'rejected.json'),JSON.stringify({message}))
            reports.push(await rejected(c,dir,message,false))
            continue
          }
        }
        const path=incoming?relative(dest,join(dir,'record')):c.id+'/record'
        const row=await evaluate(c,dir,base.cases[c.id]??sites.cases[c.id],path)
        row.trace=path+'/trace.jsonl'
        row.buildChanged=row.build!==(row.baseline.review?.build??row.baseline.build??base.build)
        row.assetsChanged=row.assets!==(row.baseline.review?.assets??row.baseline.assets??base.assets)
        reports.push(row)
        const {levels,last,stops}=row.measurements
        console.log(c.id,row.result,last,'solves',levels.length,'levels, stops',stops.map(s=>s.step),
          'raw capture exit',row.exact.rawExit,'first failure',row.first?.step??'none')
      }
      return reports
    }
    // Stage once so a sync during a long capture cannot mix builds.
    result.cases=incoming?await run():await withViewBuild(work,root=>withStagedViews(root,()=>run(root)))
    const observed=result.cases.filter(r=>r.result==='passed').map(r=>r.id)
    result.lost=selected.filter(c=>!observed.includes(c.id)).map(c=>c.id)
    result.controls=withdrawal(observed,selected.map(c=>c.id))
    result.ok=!result.lost.length&&result.controls.ok&&caps.ok&&
      (!!id||result.walking.grade.ok&&Object.values(result.physics).every(r=>r.ok))
    console.table(result.cases.map(r=>({case:r.id,result:r.result,first:r.first?.event??'',step:r.first?.step??'',
      samples:r.samples??0,raw:r.exact?.rawExit??'incomplete'})))
    console.log('Coverage',result.coverage,'conditional',caps.integrations.map(r=>r.id+' '+r.result).join(', '))
    writeFileSync(join(work,'report.json'),JSON.stringify(result,null,2)+'\n')
    if(existsSync(dest))throw Error('Destination exists')
    renameSync(work,dest)
    return result.ok?0:2
  }finally{rmSync(work,{recursive:true,force:true})}
}
export async function checkCandidate(root){
  const out=join(tmpdir(),'waterloo-movement-'+randomUUID())
  console.log('Movement verification',out)
  try{return await withStagedViews(root,()=>check({out}))}
  catch(error){console.error(error.message);return 1}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const {values}=parseArgs({options:{out:{type:'string'},case:{type:'string'},video:{type:'boolean'},compare:{type:'string'}}})
    process.exitCode=await check(values)
  }catch(e){console.error(e.message);process.exitCode=1}
}

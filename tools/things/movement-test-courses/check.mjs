import {existsSync,mkdirSync,mkdtempSync,readFileSync,realpathSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {relative,join,dirname,basename,isAbsolute,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {parseArgs,isDeepStrictEqual as same} from 'node:util'
import {original} from '../capture-harness/compare.mjs'
import {withStagedViews,withViewBuild} from '../../build.mjs'
import {record,replay} from '../capture-harness/run.mjs'
import {adapter,catalog,ids,inputDigest,schedule,sha} from './cases.mjs'
import {compare,measure,diagnose} from './compare.mjs'
import {inspect,match,json} from './evidence.mjs'
import {mutations} from './mutations.mjs'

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
    collision:digest('src/things/player-controller/sweep.ts'),capture:digest('src/things/capture-harness/browser.mjs')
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
  const {feet:prior,config:previousConfig,...identity}=old.initial
  // Early captures bind the configuration in the case but do not echo it
  // in prepare(). Require the current observer to echo the exact digest.
  if(config!==old.config||(previousConfig!==undefined&&previousConfig!==config)||
    !same(fixture,identity)||feet.length!==3||feet.some((v,i)=>Math.abs(v-prior[i])>.001))
    throw Error('Different starting fixture for '+c.id)
  const {summary,first}=measure(c,recording.rows)
  const mechanical=compare(old,summary)
  // A broken or truncated baseline cannot serve as a positive mutation
  // control. Preserve its real failure and skip only the synthetic copies.
  const damage=first||mechanical.first?[]:mutations(c,recording.rows,summary)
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
    inheritedPaving:{result:summary.approach.violations.length?'failed':'passed',
      limitsMetres:{drift:.005,penetration:.002,swing:.015},samples:summary.approach.violations.length}}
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

export async function check({out,case:id,video=false,compare:incoming}){
  if(!out||!isAbsolute(out)||id&&!ids.includes(id))throw Error('Use --out /new/path [--case arts-up] [--video | --compare /capture/root]')
  const dest=join(realpathSync(dirname(out)),basename(out)),source=realpathSync('.')
  if(existsSync(dest)||dest===source||dest.startsWith(source+sep))throw Error('Expected a new directory outside source')
  if(incoming&&(!isAbsolute(incoming)||video))throw Error('Compare takes a recording directory and no video option')
  const all=catalog(),base=reviewed(all),selected=all.filter(c=>!id||c.id===id).sort((a,b)=>a.id.localeCompare(b.id))
  const work=mkdtempSync(join(dirname(dest),'.courses-'))
  try{
    const result={version:1,milestone:1,mode:incoming?'compare':'record',coverage:id?'partial':'Arts only',inherited,
      baseline:{...base,cases:undefined},current:revisions(),cases:[]}
    async function run(){
      const reports=[]
      for(const c of selected){
        const dir=join(incoming??work,c.id)
        if(incoming){
          for(const take of ['trace','record','replay'])await original(join(dir,take,'manifest.json'))
        }else{
          console.log('Recording',c.id)
          await collect(c,dir,video)
        }
        const path=incoming?relative(dest,join(dir,'record')):c.id+'/record'
        const row=await evaluate(c,dir,base.cases[c.id],path)
        row.trace=path+'/trace.jsonl'
        row.buildChanged=row.build!==(row.baseline.build??base.build)
        row.assetsChanged=row.assets!==(row.baseline.assets??base.assets)
        reports.push(row)
        const {levels,last,stops}=row.measurements
        console.log(c.id,row.result,last,'solves',levels.length,'levels, stops',stops.map(s=>s.step),
          'raw capture exit',row.exact.rawExit,'first failure',row.first?.step??'none')
      }
      return reports
    }
    // Stage once so a sync during a long capture cannot mix builds.
    result.cases=incoming?await run():await withViewBuild(work,root=>withStagedViews(root,run))
    result.ok=result.cases.every(row=>row.result==='passed')
    writeFileSync(join(work,'report.json'),JSON.stringify(result,null,2)+'\n')
    if(existsSync(dest))throw Error('Destination exists')
    renameSync(work,dest)
    return result.ok?0:2
  }finally{rmSync(work,{recursive:true,force:true})}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const {values}=parseArgs({options:{out:{type:'string'},case:{type:'string'},video:{type:'boolean'},compare:{type:'string'}}})
    process.exitCode=await check(values)
  }catch(e){console.error(e.message);process.exitCode=1}
}

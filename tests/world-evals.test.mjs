import test from 'node:test'
import assert from 'node:assert/strict'
import {cpSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {checkCases,checkGrade,guides,prepare,prepareBuilds,report,summarise,dimensions} from '../tools/world/evals.mjs'
import {load} from '../tools/world/wishlist.mjs'
import {spec} from './spec-fixture.mjs'

const repo=new URL('../',import.meta.url).pathname
const grade=(c,stage,score,more={})=>({case:c,stage,grader:'gpt-6.3-astra high',
 scores:Object.fromEntries(dimensions[stage].map(d=>[d,score])),defects:[],summary:'Fine.',...more})

test('the repository eval cases name real wishlist items',()=>{
 const cases=JSON.parse(readFileSync(join(repo,'design/evals/cases.json'),'utf8'))
 assert.deepEqual(checkCases(cases,load()),[])
 assert.ok(cases.some(c=>c.build))
})
test('grade files must score every dimension and name a guide for each defect',()=>{
 assert.deepEqual(checkGrade(grade('a','spec',4)),[])
 assert.ok(checkGrade({...grade('a','spec',4),scores:{fun:4}}).length)
 assert.ok(checkGrade({...grade('a','build',6)}).length)
 assert.ok(checkGrade({...grade('a','spec',4),defects:[{severity:'major',what:'x',guide:'judge'}]}).length)
 assert.ok(checkGrade({...grade('a','spec',4),stage:'other'}).length)
})
test('the bar needs high scores everywhere and agreement with Moulik',()=>{
 const good=['a','b','c','d','e'].map(c=>grade(c,'spec',5))
 assert.match(summarise(good,[],'r').reasons.join(),/rated 0 of the 5/)
 const ratings=good.map(g=>({run:'r',case:g.case,stage:'spec',scores:{fun:4,direction:5}}))
 assert.equal(summarise(good,ratings,'r').ready,true)
 assert.equal(summarise(good,ratings.map(r=>({...r,scores:{fun:2}})),'r').ready,false)
 const low=[...good.slice(1),grade('a','spec',5,{scores:{...grade('a','spec',5).scores,fun:2}})]
 assert.match(summarise(low,ratings,'r').reasons.join(),/a spec has a score of 2/)
 assert.equal(summarise([],ratings,'r').ready,false)
})
test('a run uses the board briefs, writes builder briefs from its specs and reports changes',t=>{
 const root=mkdtempSync(join(tmpdir(),'world-evals-'))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 for(const p of ['design/guides','design/direction.md'])cpSync(join(repo,p),join(root,p),{recursive:true})
 mkdirSync(join(root,'design/wishlist'),{recursive:true});mkdirSync(join(root,'design/evals'),{recursive:true})
 cpSync(join(repo,'design/wishlist/foundations.json'),join(root,'design/wishlist/foundations.json'))
 writeFileSync(join(root,'design/evals/cases.json'),JSON.stringify([
  {item:'feature-modules',build:true,why:'The first foundation every item uses.'},
  {item:'art-reference-set',build:false,why:'Sets the visual bar for assets.'}]))
 const first=prepare('one',{root,date:'2026-12-01'})
 const dir=join(root,'design/evals/runs',first)
 const run=JSON.parse(readFileSync(join(dir,'run.json'),'utf8'))
 assert.equal(run.guides,guides(root))
 const curator=readFileSync(join(dir,'briefs/feature-modules.spec.md'),'utf8')
 assert.match(curator,/design\/guides\/curator\.md/)
 assert.match(curator,/design\/evals\/runs\/2026-12-01-one\/specs\/feature-modules\.md/)
 assert.doesNotMatch(curator,/write design\/specs\//)
 assert.throws(()=>prepare('one',{root,date:'2026-12-01'}),/already exists/)
 assert.deepEqual(prepareBuilds(first,root),[])
 writeFileSync(join(dir,'specs/feature-modules.md'),spec(3))
 assert.deepEqual(prepareBuilds(first,root),['feature-modules'])
 const builder=readFileSync(join(dir,'briefs/feature-modules.build.md'),'utf8')
 assert.match(builder,/milestone 1 of 3/);assert.match(builder,/design\/guides\/builder\.md/)
 assert.ok(!existsSync(join(dir,'briefs/art-reference-set.build.md')))
 writeFileSync(join(dir,'grades/feature-modules.spec.json'),JSON.stringify(grade('feature-modules','spec',3,
  {defects:[{severity:'major',what:'Milestone 2 is three hours of work.',where:'Milestones',guide:'curator',rule:'Size each milestone by counting files touched.'}]})))
 const before=report(first,root)
 assert.equal(before.summary.ready,false)
 assert.match(before.text,/feature-modules spec: mean 3\.00/)
 assert.match(before.text,/### curator[\s\S]*Size each milestone/)
 const second=prepare('two',{root,date:'2026-12-02'})
 writeFileSync(join(root,'design/evals/runs',second,'grades/feature-modules.spec.json'),JSON.stringify(grade('feature-modules','spec',5)))
 const after=report(second,root)
 assert.match(after.text,/completeness: 5\.00 \(was 3\.00 in 2026-12-01-one\)/)
 assert.ok(existsSync(join(root,'design/evals/runs',second,'report.md')))
 writeFileSync(join(root,'design/evals/runs',second,'grades/bad.json'),'{"stage":"spec"}')
 assert.throws(()=>report(second,root),/bad\.json/)
})

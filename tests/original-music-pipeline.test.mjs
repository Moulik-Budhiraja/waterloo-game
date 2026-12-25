import test from 'node:test'
import assert from 'node:assert/strict'
import {epoch,seal} from '../tools/things/sound-asset-pipeline/fixture.mjs'
import {exercise,faults,musicQA,sign} from '../tools/things/original-music-pipeline/qa.mjs'
import {ReviewDesk,stageMusic} from '../tools/things/original-music-pipeline/review.mjs'

for(const name in faults)test('isolated rejection and recovery: '+name,()=>exercise(name,null,()=>900))

function stage(change){
  const {records,proof}=musicQA()
  change(records[1],proof)
  return stageMusic(records,proof,epoch,{fixture:true})
}

for(const [field,edit] of [
  [/master total 10001/,r=>r.holders[0].master++],
  [/independence/,r=>r.reviews.editor.party=r.holders[0].party],
  [/missing reviews editor, rights/,r=>delete r.reviews],
  [/editor input/,r=>r.brief.intent='Changed'],
  [/decision digest/,r=>r.reviews.rights.concerns='Changed'],
  [/agreement date/,r=>r.session.agreed=r.session.recorded],
  [/grant intersection/,r=>r.holders[2].start=epoch+4000],
  [/isolate/,r=>delete r.holders[2].grants.isolate],
  [/parent/,r=>r.sources[0].parents.push('missing')],
  [/freeze/,r=>delete r.session.freeze],
  [/source URL/,r=>r.sources[0].url='file:///private'],
  [/performance/,r=>delete r.sources[0].grants.performance]
])test(String(field),()=>assert.throws(()=>stage(edit),field))

test('credit removal leaves private release, guest and digest traceable',()=>{
  const result=stage((r,proof)=>{
    const s=r.sources[0]
    s.removal={decision:'QA request',reviewer:s.reviewer,date:s.reviewed,omit:['parties']}
    seal(s)
    sign(r,proof)
  })
  assert(!result.wording.includes('QA Guest'))
  for(const key of ['qa-duet-guest','qa-duet-release',result.staged[1].reviews.editor.digest])
    assert.deepEqual(result.reverse.get(key),[{work:'qa-duet',track:'qa-duet-studio',revision:1,use:'live'}])
})

test('a failed revision stays consumed and the old review cannot be mutated',()=>{
  const desk=new ReviewDesk({fixture:true})
  const {records,proof}=musicQA()
  desk.build(records,proof,epoch)
  records[0].revision=2
  assert.throws(()=>desk.build([records[0]],proof,epoch),/editor input/)
  assert.throws(()=>desk.build([records[0]],proof,epoch),/revision sequence/)
  assert.equal(desk.journal[0].records[0].revision,1)
})

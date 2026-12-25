import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {epoch,fixture,seal} from '../sound-asset-pipeline/fixture.mjs'
import {measure} from '../sound-asset-pipeline/meter.mjs'
import {sha,json} from '../sound-asset-pipeline/rights.mjs'
import {fingerprint,ReviewDesk,stageMusic} from './review.mjs'

const yes=s=>Object.fromEntries(s.split(' ').map(k=>[k,true]))
const date='2026-12-18'
function save(proof,data){
  const bytes=Buffer.from(data),key=sha(bytes)
  proof.set(key,bytes)
  return key
}

export function sign(record,proof){
  const input=fingerprint(record)
  record.reviews={}
  for(const kind of ['editor','rights']){
    const r={party:'qa-'+kind,date,simulated:true,input,decision:'approve',concerns:'None simulated',
      comparisons:'Synthetic comparison only',checks:yes(kind==='editor'
        ?'original full hooks vocals clean loops lyrics brief references catalogue melody rhythm timbre performance transposition tempo':'chain permissions attribution')}
    if(kind==='editor')r.borrowing='none'
    r.digest=save(proof,json(r))
    record.reviews[kind]=r
  }
  return record
}

export function musicQA(revision=1){
  const proof=new Map(),meters=[]
  function make(vocal){
    const work=vocal?'qa-duet':'qa-solo',track=work+'-studio'
    const file=name=>save(proof,'Private QA '+work+' '+name)
    const hz=vocal?500:250
    const mono=Float32Array.from({length:48000},(_,i)=>.05*Math.cos(2*Math.PI*hz*i/48000))
    const stereo=Float32Array.from({length:96000},(_,i)=>mono[i>>1])
    const pcm=save(proof,Buffer.from(stereo.buffer))
    meters.push({work,hz,...measure([mono,mono])})
    const brief={requester:'venue-and-event-music',use:'live',place:'Square',audience:'All',language:vocal?'en':'zxx',
      instruments:vocal?'Keys and mock voice':'Keys',arrangement:vocal?'Duet':'Solo',arc:'Short reply',
      tempo:120000,mood:'bright',cuts:'Full and clean',forces:vocal?'Two':'One',clean:'Clean only',
      intent:'Answer the opening phrase in a rest',references:'None',noImitation:true}
    const session={kind:vocal?'commission':'internal',sketched:'2026-12-15',recorded:'2026-12-17',
      instrumental:!vocal,snapshots:[file('draft'),file('final')],freeze:pcm,dry:pcm,export:pcm,edit:pcm,master:pcm}
    for(const k of ['sketch','score','project','builds','seeds','automation','routing','settings','tails','recipe','performance'])session[k]=file(k)
    if(vocal)Object.assign(session,{lyrics:file('mock lyric'),agreed:'2026-12-16',agreement:file('terms'),
      terms:yes('brief credit rights delivery corrections')})
    function party(name,roles,shares){
      return {party:work+'-'+name.toLowerCase(),credit:'QA '+name,roles:roles.split(' '),...shares,release:work+'-release',
        reviewer:'qa-rights',reviewed:date,evidence:file(name),scope:'worldwide',consent:true,uses:['live'],
        grants:yes('edit clean isolate recombine loop synchronize commercial distribute files derivatives'),
        start:epoch-86400000,end:epoch+4000}
    }
    const holders=[party(vocal?'Keys':'Solo','writer arranger producer engineer player',{master:10000,composition:vocal?5000:10000})]
    if(vocal)holders.push(party('Words','writer lyricist',{composition:5000}),party('Guest','guest singer',{}))
    const source=fixture({input:Buffer.from(stereo.buffer),master:Buffer.from(stereo.buffer),bytes:Buffer.alloc(0)}).catalogue.sources[0]
    Object.assign(source,{id:work+'-take',creator:holders[0].credit,parties:holders.slice(1).map(h=>h.credit),
      previous:'Cosine',title:'QA '+work,url:'https://example.invalid/'+work,origin:vocal?'commission':'recording',
      reviewer:'qa-rights',evidence:file('evidence'),captured:session.recorded,expires:'perpetual'})
    Object.assign(source.session,{territories:'worldwide',release:holders[0].release,settings:hz+' Hz stereo 48 kHz',
      author:source.creator,performer:holders.at(-1).credit,holder:source.creator})
    if(vocal)source.voice={language:'en',accent:'none',transformations:'none',performer:'QA Guest',
      inputRevision:'1',release:holders[2].release,
      ...yes('performance render distribution consent languageAllowed accentAllowed transformationsAllowed originalRole')}
    Object.assign(source.grants,yes('composition performance master'))
    return sign({fixture:true,work,track,revision,brief,session,holders,sources:[seal(source)]},proof)
  }
  return {records:[make(false),make(true)],proof,meters}
}

export const faults={
  consent:[/performer consent/,r=>delete r.holders[2].consent],
  shares:[/composition total 9999/,r=>r.holders[0].composition=4999],
  duplicate:[/unrelated PCM/,(r,{records})=>r.sources[0].acquisition=records[0].session.master],
  familiar:[/recognisable hook/,r=>r.reviews.editor.borrowing='familiar hook'],
  cycle:[/parent cycle/,r=>r.sources[0].parents.push(r.sources[0].id)],
  evidence:[/source evidence/,(r,{proof})=>proof.get(r.sources[0].evidence)[0]^=1]
}

export async function exercise(name,folder,skip){
  const desk=new ReviewDesk({fixture:true})
  const {records,proof,meters}=musicQA()
  const first=desk.build(records,proof,epoch)
  assert.deepEqual(first.works,['qa-duet','qa-solo'])
  assert(!/Private QA|evidence|holder|reviewer|5000|10000|qa-rights/.test(first.credits+first.wording))
  assert.throws(()=>stageMusic(records,proof,epoch),/fixture isolation/)
  const second=stageMusic(records.toReversed(),proof,epoch+1000,{fixture:true})
  assert.equal(first.credits,second.credits)
  assert.equal(first.wording,second.wording)
  const [reason,inject]=faults[name],bad=musicQA(2)
  inject(bad.records[1],bad)
  assert.throws(()=>desk.build(bad.records,bad.proof,epoch+2000),reason)
  assert.equal(desk.credits,first.credits)
  const fixed=musicQA(3)
  const restored=desk.build(fixed.records,fixed.proof,epoch+3000)
  assert.deepEqual(desk.journal.map(e=>e.status),['preview','quarantine','preview'])
  assert.notEqual(first.staged[1].input,restored.staged[1].input)
  const track=records[1].track
  assert(desk.eligible(track,epoch+3999))
  assert.equal(await skip(),900)
  assert(desk.eligible(track,epoch+3999))
  assert(!desk.eligible(track,epoch+4000))
  assert(!desk.eligible(track,epoch))
  if(folder){
    writeFileSync(join(folder,'credits.json'),first.credits)
    writeFileSync(join(folder,'credits.txt'),first.wording)
    for(const r of records)execFileSync('ffmpeg',['-y','-v','error','-f','f32le','-ar','48000','-ac','2','-i','-',
      '-c:a','pcm_f32le',join(folder,r.work+'.wav')],{input:proof.get(r.session.master)})
  }
  return {meters,simulated:true,works:first.works,production:0,creditsBytes:Buffer.byteLength(first.credits),
    digests:[first.creditDigest,second.creditDigest,restored.creditDigest],expiry:[3999,4000],
    trail:desk.journal.map(({now,status,reason,records})=>({now,status,reason,reviews:records.map(r=>r.reviews)}))}
}

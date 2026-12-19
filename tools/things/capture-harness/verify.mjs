// Run from source with a fresh sibling directory. Each invocation owns its chrome and server.
import assert from 'node:assert/strict'
import {spawnSync,spawn} from 'node:child_process'
import {readFileSync,mkdirSync,writeFileSync,cpSync,unlinkSync,existsSync,realpathSync} from 'node:fs'
import {resolve,join,dirname,sep} from 'node:path'
import {select} from './schema.mjs'
import {run,replay} from './run.mjs'

const root=resolve(process.argv[2]),spec='design/specs/capture-harness.md'
const path=n=>join(root,n)
const data=n=>JSON.parse(readFileSync(path(n)))
const rows=n=>readFileSync(path(n+'/trace.jsonl'),'utf8').trim().split('\n').map(x=>JSON.parse(x))
const court=select(spec,'court'),shops=select(spec,'shops')
assert(!(realpathSync(dirname(root))+sep).startsWith(realpathSync('.')+sep))
mkdirSync(root)
function cli(...args){
 return spawnSync(process.execPath,['tools/things/capture-harness/run.mjs',...args],{encoding:'utf8'})
}
function recording(name){
 const m=data(name+'/manifest.json'),trace=rows(name)
 assert.equal(trace.length,61)
 assert.equal(trace[60].updates,60)
 assert.equal(m.stats.encoded,90)
 assert.equal(m.stats.samples,96)
 assert.equal(m.files.filter(f=>f.path.endsWith('.png')).length,12)
 for(const cam of m.case.cameras){
  const samples=trace.map(r=>r.cameras[cam.id].sample).filter(Boolean)
  assert.equal(samples.length,32)
  assert.equal(samples.filter(s=>s.movie)[29].timestamp,966667)
  assert(samples.every(s=>s.draws===1))
 }
 return trace
}
async function baseline(c){
 const name=c.id
 await run(c,path(name),{})
 const trace=recording(name)
 if(name==='shops'){
  await run(c,path('repeat'),{})
  assert.deepEqual(recording('repeat'),trace)
 }
 const child=spawn(process.execPath,['tools/things/capture-harness/run.mjs','replay',path(name+'/manifest.json'),'--out',path(name+'-replay')],{stdio:'inherit'})
 const status=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve)})
 assert.equal(status,0,name+' replay')
 assert.deepEqual(recording(name+'-replay'),trace)
 console.log(name,'exact')
 return trace
}
async function plaza(){
 const t=await baseline(shops)
 assert.equal(t[0].environment.minute,960)
 assert.equal(t[0].environment.sky,'Rain')
 assert.equal(t[60].player.yaw,-.61)
}
async function park(){
 const t=await baseline(court)
 assert.equal(t[0].environment.minute,780)
 assert.equal(t[0].cameras.wide.sample.rgba,t[0].cameras.rail.sample.rgba)
 assert(t[60].player.x<720.51&&t[60].player.z>448.82)
 assert.equal(t[60].player.yaw,2.633)
 for(const {player:p,cameras:{rail,wide}} of t){
  assert.deepEqual(wide.at,[720.51,1.12,457.82])
  assert.deepEqual(rail.at,[p.x,+(p.y+6).toFixed(6),+(p.z+9).toFixed(6)])
  assert.deepEqual(rail.angles,[0,.5])
  assert.deepEqual(wide.angles,rail.angles)
 }
 const tracked=structuredClone(court)
 tracked.cameras[2].track=[[30,.25,.5],[45,0,.5]]
 await run({...court,cameras:court.cameras.slice(0,1)},path('solo'),{})
 await run(tracked,path('track'),{detail:raw=>writeFileSync(path('full.png'),raw)})
 for(const name of ['solo','track'])for(const [i,r] of rows(name).entries()){
  const {wide,rail,close}=r.cameras
  assert.deepEqual(close,t[i].cameras.close)
  assert.deepEqual({...r,cameras:null},{...t[i],cameras:null})
  if(wide){
   assert.deepEqual(wide,t[i].cameras.wide)
   assert.equal(rail.angles[0],i>=30&&i<45?.25:0)
  }
 }
 console.log('camera independence and full detail passed')
 cpSync(path('court'),path('missing'),{recursive:true})
 unlinkSync(path('missing/close/45.png'))
 const bad=cli('replay',path('missing/manifest.json'),'--out',path('invalid'))
 assert.equal(bad.status,1)
 assert.match(bad.stderr,/close\/45.png/)
 assert(!existsSync(path('invalid')))
 const flipped=await replay(path('court/manifest.json'),path('flip'),{flip:{view:'close',tick:45}})
 assert(!flipped.exact)
 const diff=data('flip/comparison.json')
 assert.equal(diff.first.tick,45)
 assert.equal(diff.first.field,'cameras.close.sample.rgba')
 assert.equal(diff.pixels.maximum,1)
 assert.equal(diff.pixels.changed,1)
 console.log('missing and changed samples passed')
}
for(const result of await Promise.allSettled([park(),plaza()]))if(result.status==='rejected')throw result.reason

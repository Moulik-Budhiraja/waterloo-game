// Run from source with a new sibling directory for the evidence.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,existsSync,mkdirSync,readdirSync,realpathSync} from 'node:fs'
import {join,resolve,dirname,sep} from 'node:path'
import {select} from './schema.mjs'
import {run} from './run.mjs'

const spec='design/specs/capture-harness.md',quad=select(spec,'quad')
const root=resolve(process.argv[2])
assert(!realpathSync(dirname(root)).startsWith(realpathSync('.')+sep)&&realpathSync(dirname(root))!==realpathSync('.'))
mkdirSync(root)
const path=name=>join(root,name)
const rows=name=>readFileSync(path(name+'/trace.jsonl'),'utf8').trim().split('\n').map(line=>JSON.parse(line))
function cli(name,file,valid=true){
 const r=spawnSync(process.execPath,['tools/things/capture-harness/run.mjs','record',file,'--case','quad','--out',path(name)],{encoding:'utf8'})
 assert.equal(r.status,valid?0:1,r.stderr)
 if(!valid){assert.match(r.stderr,/inputs\[3\].tick/);assert(!existsSync(path(name)));return}
 const trace=rows(name)
 assert.equal(trace.length,61)
 assert.equal(trace[0].environment.minute,780)
 assert.equal(trace[0].player.y,5.4864)
 assert(trace[30].player.x<46.24&&trace[30].player.z<44.16)
 assert.equal(trace[45].player.yaw,1.184)
 assert.equal(trace[60].player.yaw,1.184)
 assert.equal(trace[60].updates,60)
 for(const row of trace)assert.deepEqual(row.cameras.wide.at,[46.24,11.4864,53.16])
 const files=readdirSync(path(name),{recursive:true})
 assert.equal(files.filter(f=>f.endsWith('.png')).length,8)
 assert(!files.some(f=>f.endsWith('.webm')))
 console.log(name,'verified')
 return trace
}
function json(name,data){
 const file=path(name+'.json')
 writeFileSync(file,JSON.stringify(data))
 return file
}
const first=cli('markdown',spec)
assert.deepEqual(cli('json',json('quad',quad)),first)
const clear=structuredClone(quad)
clear.inputs[1]=[30,'clear']
const released=cli('clear',json('clear',clear))
assert.deepEqual(released[31].held,['ArrowLeft'])
for(const [i,row] of released.entries())assert.deepEqual(row.player,first[i].player)
const invalid=structuredClone(quad)
invalid.inputs[3][0]=60
cli('invalid',json('invalid',invalid),false)
const failed=spawnSync(process.execPath,['--input-type=module','-e',`
 import {run} from './tools/things/capture-harness/run.mjs'
 try{await run(JSON.parse(process.argv[1]),process.argv[2],{rejectGround:true})}
 catch(error){console.error(error.message);process.exitCode=1}
`,JSON.stringify(quad),path('failure')],{encoding:'utf8'})
assert.equal(failed.status,1)
assert.match(failed.stderr,/ground\.bin|world-streaming\/start\.json/)
assert(!existsSync(path('failure'))&&!readdirSync(root).some(f=>f.startsWith('.take-')))
console.log('invalid input and ground startup failure verified')
assert.deepEqual(cli('recovery',spec),first)
await run({...quad,ticks:2,inputs:[],stills:[0]},path('control'),{control:true})
const control=rows('control')[0]
for(const id of ['close','wide']){
 const sample=first[0].cameras[id].sample
 assert.equal(sample.draws,1)
 for(const field of ['calls','triangles','draws'])assert.equal(sample[field],control.cameras[id].sample[field])
 console.log(id,sample.calls,sample.triangles)
}

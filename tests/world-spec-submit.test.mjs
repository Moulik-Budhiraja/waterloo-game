import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {digest} from '../tools/world/api.mjs'
import {spec} from './spec-fixture.mjs'

// The curator's submit command checks the spec locally before contacting
// the board. Port 9 refuses connections, so a passing spec fails later.
test('a curator cannot submit a missing or incomplete spec',async t=>{
 const home=mkdtempSync(join(tmpdir(),'world-spec-')),source=join(home,'source')
 t.after(()=>rmSync(home,{recursive:true,force:true}))
 const url='http://127.0.0.1:9'
 const dir=join(home,(await digest(new URL(url).origin)).slice(0,16))
 mkdirSync(dir,{recursive:true});mkdirSync(join(source,'design/specs'),{recursive:true})
 writeFileSync(join(dir,'claim.json'),JSON.stringify({id:'spec-lights',token:'t',base:'a'.repeat(40),source,step:'spec',item:'lights',
  instructions:'Write the spec. Item: {"id":"lights","kind":"asset"}'}))
 const submit=()=>spawnSync(process.execPath,['tools/world/cli.mjs','submit','Done'],{input:'Wrote the spec.',encoding:'utf8',
  env:{...process.env,WORLD_HOME:home,WORLD_URL:url,WORLD_KEY_FILE:''}})
 assert.match(submit().stderr,/Write design\/specs\/lights\.md/)
 writeFileSync(join(source,'design/specs/lights.md'),spec(2).replace(/## Art direction\n.*\n/,''))
 const partial=submit()
 assert.match(partial.stderr,/Fix the spec before submitting[\s\S]*Art direction/)
 writeFileSync(join(source,'design/specs/lights.md'),spec(2))
 const complete=submit()
 assert.equal(complete.status,1)
 assert.doesNotMatch(complete.stderr,/Fix the spec|Write design/)
})

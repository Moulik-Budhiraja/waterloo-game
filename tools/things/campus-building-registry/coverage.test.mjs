import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Signs} from '../../../src/graphics.ts'
import {auditInventory} from './audit.mjs'
import {coverage} from './coverage.mjs'
import {inventory} from './inventory.mjs'
import {current,publish} from './release.mjs'
import {install} from './install.mjs'

test('reconciled census, omissions, reverse landing and binding failures',()=>{
 const input=inventory()
 assert.deepEqual(coverage(input),JSON.parse(fs.readFileSync('tools/things/campus-building-registry/inventory.json')))
 const e=input.entrances.find(e=>e.properties.attributes.portal).properties.attributes
 e.inside=e.outside
 assert.throws(()=>auditInventory(input),/wrong side/)
})
test('the actual sign material samples current glyphs with legacy and explicit arguments',()=>{
 const signs=new Signs()
 const rects=JSON.parse(fs.readFileSync('public/assets/signs.json'))
 for(const [k,[x,y,w,h]] of Object.entries(rects))signs.entries.set(k,[x/4096,1-(y+h)/4096,(x+w)/4096,1-y/4096])
 const place=inventory().directory.find(r=>r.code==='PSE')
 for(const [title,current,bg,fg,token] of [['E7','PSE',2040357,15185695],['E7 1327','PSE 1327',5328718,15000023,'1327'],['HLTH','EXP',2435889,15385398]]){
  const uv=signs.entries.get([current,bg,fg,'plain',''].join('|'))
  assert(uv)
  assert.equal(signs.tile(title,bg,fg),uv)
  if(current!=='EXP'){
   const faces=[]
   signs.sign({face(...args){faces.push(args.at(-1))}},'unused',0,0,0,1,1,0,bg,fg,'plain','',place,token)
   assert.deepEqual(faces,[uv])
  }
 }
})
test('full release interruption and reordered restoration preserve the same identities and bytes',async t=>{
 const root=fs.mkdtempSync(join(tmpdir(),'census-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 const data=inventory()
 const a=await publish(root,data)
 const replacement=structuredClone(data)
 replacement.directory.find(r=>r.code==='PSE').name='Temporary fixture'
 await assert.rejects(publish(root,replacement,()=>{throw Error('interrupted')}),/interrupted/)
 assert.equal(current(root).revision,a.revision)
 for(const rows of [data.directory,data.places,data.entrances,data.audit.parking,data.audit.rows])rows.reverse()
 const b=await publish(root,data)
 assert.equal(b.revision,a.revision)
 assert.equal(b.byFootprint('campus',-43250595).id,b.byFootprint('campus',43250595).id)
 assert.equal(b.byFootprint('osm','way/132778101').code,'IHB')
 assert.equal(current(root).resolve('Engineering 7').record.code,'PSE')
 assert(!fs.readdirSync(root).some(f=>f.startsWith('.registry-')))
})
test('a failed second rename rolls the first atlas file back',t=>{
 const dir=fs.mkdtempSync(join(tmpdir(),'atlas-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 const [a,b,next,missing]=['a','b','next','missing'].map(k=>join(dir,k))
 for(const file of [a,b,next])fs.writeFileSync(file,file)
 assert.throws(()=>install(dir,[[next,a],[missing,b]]),/ENOENT/)
 for(const file of [a,b])assert.equal(fs.readFileSync(file,'utf8'),file)
})

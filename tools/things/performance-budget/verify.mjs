import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {join} from 'node:path'
import {readFileSync,existsSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {destination,probe} from './probe.mjs'
import {cases} from './cases.mjs'
import {memory} from './passes.mjs'
import {game} from './session.mjs'

const shops=cases.find(c=>c.id==='budget-shops')
async function interrupt(dir){
 const out=destination(dir)
 let generation
 try{
   await game(out,open=>open(shops,'fault',s=>{
     generation=s.generation
     return memory(s,true)
   }))
   throw Error('Lost context was accepted')
 }catch(e){
   writeFileSync(join(out,'incomplete.json'),JSON.stringify({generation,error:e.message,subscriptions:e.subscriptions}))
   throw e
 }
}
export async function recover(open,out){
 const dir=join(out,'interrupted')
 const child=spawn(process.execPath,[fileURLToPath(import.meta.url),'--interrupt',dir],{stdio:'inherit'})
 const [code]=await once(child,'exit')
 assert.equal(code,2)
 assert.ok(!existsSync(join(dir,'complete.json')))
 const failure=JSON.parse(readFileSync(join(dir,'incomplete.json')))
 assert.match(failure.error,/Lost WebGL context/)
 assert.equal(failure.subscriptions,0)
 assert.ok(failure.generation)
 const restart=await open(shops,'memory',s=>memory(s,false,failure.generation))
 assert.notEqual(restart.generation,failure.generation)
 assert.equal(restart.samples.length,123)
 assert.equal(restart.samples[1].tick,0)
 writeFileSync(join(out,'restart.json'),JSON.stringify(restart))
}
if(process.argv[1]===fileURLToPath(import.meta.url))try{
 const [flag,n,output,out,...extra]=process.argv.slice(2)
 if(flag==='--interrupt')await interrupt(n)
 else{
   if(flag!=='--check'||!/^[1-6]$/.test(n)||output!=='--out'||!out||extra.length)throw Error('Expected --check 1 through 6 --out DIR')
   if(+n>3)process.exitCode=await (await import('./accept.mjs')).verify(+n,out)
   else await probe(out,+n,n==='3'?recover:null)
 }
}catch(e){console.error(e);process.exitCode=2}

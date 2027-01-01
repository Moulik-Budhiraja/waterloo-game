import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {repository} from '../tools/world/repository.mjs'

test('submitting keeps files whose Windows path is over 260 characters',{skip:process.platform!=='win32'},async t=>{
 const root=mkdtempSync(join(tmpdir(),'world-long-')),cwd=join(root,'repo'),source=join(root,...Array(3).fill('d'.repeat(40)))
 const saved=Object.fromEntries(Object.entries(process.env).filter(([name])=>/^GIT_CONFIG/i.test(name)))
 t.after(()=>{
  Object.assign(process.env,saved)
  rmSync(root,{recursive:true,force:true})
 })
 // Inherited settings could turn long paths on and hide the fault.
 for(const name in saved)delete process.env[name]
 process.env.GIT_CONFIG_GLOBAL=process.env.GIT_CONFIG_SYSTEM=join(root,'none')
 t.after(()=>{
  for(const name of ['GIT_CONFIG_GLOBAL','GIT_CONFIG_SYSTEM'])if(!(name in saved))delete process.env[name]
 })
 // Git accepts the relative path, then Windows cannot find the absolute one.
 const long=Array(3).fill('a'.repeat(50)).join('/')+'/kept.txt'
 for(const folder of [cwd,source])for(const name of ['package.json',long]){
  mkdirSync(dirname(join(folder,name)),{recursive:true})
  writeFileSync(join(folder,name),'{}\n')
 }
 execFileSync('git',['init','-q',cwd])
 const repo=repository(cwd)
 for(const [name,value] of [['user.name','Fixture'],['user.email','test@example.invalid'],['commit.gpgsign','false'],['core.fscache','true']])repo.git(['config',name,value])
 repo.git(['-c','core.longpaths=true','add','-A'])
 repo.git(['commit','-qm','fixture'])
 const base=repo.text('rev-parse','HEAD')
 assert.ok(long.length<200&&join(source,long).length>260)
 assert.match(repo.text('ls-tree','-r','--name-only',base),/kept\.txt/)
 const submit=async()=>{
  let sent
  await repo.submit(async(op,payload)=>{
   if(op==='revision')return {mirror:base,head:base,tail:[]}
   if(op==='submit')sent=payload.head
  },{id:'long',token:'t',title:'Long',source,base,output:root},()=>{},{})
  return sent
 }
 assert.equal(await submit(),undefined)
 writeFileSync(join(source,long),'{"edited":true}\n')
 assert.equal(repo.text('diff','--name-status',base,await submit()),'M\t'+long)
})

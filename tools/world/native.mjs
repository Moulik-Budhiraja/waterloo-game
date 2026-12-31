import {homedir} from 'node:os'
import {join} from 'node:path'

const [mode,id,op,...args]=process.argv.slice(2)
if(!['host','community'].includes(mode))throw Error('Expected host or community')
const home=mode==='host'?join(homedir(),'Library/Application Support/Waterloo Walk/world'):join(homedir(),'.waterloo-walk')
if(!id||!/^[a-zA-Z0-9_-]{1,80}$/.test(id))throw Error('Invalid task')
const dir=join(home,'work','runs',id,'t3')
if(id!=='offers'&&['test','stop-test'].includes(op)){
 const {workerTest}=await import('./worker-test.mjs')
 try{await workerTest(dir,`node tools/world/native.mjs ${mode} ${id}`,op,args)}
 catch(error){console.error(error.message);process.exitCode=1}
}else{
 if(mode==='host'){
  process.env.WORLD_KEY_FILE=join(home,'maintainer.key')
  process.env.WORLD_SOURCE??=join(homedir(),'Documents/programming/waterloo-game')
 }
 else{
  delete process.env.WORLD_KEY_FILE
  process.env.WORLD_URL='https://world.moulik.dev'
  const {execFileSync}=await import('node:child_process')
  const remote=execFileSync('git',['remote','get-url','origin'],{encoding:'utf8'}).trim()
  if(!/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)Moulik-Budhiraja\/waterloo-game(?:\.git)?\/?$/i.test(remote))throw Error('Open the Waterloo Walk repository first')
 }
 if(process.platform==='darwin')process.env.WORLD_CACHE=join(home,'work','archive')
 if(process.platform==='win32')process.env.WORLD_CACHE=join(home,'work','spare-tree')
 if(id==='offers')process.argv.splice(2,Infinity,'work')
 else{
  if(!['claim','submit','demo','context','heartbeat','resolve','release'].includes(op))throw Error('Invalid task or action')
  process.env.WORLD_HOME=join(home,'work','claims',id)
  process.argv.splice(2,Infinity,op,...(op==='claim'?[id]:args.slice(0,1)))
  if(op==='claim'){
   process.env.WORLD_OUTPUT=dir
   process.env.WORLD_TEST_PREFIX=`node tools/world/native.mjs ${mode} ${id}`
  }
 }
 await import('./cli.mjs')
}

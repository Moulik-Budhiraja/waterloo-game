import {homedir} from 'node:os'
import {join} from 'node:path'
import {mkdirSync} from 'node:fs'

const [mode,id,op,...args]=process.argv.slice(2)
if(!['host','community'].includes(mode))throw Error('Expected host or community')
const home=mode==='host'?join(homedir(),'Library/Application Support/Waterloo Walk/world'):join(homedir(),'.waterloo-walk')
if(mode==='host')process.env.WORLD_KEY_FILE=join(home,'maintainer.key')
else delete process.env.WORLD_KEY_FILE
if(id==='offers')process.argv.splice(2,Infinity,'work')
else{
 if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||!['claim','submit','demo','context','heartbeat','release'].includes(op))throw Error('Invalid task or action')
 const dir=join(home,'work','runs',id,'t3')
 mkdirSync(dir,{recursive:true})
 process.env.WORLD_HOME=join(home,'work','claims',id)
 process.argv.splice(2,Infinity,op,...(op==='claim'?[id]:args.slice(0,1)))
 if(op==='claim')console.log('Output directory:',dir,'\nPrevious runs:',join(home,'work','runs'))
}
await import('./cli.mjs')

// Run from source with an external, empty capture directory. Resume interrupted pulls there.
import {execFileSync} from 'node:child_process'
import {mkdirSync,existsSync,renameSync} from 'node:fs'
import {resolve} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import {base,query,selector} from './pages.mjs'

const out=resolve(process.argv[2])
async function download(url,file){
  if(existsSync(file))return
  await wait(225)
  execFileSync('curl',['--fail','--silent','--show-error','--retry','2','--max-time','30',url,'-o',file+'.part'])
  renameSync(file+'.part',file)
}
mkdirSync(out,{recursive:true})
for(const level of ['under','grad']){
  const name=level+'.html'
  await download(base+name,resolve(out,name))
}
let failures=0
for(const level of ['under','grad']){
  const {terms,subjects}=selector(out,level)
  for(const term of terms){
    const dir=resolve(out,term)
    mkdirSync(dir,{recursive:true})
    for(const subject of subjects){
      const url=query(level,term,subject)
      try{ await download(url,resolve(dir,level+'-'+subject+'.html')) }
      catch{console.error('Missing',url);failures++}
    }
    console.log(level,term,subjects.length,'queries')
  }
}
if(failures)throw Error(failures+' missing pages')

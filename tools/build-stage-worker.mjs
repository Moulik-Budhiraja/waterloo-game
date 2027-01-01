// Run missed stages with freshly loaded modules, so a result always belongs to
// the files just hashed and never to a copy imported before an edit.
import {createHash} from 'node:crypto'
import {readFileSync,rmSync,writeFileSync} from 'node:fs'
import {parentPort} from 'node:worker_threads'
import {stages} from './build-stages.mjs'

async function text(stage,rows){
  let known={}
  try{known=JSON.parse(readFileSync(rows.from,'utf8'))}catch{}
  const used={}
  await stage.run({memo(file,source,find){
    const key=createHash('sha256').update(file+'\0'+source).digest('hex')
    used[key]=known[key]??structuredClone(find())
    // The audit writes on its rows, so give it a copy.
    return structuredClone(used[key])
  }})
  if(Object.keys(used).every(key=>known[key]))return
  // Other checkouts share this file. Keep their rows until it grows large.
  if(Object.keys(known).length>20000)known={}
  // The audit has passed by now. Losing its rows only makes the next one slower.
  try{writeFileSync(rows.to,JSON.stringify({...known,...used}))}
  catch(error){
    console.error('Build cache could not keep the text rows: '+error.message)
    try{rmSync(rows.to,{force:true})}catch{}
  }
}
parentPort.on('message',async({name,rows,out,scratch})=>{
  try{
    if(rows)await text(stages[name],rows)
    else await stages[name].run({out,scratch})
    parentPort.postMessage({})
  }catch(error){parentPort.postMessage({error})}
})

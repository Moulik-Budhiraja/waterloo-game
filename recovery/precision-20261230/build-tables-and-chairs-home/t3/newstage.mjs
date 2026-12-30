import {registerHooks} from 'node:module'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {existsSync,createWriteStream} from 'node:fs'
import {spawn} from 'node:child_process'
if(!process.env.PIPE_LOG){
 const p=spawn(process.execPath,process.argv.slice(1),{env:{...process.env,PIPE_LOG:'1'},stdio:['ignore','pipe','pipe']}); const log=createWriteStream('../newstage.log');p.stdout.pipe(log,{end:false});p.stderr.pipe(log,{end:false});p.on('close',code=>{log.end();process.exitCode=code});
}else{
 const url=p=>pathToFileURL(resolve(p)).href,build=url('tools/build.mjs')
 registerHooks({load(u,c,next){const r=next(u,c);if(u.endsWith('tables-and-chairs-home/check.mjs'))r.source=r.source.toString().replace('tools/server.mjs','../serverwin.mjs').replace('const errors=[]',`const errors=[];page.on('response',r=>{if(r.status()>=400)console.warn(r.url())});await page.addInitScript(()=>{AbortSignal.any??=signals=>{const ac=new AbortController();for(const s of signals){if(s.aborted){ac.abort(s.reason);break} s.addEventListener('abort',()=>ac.abort(s.reason),{once:true,signal:ac.signal})}return ac.signal}})`);if(u===build)r.source=r.source.toString().replace('entryPoints,bundle:true',`entryPoints,nodePaths:[${JSON.stringify(resolve('../localdeps/node_modules'))}],bundle:true`).replace('  compress(out)','  // uncompressed').replace('async function build(out','export async function build(out').replace('function copyPublic(out','export function copyPublic(out');return r}})
 const b=await import(build),root=resolve('../newview')
 if(!existsSync(root))b.copyPublic(root)
 if(!process.argv.includes('--reuse'))await b.build(root,true)
 await b.withStagedViews(root,()=>import(url('tools/things/tables-and-chairs-home/check.mjs')))
}

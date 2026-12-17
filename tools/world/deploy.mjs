// Run from the repository root with Node 24. Package this pilot as one Worker.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {gzipSync} from 'node:zlib'
import {build} from 'esbuild'
import {files} from './assets.mjs'
import {digest} from './api.mjs'

const zoneName='moulik.dev',hostname='world.'+zoneName,name='waterloo-world-board'
const modules=[]
const imports=[],entries=[]
for(const [path,[data,type]] of files()){
 const id='asset'+entries.length
 modules.push([id+'.bin',data,'application/octet-stream'])
 imports.push('import '+id+' from "./'+id+'.bin"')
 entries.push('['+JSON.stringify(path)+',['+id+','+JSON.stringify(type)+']]')
}
const result=await build({
 entryPoints:['tools/world/cloud.mjs'],bundle:true,write:false,platform:'browser',format:'esm',target:'es2022',
 external:['cloudflare:workers','./*.bin'],plugins:[{name:'board-assets',setup(b){
  b.onResolve({filter:/^\.\/assets\.js$/},()=>({path:'assets',namespace:'board'}))
  b.onLoad({filter:/.*/,namespace:'board'},()=>({contents:imports.join('\n')+'\nexport default new Map(['+entries.join(',')+'])'}))
 }}]
})
modules.push(['index.js',result.outputFiles[0].contents,'application/javascript+module'])
const bytes=modules.reduce((n,[,data])=>n+gzipSync(data).length,0)
console.log('Compressed modules',bytes,'bytes')
if(bytes>=3*1024**2)throw Error('Bundle exceeds the free Worker limit')
if(process.argv.includes('--check'))process.exit(0)
const token=process.env.CF_TOKEN_FILE?readFileSync(process.env.CF_TOKEN_FILE,'utf8').trim():execFileSync('/usr/bin/security',['find-generic-password','-s','dev.moulik.waterloo-world.cloudflare','-a','moulikbudhiraja','-w'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()
const key=readFileSync(process.env.WORLD_KEY_FILE,'utf8').trim()
if(!token||key.length<32)throw Error('Missing deployment credentials')
async function request(path,method='GET',body){
 const headers={authorization:'Bearer '+token}
 if(body&&!(body instanceof FormData)){
  body=JSON.stringify(body);headers['content-type']='application/json'
 }
 const r=await fetch('https://api.cloudflare.com/client/v4'+path,{headers,method,body,redirect:'error',signal:AbortSignal.timeout(60000)})
 const json=await r.json()
 if(!r.ok||!json.success)throw Error(method+' '+path+' '+r.status+' '+JSON.stringify(json.errors))
 return json.result
}
const zones=await request('/zones?name='+zoneName)
if(zones.length!==1||zones[0].status!=='active')throw Error('Expected active zone '+zoneName)
const zone=zones[0],base='/accounts/'+zone.account.id+'/workers'
const script=base+'/scripts/'+name
const existing=(await request(base+'/scripts')).find(s=>s.id===name)
const domain=(await request(base+'/domains?hostname='+hostname)).find(d=>d.hostname===hostname)
if(domain&&domain.service!==name)throw Error('Hostname already assigned')
if(existing&&existing.migration_tag!=='v1')throw Error('Unexpected existing Worker configuration')
if(existing){
 const settings=await request(script+'/settings')
 if(settings.bindings.find(b=>b.name==='MAINTAINER_HASH')?.text!==await digest(key))throw Error('Wrong maintainer key')
}
const form=new FormData()
const metadata={
 main_module:'index.js',compatibility_date:new Date().toISOString().slice(0,10),
 bindings:[{type:'durable_object_namespace',name:'QUEUE',class_name:'WorldQueue'},{type:'plain_text',name:'MAINTAINER_HASH',text:await digest(key)}],
 ...(existing?{}:{migrations:{new_tag:'v1',new_sqlite_classes:['WorldQueue']}})
}
form.set('metadata',new Blob([JSON.stringify(metadata)],{type:'application/json'}))
for(const [filename,bytes,type] of modules)form.set(filename,new Blob([bytes],{type}),filename)
await request(script,'PUT',form)
if(!domain)await request(base+'/domains','PUT',{hostname,service:name,environment:'production',zone_id:zone.id})
console.log('Published https://'+hostname)

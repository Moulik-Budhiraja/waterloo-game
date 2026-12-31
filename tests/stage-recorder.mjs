// Preload for tests/build-cache.test.mjs. Run one stage and report every file,
// folder, process, clock, random number and setting it uses.
import childProcess from 'node:child_process'
import fs from 'node:fs'
import {registerHooks,syncBuiltinESMExports} from 'node:module'
import {dirname,relative,resolve} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'

const [name,out,scratch,report]=process.argv.slice(2)
const reads=new Map(),hidden=new Set(),bundled=[]
let recording=false,finding=false
const local=path=>{
  const file=path instanceof URL||String(path).startsWith('file:')?fileURLToPath(path):resolve(String(path))
  return relative(process.cwd(),file).replaceAll('\\','/')
}
function read(kind,path){
  if(!recording||typeof path==='number')return
  const file=local(path)
  if(finding)hidden.add('file read while finding rows: '+file)
  if(!reads.has(file))reads.set(file,new Set())
  reads.get(file).add(kind)
}
// Reading a file and testing for one both make its path an input.
const kinds={readFileSync:'file',readFile:'file',openSync:'open',open:'open',createReadStream:'file',copyFileSync:'file',copyFile:'file',
  cpSync:'tree',cp:'tree',readdirSync:'folder',readdir:'folder',opendirSync:'folder',opendir:'folder',existsSync:'stat',statSync:'stat',stat:'stat',
  lstatSync:'stat',lstat:'stat',accessSync:'stat',access:'stat',realpathSync:'stat',realpath:'stat',readlinkSync:'stat',readlink:'stat'}
const written=/^(?:w|a)/
for(const target of [fs,fs.promises])for(const [key,kind] of Object.entries(kinds)){
  const original=target[key]
  if(!original)continue
  target[key]=Object.assign(function(...args){
    if(kind!=='open'||!written.test(String(args[1]??'r')))read(kind,args[0])
    return original.apply(this,args)
  },original)
}
function flag(object,key,label,allowed=()=>false){
  const original=object[key]
  object[key]=function(...args){
    if(recording&&!allowed(new Error().stack))hidden.add(label+' '+(new Error().stack.split('\n')[2]??'').trim())
    return original.apply(this,args)
  }
}
for(const key of ['spawn','spawnSync','exec','execSync','execFile','execFileSync','fork'])
  flag(childProcess,key,'process',stack=>stack.includes('/node_modules/esbuild/'))
flag(Math,'random','random',stack=>/generateUUID \(.*\/three\//.test(stack))
// TypeScript times its own parsing.
flag(performance,'now','clock',stack=>stack.includes('/node_modules/typescript/'))
const RealDate=Date
globalThis.Date=class Date extends RealDate{
  constructor(...args){
    if(recording&&!args.length)hidden.add('clock '+new Error().stack.split('\n')[2].trim())
    super(...args)
  }
  static now(){
    if(recording)hidden.add('clock '+new Error().stack.split('\n')[2].trim())
    return RealDate.now()
  }
}
const env=process.env
// Node's module loader and TypeScript's file watcher have settings of their own.
// esbuild has three. One picks the program to run, and the key covers it. The
// others only choose how to talk to that program.
const internal=(stack,key)=>/[( ]node:|\/node_modules\/typescript\//.test(stack.split('\n')[2]??'')||
  stack.split('\n')[2]?.includes('/node_modules/esbuild/')&&['ESBUILD_BINARY_PATH','ESBUILD_WORKER_THREADS','ESBUILD_MAX_BUFFER'].includes(key)
process.env=new Proxy(env,{get(target,key){
  if(recording&&typeof key==='string'){
    const {stack}=new Error()
    if(!internal(stack,key))hidden.add('setting '+key+' '+stack.split('\n')[2].trim())
  }
  return target[key]
}})
syncBuiltinESMExports()

// esbuild reads its inputs in another process. Ask it which ones.
const esbuild=pathToFileURL(resolve('node_modules/esbuild/lib/main.js')).href
globalThis.recordBundle=result=>{for(const file of Object.keys(result.metafile.inputs))bundled.push(file)}
const wrapper='data:text/javascript,'+encodeURIComponent(`
  import * as real from ${JSON.stringify(esbuild)}
  export * from ${JSON.stringify(esbuild)}
  export const buildSync=options=>{const r=real.buildSync({...options,metafile:true});recordBundle(r);return r}
  export const build=async options=>{const r=await real.build({...options,metafile:true});recordBundle(r);return r}`)
registerHooks({
  resolve(specifier,context,next){
    if(specifier==='esbuild'&&context.parentURL&&!context.parentURL.startsWith('data:'))return {url:wrapper,shortCircuit:true}
    return next(specifier,context)
  },
  load(url,context,next){
    if(url.startsWith('file:'))read('file',url)
    return next(url,context)
  }
})

const {stages}=await import(pathToFileURL(resolve('tools/build-stages.mjs')).href)
recording=true
const memo=(file,source,find)=>{finding=true;try{return find()}finally{finding=false}}
await stages[name].run({out,scratch,memo:stages[name].memo&&memo})
recording=false
for(const file of bundled)read('file',file)
fs.mkdirSync(dirname(report),{recursive:true})
fs.writeFileSync(report,JSON.stringify({reads:[...reads].map(([file,kinds])=>[file,[...kinds]]),bundled,hidden:[...hidden]}))

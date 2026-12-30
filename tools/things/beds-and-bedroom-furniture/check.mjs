import {chromium} from 'playwright-core'
import {existsSync,mkdirSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const n=Number(process.argv[process.argv.indexOf('--case')+1]),out=resolve(process.argv[process.argv.indexOf('--out')+1])
assert([1,2,3,4,5,6,7,8,9].includes(n)&&!existsSync(out)&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
if(n===2)execFileSync(process.execPath,['tools/world/findings/spec-beds-and-bedroom-furniture/probe.mjs'],{stdio:'inherit'})
let failed
const launch=chromium.launch.bind(chromium)
chromium.launch=async opts=>{
 if(process.platform==='linux'){
   opts.args=opts.args.filter(a=>!a.startsWith('--use-angle='))
   opts.args.push('--use-angle=vulkan','--enable-features=Vulkan')
 }
 const browser=await launch({...opts,executablePath:process.env.CHROME_PATH||(existsSync(chromium.executablePath())?undefined:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')})
 const close=browser.close.bind(browser),newPage=browser.newPage.bind(browser)
 let page
 browser.newPage=async opts=>{
   page=await newPage(opts)
   page.on('pageerror',e=>console.error(e))
   page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,300))})
   return page
 }
 browser.close=async()=>{
   try{
     if(existsSync(out+'/baseline.json'))await (await (n>6?import('./coverage.mjs'):n>3?import('./storage-trials.mjs'):import('./trials.mjs'))).run(page,n,out)
   }catch(e){failed=e}finally{await close()}
 }
 return browser
}
process.argv[2]=out
await import('../../world/findings/spec-bedrooms-generator/baseline.mjs')

if(failed)throw failed

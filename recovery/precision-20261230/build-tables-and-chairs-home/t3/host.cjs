const {createRequire}=require('node:module'),{resolve}=require('node:path')
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const launch=chromium.launch.bind(chromium)
chromium.launch=async options=>{
 const b=await launch(options),open=b.newPage.bind(b)
 b.newPage=async opt=>{
  const p=await open(opt)
  p.on('console',m=>{if(['warning','log'].includes(m.type()))console.log(m.text().slice(0,200))})
  p.on('requestfailed',r=>console.error(r.url(),r.failure()?.errorText))
  await p.addInitScript(()=>{
   Array.prototype.toSorted??=function(c){return [...this].sort(c)}
   Array.prototype.toReversed??=function(){return [...this].reverse()}
   Array.prototype.toSpliced??=function(...a){const q=[...this];q.splice(...a);return q}
   Object.groupBy??=function(seq,fn){const q=Object.create(null);let i=0;for(const v of seq)(q[fn(v,i++)]??=[]).push(v);return q}
   Promise.withResolvers??=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}}
  })
  return p
 }
 return b
}

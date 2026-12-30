import {createHash} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,renameSync,realpathSync} from 'node:fs'
import {resolve,join,dirname,basename,sep} from 'node:path'
import {cases,name,evidence} from './cases.mjs'
import {game} from './session.mjs'
import {frames,memory,images} from './passes.mjs'
import {fixtures,summary} from './report.mjs'
import {measurePeaks} from './peaks.mjs'

// Match the harness inventory before a measurement page is opened.
export function identity(root){
 const digest=files=>{
   const hash=createHash('sha256')
   for(const file of files.sort())hash.update(file).update(createHash('sha256').update(readFileSync(join(root,file))).digest('hex'))
   return hash.digest('hex')
 }
 const assets=readdirSync(join(root,'assets'),{recursive:true,withFileTypes:true}).filter(d=>d.isFile()).map(d=>join(d.parentPath,d.name).slice(root.length+1))
 return {build:digest(['index.html','main.js','main.css']),assets:digest(assets)}
}
function save(out,file,data){writeFileSync(join(out,file+'.json'),JSON.stringify(data))}
export function destination(dir){
 const path=resolve(dir),out=join(realpathSync(dirname(path)),basename(path)),root=realpathSync('.')
 if(out===root||out.startsWith(root+sep))throw Error('Expected a new directory outside source')
 mkdirSync(out)
 return out
}
export async function measure(open,c,out,baseline,check,ledger){
 const results={id:name(c),runs:[]}
 const session=(mode,fn,init)=>open(c,mode,async s=>{
   assert.deepEqual(s.start,baseline.manifest.start)
   return fn(s)
 },init)
 if(check!==3){
   for(let i=0;i<3;i++){
     console.log(name(c),'run',i+1)
     const time=await session('time',s=>frames(s,'time'))
     save(out,'time'+i,time)
     const draw=await session('draw',s=>frames(s,'draw'))
     save(out,'draw'+i,draw)
     const mem=await session('memory',s=>memory(s))
     save(out,'memory'+i,mem)
     results.runs.push({time,draw,mem})
   }
   results.metrics=summary(c,results.runs)
   const descriptors=results.runs[0].draw.inventory??[]
   // Each layout gets fresh pages for populations outside the two turns.
   if(c.id==='budget-quad')await measurePeaks(open,c,descriptors,out)
   for(const {owner} of descriptors){
     assert.match(owner,/^[a-z0-9]+(-[a-z0-9]+)*$/)
     const {paired}=await import('./pairs.mjs')
     const scene=ledger?.scenes[name(c)]??Object.fromEntries(results.metrics.map(r=>[r.metric,r.limit]))
     save(out,owner+'.pairs',await paired(session,c,baseline.rows,owner,scene,ledger?.shares[name(c)]?.[owner]))
   }
   delete results.runs
   if(c===cases[0]){
     const [before,after]=await session('draw',s=>frames(s,'fixture'))
     assert.equal(after.raw.calls-before.raw.calls,2)
     assert.equal(after.raw.triangles-before.raw.triangles,16)
     results.fixture={before,after}
   }
   console.log(results.metrics.map(({metric,value,over})=>[metric,value,over]))
 }
 if(check!==2){
   results.views=await session('images',s=>images(s,out,baseline.rows))
 }
 save(out,'summary',results)
 return results
}

export async function probe(dir,check=0,recover,ledger){
 const out=destination(dir)
 try{
   fixtures()
   const baselines=new Map()
   for(const c of cases){
     const folder=join(out,name(c))
     mkdirSync(folder)
     console.log('Recording and replaying',name(c))
     baselines.set(c,await evidence(c,folder))
   }
   const results=[]
   if(check!==1)await game(out,async (open,root)=>{
     const staged=identity(root)
     for(const {manifest} of baselines.values()){
       assert.equal(manifest.build,staged.build)
       assert.equal(manifest.assets,staged.assets)
     }
     if(recover)await recover(open,out)
     for(const c of cases)results.push(await measure(open,c,join(out,name(c)),baselines.get(c),check,ledger))
   })
   const report={diagnostic:true,check,complete:true,results}
   save(out,'pending',report)
   renameSync(join(out,'pending.json'),join(out,'complete.json'))
   return report
 }catch(error){
   save(out,'incomplete',{error:error.stack})
   throw error
 }
}

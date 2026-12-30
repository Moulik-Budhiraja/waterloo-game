// From recovery/play with the private Windows prerequisites applied; all outputs outside source.
import {registerHooks} from 'node:module'
import {resolve,join} from 'node:path'
import {mkdirSync,existsSync,writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
const temp=resolve('../temp'),stage=resolve('../stage'),out=resolve(process.argv[process.argv.indexOf('--out')+1]);
for(const key of ['TEMP','TMP','TMPDIR'])process.env[key]=temp
const log=console.log;console.log=(...args)=>log(new Date().toISOString(),...args)
const url=p=>pathToFileURL(resolve(p)).href
registerHooks({load(u,c,next){const r=next(u,c)
 if(u===url('tools/build.mjs'))return {...r,source:r.source.toString().replace('  compress(out)','  // loopback only, no precompression')+'\nexport {copyPublic,build,checkCampus}'}
 if(u!==url('tools/things/tables-and-chairs-home/check.mjs'))return r
 let s=r.source.toString().replace(' let browser\n try{',` let browser,deadline
 try{
  deadline=setTimeout(()=>{console.error('540s watchdog');process.exitCode=1;server.kill();browser?.close().catch(console.error)},540000)
 `).replace('}finally{await browser?.close();server.kill()}',`}finally{clearTimeout(deadline);try{await browser?.close()}finally{server.kill();console.log('closed')}}`)
 .replace('const errors=[]',`const errors=[]
  page.on('response',r=>{if(r.status()>=400)console.warn(r.status(),r.url())})
  page.on('console',m=>{if(m.type()!=='error'){console.log(m.type(),m.text().slice(0,1000));if(/GL_INVALID|context lost|shader error/i.test(m.text()))errors.push(m.text())}})
  await page.addInitScript(()=>{
   AbortSignal.any??=signals=>{const c=new AbortController();for(const s of signals){if(s.aborted){c.abort(s.reason);break}s.addEventListener('abort',()=>c.abort(s.reason),{once:true,signal:c.signal})}return c.signal}
   Array.prototype.toSorted??=function(fn){return this.slice().sort(fn)}
   Array.prototype.toReversed??=function(){return this.slice().reverse()}
   Promise.withResolvers??=()=>{let resolve,reject;const promise=new Promise((r,j)=>{resolve=r;reject=j});return {promise,resolve,reject}}
  })`)
 .replace('  await ordinarySeat(page,out)',`  console.log('Kitchen',setup,await page.evaluate(()=>{const g=walk.renderer.getContext();return [g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),g.drawingBufferWidth,g.drawingBufferHeight,walk.lift.prompt.textContent]}))
  await ordinarySeat(page,out)
  console.log('Seat done')`)
 .replace('w.render();drain()',`console.log('warm',mode);w.render();drain();console.log('warm drained',mode)`)
 .replace('info=w.info();times.push(ms);drain()',`info=w.info();times.push(ms);drain();if(i%5===0)console.log('sample',mode,i,ms,info.calls,info.triangles,info.textures)`)
 if(process.argv.includes('--smoke'))s=s.replace("requested==='coverage'?31:3",'1').replace("  if(pass==='before'){","  if(pass==='before')break;\n  if(pass==='before'){").replace("  for(const mode of ['follow','wide']){\n   const before=", "  if(!result.after.follow){assert.deepEqual(errors,[]);return}\n  for(const mode of ['follow','wide']){\n   const before=")
 if(process.argv.includes('--diagnose'))s=s.replace('w.render();drain();',`w.render();const picture=w.renderer.domElement.toDataURL();await window.frame(mode,picture,gl.getError(),w.info());drain();`).replace('await page.evaluate(({mode,setup,samples})=>','await page.evaluate(async({mode,setup,samples})=>').replace('  const result={setup',`  await page.exposeFunction('frame',(mode,pic,err,info)=>{console.log('diagnosis',mode,err,info);writeFileSync(join(out,'warm-'+mode+'.png'),Buffer.from(pic.split(',')[1],'base64'));assert.equal(err,0)})
  const result={setup`)
 if(!s.includes('540s watchdog')||!s.includes('clearTimeout(deadline)'))throw Error('Watchdog not installed')
 return {...r,source:s}
}})
const b=await import(url('tools/build.mjs'))
if(process.argv.includes('--stage')){
 console.log('stage',stage)
 const verify=await b.checkCampus(temp)
 if(!existsSync(stage))b.copyPublic(stage)
 console.log('copied')
 await b.build(stage,true,verify)
 console.log('packed')
}
console.log('bundle',createHash('sha256').update(readFileSync(join(stage,'main.js'))).digest('hex'))
if(!process.argv.includes('--only-build'))await b.withStagedViews(stage,()=>import(url('tools/things/tables-and-chairs-home/check.mjs')))

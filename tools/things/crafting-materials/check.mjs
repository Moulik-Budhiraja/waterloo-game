// From source: node tools/things/crafting-materials/check.mjs 1 ../proof1 [UNPATCHED_SOURCE]
// With an unpatched copy of the same source it also compares cost and pixels against that build.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve,join,sep,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {withViewBuild} from '../../build.mjs'

assert.equal(process.argv[2],'1','Only milestone 1 is built')
const out=resolve(process.argv[3]),plain=process.argv[4]&&resolve(process.argv[4]),here=process.cwd()
assert(!out.startsWith(here+sep)&&out!==here)
fs.mkdirSync(out,{recursive:true});process.env.TMPDIR=out
// The ordinary view build supplies every asset. Only the main script is replaced.
let site
const {blocks}=JSON.parse(fs.readFileSync('public/assets/campus.json','utf8'))
const define={__WIND_HEIGHTS__:JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:[b.id,b.base,b.h,...b.holes??[]]))}
async function bundle(root,probed){
  const result=await build({absWorkingDir:'/',entryPoints:['./src/main.ts'],bundle:true,minify:true,write:false,outdir:out,define,
    format:'esm',target:['es2022','safari16'],external:['/assets/*'],plugins:[{name:'overlay',setup(b){
      b.onLoad({filter:/things\/feature-modules\/catalog\.ts$/},()=>({
        contents:probed?catalogSource(root).replace('export function catalogue','function base')+
          "\nimport {overlay} from '../../../tools/things/crafting-materials/probe.mjs'; export function catalogue(){return overlay(base())}":catalogSource(root),
        loader:'ts',resolveDir:join(root,'src/things/feature-modules')
      }))
      b.onResolve({filter:/.*/},({path,importer})=>{
        if(path.startsWith('/assets/'))return {path,external:true}
        const file=path.startsWith('.')?resolve(importer?dirname(importer):root,path):fileURLToPath(import.meta.resolve(path))
        return {path:file,namespace:'game'}
      })
      b.onLoad({filter:/.*/,namespace:'game'},({path})=>({contents:fs.readFileSync(path),loader:extname(path)==='.mjs'?'js':extname(path).slice(1)}))
    }}]})
  return Object.fromEntries(result.outputFiles.map(f=>[f.path.split('/').pop(),f.text]))
}
const clock=1797699600000
const take={seed:12345,sky:'Clear',when:'2026-12-19T12:00:00-05:00',pose:[-22.71,39.35,1.54,.14],cameras:[],wait:[],fixtures:{'game-clock':{date:'2026-12-19',minute:720,fold:0}}}
let browser;const open=()=>chromium.launch({channel:process.env.CHANNEL??'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
const results={}
async function visit(files,run){
  const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1})
  try{
    const page=await context.newPage(),errors=[],warnings=[]
    page.setDefaultTimeout(90000)
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()==='warning')warnings.push(m.text())})
    await page.addInitScript(prime,take)
    await page.route('**/*',route=>{
      const u=new URL(route.request().url()),name=u.pathname.slice(1)
      assert.equal(u.hostname,'127.0.0.1')
      if(name==='conditions')return route.fulfill({json:{clock,report:null}})
      if(name==='main.css'||name==='main.js')return route.fulfill({body:files[name],contentType:name.endsWith('css')?'text/css':'text/javascript'})
      const file=join(site,name||'index.html')
      if(!fs.existsSync(file)){errors.push('Missing '+name);return route.fulfill({status:404})}
      return route.fulfill({path:file})
    })
    await page.goto('http://127.0.0.1/?qa')
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:150000})
      .catch(async e=>{
        console.error(errors,warnings.slice(-8),await page.evaluate(()=>[document.body.className,window.walk?.things.ready,document.querySelector('#status')?.textContent]))
        throw e
      })
    const pose=await page.evaluate(settle,take)
    await page.evaluate(async()=>{await walk.rooms.active.ready;await __take.drain()})
    assert.deepEqual([pose.x,pose.z,pose.level].map(n=>+(+n).toFixed(3)),[-22.71,39.35,2]);assert(Math.abs(pose.y-6.788)<.001)
    await page.evaluate(boundary,{tick:0,views:[]})
    await run(page,warnings,errors)
    // Restarting every feature can drop a graphics context. The plain game has to show the same.
    const lost=errors.filter(e=>e.includes('Lost WebGL context'))
    assert.deepEqual(errors.filter(e=>!lost.includes(e)),[])
    return lost.length
  }finally{await context.close()}
}
// Four renders of each frozen view, the last one kept as a picture.
async function look(page,name){
  const cost={}
  for(const wide of [false,true]){
    const view=wide?'wide':'following'
    cost[view]=await page.evaluate(wide=>{
      const c=walk.chase.camera
      window.savedCamera=c.clone()
      if(wide){c.fov=76;c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69);c.updateProjectionMatrix();c.updateMatrixWorld()}
      const rows=[]
      for(let i=0;i<4;i++){walk.render();const {calls,triangles,textures}=walk.info();rows.push([calls,triangles,textures])}
      let nodes=0;walk.scene.traverse(()=>{nodes++})
      return {rows,nodes,fov:c.fov}
    },wide)
    await page.evaluate(draw,{view:{id:'materials'},tick:0,control:true})
    await page.screenshot({path:join(out,name+'-'+view+'.png')})
    await page.evaluate(()=>{walk.chase.camera.copy(savedCamera);walk.chase.camera.updateMatrixWorld(true);walk.render()})
  }
  assert(Math.abs(cost.following.fov-69.902)<.01)
  const {x,y,z,yaw,pitch}=await page.evaluate(()=>walk.info())
  assert.deepEqual([x,z,yaw,pitch],take.pose);assert(Math.abs(y-6.788)<.001)
  return cost
}
// The first look at each view still loads two textures and settles the exposure.
async function warm(page){for(let i=0;i<3;i++)await look(page,'warm')}
async function gap(a,b){
  const [p,q]=await Promise.all([a,b].map(async n=>{
    const image=await loadImage(join(out,n+'.png')),c=createCanvas(image.width,image.height).getContext('2d')
    c.drawImage(image,0,0);return c.getImageData(0,0,image.width,image.height).data
  }))
  let most=0,count=0
  for(let i=0;i<p.length;i+=4){const d=Math.max(...[0,1,2].map(k=>Math.abs(p[i+k]-q[i+k])));most=Math.max(most,d);count+=Number(d>0)}
  return {most,count}
}
const hash=name=>createHash('sha256').update(fs.readFileSync(join(out,name+'.png'))).digest('hex').slice(0,12)
const query=(page,name,...args)=>page.evaluate(([name,args])=>materialsQA[name](...args),[name,args])
async function around(page,name,run){
  const before=await look(page,name+'-before'),row=await run(),after=await look(page,name+'-after')
  const pixels=await Promise.all(['following','wide'].map(v=>gap(name+'-before-'+v,name+'-after-'+v)))
  results[name]={...row,before,after,pixels};console.log(name,JSON.stringify(row),JSON.stringify(pixels),JSON.stringify([before.following.rows[3],after.following.rows[3],before.wide.rows[3],after.wide.rows[3]]))
  return results[name]
}
const restart=page=>page.evaluate(async()=>{walk.things.stop();await walk.things.restart();return walk.things.ready})
const equal=r=>{assert.deepEqual(r.after,r.before);assert.deepEqual(r.pixels.map(p=>p.most),[0,0])}
try{await withViewBuild(out,async root=>{
  site=root;browser=await open()
  const mine=await bundle(here,true)
  results.lost=await visit(mine,async(page,warnings,errors)=>{
    await warm(page)
    const first=await query(page,'trace')
    for(const [i,name] of ['one','two','three','four'].entries())equal(await around(page,'check'+(i+1),()=>query(page,'query',name)))
    const nine=await around(page,'check9',()=>query(page,'lookups',100))
    equal(nine);assert.deepEqual([nine.hits,nine.writes],[20400,0])
    const {writes,callbacks}=await query(page,'trace')
    assert.deepEqual([callbacks,writes.length-first.writes.length,writes.filter(k=>k.includes('crafting-materials')).length],[0,0,0])
    assert.deepEqual(errors,[])
    await around(page,'check5',async()=>{
      const row={detached:{}}
      for(const name of ['duplicate','measure','source']){
        const r=row.detached[name]=await query(page,'detached',name)
        assert.deepEqual([r.ready,r.count,r.listed,r.repaired],['unavailable',0,0,204]);assert(r.diagnostic.startsWith(name))
      }
      await query(page,'fault','duplicate');assert(await restart(page))
      row.broken=await query(page,'read');assert.deepEqual([row.broken.status,row.broken.listed,row.broken.linked],['unavailable',0,0])
      await query(page,'fault');assert(await restart(page));await query(page,'query','one')
      assert.equal(await query(page,'refresh','measure'),false)
      row.refused=await query(page,'read');assert.deepEqual([row.refused.revision,row.refused.listed],[1,204]);assert.match(row.refused.diagnostic,/^measure/)
      await query(page,'fault','hold');assert(await restart(page))
      row.held=await query(page,'read');assert.deepEqual([row.held.status,row.held.listed],['unavailable',0])
      await query(page,'fault');assert(await restart(page))
      const ready=await query(page,'read')
      await query(page,'release');await page.evaluate(()=>new Promise(r=>queueMicrotask(()=>queueMicrotask(r))))
      row.final=await query(page,'read');assert.deepEqual(row.final,ready);assert.deepEqual([row.final.status,row.final.listed],['ready',204])
      const t=await query(page,'trace');row.visits=t.visits;row.usable=t.usable
      assert.equal(t.usable,1);assert.equal(t.callbacks,0)
      await query(page,'query','one')
      return row
    })
    results.warnings=warnings.filter(w=>w.includes('crafting-materials'))
  })
  if(plain){
    assert(!fs.existsSync(join(plain,'src/things/crafting-materials')))
    const files=await bundle(plain,false)
    results.lostUnpatched=await visit(files,async page=>{
      await warm(page);results.unpatched=await look(page,'unpatched')
      // Restarting every feature is part of check 5, so the plain game does it as often.
      for(let i=0;i<4;i++)assert(await restart(page))
      results.unpatchedRestarted=await look(page,'unpatched-restarted')
    })
    results.against=await Promise.all(['following','wide'].flatMap(v=>[gap('unpatched-'+v,'check1-before-'+v),gap('unpatched-restarted-'+v,'check5-after-'+v)]))
    console.log('against unpatched',JSON.stringify([results.lost,results.lostUnpatched,results.against,results.unpatchedRestarted,results.check5.after]))
    for(const v of ['following','wide']){
      assert.deepEqual(results.unpatched[v],results.check1.before[v])
      assert.deepEqual(results.unpatchedRestarted[v],results.check5.after[v])
    }
    assert.equal(results.lost>0,results.lostUnpatched>0)
    // Two page loads of one build can round a few pixels differently.
    assert(results.against.every(r=>r.most<=1&&r.count<=20))
  }
  results.passed=true
})}finally{
  results.pictures=Object.fromEntries(fs.readdirSync(out).filter(f=>f.endsWith('.png')).sort().map(f=>[f,hash(f.slice(0,-4))]))
  fs.writeFileSync(join(out,'results.json'),JSON.stringify(results,null,2)+'\n')
  await browser?.close()
}
console.log('passed',JSON.stringify(results.against),JSON.stringify(results.unpatched))

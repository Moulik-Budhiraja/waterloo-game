// Run acceptance checks from a source checkout into a fresh folder outside it:
//   node check.mjs --case 1,2,11 --out DIR [--root BUILT] [--baseline MAIN.JS] [--offline]
// Checks named together share one browser. --root reuses a finished view
// build. --baseline is the same game bundled without this item. Check 11
// needs it, and check 1 then also compares every view pixel by pixel.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,readdirSync,realpathSync,writeFileSync} from 'node:fs'
import {cpus,loadavg} from 'node:os'
import {join,sep} from 'node:path'
import {parseArgs} from 'node:util'

const {values:o}=parseArgs({options:{case:{type:'string'},out:{type:'string'},root:{type:'string'},baseline:{type:'string'},
  pairs:{type:'string',default:'5'},offline:{type:'boolean'},minutes:{type:'string',default:'25'}}})
const cases=new Set((o.case??'').split(',').map(Number))
if(!cases.size||[...cases].some(n=>![1,2,11].includes(n)))throw Error('This milestone has checks 1, 2 and 11')
mkdirSync(o.out,{recursive:true})
const out=realpathSync(o.out)
if((out+sep).startsWith(realpathSync('.')+sep))throw Error('Use a folder outside the source')
if(readdirSync(out).length)throw Error('Use an empty folder')
const report={cases:[...cases],failures:[]}
const near=(a,b,d=.001)=>Math.abs(a-b)<=d
function check(id,ok,detail){
  report[id]=detail
  if(!ok)report.failures.push(id)
  console.log((ok?'ok   ':'FAIL ')+id+' '+JSON.stringify(detail).slice(0,400))
}

// Without a browser: every shipped height, grade and streamed halo against
// the two original files, then the import rules on the frozen readings.
async function offline(){
  const {ground}=await import('../../../tests/world.mjs')
  const {LocalGround}=await import('../../../src/things/world-streaming/ground.ts')
  const {keys}=await import('../../../src/things/city-terrain-elevation/index.ts')
  const {grid,sheet}=await import('./build.mjs')
  const field=grid()
  if(cases.has(1)){
    const bytes=readFileSync('public/assets/ground.bin').length
    let low=1e9,high=-1e9
    for(const v of field){low=Math.min(low,v);high=Math.max(high,v)}
    check('1 legacy grid',bytes===6661250&&low===-1334&&high===3767,{bytes,low,high})
    // One sheet at a time, so each halo has to stand on its own.
    const live=new LocalGround(new ArrayBuffer(16))
    live.fine=ground.fine;live.grades=ground.grades
    let samples=0,wrong=0,graded=0
    for(const key of keys){
      const [i,j]=key.split('_').map(Number),height=sheet(field,key)
      live.pages=new Map([[key,{height,cover:new Uint8Array(0)}]])
      for(let v=-2;v<130;v++)for(let u=-2;u<130;u++){
        const x=i*256+u*2,z=j*256+v*2,cell=(v+2)*133+u+2
        if(height[cell]!==field[(z/2+912)*1825+x/2+912])wrong++
        for(const [s,t] of ground.fine[(z/2+912)*1825+x/2+912]?[[0,0],[.3,.2],[1,1],[1.7,1.6]]:[[0,0],[.9,.7]]){
          samples++
          const a=live.raw(x+s,z+t),b=ground.raw(x+s,z+t)
          if(a!==b)wrong++
          if(ground.fine[(z/2+912)*1825+x/2+912]&&u>=0&&v>=0&&u<128&&v<128){graded++;if(live.at(x+s,z+t)!==ground.at(x+s,z+t))wrong++}
        }
      }
    }
    check('1 halos and grades',wrong===0,{sheets:keys.length,samples,graded,wrong})
  }
  if(cases.has(2)){
    const {accept,bridge,bilinear}=await import('../../../src/things/city-terrain-elevation/register.ts')
    const {Path,Doon}=JSON.parse(readFileSync('public/assets/things/city-terrain-elevation/controls.json'))
    const H=Path.observations.map(v=>v.H),native=Path.observations.filter(v=>v.cells).map(v=>bilinear(v.cells,...v.fractions))
    check('2 importer offline',H.every((v,i)=>near(v,[334.998138,336.580265,335.020987][i]))&&native.every((v,i)=>near(v,H[i+1]))&&
      accept({H:Doon.observations[0].H,units:'metre',vertical:'CGVD2013',horizontal:'NAD83(CSRS) UTM 17N'})===-5465&&
      bridge((i,j)=>j?NaN:{'-1':329,1:331}[i]??NaN,0,0).H===330,{H,native,years:Path.observations.map(v=>v.years)})
  }
}

const fixture={seed:713,when:'2026-10-06T13:00:00-04:00',sky:'Clear',pose:[57.8,58.1,1.438,.35],
  fixtures:{'ground-surfaces':{}},wait:['ground-surfaces/ready']}
// The common pair, then a spread of other ground: road, shops, doors, a
// parking lot, the park bridge, Uptown and the far edge of the map.
const views=[['Path',fixture.pose],['Quad'],['Flight'],['Curb',[78.829,-300,-Math.PI/2,.48]],['Ring'],['Plaza',[405.7,-320.32,Math.PI/2,.43]],
  ['Tatham',[112.4,152.5,.4,.45]],['Park',[520,320,2.2,.4]],['Merchant',[1005.5,664.2,.8,.4]],['Station',[162.86,-488.18,0,.35]],['West',[-600,300,1.2,.4]]]
// In the page: one view, its numbers, and every placed object it draws.
async function visit({name,pose,timed}){
  const w=walk,q=w.groundQA
  if(pose){
    if(!await w.go(...pose))return {name,unavailable:true}
    w.update(0,true)
  }
  q.pose(['Quad','Ring','Flight'].includes(name)?name:'Path')
  await q.settled();await __take.drain()
  const gl=w.renderer.getContext(),pixel=new Uint8Array(4),times=[]
  for(let i=0;i<(timed?25:2);i++){
    const start=realNow()
    w.render()
    gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    if(i>=5)times.push(realNow()-start)
  }
  times.sort((a,b)=>a-b)
  const {calls,triangles}=w.renderer.info.render
  w.render()
  const frame=new Uint8Array(1440*900*4)
  gl.readPixels(0,0,1440,900,gl.RGBA,gl.UNSIGNED_BYTE,frame)
  const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('').slice(0,16)
  // One line per drawn object. Loading order may shuffle the scene, so sort.
  const meshes=[]
  let matrices=0
  w.scene.updateMatrixWorld(true)
  w.scene.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
  const placed=(await Promise.all(meshes.map(async o=>{
    const e=o.matrixWorld.elements,all=[...e,...o.instanceMatrix?.array.subarray(0,o.count*16)??[]],g=o.geometry
    matrices+=all.length/16
    return [o.name,(g.index??g.attributes.position).count,...[12,13,14].map(i=>e[i].toFixed(3)),await hash(new Float64Array(all))].join(' ')
  }))).sort()
  ;(window.frames_??={})[name]=frame
  const {x,y,z,blocked,wet}=w.info()
  return {name,x,y,z,blocked,wet,eye:w.chase.camera.position.toArray(),ms:timed?[times[9],times[18]]:undefined,calls,triangles,error:gl.getError(),
    frame:await hash(frame),placed,matrices,
    heights:[[0,0],[1.3,.4],[-2.2,3.1],[6.5,-4.7]].map(([a,b])=>w.phys.height(x+a,z+b)),
    tiles:w.terrain.tiles.size,pages:w.terrain.ground.pages.size,ground:w.terrain.ground.pageBytes}
}
async function online(url,chromium,prime,settle){
  const bundles={branch:readFileSync(join(o.root??report.root,'main.js'))}
  if(o.baseline)bundles.main=readFileSync(o.baseline)
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--enable-precise-memory-info']})
  report.launches=[]
  // A cold launch has its own browser context, cache and storage.
  async function launch(variant,run){
    const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1}),page=await context.newPage()
    const errors=[],requests=[]
    page.on('pageerror',e=>errors.push(String(e)))
    const cdp=await context.newCDPSession(page)
    await cdp.send('Network.enable');await cdp.send('Performance.enable')
    const urls=new Map()
    cdp.on('Network.responseReceived',e=>urls.set(e.requestId,e.response.url.replace(url,'/')))
    cdp.on('Network.loadingFinished',e=>{const u=urls.get(e.requestId);if(u?.startsWith('/'))requests.push([u,e.encodedDataLength])})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(fixture.when),report:null}}))
    // Both variants take the same route, so neither gains from it.
    await page.route('**/main.js*',r=>r.fulfill({body:bundles[variant],contentType:'text/javascript'}))
    await page.addInitScript(()=>{window.realNow=performance.now.bind(performance)})
    await page.addInitScript(prime,fixture)
    try{
      const start=performance.now()
      await page.goto(url+'?qa',{timeout:240000})
      // The fixture stops the page's timers, so poll on its animation frames.
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:240000})
      const ready=performance.now()-start
      await page.evaluate(settle,fixture)
      const settled=requests.length,bytes=requests.reduce((n,[,b])=>n+b,0)
      const row={variant,ready:Math.round(ready),requests:settled,bytes,terrain:requests.filter(([u])=>u.includes('city-terrain-elevation')).map(([u,b])=>[u.split('city-terrain-elevation/')[1],b]),
        citywide:requests.filter(([u])=>/assets\/(ground|cover)\.bin|survey\.json|controls\.json|\/survey\//.test(u)).length,load:loadavg()[0].toFixed(1)}
      Object.assign(row,await run(page,row,requests))
      await cdp.send('HeapProfiler.collectGarbage')
      const {metrics}=await cdp.send('Performance.getMetrics')
      row.heap=metrics.find(m=>m.name==='JSHeapUsedSize').value;row.errors=errors
      row.memory=await page.evaluate(()=>({...walk.renderer.info.memory,stream:walk.streaming.stats(),terrain:walk.terrainQA?.stats()}))
      if(errors.length)report.failures.push(variant+' page errors')
      report.launches.push(row)
      return row
    }catch(e){
      await page.screenshot({path:join(out,'failed-'+variant+'.png'),timeout:10000}).catch(()=>{})
      e.message+=' '+JSON.stringify({variant,errors,requests:requests.length})
      throw e
    }finally{
      await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide'))).catch(()=>{})
      await context.close()
    }
  }
  const pair=views.slice(0,2)
  // The first launch to draw a view sets what later ones must place.
  const placed={}
  const visitAll=async(page,list,{timed=false,photos=false}={})=>{
    const rows=[]
    for(const [name,pose] of list){
      const row=await page.evaluate(visit,{name,pose,timed}),own=row.placed,first=placed[name]??=own
      if(own)row.placed=[...own.filter(v=>!first.includes(v)),...first.filter(v=>!own.includes(v))].slice(0,20)
      if(photos&&!row.unavailable)await page.screenshot({path:join(out,name+'.png')})
      rows.push(row)
    }
    return rows
  }
  const pixels=(page,name)=>page.evaluate(n=>{let s='';const f=window.frames_[n];for(let i=0;i<f.length;i+=32768)s+=String.fromCharCode(...f.subarray(i,i+32768));return btoa(s)},name).then(s=>Buffer.from(s,'base64'))
  const frames={},kept={}
  try{
    // The first launch of a browser draws a few pixels one step off, in
    // either variant, so warm it up with one that counts for nothing.
    await launch(o.baseline?'main':'branch',async page=>({warm:true,views:await visitAll(page,pair)}))
    // Every view, and the two named checks, on the first launch of each.
    await launch('branch',async page=>{
      const list=await visitAll(page,views,{photos:true})
      kept.branch=list
      if(o.baseline)for(const v of list)if(!v.unavailable)frames[v.name]=await pixels(page,v.name)
      // One broken check must not hide the others.
      for(const part of [named,cases.has(11)&&disposal])if(part)await part(page).catch(e=>check(part.name+' stopped',false,String(e.stack)))
      return {views:list}
    })
    if(o.baseline)await launch('main',async page=>{
      const list=await visitAll(page,views)
      kept.main=list
      const rows=[]
      for(const [i,v] of list.entries()){
        const b=kept.branch[i]
        if(v.unavailable||b.unavailable){rows.push({name:v.name,skipped:true});continue}
        let changed=0,worst=0
        if(v.frame!==b.frame){
          const a=await pixels(page,v.name),c=frames[v.name]
          for(let k=0;k<a.length;k+=4){const d=Math.max(Math.abs(a[k]-c[k]),Math.abs(a[k+1]-c[k+1]),Math.abs(a[k+2]-c[k+2]));if(d){changed++;worst=Math.max(worst,d)}}
        }
        rows.push({name:v.name,changed,worst,placed:!v.placed.length&&!b.placed.length,matrices:v.matrices,eye:JSON.stringify(v.eye)===JSON.stringify(b.eye),heights:JSON.stringify(v.heights)===JSON.stringify(b.heights),
          draws:v.calls===b.calls&&v.triangles===b.triangles&&v.matrices===b.matrices})
      }
      check('1 same views as main',rows.every(r=>r.skipped||!r.changed&&r.placed&&r.eye&&r.heights&&r.draws),rows)
      return {views:list}
    })
    if(cases.has(11)){
      const rows={branch:[],main:[]}
      for(let n=0;n<Number(o.pairs);n++)for(const variant of n%2?['branch','main']:['main','branch'])
        rows[variant].push(await launch(variant,async page=>({views:await visitAll(page,pair,{timed:true})})))
      const repeats=[...rows.main,...rows.branch].map(r=>r.views.map(v=>[v.frame,v.placed.length]))
      check('11 same picture every launch',new Set(repeats.map(String)).size===1&&repeats.flat().every(v=>!v[1]),repeats)
      const mid=list=>[...list].sort((a,b)=>a-b)[list.length>>1],diff=f=>mid(rows.branch.map((r,i)=>f(r)-f(rows.main[i])))
      const cost=Object.fromEntries(pair.map(([name],i)=>[name,{median:diff(r=>r.views[i].ms[0]),p95:diff(r=>r.views[i].ms[1]),calls:diff(r=>r.views[i].calls),triangles:diff(r=>r.views[i].triangles),
        main:rows.main.map(r=>r.views[i].ms),branch:rows.branch.map(r=>r.views[i].ms)}]))
      check('11 frame cost',Object.values(cost).every(c=>c.median<=1&&c.p95<=2&&c.calls<=0&&c.triangles<=0),cost)
      check('11 start',true,{ready:diff(r=>r.ready),bytes:diff(r=>r.bytes),requests:diff(r=>r.requests),heap:diff(r=>r.heap),
        main:rows.main.map(r=>[r.ready,r.bytes,r.heap]),branch:rows.branch.map(r=>[r.ready,r.bytes,r.heap]),terrain:rows.branch[0].terrain})
      check('11 no citywide reads',rows.branch.every(r=>r.citywide===0),rows.branch.map(r=>r.citywide))
      const m=rows.branch[0]
      check('11 resident pages',m.views[0].pages===25&&m.memory.stream.fetchPeak<=6&&m.memory.stream.decodePeak<=2&&m.memory.terrain.surveys===0,
        {pages:m.views[0].pages,ground:m.views[0].ground,stream:m.memory.stream,terrain:m.memory.terrain,cpu:cpus()[0].model})
    }
  }finally{await browser.close()}
  async function named(page){
    await page.evaluate(async()=>{await walk.terrainQA.reset()})
    if(cases.has(1)){
      const r=await page.evaluate(async()=>{
        const q=walk.terrainQA,w=walk.info(),all=q.info().keys
        const started=await q.forceSnapshot(),again=await q.forceSnapshot(started)
        return {feet:[w.x,w.y,w.z],eye:q.pose('Path'),quad:q.pose('Quad'),path:q.trace(57.8,58.1),centre:q.trace(57,59),base:q.sample(57.8,58.1),
          committed:await q.compare(),previews:await q.compare(all),stats:q.stats(),same:JSON.stringify(started)===JSON.stringify(again)}
      })
      const {path,centre}=r
      check('1 path',near(r.feet[1],5.207)&&near(path.base,5.207)&&near(path.height,5.207)&&
        String(path.cell)==='56,58'&&String(path.corners)==='520,521,516,516'&&near(path.fractions[0],.9)&&near(path.fractions[1],.05)&&path.code===4&&r.base.H===null&&r.same,
        {feet:r.feet,cell:path.cell,corners:path.corners,fractions:path.fractions,base:path.base,code:path.code,snapshot:r.same})
      // Main's follow camera changed after the spec measured this.
      check('1 path camera',[62.315845,8.250054,58.703238].every((v,i)=>near(r.eye[i],v)),{eye:r.eye})
      check('1 diagonal',centre.limits.every(v=>near(v,5.185)),centre.limits)
      check('1 residency',r.stats.pages===25&&r.stats.tiles===15,{pages:r.stats.pages,tiles:r.stats.tiles})
      check('1 streamed bytes',!r.committed.wrong.length&&!r.previews.wrong.length&&r.previews.checked===141,{committed:r.committed,previews:r.previews})
    }
    if(cases.has(2)){
      const shots=async()=>{
        const list=[]
        for(const [name,pose] of pair)list.push((await page.evaluate(visit,{name,pose})).frame)
        return list
      }
      const before=await shots()
      const r=await page.evaluate(async()=>{
        const q=walk.terrainQA,revision=q.info().revision,sound={units:'metre',vertical:'CGVD2013',horizontal:'NAD83(CSRS) UTM 17N'}
        const refused=f=>{try{return 'accepted '+JSON.stringify(q.preview(f))}catch(e){return e.message}}
        const window=await q.sourceWindow('Path'),doon=await q.sourceWindow('Doon'),row=[329,null,331]
        const release=await q.survey(['0_0']),survey=q.sample(57.8,58.1,'survey')
        release()
        return {window,doon:q.preview({observation:{...sound,H:doon.observations[0].H}}).cm,hole:q.preview({row}),wall:q.preview({row,walls:[[.5,-1,.5,1]]}),survey,
          refused:[{...sound,units:'unknown',H:335},{...sound,vertical:'CGVD28',H:335},{...sound,H:NaN},{...sound,H:2.31},{...sound,H:657.68}].map(observation=>refused({observation})),
          revision:[revision,q.info().revision],stats:q.stats()}
      })
      const after=await shots(),seen=r.window.observations
      check('2 three dated readings',[334.998138,336.580265,335.020987].every((v,i)=>near(seen[i].H,v))&&new Set(seen.map(v=>v.source)).size===3,seen.map(v=>[v.source,v.years,v.H]))
      check('2 quantised once',r.doon===-5465,r.doon)
      check('2 gap rule',r.hole.H===330&&r.hole.status==='inferred'&&r.wall.status==='unavailable',[r.hole,r.wall])
      check('2 refusals',r.refused.every(v=>!v.startsWith('accepted')),r.refused)
      check('2 nothing published',r.revision[0]===r.revision[1]&&r.stats.surveys===0&&String(before)===String(after),{before,after,survey:[r.survey.H,r.survey.sources]})
      // The fault controls themselves: a held page, the 45 second limit, a
      // rejection, and the scene that survives them.
      const fault=await page.evaluate(async()=>{
        const q=walk.terrainQA,s=walk.streaming,key='3_-2',rows={},go=()=>s.prepare({x:405.7,z:-320.32})
        const outcome=async act=>{
          const held=q.hold(key),ticket=go(),end=ticket.staged.then(()=>'staged',e=>e.name==='AbortError'?'cancelled':String(e).includes('45 seconds')?'timeout':String(e).includes('Injected')?'rejected':String(e))
          await held
          const clock=act(ticket)
          const result=await end
          ticket.cancel()
          return clock===undefined?result:[clock,result]
        }
        rows.cancel=await outcome(t=>t.cancel())
        rows.reject=await outcome(()=>q.reject())
        rows.timeout=await outcome(()=>[q.advanceRequestClock(44.999).pending,q.advanceRequestClock(.001).pending])
        rows.release=await outcome(()=>{q.release()})
        await q.settled()
        rows.feet=walk.info().y;rows.pages=q.stats().pages;rows.held=q.stats().held
        return rows
      })
      check('2 fault controls',fault.cancel==='cancelled'&&fault.reject==='rejected'&&String(fault.timeout)==='true,false,timeout'&&fault.release==='staged'&&near(fault.feet,5.207)&&fault.pages===25&&!fault.held,fault)
    }
  }
  async function disposal(page){
    const r=await page.evaluate(async()=>{
      const release=await walk.terrainQA.survey(['0_0','-1_0']),service=walk.terrainQA,during=service.stats()
      walk.things.stop()
      const after=service.stats()
      release()
      return {during:{surveys:during.surveys,bytes:during.bytes,subscribers:during.subscribers},after:{surveys:after.surveys,bytes:after.bytes,waiting:after.waiting,subscribers:after.subscribers,pages:after.pages},control:walk.terrainQA===undefined}
    })
    check('11 nothing kept after stop',r.during.surveys===2&&Object.values(r.after).every(v=>v===0)&&r.control,r)
  }
}
await offline()
if(!o.offline){
  const {withViewBuild}=await import('../../build.mjs'),{prime,settle}=await import('../../../src/things/capture-harness/browser.mjs'),{chromium}=await import('playwright-core')
  let server
  // Nothing in a page can be trusted to time out.
  const limit=setTimeout(()=>{console.error('Time limit');report.failures.push('time limit');save();server?.kill('SIGKILL');process.exit(124)},Number(o.minutes)*60000)
  const run=async root=>{
    report.root=root
    server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']})
    try{
      const url=(await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server stopped')})]))[0].toString().match(/http:.+\//)[0]
      await online(url,chromium,prime,settle)
    }finally{if(server.exitCode===null){server.kill('SIGTERM');await once(server,'exit')}}
  }
  try{await (o.root?run(realpathSync(o.root)):withViewBuild(out,run,{compressed:true}))}
  catch(e){report.failures.push(String(e.stack));console.error(e)}
  clearTimeout(limit)
}
function save(){writeFileSync(join(out,'report.json'),JSON.stringify(report,null,1)+'\n')}
save()
console.log(report.failures.length?'FAILED '+report.failures.join(' | '):'All requested checks passed')
process.exitCode=report.failures.length?1:0

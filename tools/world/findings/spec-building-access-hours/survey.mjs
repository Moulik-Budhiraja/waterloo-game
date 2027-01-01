// Run from source with Node 24. Pass a fresh directory outside source for images.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {load} from '../../wishlist.mjs'
import campus from '../../../../public/assets/campus.json' with {type:'json'}
import {athletics} from '../../../../src/life-desk.ts'
import {unionWorld} from '../../../../src/union-plan.ts'
import {parse} from '../../../things/building-classification/pages.mjs'

const count=rows=>[rows.length,rows.filter(b=>b.entries?.length).length,rows.reduce((n,b)=>n+(b.entries?.length||0),0)]
const {blocks}=campus
console.log(campus.date,count(blocks),load().filter(w=>w.deps.includes('building-access-hours')).map(w=>w.id))
for(const k of ['university','college','dormitory','office','apartments'])console.log(k,count(blocks.filter(b=>b.kind===k)))
for(const ref of ['TC','UTD','SLC','ECH'])console.log(ref,count(blocks.filter(b=>b.ref===ref)))
const rootPath='public/assets/things/building-classification/placements/footprints/'
const read=file=>parse(readFileSync(file,'utf8'))
const cells=read(rootPath+'manifest.json').cells.flatMap(c=>read(rootPath+c.file).rows)
const sites=[...new Map(cells.map(r=>[r.id,r])).values()]
console.log('rows, unique',cells.length,sites.length)
for(const city of [...new Set(sites.map(r=>r.city))]){
  const local=sites.filter(r=>r.city===city)
  console.log(city,local.length,Object.fromEntries(Object.entries(Object.groupBy(local,r=>r.attributes.type)).map(([k,v])=>[k,v.length])))
}
if(process.argv[3]){
  const {rows}=read(process.argv[3])
  const lobby=rows.filter(r=>r.role==='lobby')
  console.log('lobby leaves, fixed, buildings',lobby.length,lobby.filter(r=>r.mode==='fixed').length,new Set(lobby.map(r=>JSON.parse(r.key)[2])).size)
  console.log('unmatched',rows.filter(r=>r.status==='missing').map(r=>r.key))
}
if(!process.argv[2]||process.argv[2]==='--counts')process.exit(0)
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
const cwd=realpathSync('.')
assert(realpathSync(out)!==cwd&&!realpathSync(out).startsWith(cwd+sep))
const desk=(x,z,y)=>{const [u,v]=unionWorld(...athletics(x,z));return [u,y,v]}
const [x,,z]=desk(-2.563,4.855,0)
const poses=[
 ['tc',130348900,[75.47357,122.01002,2.042412,.17],[84,10.49,117.8],[74.69,6.69,122.41],[1259,1260]],
 ['utd',43250608,[-361.79954,271.54973,.428732,.17],[-360.10341,12.3,275.26047],[-362.182,10.786,270.713],[1199,1200]],
 ['lobby',202840540,[596.398,-389.683,2.032087,.04],[603.03,blocks.find(b=>b.id===202840540).base+5,-393.87],[592.281,blocks.find(b=>b.id===202840540).base+1.2, -388.53],[780]],
 ['gate',43250627,[x,z,1.32,.51],desk(-3.63,2.44,7.15),desk(-2.358,5.429,6.04),[780]]
]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const start=Date.parse('2026-10-06T04:00:00Z')
  await page.clock.setFixedTime(new Date(start+780*60000))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:start+780*60000,report:null}}))
  await page.addInitScript(()=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
  })
  await page.goto(url)
  await page.waitForFunction(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0
  },null,{timeout:90000})
  for(const [label,id,pose,eye,look,minutes] of poses)for(const minute of minutes){
    const name=label+minute
    console.log(name,JSON.stringify({pose,eye,look}))
    const {normal,wide,...row}=await page.evaluate(async({id,pose,eye,look,minute,start,label})=>{
      const w=walk
      w.freeze();w.clockQA.pin(start+minute*60000,'Clear');w.waterloo.set({sky:'Clear',minute})
      w.chase.distance=2.7
      if(!await w.go(...pose))throw Error('Travel failed')
      await w.rooms.active?.ready
      w.chase.place(pose[2],pose[3]);w.update(0,true)
      if(label==='gate'){
        // Keep the body heading on approach. The old camera misses the pad.
        for(let i=0;i<12;i++)w.update(1/120)
        w.chase.place(1.6976,.956)
        w.update(0,true)
        for(let i=0;i<12;i++)w.update(1/120)
      }else for(let i=0;i<12;i++)w.update(1/120)
      const c=w.chase.camera,copy=c.clone()
      const shot=()=>{w.render();return w.renderer.domElement.toDataURL('image/jpeg',.9)}
      const normal=shot(),stats=w.info()
      const model=w.arch.live.get(w.plan.layouts.find(l=>l.b.id===id))
      try{
        c.position.set(...eye);c.lookAt(...look);c.updateMatrixWorld(true)
        const wide=shot(),{calls,triangles,textures}=w.info()
        return {stats,normal,wide,calls,triangles,textures,sky:w.waterloo.value.sky,minute:w.waterloo.value.minute,
          level:w.rooms.active?.level,near:model?.near,panels:model?.panels.map(p=>p.open),aim:w.controls.arbitration.service.current().interact?.verb}
      }finally{c.copy(copy);c.updateMatrixWorld(true)}
    },{id,pose,eye,look,minute,start,label})
    for(const [suffix,shot] of [['',normal],['-wide',wide]])writeFileSync(resolve(out,name+suffix+'.jpg'),Buffer.from(shot.split(',')[1],'base64'),{flag:'wx'})
    console.log(name,JSON.stringify(row))
    assert.equal(row.minute,minute);assert.equal(row.sky,'Clear')
    assert.ok(row.near&&!row.stats.blocked&&!row.stats.wet&&Math.hypot(row.stats.x-pose[0],row.stats.z-pose[1])<.001)
    if(label==='gate'){
      assert.equal(row.level,1)
      assert.equal(row.aim,'Tap card')
      await page.keyboard.down('e')
      await page.evaluate(()=>{for(let i=0;i<6;i++)walk.update(1/120)})
      await page.keyboard.up('e')
      const receipt=await page.evaluate(()=>{
        for(let i=0;i<36;i++)walk.update(1/120)
        const p=walk.doorQA.pose()
        for(let i=0;i<42;i++)walk.update(1/120)
        return {reader:p.reader,grants:p.owners.grants,q:walk.doorQA.pose().leaves.map(l=>l.q)}
      })
      console.log('tap',receipt)
      assert.ok(receipt.reader?.fit&&receipt.grants===1)
      assert.deepEqual(receipt.q,[1,0])
    }
  }
  assert.deepEqual(errors,[])
 }finally{try{await browser?.close()}finally{server.kill()}}
})

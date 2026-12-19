// From source: node tools/world/findings/spec-building-occupancy-registry/audit.mjs ../proof
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {load} from '../../wishlist.mjs'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
const data=id=>JSON.parse(readFileSync('public/assets/'+id+'.json','utf8'))
const {blocks,shops,date}=data('campus'),{people,households,fleet}=data('population')
const group=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const entries=blocks.flatMap(({entries,id,name})=>(entries??[]).map(([x,z])=>({id,name,x,z,d:Math.hypot(x-508.17,z+601.53)}))).sort((a,b)=>a.d-b.d).slice(0,3)
const rows=[]
const counts={date,blocks:blocks.length,distinct:new Set(blocks.map(b=>b.id)).size,shops:shops.length,unmatched:shops.filter(s=>!blocks.some(b=>b.id===s.id)).length,entries,
 people:people.length,work:group(people,p=>p.work),households:households.length,tenure:group(households,h=>h.tenure),sizes:group(households,h=>h.members.length),mapped:households.filter(h=>h.home!=null).map(h=>[h.id,h.home]),fleet:fleet.length,parking:group(fleet,v=>v.parked)}
const targets=[]
for(const [city,n,p,rates,weights] of [['Kitchener',99812,254145,[597,143,267,97],[32450,16065,15030]],['Waterloo',47040,118390,[613,200,260,85],[15710,7560,7505]]]){
 const [owners,condos,one,many]=rates.map(x=>Math.round(x*n/1000))
 const rem=n-one-many, raw=weights.map(x=>rem*x/weights.reduce((a,b)=>a+b)), mid=raw.map(Math.floor)
 const order=[0,1,2].sort((a,b)=>(raw[b]-mid[b])-(raw[a]-mid[a])||a-b)
 for(let i=0,left=rem-mid.reduce((a,b)=>a+b);i<left;i++)mid[order[i]]++
 const six=p-one-mid.reduce((s,x,i)=>s+(i+2)*x,0)-5*many
 const sizes=[one,...mid,many-six,six]
 assert.equal(sizes.reduce((s,x,i)=>s+(i+1)*x,0),p)
 assert.equal(sizes.reduce((s,x)=>s+x),n)
 targets.push({city,n,p,owners,tenants:n-owners,condos,one,many,rem,raw,sizes})
}
const consumers=load().filter(i=>i.deps.includes('building-occupancy-registry')).map(i=>i.id).sort()
console.log(counts,targets)
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
   env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  page.on('pageerror',console.error)
  const instant=new Date('2026-09-17T21:03:00Z')
  await page.clock.setFixedTime(instant)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+instant,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(()=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
    const watcher=new MutationObserver(()=>{
      if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
    })
    watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  for(const stage of ['before','reload']){
   if(stage==='before')await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
   else await page.reload()
   await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
   await page.evaluate(async()=>{await walk.go(461.62,-688.55,-.32,.17);walk.chase.distance=2.7;walk.chase.place(-.32,.17);walk.update(0,true)})
   for(const wide of [false,true]){
    const row=await page.evaluate(wide=>{
     const c=walk.chase.camera
     if(wide){c.position.set(459,15.22875,-685);c.lookAt(462.8,12.42875,-689.15);c.fov=72;c.updateProjectionMatrix();c.updateMatrixWorld(true)}
     walk.render()
     const {x,y,z,inside,blocked,wet,calls,triangles,textures}=walk.info()
     const stats={x,y,z,inside,blocked,wet,calls,triangles,textures,minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),nora:walk.homes.actors[2].group.position.toArray(),offer:walk.homes.offer(),phase:walk.homes.s.phase,elapsed:walk.p.elapsed}
     if(wide){
      const list=walk.homes.town.people,byId=new Map(list.map(p=>[p.id,p.household]))
      const batches=[]
      for(let b=0;b<=5;b++){
       const t=performance.now()
       let sum=0
       for(let j=0;j<100000;j++){const p=list[j%list.length];if(byId.get(p.id)===p.household)sum++}
       batches.push([performance.now()-t,sum])
      }
      walk.render()
      Object.assign(stats,{batches,after:[walk.info().calls,walk.info().triangles]})
     }
     return stats
    },wide)
    console.log(stage,wide,row)
    rows.push({stage,wide,...row})
    await page.screenshot({path:resolve(out,stage+(wide?'-wide':'')+'.jpg')})
    assert.equal(row.minute,1023)
    assert.equal(row.offer[0],'hello')
    assert.equal(row.blocked,false)
   }
  }
  writeFileSync(resolve(out,'baseline.json'),JSON.stringify({counts,targets,consumers,rows},null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})

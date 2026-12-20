// From source, give the probe a new sibling directory for its evidence.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname,resolve,join} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {load} from '../../wishlist.mjs'
import {random} from '../../../../src/geo.ts'
import {seed} from '../../../../src/things/resident-model/index.ts'
import {dailyDraw} from '../../../../src/things/temperature-and-comfort/resident.ts'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
const asset=name=>JSON.parse(readFileSync('public/assets/'+name+'.json'))
const {people,households}=asset('population')
const counts=(rows,fn)=>Object.fromEntries(Object.entries(Object.groupBy(rows,fn)).map(([k,v])=>[k,v.length]))
const students=people.filter(p=>p.duty==='student').map(p=>p.id)
const readers=load().filter(x=>x.deps.includes('wardrobe-generator')).map(x=>x.id)
const have=id=>existsSync('src/things/'+id+'/thing.ts')
const date='2026-03-17',instant=Date.parse(date+'T09:00-04:00')
// Spec arithmetic on the unmodified town only, never observed ownership.
const bands=new Map(households.map(h=>[h.id,h.incomeBand]))
const extras=people.reduce((total,p)=>total+Math.floor(bands.get(p.household)/2),0)
const winter=id=>random(seed(JSON.stringify([1,1,id,'winter'])))()<.8
const projection={extras,parkas:people.filter(p=>winter(p.id)).length,studentParkas:students.filter(winter).length}
const catalogue={projection,people:people.length,households:households.length,ages:counts(people,p=>p.age<2?'infant':p.age<13?'child':p.age<18?'teen':p.age<65?'adult':'older'),
  bands:counts(households,h=>h.incomeBand),duties:counts(people,p=>p.duty),shifts:people.filter(p=>p.shift).length,
  outfits:counts(people,p=>p.appearance.outfit),palettes:new Set(people.map(p=>p.appearance.palette)).size,
  tiles:new Set(asset('campus').tiles).size,readers,missing:[...readers,'population-synthesis','clothing-layer-system',
    'daily-routine-planner','change-clothes','off-screen-resident-simulation','temperature-and-comfort'].filter(id=>!have(id)),
  eligible:students.filter(id=>dailyDraw(id,date)<.05)}
console.log(JSON.stringify(catalogue))
writeFileSync(join(out,'town.json'),JSON.stringify(catalogue,null,2))

const cases=[['march',8,50,[0,0]],['rain',8,50,[0,0]],['coat',-10,50,[0,0]],['wind',-10,50,[3,4]],['heat',26.6,55.5,[0,0]]]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{errors.push(String(e));console.error(e.message)})
    await page.clock.setFixedTime(instant)
    await page.route('**/conditions',r=>r.fulfill({json:{clock:instant,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(()=>{
      let seed=17
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0
    },null,{timeout:120000})
    await page.evaluate(async instant=>{
      walk.controls.clear()
      await document.fonts.ready
      walk.clockQA.live()
      walk.weatherQA.bind({'*':{1:.99,2:.2}})
      walk.clockQA.pin(instant,undefined)
      walk.comfortQA.setDraw(.5)
      await walk.residents.service.loadIdentity('p0003')
    },instant)
    async function place([name,celsius,humidityPct,wind],away=false){
      await page.evaluate(async({name,celsius,humidityPct,wind,away,instant})=>{
        walk.clockQA.pin(instant,name==='rain'?'Rain':'Clear')
        walk.environmentQA.replacePins('wardrobe',{celsius,humidityPct,wind,sky:name==='rain'?'Rain':'Clear',
          cloud:name==='rain'?1:0,storm:false,...(name==='rain'?{}:{precipitation:'none',rateMmH:0})})
        const [x,z,yaw,pitch]=away?[57.8,58.1,1.438,.084]:[165.0124,-371.311,1.4,.16]
        walk.controls.clear()
        if(!await walk.go(x,z,yaw,pitch))throw Error('Travel failed')
        await walk.terrain.loadStart(x,z,410)
        await walk.streaming.drain()
        while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
        walk.update(0,true)
      },{name,celsius,humidityPct,wind,away,instant})
    }
    const positions=[]
    for(const scenario of cases){
      const name=scenario[0]
      await place(scenario)
      if(name==='march'){
        const coverage=await page.evaluate(keys=>{
          const env=walk.environmentQA,comfort=walk.comfortQA,revision=env.current().revision
          const rows=[...keys,...keys.toReversed()].map(key=>{
            const [x,z]=key.split('_').map(n=>256*Number(n)+128)
            const sample=env.at({x,y:0,z,enclosure:{exposure:'open'}})
            const d=comfort.resident(sample,true,.049)
            if(sample.revision!==revision||!d.shorts||d.target!=='jacket')throw Error('Unexpected sample at '+key)
            return [key,sample.celsius,d.apparent]
          })
          return [rows.slice(0,keys.length),rows.slice(keys.length).reverse()]
        },asset('campus').tiles.sort())
        assert.equal(coverage[0].length,catalogue.tiles)
        assert.deepEqual(coverage[0],coverage[1])
        console.log('matched tile queries',2*coverage[0].length)
      }
      for(const wide of [false,true]){
        const key=name+(wide?'-wide':'-follow')
        const {png,...row}=await page.evaluate(({wide,students,date,time})=>{
          const {environmentQA:env,comfortQA:comfort}=walk,cam=walk.chase.camera,old=cam.clone()
          if(wide){cam.position.set(169.0124,13.002,-366.311);cam.rotation.set(-.47,.59,0,'YXZ');cam.updateMatrixWorld(true)}
          walk.render()
          const info=walk.info(),gl=walk.renderer.getContext(),png=gl.canvas.toDataURL('image/png')
          const p={x:165.0124,y:6.371245,z:-371.311},b={x:160.98249,y:6.395088,z:-378.7517}
          const sample=env.at(p),roof=env.at(b)
          const choose=(draw,s=sample)=>comfort.resident(s,true,draw)
          const times=[]
          let sum=0
          if(time){
            for(let k=0;k<35;k++){
              const start=performance.now()
              for(let i=0;i<10000;i++)sum+=choose(.049).apparent
              if(k>=5)times.push(performance.now()-start)
            }
            times.sort((a,b)=>a-b)
          }
          const camera=[...cam.position.toArray(),cam.fov]
          cam.copy(old);cam.updateMatrixWorld(true)
          return {info,camera,png,sample,roof,choices:[choose(.049),choose(.05),choose(.049,roof)],
            eligible:students.filter(residentId=>choose({residentId,serviceDate:date}).shorts),
            resident:walk.residents.service.get('p0003')?.appearance,failures:env.trace().failures,
            median:times[14],p95:times[28],sum,error:gl.getError()}
        },{wide,students,date,time:name==='march'})
        writeFileSync(join(out,key+'.png'),Buffer.from(png.split(',')[1],'base64'))
        writeFileSync(join(out,key+'.json'),JSON.stringify(row,null,2))
        const {info,sample,roof,choices}=row
        console.log(key,info.x,info.y,info.z,info.calls,info.triangles,info.textures,row.camera,
          sample.exposure,sample.rateMmH,roof.exposure,roof.rateMmH,choices[0].target,choices[0].apparent,
          row.eligible.length,row.median,row.p95,row.sum)
        assert(!info.blocked&&!info.inside&&!info.wet&&!row.error&&row.resident)
        assert.deepEqual(row.failures,[])
        assert.equal(sample.instant,instant)
        assert.equal(sample.exposure,'open')
        assert.equal(roof.exposure,'covered')
        assert.equal(roof.rateMmH,0)
        assert.equal(sample.rateMmH>0,name==='rain')
        assert.equal(choices[0].target,({march:'jacket',rain:'jacket',coat:'coat',wind:'parka',heat:'summer'})[name])
        assert.equal(choices[0].shorts,name==='march'||name==='rain')
        assert.equal(choices[1].shorts,false)
        if(name==='march'){
          assert.equal(row.sum,2800000)
          assert.deepEqual(row.eligible,catalogue.eligible)
        }
      }
    }
    for(const [index,hold,away] of [[0,30,false],[1,30,false],[0,15,false],[0,30,true],[0,30,false]]){
      await place(cases[index],away)
      await page.keyboard.down('w')
      const steps=n=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60)},n)
      await steps(hold)
      await page.keyboard.up('w')
      await steps(60-hold)
      const pos=await page.evaluate(()=>{walk.render();return walk.info()})
      assert(!pos.blocked)
      positions.push({scenario:cases[index][0],hold,away,pos})
      console.log('walk',cases[index][0],hold,away,pos.x,pos.y,pos.z,pos.blocked)
    }
    writeFileSync(join(out,'movement.json'),JSON.stringify(positions,null,2))
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{
      if(server.exitCode===null&&server.signalCode===null){
        const ended=once(server,'exit')
        server.kill('SIGTERM')
        await ended
      }
    }
  }
})

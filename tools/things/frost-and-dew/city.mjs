// Run from source with a fresh output path outside the checkout and cold or warm.
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../src/things/capture-harness/browser.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {plaza} from '../../../src/plaza.ts'
import {couttsWorld} from '../../../src/coutts-plan.ts'
import {byAlias,idOf} from '../../../src/things/vehicle-framework/parking.ts'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const folder=resolve(process.argv[2]),season=process.argv[3]
assert(!folder.startsWith(process.cwd()+sep)&&folder!==process.cwd())
assert(['cold','warm'].includes(season))
mkdirSync(folder)
const key=idOf(byAlias.get('257.45/-246.19/1'))
const rails=[26.2,22.11].map(v=>couttsWorld(-2,v))
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' != '+b)
async function pixels(png){
  const canvas=createCanvas(960,540),ctx=canvas.getContext('2d')
  ctx.drawImage(await loadImage(png),0,0)
  return ctx.getImageData(0,0,960,540).data
}
async function delta(a,b){
  const first=await pixels(a),next=await pixels(b)
  let max=0,changed=0
  for(let i=0;i<first.length;i++)if(i%4!==3){
    const d=Math.abs(first[i]-next[i])
    if(d)changed++
    max=Math.max(max,d)
  }
  return {max,changed}
}
// Read the chase canvas in the same task as lens.draw, before UI composition.
const rawDraw=draw.toString().replace('!control&&view.at?', '!control?')
const cold=season==='cold'
const c=select('design/specs/capture-harness.md','quad')
Object.assign(c,{when:cold?'2026-10-06T07:45:00-04:00':'2026-07-08T06:15:00-04:00',
  ticks:1,inputs:[],stills:[0],level:'ground'})
const rigs=[
  ['Q',c.pose,[46.24,11.4864,53.16],[0,.5]],
  ['S',[118.71043,-10.39955,2.02994,.11],[123.10296,9,-12.57112],[2.02994,.51]],
  ['V',[255.994428,-245.41275,-1.08041905,.18],[250,14,-241],[-.95,.56]]
]
await withViewBuild(folder,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    page.on('console',m=>{
      if(m.type()==='error'||m.text().includes('frost-and-dew')||m.text().includes('surface-weather-layer')){
        console.error(m.text().slice(0,3000));errors.push(m.text())
      }
    })
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:100000})
    const sites=process.argv[4]??(cold?'QSV':'Q')
    for(const id of sites){
      const [,pose,at,angles]=rigs.find(r=>r[0]===id)
      const views=[c.cameras[0],{id:'wide',type:'fixed',at,angles}]
      if(id==='V')views.push({id:'high',type:'fixed',at:[257,127,-230],angles:[0,1.44]})
      if(id==='V')views.push({id:'front',type:'fixed',at:[255.565,9.6,-249.718],angles:[-2.65122,.23]})
      if(id==='Q')views.push({id:'tips',type:'fixed',at:[49,6.35,42.5],angles:[0,.42]})
      const start=await page.evaluate(settle,{...c,pose,cameras:views})
      assert.ok(Math.abs(start.y-({Q:5.4864,S:1.57219,V:7.439004})[id])<.01&&start.level==='ground')
      console.log(id,start)
      const frame=await page.evaluate(async({views,cold})=>{
        const env=walk.environmentQA,qa=walk.morningQA
        env.replacePins('morning',{wind:[0,0],celsius:cold?-2:16,humidityPct:100,cloud:0,
          precipitation:'none',rateMmH:0,snowDepthM:0,ice:0,wetness:0})
        qa.reset({E:1,light:1})
        walk.update(0,true)
        await __take.drain();await capture.region();await __take.drain()
        __take.animations(0)
        const seed=__take.seed
        for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
        await __take.drain();await walk.surfaceWeatherQA.ready();await qa.ready()
        __take.seed=seed
        return {seed,views,weather:env.current(),grass:walk.grass.mesh.count,
          people:walk.crowd.selected.map(({id,x,y,z,a,action})=>[id,x,y,z,a,action]),
          traffic:walk.traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])}
      },{views,cold})
      const save=(name,value)=>writeFileSync(join(folder,id+'-'+name+'.json'),JSON.stringify(value,null,2)+'\n')
      save('frame',{start,frame})
      // Count registered triangles, not material or parking memberships.
      const inventory=await page.evaluate(()=>{
        const counts={},unbound=[],stage=walk.gfx.surfaceStage
        const add=(role,n=1)=>{counts[role]=(counts[role]??0)+n}
        walk.scene.traverseVisible(o=>{
          if(!o.isMesh||Array.isArray(o.material))return
          const g=o.geometry,role=stage.role(o.material),instances=o.isInstancedMesh?o.count:1
          if(!instances||!g.attributes.position)return
          const {surface,position}=g.attributes,index=g.index
          const end=Math.min((index??position).count,g.drawRange.start+g.drawRange.count)
          if(role==='grass')add('grass/clumps',instances)
          if(!['built','motor','window','fields'].includes(role))return
          if(!o.material.customProgramCacheKey().includes('morning-2'))unbound.push(o.name||role)
          const bars=o.name.startsWith('Coutts rail')
          const a=o.position.clone(),b=a.clone(),c=a.clone(),normal=a.clone()
          for(let i=g.drawRange.start;i<end;i+=3){
            const ia=index?index.getX(i):i
            const kind=surface?.getX(ia)
            if(role==='fields'){
              if(kind===1)add('terrain/grass',instances)
              continue
            }
            if(role==='built'&&kind!==4&&kind!==28&&!bars)continue
            const v=(p,j)=>p.fromBufferAttribute(position,index?index.getX(j):j)
            v(a,i);v(b,i+1);v(c,i+2)
            normal.crossVectors(b.sub(a),c.sub(a)).normalize()
            if(role==='built'){
              normal.transformDirection(o.matrixWorld)
              const label=bars?'rail':kind===4?'roof':'shingle'
              add(label+(normal.y>.2?'/up':'/excluded'),instances)
            }else{
              const pane=role==='window'||g.attributes._surface?.getX(ia)===2
              const x=a.x+(b.x+c.x)/3,y=a.y+(b.y+c.y)/3,z=a.z+(b.z+c.z)/3
              if(pane)add(z<0&&Math.abs(x)<.86&&-normal.z>Math.max(.02,Math.abs(normal.x))?'glass/front':'glass/excluded',instances)
              else if(g.attributes._surface?.getX(ia)===1&&y>1.34&&Math.abs(x)<.87&&normal.y>.2)add('vehicle/roof',instances)
            }
          }
        })
        return {counts,unbound:[...new Set(unbound)],cars:walk.site.cars.length}
      })
      console.log('resident',inventory)
      save('inventory',inventory)
      const render=async(tag,list=views,compare=false)=>{
        save(tag,await page.evaluate(tag=>walk.morningQA.record(tag),tag))
        for(const view of list){
          const name=id+'-'+tag+'-'+view.id
          let reference,base
          if(compare)for(const warm of ['disabled','full']){
            await page.evaluate(mode=>walk.morningQA.detail(mode),warm)
            await page.evaluate(draw,{view,tick:0,control:true})
          }
          for(const mode of compare?['disabled','full','reduced','auto']:['full']){
            const info=await page.evaluate(mode=>walk.morningQA.detail(mode),mode)
            assert.ok(info.bytes<=16777216)
            const {png,...stats}=await page.evaluate(`(${rawDraw})(${JSON.stringify({view,tick:0})})`)
            const data=png?Buffer.from(png,'base64'):await page.screenshot()
            if(mode==='disabled')base=stats
            else if(base&&!Object.keys(base).every(k=>stats[k]===base[k]))errors.push({name,mode,stats,base})
            if(mode==='full'){
              reference=data
              writeFileSync(join(folder,name+'.png'),data)
              console.log(name,stats,info)
            }else if(reference){
              const diff=await delta(reference,data)
              console.log(name,mode,diff)
              if(diff.max>1)errors.push({mode,diff})
            }
          }
        }
      }
      if(process.argv[5]==='scan'||process.argv[5]==='inventory'&&id==='V'){
        if(!cold)await page.evaluate(()=>{
          const q=walk.morningQA,m=q.log()
          m.rise=Date.parse('2026-10-06T11:26:00Z');m.month=10;m.instant=m.rise+1140000
          m.rows=[{at:m.rise-3600000,input:{...m.rows[0].input,celsius:-2,E:1,light:1}}]
          q.receive(m)
        })
        const glass=await page.evaluate(key=>{
          const q=walk.morningQA,m=q.log()
          m.instant=m.rise-3600000
          q.receive(m);q.bindPart(key,1);q.advance(4500)
          q.clear({key,partRevision:1,owner:'car-washes',serial:1,instant:q.log().instant,
            polygon:[[-.1,-.06],[.1,-.06],[.1,.06],[-.1,.06],[-.1,-.06]]})
          return [0,.101].map(x=>q.glassReadback(key,x,1.39))
        },key)
        console.log('GPU mask and roof',glass)
        save('glass',glass)
        const result=await page.evaluate(()=>walk.morningQA.scan())
        save('scan',result)
        const {pages,staged,...rest}=result.data
        console.log(Object.keys(pages).length,rest,result.definitions)
        assert.equal(Object.keys(pages).length,141)
        for(const k of ['additionalHandles','retained','missed','duplicate'])assert.equal(rest[k],0)
        assert.ok(result.definitions.every(Boolean))
        close(glass[0][0],0);close(glass[1][0],5/6)
        close(glass[0][1],5/6);close(glass[0][2],5/6);close(glass[0][3],17/18)
        await page.evaluate(()=>__take.close())
        continue
      }
      const roofX=(-22.517+21.802)/2
      const hour=async()=>{
        await page.evaluate(({id,key,roofX})=>{
          const q=walk.morningQA
          q.reset(id==='Q'?{}:{E:1,light:'split',roofX})
          if(id==='V')q.bindPart(key,1)
          q.advance(3600)
          if(id==='V')q.movePart(key,{light:1})
        },{id,key,roofX})
      }
      const advance=seconds=>page.evaluate(seconds=>walk.morningQA.advance(seconds),seconds)
      const readings=async(time,expected)=>{
        const values=await page.evaluate(({id,rails,roof})=>{
          const q=walk.morningQA
          const pts=id==='S'?rails:roof
          return pts.map(([x,z])=>[1,0,-1].map(n=>q.sample({x,y:id==='S'?4.6775:13.17,z,
            part:id==='S'?'handrail':'roof',level:'object',owner:id,code:id==='S'?14:4,normal:[1-Math.abs(n),n,0]})))
        },{id,rails,roof:[plaza(roofX+1,-3),plaza(roofX-1,-3)]})
        console.log(id,time,values.map(row=>row.map(r=>r?.frost)))
        save('samples-'+time,values)
        for(const [i,row] of values.entries()){
          close(row[0].frost,expected[i]);close(row[1].frost,0);close(row[2].frost,0)
        }
      }
      await hour()
      if(id!=='Q'){
        await readings(0,[1,1])
        await render('rise')
      }
      await advance(cold?1140:1500)
      if(id!=='Q')await readings(1140,[213/270,251/270])
      await render('actual',views,true)
      if(process.argv[5]==='inventory'&&id==='Q'&&!cold){
        // The same committed terrain with a disposable cold optical history.
        // The camera and the July environment stay frozen.
        await page.evaluate(()=>{
          const q=walk.morningQA,m=q.log()
          m.rise=Date.parse('2026-10-06T11:26:00Z');m.month=10;m.instant=m.rise+1140000
          m.rows=[{at:m.rise-3600000,input:{...m.rows[0].input,celsius:-2,E:1,light:1}}]
          q.receive(m)
        })
        await render('cold-film',views,true)
      }
      if(id==='S'){
        await advance(4260);await readings(5400,[0,2/3]);await render('late')
        await page.evaluate(()=>{const q=walk.morningQA;q.reset({E:1});q.advance(4740)})
        await render('natural')
      }
      if(id==='V'){
        const recovery=await page.evaluate(async key=>{
          const q=walk.morningQA,token=q.fault('delay'),before=q.pane(key,[0,0])
          q.fault('material')
          let failed=false
          try{await q.ready()}catch{failed=true}
          const released=[q.fault('detach'),q.fault('detach')]
          const restored=q.fault('recover')
          const version=await q.ready()
          const stale=q.fault('complete',token)
          await q.ready([],version)
          released.push(q.fault('detach'))
          q.fault('recover');await q.ready()
          return {before,after:q.pane(key,[0,0]),released,restored,stale,failed}
        },key)
        save('recovery',recovery)
        assert.ok(recovery.released.every(r=>r.bytes===0)&&recovery.failed&&!recovery.stale)
        assert.deepEqual(recovery.before,recovery.after)
        let first
        for(const mode of ['full','reduced','auto']){
          const shot=await page.evaluate(mode=>{walk.morningQA.detail(mode);return walk.morningQA.flight()},mode)
          const raw=Buffer.from(shot,'base64')
          if(!first){first=raw;writeFileSync(join(folder,'flight.png'),first)}
          else{
            const diff=await delta(first,raw)
            console.log('flight',mode,diff)
            if(diff.max>1)errors.push({mode,diff})
          }
        }
        await hour();await advance(900)
        const cut=await page.evaluate(key=>{
          const q=walk.morningQA,instant=q.log().instant
          const req={key,partRevision:1,owner:'car-washes',serial:1,instant,polygon:[[-.1,-.06],[.1,-.06],[.1,.06],[-.1,.06],[-.1,-.06]]}
          let count=0
          const off=q.subscribe('capture',()=>count++)
          const a=q.clear(req),b=q.clear(req)
          off();off()
          return {a,b,count,inside:q.pane(key,[0,0]),outside:q.pane(key,[.101,0])}
        },key)
        assert.deepEqual(cut.a,cut.b);assert.equal(cut.count,1)
        close(cut.inside.frost,0);close(cut.outside.frost,5/6)
        save('receipt',cut)
        await render('clear',views.filter(v=>v.id!=='high'),true)
        const replay=await page.evaluate(key=>{
          const q=walk.morningQA,s=q.log()
          q.movePart(key,{x:s.parts.panes[0].poses.at(-1).x+10,light:0})
          q.receive(q.log());q.advance(900)
          const moved=q.pane(key,[.101,0]),inside=q.pane(key,[0,0])
          q.receive(s);q.advance(900)
          const parked=q.pane(key,[.101,0])
          q.advance(1);q.detach(key)
          const missing=q.pane(key,[0,0])
          q.advance(1);q.bindPart(key,2);q.advance(1)
          let rejected=false,duplicate=false
          try{q.clear({...s.parts.cuts[0],serial:2,instant:q.log().instant})}catch{rejected=true}
          try{q.duplicate()}catch{duplicate=true}
          return {moved,inside,parked,missing,rejected,duplicate,newPane:q.pane(key,[0,0])}
        },key)
        console.log('replay',replay)
        save('replay',replay)
        close(replay.moved.frost,7/9);close(replay.inside.frost,0);close(replay.parked.frost,2/3)
        assert.equal(replay.missing,null);close(replay.newPane.frost,0)
        assert.ok(replay.rejected&&replay.duplicate)
      }
      await page.evaluate(()=>{__take.close();walk.morningQA.stop()})
    }
    await page.evaluate(()=>capture.dispose())
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})

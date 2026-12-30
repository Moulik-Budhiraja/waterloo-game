import {writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {crowns} from './crowns.mjs'
import {boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'

const {tiles,blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const near=(v,n,t=.0001)=>assert(Math.abs(v-n)<=t,v+' != '+n)
const manifest=[...new Set(tiles)].map(k=>k.split('_').map(n=>256*Number(n)+128)).concat([[4207.84,2222.2]])
const modes=['full','automatic','constrained','flight']

function checkDrops(){
  const {windQA:qa,atmosphere:{drops},chase:{camera}}=walk
  if(!drops.visible)throw Error('No falling particles')
  const {seeds,fallingWind:v}=drops.geometry.attributes
  const {time,snowpack}=drops.material.uniforms
  const t=time.value,snow=snowpack.value>0,rate=snow?.415:.234,n=seeds.count
  const pts=new Float64Array(n*3),out=new Float64Array(n*2)
  const wrap=(x,c,a,b)=>x-b*Math.floor((x-c+a)/b)
  const eye=camera.position
  for(let i=0;i<n;i++){
    const id=seeds.getW(i),y=seeds.getY(i),fall=snow?-.64-id*1.03:-11-id*4
    pts[i*3]=wrap(seeds.getX(i)*43+v.getX(i)+(snow?.57*Math.sin(t*1.38+100*id):0),eye.x,21.5,43)
    pts[i*3+1]=wrap(y*23+t*fall,eye.y,8,23)
    pts[i*3+2]=wrap(seeds.getZ(i)*43+v.getY(i)+(snow?.57*Math.cos(t*.97+50*y):0),eye.z,21.5,43)
  }
  qa.batch(pts,out)
  let max=0,low=Infinity,high=-Infinity
  for(let i=0;i<n;i++){
    max=Math.max(max,Math.abs(out[i*2]*rate-v.getZ(i)),Math.abs(out[i*2+1]*rate-v.getW(i)))
    low=Math.min(low,v.getZ(i));high=Math.max(high,v.getZ(i))
  }
  return {n,max,low,high,rate,t,first:[v.getX(0),v.getY(0),v.getZ(0),v.getW(0)]}
}
function measureView({mode,id,reset}){
  const qa=walk.windQA
  qa.forceDetail(mode)
  const render=walk.render
  window.originalDraw=render
  walk.render=function(){
    render.call(walk)
    const gl=walk.renderer.getContext()
    if(gl.drawingBufferWidth!==960||gl.drawingBufferHeight!==540)throw Error('Unexpected buffer size')
    const pixels=new Uint8Array(960*540*4)
    gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    if(gl.getError())throw Error('WebGL readback')
    const refs=window.windFrames??={}
    if(reset)refs[id]=pixels
    let delta=0,total=0
    if(refs[id])for(let i=0;i<pixels.length;i++)if(i%4!==3){
      delta=Math.max(delta,Math.abs(pixels[i]-refs[id][i]))
      total+=pixels[i]
    }
    window.windDelta={delta,total}
  }
}
async function views(page,c,name,ms,out,detail){
  const metrics=[]
  let baseline
  for(const list of [c.cameras,c.cameras.slice().reverse()]){
    const state=await page.evaluate(boundary,{views:list,tick:0})
    const snapshot=state.observations['wind-field']
    const {detail:ignored,...unchanged}=snapshot
    assert.equal(state.player.activity,'idle')
    assert.deepEqual(state.held,[])
    assert.deepEqual(unchanged.failures,[])
    baseline??={unchanged,actors:state.actors,player:state.player,events:state.events.length}
    assert.deepEqual({unchanged,actors:state.actors,player:state.player,events:state.events.length},baseline)
    for(const view of list){
      const first=list===c.cameras,log=[]
      for(const mode of (detail&&first?modes:['full'])){
        const save=first&&mode==='full'&&(ms===500||name==='gap'&&ms===0)
        await page.evaluate(measureView,{mode,id:view.id,reset:first&&mode==='full'})
        const {png,calls,triangles}=await page.evaluate(draw,{view,tick:0,control:!save})
        const {delta,total}=await page.evaluate(()=>{walk.render=originalDraw;return windDelta})
        assert(total>1000000)
        assert(delta<=1,'pixel difference '+delta)
        if(log.length)assert.deepEqual([calls,triangles],[log[0].calls,log[0].triangles])
        log.push({mode,calls,triangles,delta,total})
        if(save){
          const path=join(out,name+'-'+ms+'-'+view.id+'.jpg')
          if(png){
            const canvas=createCanvas(960,540)
            canvas.getContext('2d').drawImage(await loadImage(Buffer.from(png,'base64')),0,0)
            writeFileSync(path,canvas.toBuffer('image/jpeg',96))
          }else await page.screenshot({path,quality:96})
        }
      }
      metrics.push([view.id,log])
      await page.evaluate(()=>walk.windQA.forceDetail('automatic'))
      const {detail:modeAfter,...after}=await page.evaluate(()=>walk.windQA.trace())
      assert.deepEqual(after,unchanged)
    }
  }
  return {...baseline,metrics}
}

async function stream(page,ms){
  return page.evaluate(async ({manifest,ms})=>{
    const {windQA:q,p,streaming}=walk
    const read=([x,z])=>q.sample({x,y:100,z,enclosure:{exposure:'open'}})
    const before=manifest.map(read)
    const here={x:p.x,y:p.y+1,z:p.z}
    const state=q.sample(here)
    const triples=manifest.flatMap(([x,z])=>[x,100,z]).concat(here.x,here.y,here.z)
    const fresh=()=>q.batch(triples,new Float64Array(triples.length/3*2))
    const batch=fresh()
    function compare(){
      if(fresh().some((value,i)=>value!==batch[i]))throw Error('Uncached field changed while streaming')
    }
    compare()
    const destination={x:1219.8,z:505.07}
    // Mirror capture.boundary's seed isolation for this additional
    // detached observer. Its GPU resources allocate Three UUIDs.
    const seed=__take.seed
    const ticket=streaming.prepare(destination)
    ticket.cancel()
    await ticket.ready.catch(e=>{if(e.name!=='AbortError')throw e})
    const observer=await capture.observer(destination)
    try{
      compare()
      await observer.move({x:p.x,z:p.z})
      compare()
      await observer.move(destination)
      compare()
      if(JSON.stringify(q.sample(here))!==JSON.stringify(state))throw Error('Observer changed local air')
    }finally{observer.stop();__take.seed=seed}
    compare()
    const after=manifest.slice().reverse().map(read).reverse()
    if(JSON.stringify(before)!==JSON.stringify(after)||after.some(s=>!Number.isFinite(s.speed)||s.speed>25))
      throw Error('Manifest mismatch')
    const outside=q.sample({x:4207.84,y:100,z:2222.2})
    if(!outside.unknown||!outside.inferred)throw Error('Unresolved off-map exposure')
    return {ms,count:before.length,instant:state.instant,here:state.exposure,slots:q.trace().resources.registrations}
  },{manifest,ms})
}

export async function coverage(page,c,name,t,out){
  const profile=[],wind=c.fixtures['wind-field']
  const gap=name==='gap'||name==='lee'||name==='passage'
  const wet=!!['Snow','Rain'].includes(c.sky)
  let frozen,sweep
  for(const ms of [0,500,2200]){
    await page.evaluate(t=>walk.windQA.stepTo(t),t+ms)
    const streaming=['passage','flakes'].includes(name)?await stream(page,ms):undefined
    const drops=wet?await page.evaluate(checkDrops):undefined
    const {unchanged:s,actors,player,metrics}=await views(page,c,name,ms,out,['sweepLawn','sweepFlags','passage','flakes'].includes(name))
    frozen??={actors,player}
    assert.deepEqual({actors,player},frozen)
    assert.equal(s.resources.blocks,blocks.length)
    assert.equal(s.resources.registrations,1)
    assert.equal(s.instant,t+ms)
    assert.equal(new Set([...s.installed,...s.absent]).size,18)
    assert.equal(s.installed.length+s.absent.length,18)
    assert(s.absent.includes('trick-throws'))
    if(ms===500&&name==='flakes'){
      const {at,sites}=await import('../../world/findings/weather-tree-clearance/sweep.mjs')
      sweep=await page.evaluate(crowns,sites.map(site=>{
        const {x,y,z,sx,sz,turn,h}=at(site)
        return {x,y,z,sx,sz,turn,h}
      }))
      console.log('bound crowns',sweep)
    }
    const expected={garden:'naturalized-meadows',hedge:'foundation-shrubs',sweepFlags:'wetland-vegetation'}[name]
    if(expected)assert(s.receipts.some(r=>r.owner===expected&&r.count>0),expected)
    const point=s.points[0]
    const sky=s.receipts.find(r=>r.owner==='clouds')
    assert.deepEqual(sky.wind,c.fixtures['environment-state'].global.wind??wind.base)
    const samples=await page.evaluate(receipts=>receipts.map(r=>r.point?walk.windQA.sample(r.point):null),s.receipts)
    for(const [i,r] of s.receipts.entries()){
      assert.equal(r.revision,s.revision,r.owner)
      if(samples[i])r.wind.forEach((v,j)=>near(v,samples[i].wind[j]))
    }
    if(gap){
      const [deck,open,above]=s.points
      assert.deepEqual(s.points.map(s=>s.exposure),['covered','open','open'])
      const weather=await page.evaluate(ps=>ps.map(p=>walk.environmentQA.at(p).precipitation),wind.points)
      assert.deepEqual(weather,['none','snow','snow'])
      if(name==='lee'){
        near(open.shelter,.999864537087666,1e-9)
        near(open.speed,1.50047412);near(open.channel,0)
      }else{
        for(const row of [deck,open]){near(row.channel,1);near(row.shelter,0)}
        if(ms!==500||name==='gap'){
          near(open.wind[0],5.5);near(open.wind[1],11.225)
          near(.415*open.wind[0],2.2825);near(.415*open.wind[1],4.658375)
          near(above.wind[0],4.4);near(above.wind[1],8.98)
        }
      }
    }
    if(wet){
      const receipt=s.receipts.find(r=>r.owner===(c.sky==='Rain'?'rain-rendering':'snowfall-rendering'))
      assert(receipt&&drops.n===18600)
      assert(receipt.maxStep<=25*drops.rate/60+1e-6)
      near(drops.max,0)
      if(!gap){
        const base=c.fixtures['environment-state'].global.wind?.[0]??wind.base[0]
        near(point.wind[0]*drops.rate,drops.rate*base*(ms===500?35/18:1))
        if(base>0)assert(drops.low>0)
        if(base<0)assert(drops.high<0)
        if(!base)assert(drops.low===0&&drops.high===0)
      }
      assert.deepEqual(await page.evaluate(checkDrops),drops)
    }
    console.log(name,ms,point.wind,drops?.max,[...new Set(s.receipts.map(r=>r.owner))].join(','))
    profile.push({ms,streaming,s,drops,metrics})
  }
  return {frozen,profile,sweep}
}

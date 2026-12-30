import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {mipBytes} from '../asset-pipeline/measure.mjs'
import {fixtures} from '../../../src/things/sign-face-generator/fixtures.ts'
import {compileFace} from './compile.mjs'
import {panels} from './panels.mjs'
import {stop} from './entries.mjs'
import {index,reconcile} from './patterns.mjs'

export function faults(){
  const missing=reconcile(index.patterns.filter(p=>p.code!=='Wb-1'))
  const hand=reconcile([...index.patterns,index.patterns.find(p=>p.code==='Rb-25L')])
  const back=reconcile(index.patterns.map(p=>p.code==='TC-22'&&p.language==='en'?{...p,sides:['front']}:p))
  assert.equal(missing.missing.length,3)
  assert.ok(hand.duplicates.length&&hand.duplicates.every(id=>id.includes('Rb-25L')))
  assert.deepEqual(back.missing,['7/TC-22/450x450/en/-/2022-04/reverse'])
  return {missing:missing.missing,duplicate:hand.duplicates,omitted:back.missing}
}
export async function catalogueChecks({page,n,select,shot,note,out,near,face}){
  const inspect=async (at,id,reverse=false)=>{
    await select(at,id)
    for(const v of ['C','W','B','detail',...(reverse?['reverse']:[])])await shot(id+'-'+v,v)
  }
  const invalid=(id,change,reason)=>{
    const item=structuredClone(panels.find(p=>p.id===id))
    change(item)
    assert.throws(()=>compileFace(item),reason)
  }
  if(n===6){
    const e=face('edwin')
    assert.deepEqual([e.layout.width,e.entry.height],[810,200])
    assert.equal((await page.evaluate(()=>faceQA.sample('front',[-350,0]))).film,.08)
    for(const [i,id] of ['market-king','market-cedar'].entries()){
      await inspect(i+4,id,true)
      const f=face(id)
      assert.equal(f.entry.height,335)
      for(const s of f.layout.sides){
        assert.equal(s.report.shoulders,260)
        assert.equal(s.report.crown,75)
        assert.deepEqual(s.report.band,[10,65])
        assert.equal(s.runs[2].literal,'MARKET DISTRICT')
        for(const r of s.runs)assert.ok(r.bounds[0]>-480&&r.bounds[2]<480)
      }
      const channels=await page.evaluate(()=>[[-420,-127],[-420,-50],[0,162],[0,174]].map(p=>faceQA.sample('front',p)?.film??null))
      assert.deepEqual(channels,[.1,1,1,null])
      note(i+4,{channels,projectedRatio:96/340,profileRatio:75/260})
    }
    await inspect(6,'king',true)
    assert.deepEqual(await page.evaluate(()=>[-90,0,90].map(y=>faceQA.sample('front',[-250,y]).region)),[1,2,1])
    invalid('market-king',p=>delete p.front.district,/missing-observed-district/)
    note(7,{rejected:'missing-observed-district'})
    for(const [id,w] of [['wb-1-en-750-750',750],['tc-1-en-900-900',900]]){
      await inspect(8,id)
      const {entry,layout}=face(id)
      near(entry.theoretical,w*Math.SQRT2)
      assert.ok(layout.width<entry.theoretical&&layout.width>.94*entry.theoretical)
      note(8,{id,theoretical:entry.theoretical,cut:layout.width})
    }
    // Additional case: two distance variants and a reversible paddle.
    for(const id of ['tc-1a-en-900-900','tc-1b-en-900-900','tc-22-en-450-450','rb-1-en-600-750-40']){
      await select(9,id);await shot(id+'-detail','detail')
      if(id.startsWith('tc-22'))await shot('slow','reverse')
    }
    return
  }
  for(const id of ['park-stack','rules','iron-horse','shared-path','route-one','destination','uw-dc','uw-phr','map-dc','map-phr',
    'trail-stop','park-entry','pond-city','pond-developer','future-park']){
    await inspect(4,id,id==='destination')
    const {layout}=face(id),s=layout.sides[0]
    if(id==='park-stack')assert.equal(s.report.stack.reduce((a,b)=>a+b),753)
    if(id==='rules'){
      const holes=await page.evaluate(()=>[16,305,594].map(y=>[faceQA.sample('front',[0,y-305]),faceQA.sample('front',[9,y-305])?.film]))
      for(const [hole,edge] of holes){assert.equal(hole,null);assert.equal(edge,1)}
      note(4,{holes})
    }
    if(id.startsWith('uw-')){
      assert.equal(s.report.usable,860)
      assert.deepEqual(s.runs.map(r=>r.baseline+180),[190,110,46].slice(0,s.runs.length))
    }
    if(id.startsWith('map-')){
      assert.deepEqual(s.report.map,[-270,320,540,540])
      assert.deepEqual(s.report.viewport,[-270,190,540,800])
    }
    if(id==='destination')assert.deepEqual(layout.sides.map(s=>s.symbols[0]),['left','right'])
  }
  assert.throws(()=>compileFace(stop(250)),/minimum-width/)
  invalid('route-one',p=>delete p.front.colour,/missing-route-colour/)
  invalid('destination',p=>p.front.name='Wayfinding '.repeat(10),/does-not-fit/)
  const report=JSON.parse(readFileSync(join(out,'coverage.json')))
  assert.equal(report.contracts.length,23)
  assert.deepEqual(report.contracts,report.owners)
  assert.equal(report.input.warnings.length,4)
  assert.equal(report.completeBookScan,true)
  const adoption=fixtures().find(f=>f.record.owner==='kitchener-district-and-heritage-street-signs').record
  const audit=await page.evaluate(async contract=>{
    await faceQA.select('market-king',undefined,contract)
    await faceQA.settled()
    return faceQA.audit()
  },adoption)
  assert.deepEqual(audit.panel.adoption.record,adoption)
  assert.equal(audit.panel.adoption.cost.levels[0].count,4)
  assert.equal(report.compiled.total,report.bookAudit.required)
  assert.equal(report.input.candidates.length,389)
  assert.equal(report.input.names.length,43)
  assert.deepEqual(report.unmatchedLiteralNames,['Pommel Gate Crescent'])
  assert.equal(report.input.signals,71)
  assert.deepEqual(report.input.counts,{bus:62,keep:53,speed:11,stop:131,street:61})
  assert.equal(report.input.atlas,4624);assert.equal(report.input.art,616)
  assert.ok(report.input.warnings.every(({index})=>report.input.candidates.some(r=>r.key==='signal/'+index&&!r.fixture)))
  await shot('owned','C')
  note(5,{faults:faults(),owner:audit.panel.adoption,installedStops:audit.installedStops,activeStops:audit.activeStops,
    bookAudit:report.bookAudit,pending:report.pendingConsumers.length,parkStopShortfall:350,
    rejected:['minimum-width','missing-route-colour','does-not-fit']})
}

export function compare(a,b,ma,mb){
  assert.equal(a.length,b.length)
  assert.equal(ma.length,mb.length)
  let max=0,mask=0,changed=0
  for(let i=0;i<ma.length;i++)if(ma[i]!==mb[i])mask++
  for(let i=0;i<a.length;i+=4){
    const delta=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
    if(delta)changed++
    max=Math.max(max,delta)
  }
  return {max,mask,changed,pass:max<=2&&!mask}
}
const poses=['C','W','B','F1','F2','F3','Night','Rain']
async function sky(page,name){
  const night=['Night','Rain'].includes(name)
  await page.evaluate(async ({night,name})=>{
    walk.waterloo.set({sky:name==='Rain'?'Rain':'Clear',minute:night?1260:780})
    walk.update(0,true);await faceQA.settled();walk.render()
  },{night,name})
}
export async function quality({page,out,shot,select,note}){
  const canvas=createCanvas(1440,900).getContext('2d')
  let reductions=0,nonempty=0,injected=false
  for(const id of ['stop-758','market-king','daleside']){
    await sky(page,'C')
    await select(0,id)
    for(const [i,name] of poses.entries()){
      const view=i>=6?'C':name
      if(i>=6)await sky(page,name)
      for(const lamp of i>=6?[false,true]:[false]){
        const scenario=name+(lamp?'-beam':'')
        await page.evaluate(({view,lamp})=>{faceQA.pose(view);faceQA.beams(lamp?[{fromEye:true}]:[])},{view,lamp})
        const choose=(mode,extent,angle=view)=>page.evaluate(o=>faceQA.forceLevel(o.mode,o.angle,o.scenario,o.extent),{mode,angle,scenario,extent})
        async function expose(tag,mode){
          const path=[id,scenario,tag].join('-'),choice=await choose(mode)
          await shot(path,view)
          const {pixels,mask}=await page.evaluate(v=>faceQA.mask(v),view)
          const bits=Buffer.from(mask,'base64')
          writeFileSync(join(out,path+'.bits'),bits)
          canvas.drawImage(await loadImage(join(out,path+'.png')),0,0)
          return {bits,pixels,choice,rgb:canvas.getImageData(0,0,1440,900).data}
        }
        const full=await expose('full',0)
        if(i<3)assert.ok(full.pixels>0,id+' empty mask in '+view)
        const check=other=>compare(full.rgb,other.rgb,full.bits,other.bits)
        let trial=null
        if(!injected&&full.pixels){
          const byte=full.bits.findIndex(v=>v!==0),bit=Math.log2(full.bits[byte]&-full.bits[byte])
          const offset=(byte*8+bit)*4,dirty=full.rgb.slice(),flip=Buffer.from(full.bits)
          for(const n of [2,3]){
            dirty[offset]=full.rgb[offset]+(full.rgb[offset]>250?-n:n)
            assert.equal(check({rgb:dirty,bits:full.bits}).pass,n===2)
          }
          flip[byte]^=1<<bit
          assert.equal(check({rgb:full.rgb,bits:flip}).pass,false)
          injected=true
        }
        if((name==='W'||name==='F1')&&full.pixels){
          const candidate=await expose('trial',1)
          trial=check(candidate)
          console.log(id,name,full.pixels,trial)
          if(trial.pass&&candidate.choice.cost.triangles<full.choice.cost.triangles){
            const {extent}=await choose('qualify')
            assert.equal((await choose('auto',extent)).selected,1)
            assert.equal((await choose('auto',extent+1)).selected,0)
            assert.equal((await choose('auto',extent,'edge')).selected,0)
            reductions++
          }
        }
        const auto=await expose('auto','auto'),result=check(auto)
        assert.ok(result.pass,JSON.stringify({scenario,id,result}))
        if(full.pixels)nonempty++
        note(i+(i>2?1:0),{id,scenario,pixels:full.pixels,extent:full.choice.extent,trial,result,selected:auto.choice.selected,
          full:full.choice.cost,auto:auto.choice.cost,proof:auto.choice.selected?auto.choice:undefined})
      }
    }
  }
  note(9,{nonempty,reductions,injected})
  assert.ok(injected&&reductions>0,'No nonempty cheaper level qualified')
  await page.evaluate(()=>faceQA.beams([]))
  await sky(page,'C')
}

export async function stress({page,note}){
  await page.evaluate(()=>faceQA.cancel())
  const failures=[]
  const masks=[512,1024].map(size=>[size,mipBytes(size,size,true)*12,mipBytes(size,size,false)*12])
  assert.deepEqual(masks,[[512,4194624,16777200],[1024,16777536,67108848]])
  const materials=await page.evaluate(()=>walk.materialQA.stats())
  note(0,{masks,materials})
  for(const [i,name] of poses.entries()){
    const view=i>=6?'C':name
    if(i>=6)await sky(page,name)
    const run=mode=>page.evaluate(({mode,view})=>faceQA.peak(view,mode),{mode,view})
    const host=await run('host'),idle=await run('idle'),empty=await run('empty'),four=await run('four')
    await run('release')
    const released=await run('release')
    const samples=[host,idle,empty,four].map(({calls,triangles,median,p95,times,textures,panels,glError})=>
      ({calls,triangles,median,p95,times,textures,panels,glError}))
    const delta={median:four.median-host.median,p95:four.p95-host.p95,calls:four.calls-empty.calls,triangles:four.triangles-empty.triangles}
    note(i,{name,samples,delta,withinTiming:delta.median<=2&&delta.p95<=4,after:released.service})
    assert.deepEqual([idle.calls,idle.triangles,idle.textures],[host.calls,host.triangles,host.textures])
    assert.deepEqual(host.batch,released.batch)
    for(const item of [idle,empty,four,released])assert.deepEqual(item.physical,host.physical)
    if(delta.median>2||delta.p95>4)failures.push(name)
    assert.equal(host.batch.count,4)
    assert.deepEqual([host.calls-empty.calls,host.triangles-empty.triangles],[2,2368])
    assert.equal(four.panels,4)
    assert.equal(four.textures,host.textures)
    assert.ok(four.costs.every(c=>c.textureBytes===0))
    assert.ok(delta.calls>0&&delta.calls<=8&&delta.triangles>0&&delta.triangles<=64000)
    assert.ok(samples.every(s=>!s.glError))
    assert.equal(released.panels+released.service.owners+released.service.pending+released.scheduler.timers,0)
    const after=await page.evaluate(()=>walk.materialQA.stats())
    for(const key of ['owners','timers','listeners','bindings','bytes','arrays'])assert.equal(after[key],materials[key],key)
  }
  note(9,{timingFailures:failures})
  if(failures.length){
    console.error('Measured timing overrun',failures)
    process.exitCode=1
  }
  await sky(page,'C')
}

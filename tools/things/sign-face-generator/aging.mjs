import assert from 'node:assert/strict'
import {positions} from '../../../src/things/sign-face-generator/condition.ts'

const loss={side:'front',id:'scrape',contour:[[-262,17],[-240,23],[-259,28]],rotation:.05,order:0}
const original={seed:713,wear:'worn',stickerBucket:19,missing:[loss]}
const observed={seed:713,observed:{wear:'used',stickers:[{id:'label',side:'front',rotation:.2,order:1,
  ink:'#E4DCC2',contour:[[-270,-9],[-242,-9],[-242,9],[-270,9]]}]}}
const repair={...observed,saved:{revision:3,stickers:[],wear:'clean'}}

export async function aging({page,shot,note,probe,sky,stats,light,face,replay}){
  const condition=(state,coat)=>page.evaluate(({state,coat})=>faceQA.condition(state,coat),{state,coat})
  const align=()=>page.evaluate(()=>{faceQA.pose('detail');faceQA.beams([{fromEye:true}])})
  const paper=[277,-55.5],scratch=[-256,22]
  const sampleMarks=async at=>{
    await probe(at,0,{point:paper})
    await probe(at,0,{point:scratch})
    const points=[-40,-30,-20,-10,0,10,30,40]
    const marks=[]
    for(const y of points){
      const read=await probe(at,null,{point:[-256,y]})
      assert.ok(read.rgb[0]>0)
      marks.push(read.wear)
    }
    return marks
  }
  if(replay){
    const event=await page.evaluate(state=>faceQA.select('daleside',state),original)
    assert.equal(event.status,'ready')
    assert.deepEqual((await stats()).current.condition,replay.condition)
    assert.deepEqual(await sampleMarks(10),replay.wear)
    await shot('reloaded','detail')
    await condition(observed)
    await probe(10,0)
    await align();await shot('observed','detail')
    await condition(repair)
    await probe(10,.8)
    await assert.rejects(condition({...observed,saved:{revision:2,wear:'worn'}}),/Stale condition/)
    await probe(10,.8)
    await align()
    const repaired=await shot('repaired','detail')
    await page.evaluate(()=>faceQA.remove())
    const refit=await page.evaluate(state=>faceQA.select('daleside',state),repair)
    assert.equal(refit.status,'ready')
    await align()
    assert.equal(await shot('refit','detail'),repaired)
    note(10,{replay,refit,rejected:2,condition:(await stats()).current.condition})
    await light([])
    return
  }
  await probe(0,.8)
  await probe(0,.8,{side:'reverse'})
  await condition({...observed,observed:{...observed.observed,wear:'clean'}})
  await probe(0,0)
  await probe(0,.8,{side:'reverse'})
  // A half-covered printed point retains half the response exactly once.
  const half={...observed.observed.stickers[0],rotation:0,contour:[[-256,-9],[-240,-9],[-240,9],[-256,9]]}
  await condition({seed:713,wear:'clean',stickers:[half]})
  await probe(4,.4)
  const coverage=await page.evaluate(()=>{
    let previous
    return ['clean','used','worn'].map(wear=>{
      const field=walk.materialQA.sample({owner:'qa-crossing',part:'panel',family:'sign-sheet',seed:713,wear},
        {position:[57.8,58.1]},.25/16,256,1)
      let marked=0
      for(let i=3;i<field.length;i+=4){
        if(previous&&previous[i]>field[i])throw Error('Wear no longer nested')
        if(field[i]>.5)marked++
      }
      previous=field
      return marked
    })
  })
  assert.equal(coverage[0],0)
  assert.ok(Math.abs(coverage[1]/65536-.12)<.02&&Math.abs(coverage[2]/65536-.36)<.02)
  const buckets=[]
  for(const wearBucket of [0,19,20,84,85,99]){
    const state=await condition({seed:713,wearBucket,stickerBucket:99})
    buckets.push(state.wear)
  }
  assert.deepEqual(buckets,['clean','clean','used','used','worn','worn'])
  const counts=[]
  for(const [wear,stickerBucket] of [['used',7],['used',8],['worn',19],['worn',20]]){
    const state=await condition({seed:713,wear,stickerBucket})
    counts.push(state.stickers.length)
  }
  assert.deepEqual(counts,[1,0,1,0])
  const fixings=[],search=[]
  for(const p of [...positions(face),null]){
    const {corner,omissions,attempts}=await condition({...original,fixings})
    search.push({corner,omissions,attempts})
    if(p)fixings.push([...p,1])
  }
  // The D's ink box also excludes both left corners of the 610 mm blade.
  assert.deepEqual(search.map(s=>s.corner),['lower-right','upper-right','upper-right',null,null])
  assert.equal(search.at(-1).omissions,1)
  note(4,{buckets,counts,coverage,search})
  const record={condition:await condition(original),wear:await sampleMarks(4)}
  assert.ok(record.wear.some(w=>w>0)&&record.wear.some(w=>w<1))
  await light([])
  const marked=await shot('marked','detail')
  await shot('marked-back','B');await shot('marked-chase','C')
  assert.equal(await shot('repeat','detail'),marked)
  assert.deepEqual(await sampleMarks(4),record.wear)
  const aged={seed:713,wear:'worn',stickerBucket:99,damage:1,fade:.18}
  await sky('Clear')
  await condition(aged)
  await probe(5,.2912)
  await align();await shot('worn','detail')
  const rain=await sky('Rain')
  assert.ok(rain.wetness>0)
  note(6,{rain})
  await condition(aged,{wetness:1})
  await probe(6,.2184)
  await align();await shot('rain','detail');await shot('rain-chase','C')
  await condition(aged,{wetness:1,exposure:0})
  await probe(6,.2912)
  await condition(aged,{wetness:1,snow:1,frost:1})
  await probe(7,0)
  await align();await shot('snow','detail')
  await sky('Clear',780)
  await condition(original)
  await page.evaluate(()=>faceQA.detach())
  assert.deepEqual(await sampleMarks(8),record.wear)
  await light([])
  await shot('loose','C')
  await align()
  await page.evaluate(()=>faceQA.remove())
  assert.equal(await page.evaluate(()=>faceQA.probe({point:[-256,0]})),null)
  const absent=await stats()
  assert.equal(absent.panels,0)
  assert.equal(absent.service.owners,0)
  assert.equal(absent.notices.at(-1).event,'faceReleased')
  const removed=await shot('removed','C','removed')
  await light([])
  assert.equal(await shot('removed-off','C','removed'),removed)
  note(9,{removed,service:absent.service,release:absent.notices.at(-1)})
  return record
}

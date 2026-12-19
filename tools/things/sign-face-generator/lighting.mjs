import {aging} from './aging.mjs'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'

async function difference(out,off,on){
  const pixels=async name=>{
    const c=createCanvas(1440,900).getContext('2d')
    c.drawImage(await loadImage(join(out,name+'.png')),0,0)
    return c.getImageData(0,0,1440,900).data
  }
  const a=await pixels(off),b=await pixels(on)
  let bright=0,red=0,outside=0
  for(let i=0;i<a.length;i+=4){
    const x=i/4%1440,y=Math.floor(i/5760)
    if(b[i]-a[i]<5)continue
    if(x<770||x>905||y<350||y>480)outside++
    if(b[i+1]-a[i+1]>60)bright++
    else if(b[i]>b[i+1]*1.5)red++
  }
  assert.ok(bright>100&&red>100&&!outside,JSON.stringify({bright,red,outside}))
  return {bright,red,outside}
}

export async function lighting({page,n,out,note,shot,near,stats,face,replay}){
  const stop=n===4
  const white=stop?[-78,0]:[-256,0]
  const sky=async (kind,minute=1260)=>page.evaluate(async ({kind,minute})=>{
    walk.waterloo.set({sky:kind,minute});walk.update(0,true)
    await faceQA.settled()
    walk.render()
    return {wetness:walk.gfx.air.wetness.value,snow:walk.gfx.air.snowpack.value}
  },{kind,minute})
  const light=inputs=>page.evaluate(inputs=>faceQA.beams(inputs),inputs)
  const probe=async (at,expected,options={},inputs=[{}])=>{
    const sample={point:white,...options}
    const result=await page.evaluate(({sample,inputs})=>{
      if(inputs)faceQA.beams(inputs,sample)
      return {read:faceQA.probe(sample),region:faceQA.sample(sample.side??'front',sample.point)?.region}
    },{sample,inputs})
    note(at,{sample,inputs,expected,...result})
    assert.ok(result.read,'No pixel at '+sample.point)
    if(expected!=null){
      const channels=Array.isArray(expected)?expected:[expected,expected,expected]
      channels.forEach((v,i)=>near(result.read.rgb[i],v))
    }
    return result.read
  }
  if(stop){
    await probe(3,0,{},[])
    const night=await sky('Clear')
    note(4,{night})
    const dark=await shot('night-off','C')
    await probe(4,0,{},null)
    await light([{fromEye:true}])
    await shot('night-lit','C')
    note(5,await difference(out,'night-off','night-lit'))
    await shot('off-angle','W')
    const back=await shot('night-back','B')
    await light([{fromEye:true}])
    assert.equal(await shot('rear-lit','B'),back,'Bare rear reflected the aligned lamp')
    for(const [view,name] of [['detail','lit-detail'],['W','night-wide']]){
      await page.evaluate(view=>{faceQA.pose(view);faceQA.beams([{fromEye:true}])},view)
      await shot(name,view)
    }
    await light([{enabled:false}])
    assert.equal(await shot('disabled','C'),dark)
    await probe(6,0,{},null)
    const grid=[[250,150,110],[180,100,95],[5,2.5,1.5]]
    for(const [i,a] of [.2,.33,2].entries())for(const [j,b] of [5,30,40].entries())
      await probe(7,grid[i][j]*.8/250,{a,b})
    await probe(7,.8)
    await probe(7,0,{a:6})
    await probe(7,0,{b:80})
    const red=await probe(7,null,{point:[0,230]})
    near(red.rgb[0],.144)
    assert.ok(red.rgb[1]<.01&&red.rgb[2]<.01)
    const oblique={a:.33,b:30},half={lux:5}
    await probe(7,.16,oblique,[half])
    await probe(8,.16,oblique,[half,half])
    await probe(8,.32,oblique,[half,{...half,key:'second'}])
    for(const [params,expected] of [[{lux:0},0],[{lux:20},.8],[{miss:true},0],[{distance:0},0],
      [{closed:true},0],[{transmission:0},0],[{transmission:1},.8],[{closed:true,transmission:.5},.4],
      [{range:9},0],[{world:'inside'},0],[{tint:[2,1,0]},[.8,.4,0]]])await probe(8,expected,{},[params])
    await probe(8,0,{b:180,a:180})
    await probe(8,0,{a:180})
    await probe(8,0,{eyeDistance:0})
    await probe(8,.088,{a:.2,b:70})
    await probe(8,.4,{},[{lux:10,revision:2},{lux:5,revision:3}])
    await probe(8,0,{point:[-100,366]},[{split:true}])
    await probe(8,.8,{point:[100,366]},[{split:true}])
    await page.evaluate(()=>{faceQA.pose('C');faceQA.beams([{fromEye:true,split:true}])})
    await shot('split','C')
    await light([])
  }
  if(!stop)return aging({page,shot,note,probe,sky,stats,light,face,replay})
  await sky('Clear',780)
}

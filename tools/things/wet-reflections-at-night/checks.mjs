import assert from 'node:assert/strict'
import {Vector3} from 'three'

const near=(a,b,t=.002)=>assert(Math.abs(a-b)<=t,a+' vs '+b)
const targets=[[277.99889,-105.89009],[273.29596,-102.16418],[274.07978,-102.78516],[281.13418,-108.37404]]
const point=a=>new Vector3(...a)
export function mirror(hit,eye){
  const P=point(hit.point),N=point(hit.normal),E=point(eye)
  return P.clone().sub(E).reflect(N).add(P)
}
export function intercept(hit,eye,L){
  const P=point(hit.point),N=point(hit.normal),E=point(eye)
  const opposite=L.clone().sub(P).reflect(N).add(P)
  const ray=opposite.sub(E)
  return E.addScaledVector(ray,P.sub(E).dot(N)/ray.dot(N)).toArray()
}
export async function checks({n,page,save,step,out,views}){
  const setup=await page.evaluate(targets=>({eye:walk.chase.camera.position.toArray(),
    hits:targets.map(([x,z])=>({...wetReflectionQA.ground(x,z),feel:walk.groundFeel.at({x,z})}))}),targets)
  save('targets',setup)
  const {hits,eye}=setup
  assert.deepEqual(hits.map(h=>h.code),[5,4,3,1])
  const lamp=hit=>{
    const {x,y,z}=mirror(hit,eye)
    return {key:'lamp-R',id:'lamp-R',position:{x,y,z},kind:'point',face:'lamp',world:'waterloo',level:0,
      enabled:true,halo:false,gate:'owner',dimmer:1,candela:12,rangeM:16,linearRGB:[1,1,1],
      evidence:{position:'QA mirror construction'}}
  }
  const records=[lamp(hits[0])]
  const read=input=>page.evaluate(input=>wetReflectionQA.witness(input),input)
  if(n===1){
    const live=await step('0-live')
    const head=live.ground.lamps.find(l=>Math.hypot(l.position.x-277.75,l.position.z+114.83)<.01)
    assert(head)
    near(head.candela,357.51832)
    near(head.position.y,7.76765)
    near(head.rangeM,11.2)
    for(const [i,hit] of hits.entries())await step(String(i+1),{records:[lamp(hit)]})
  }
  if(n===2){
    const rows=[],hit=hits[0],L=mirror(hit,eye)
    for(const [i,v] of ['W','H','W'].entries()){
      const data=await step(String(i),{records},['C',v])
      for(const f of data.frames.filter(f=>f.mode==='active')){
        const E=f.matrix.slice(12,15),expected=intercept(hit,E,L)
        const sample=await read({eye:E,point:hit.point,normal:hit.normal,light:L.toArray()})
        rows.push({view:f.view,expected,sample})
        sample.centre.forEach((x,j)=>near(x,expected[j],.01))
      }
    }
    save('motion',rows)
    const centre=await read({}),shift=await read({eye:[-6,2,.32]})
    const edges=await Promise.all([[0,0,.16],[1.9,0,0],[0,0,.32],[3.8,0,0]].map(point=>read({point})))
    save('kernel',{centre,shift,edges})
    near(centre.axes[0],3.8);near(centre.axes[1],.32)
    centre.rgb.forEach(x=>near(x,.68565))
    near(shift.centre[2],.16)
    edges.forEach((s,i)=>near(s.K,i<2?.5625:0))
  }
  if(n===3){
    const pane={kind:'clear',id:'pane'}
    const inputs=[{},{layers:[pane,pane]},{layers:[pane,{kind:'tinted',id:'tint'}]},
      {layers:[{kind:'door',id:'door'}]},{},{wetness:0},{snowDepthM:.05},{day:true},{}]
    const rows=[]
    for(const [i,s] of inputs.entries()){
      const {frames,ground}=await step(String(i),{records,...s})
      const twilight=frames[0].status.twilight
      near(twilight,s.day?0:1)
      const off=i>=5&&i<=7
      const sample=await read({layers:s.layers,twilight,water:[ground.wetness,ground.ice,ground.frost,ground.snowDepthM/.05],
        original:off?[.1,.1,.1]:[0,0,0]})
      rows.push(sample)
      save('visibility',rows)
      near(sample.J,off?0:1)
      sample.rgb.forEach(x=>near(x,off?.1:.68565*([1,.8,.4,0][i]??1)))
    }
    const inverted=await read({light:[6,-2,0]})
    save('inverted',inverted)
    near(inverted.rgb[0],0)
  }
  if(n===4){
    const rows=[],sources=()=>page.evaluate(()=>wetReflectionQA.sources())
    const signal={...records[0],id:'signal-R',key:'signal-R',face:'signal',rangeM:4}
    for(const [i,tint] of [[1,0,0],[1,.25,0],[0,1,0],[0,1,0]].entries()){
      const enabled=i!==3
      await step(String(i),{records:[{...signal,linearRGB:tint,enabled}]})
      const [live]=await sources()
      assert.equal(live.enabled,enabled)
      const sample=await read({tint,dimmer:+live.enabled})
      sample.rgb.forEach((x,j)=>near(x,.68565*tint[j]*enabled))
      const [gpu]=await page.evaluate(()=>wetReflectionQA.packed('signal-R',[-6,2,0],[0,0,0],[0,1,0],true))
      sample.rgb.forEach((x,j)=>near(x,gpu[j]))
      rows.push({live,sample,gpu})
    }
    const base=lamp(hits[1]),axis=point(hits[1].point).sub(mirror(hits[1],eye)).normalize()
    const up=new Vector3(0,1,0).projectOnPlane(axis).normalize()
    const sign={...base,id:'shop-B',key:'shop-B',kind:'rectangle',face:'sign',axis,up,
      width:2,height:1,rangeM:5,candela:40,linearRGB:[0,.5,1]}
    for(const i of [4,5,6]){
      const enabled=i!==6
      await step(String(i),{records:[{...signal,enabled:false},{...sign,enabled,...i===5?{visibility:'positive-u'}:{}}]})
      const live=(await sources()).find(s=>s.key===sign.key)
      const right=axis.clone().cross(up),samples=[]
      for(const pos of live.samples){
        const offset=new Vector3().copy(pos).sub(base.position)
        const u=offset.dot(right),v=offset.dot(up)
        near(Math.abs(u),.5);near(Math.abs(v),.25)
        const dimmer=+(live.enabled&&!(live.visibility==='positive-u'&&u<0))
        const sample=await read({eye,point:hits[1].point,normal:hits[1].normal,light:[pos.x,pos.y,pos.z],
          axis:axis.toArray(),tint:sign.linearRGB,candela:40,samples:4,dimmer})
        near(sample.peak,2.30769*dimmer)
        samples.push(sample)
      }
      assert.equal(samples.filter(s=>s.peak>0).length,[4,2,0][i-4])
      const gpu=await page.evaluate(({eye,hit})=>wetReflectionQA.packed('shop-B',eye,hit.point,hit.normal),{eye,hit:hits[1]})
      samples.forEach((s,k)=>s.rgb.forEach((x,j)=>near(x,gpu[k][j])))
      rows.push({live,samples,gpu})
    }
    await step('7-live')
    const live=await sources()
    save('phase',{rows,counts:Object.fromEntries([...new Set(live.map(s=>s.face))].map(k=>[k,live.filter(s=>s.face===k).length]))})
  }
  if(n===5){
    const fault=action=>page.evaluate(action=>wetReflectionQA.fault(action),action)
    const held=await fault('hold')
    await step('0',{records})
    const failed=await fault('fail')
    await step('1',{records:[{...records[0],dimmer:.5}],failure:true})
    assert.equal(failed.failure,'upload failed')
    await fault('stop');await fault('stop')
    await step('2',{records,failure:true})
    const restarted=await fault('restart')
    await step('3',{records})
    const wrote=await fault('deliver')
    assert.equal(wrote,false)
    await step('4',{records})
    await step('5',{records:[{...records[0],enabled:false}]})
    assert.equal((await page.evaluate(()=>wetReflectionQA.sources()))[0].enabled,false)
    const lower=await read({deck:1}),upper=await read({deck:1,point:[0,1,0]}),recovered=await read({})
    near(lower.rgb[0],0);assert(upper.rgb[0]>0);near(recovered.rgb[0],.68565)
    save('recovery',{held,failed,restarted,wrote,lower,upper,recovered})
  }
  if(n===6||n===7){
    const {coverage,travel}=await import('./city.mjs')
    await (n===6?travel:coverage)({out,page,save,step,views,records})
  }
}

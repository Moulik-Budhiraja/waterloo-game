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
export async function checks({n,page,save,step}){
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
}

import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {draw} from '../../../src/things/capture-harness/browser.mjs'

const near=(v,n,t=1e-6)=>assert(Math.abs(v-n)<=t,v+' != '+n)
export const lamp='37.1,9.940000174932255,36.7'
export function lighting(result,on){
  near(result.twilight,1)
  near(result.candela,on?357.51832:0,.0001)
  for(const [i,{flake,light}] of result.samples.entries()){
    near(light.lux,on?[71.39006,0,57.11205,0][i]:0,.0001)
    near(flake.alpha,.63)
    for(const [j,v] of light.linearRGB.entries()){
      near(light.shader[j],v,.001)
      near(flake.gpu[j],[.045,.062,.09][j]+.8*v/(1+v),.001)
      if(on&&!i)near(flake.gpu[j],[.669926,.632168,.556562][j],.001)
    }
  }
  return result
}

export async function manifest(page){
  const keys=[...new Set(JSON.parse(readFileSync('public/assets/campus.json')).tiles)].sort()
  const result=await page.evaluate(keys=>{
    const q=walk.snowQA,first=q.current()
    const state=()=>[__take.seed,walk.terrain.tiles.size,q.trace().draws,performance.getEntriesByType('resource').length]
    let calls=0
    const off=q.subscribe('snow-test',()=>calls++),before=state()
    try{
      const rows=[...keys,...keys.reverse()].map(key=>{
        const [x,z]=key.split('_').map(i=>256*Number(i)+128)
        const s=q.at({x,y:0,z,enclosure:{exposure:'open'}})
        if(s.rateMmH!==.25||s.visibilityM!==3000||s.revision!==first.revision||!s.reach)throw Error(key)
        return [key,s.rateMmH,s.visibilityM,s.revision]
      })
      return {before,after:state(),rows,calls}
    }finally{off();off()}
  },keys)
  assert.equal(result.rows.length,keys.length*2)
  assert.deepEqual(result.before,result.after)
  assert.equal(result.calls,0)
  return result
}

export function column(){
  const {skyQA:q,p}=walk,{visibilityM,mode}=q.stats()
  const a={x:p.x,y:0,z:p.z}
  return {visibilityM,mode,T:[0,10,350].map(d=>q.service.segment(a,{...a,x:a.x+d}).T[1])}
}
export function checkColumn({visibilityM,mode,T},V){
  assert.notEqual(mode,'original')
  assert.equal(visibilityM,V)
  for(const [i,d] of [0,10,350].entries())near(T[i],Math.exp(-Math.log(20)*d/V))
}

// Read inside walk.render, before the compositor discards the buffer.
export async function compare(page,view){
  const metrics=[]
  for(const mode of ['full','automatic','constrained','flight']){
    await page.evaluate(mode=>{
      walk.snowQA.detail(mode)
      window.savedRender=walk.render
      walk.render=function(){
        savedRender.call(walk)
        const gl=walk.renderer.getContext(),pixels=new Uint8Array(960*540*4)
        if(gl.drawingBufferWidth!==960||gl.drawingBufferHeight!==540)throw Error('Drawing buffer size')
        gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        if(gl.getError())throw Error('RGB readback')
        if(mode==='full')window.referencePixels=pixels
        let max=0,sum=0
        for(let i=0;i<pixels.length;i++)if(i%4!==3){
          max=Math.max(max,Math.abs(pixels[i]-referencePixels[i]))
          sum+=pixels[i]
        }
        window.difference={max,sum,mode}
      }
    },mode)
    try{
      const counts=await page.evaluate(draw,{view,tick:0,control:true})
      metrics.push({...counts,...await page.evaluate(()=>difference)})
    }finally{await page.evaluate(()=>{walk.render=savedRender;walk.snowQA.detail('automatic')})}
  }
  for(const m of metrics)assert(m.max<=1&&m.sum>1e6,JSON.stringify(metrics))
  return metrics
}

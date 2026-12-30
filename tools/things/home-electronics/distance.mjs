import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {catalogue} from '../../../src/things/home-electronics/index.ts'

// Record the actual Aerial.fly camera, including its interior departure.
// Quantize simulation samples, leaving owner interpolation and holds intact.
export const recorder={name:'record-flight',setup(build){
  build.onLoad({filter:/\/aerial\.ts$/},({path})=>{
    const source=readFileSync(path,'utf8')
    return {loader:'ts',contents:source.replace('const vertical=async', 'window.route?.push({time:0,eye:camera.position.toArray(),q:camera.quaternion.toArray(),fov:camera.fov});const vertical=async')
      .replace('const compose=(mix:number)=>{',`const compose=(mix:number)=>{
      window.route?.push({time:window.elapsed,eye:camera.position.toArray(),q:camera.quaternion.toArray(),fov:camera.fov})`)
      .replace('const dt=Math.max(0,Math.min(65,now-last,ms-elapsed))',
        'const dt=Math.min(50,ms-elapsed,100-window.elapsed%100);window.elapsed+=dt')
      .replace('const hold=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms))',`
      const hold=(ms:number)=>{
        const end=window.elapsed+ms
        while(window.elapsed<end){
          window.elapsed=Math.min(end,window.elapsed+100-window.elapsed%100)
          window.route.push({...window.route.at(-1),time:window.elapsed,hold:true})
        }
        return new Promise<void>(resolve=>setTimeout(resolve,ms))
      }`)}
  })
}}

export async function flight(page,out){
  const {path,walkFloor,arrived}=await page.evaluate(async()=>{
    window.route=[];window.elapsed=0
    await walk.travel(0)
    return {path:window.route,walkFloor:walk.p.y,arrived:[walk.p.x,walk.p.y,walk.p.z]}
  })
  writeFileSync(join(out,'flight.json'),JSON.stringify(path,null,2))
  console.log('Travel result',arrived,path.at(-1))
  assert(path.length>50&&path.some(p=>p.eye[1]>=370),'missing flight')
  if(path.at(-1).eye[1]>20){
    // Keep every actual sample, even on failed arrivals. Also exercise the
    // complete descent over E by reversing the recorded three pull-outs.
    const top=path.findIndex(p=>p.eye[1]>=370&&p.hold)
    assert(top>0)
    const ascent=path.slice(0,top)
    const time=path.at(-1).time+ascent.at(-1).time
    return [...path,...ascent.reverse().map(p=>({...p,time:time-p.time,reverse:true}))].map(p=>({
      ...p,eye:[p.eye[0]+392.5+4,p.eye[1]-3.099,p.eye[2]-73+4]
    }))
  }
  const peak=Math.max(...path.map(p=>p.eye[1]))
  const descent=path.findLast(p=>p.eye[1]===peak).time
  // Keep the same room beneath both endpoints of the journey.
  return path.filter((p,i)=>p.time%100===0||p.hold!==path[i+1]?.hold||!i||i===path.length-1).map(p=>({
    ...p,eye:p.time>=descent?[p.eye[0]-57.8+4,p.eye[1]-walkFloor,p.eye[2]-58.1+4]:
      [p.eye[0]+392.5+4,p.eye[1]-3.099,p.eye[2]-73+4]
  }))
}
export async function distance(page,out,path,qa){
  const save=(name,jpg)=>writeFileSync(join(out,name+'.jpg'),Buffer.from(jpg,'base64'))
  const authored=()=>page.evaluate(()=>{
    walk.render()
    walk.render()
    const {calls,triangles}=walk.renderer.info.render
    return {calls,triangles,instances:electronicsQA.stats().instances}
  })
  const before=await authored()
  await qa('publish',{city:'Waterloo',scope:'isolated',household:'H',owner:'Grebel',people:[],operator:'Grebel',room:'Lounge 3'})
  const after=await authored()
  writeFileSync(join(out,'authored.json'),JSON.stringify({before,after}))
  assert.deepEqual(after,before)
  for(const model of Object.keys(catalogue)){
    await qa('reset',model,'cycle')
    await qa('advance',0)
    for(const finish of ['graphite','white','slate'])for(const wear of ['clean','used','worn']){
      await qa('style',finish,wear)
      for(const view of ['detail','follow','wide']){
        const frame=await page.evaluate(v=>electronicsQA.capture(walk.renderer,v),view)
        assert(frame.jpg.length>7000&&frame.triangles>0)
        save([model,finish,wear,view].join('-'),frame.jpg)
      }
    }
    console.log('captured stock',model)
  }
  await qa('reset','full','stress')
  await qa('advance',1000)
  const costs=[]
  for(const v of ['follow','wide'])for(const retained of [false,true])for(const shadow of [false,true]){
    const data=await page.evaluate(args=>electronicsQA.measure(walk.renderer,...args),[v,retained,shadow])
    const {hidden,shown}=data,calls=shown[0].calls-hidden[0].calls,triangles=shown[0].triangles-hidden[0].triangles
    console.log(v,retained,shadow,calls,triangles,data.roofs)
    costs.push({v,retained,shadow,calls,triangles,...data})
    writeFileSync(join(out,'cost.json'),JSON.stringify(costs,null,2))
    assert.equal(data.roofs,2)
    const sum=k=>data.costs.reduce((n,c)=>n+c[k],0)
    assert.equal(sum('count'),224)
    assert(calls>0&&calls<=96*(1+shadow)&&triangles>0&&triangles<=108800*(1+shadow))
    if(!shadow){assert.equal(calls,sum('calls'));assert.equal(triangles,sum('triangles'))}
  }
  const differences=[]
  async function pair(view,pose,exposed=false){
    const {auto,full,...info}=await page.evaluate(args=>electronicsQA.pair(walk.renderer,...args),[view,pose,exposed])
    const name=view+'-'+differences.length+(exposed?'-open':'')
    save(name+'-auto',auto);save(name+'-full',full)
    differences.push({name,pose,...info})
    writeFileSync(join(out,'pairs.json'),JSON.stringify(differences,null,2))
    assert(info.max<=1)
  }
  for(const v of ['follow','wide','window'])await pair(v)
  for(const p of path)for(const open of [false,true])await pair('flight',p,open)
  console.log('pairs',differences.length)
}

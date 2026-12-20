import assert from 'node:assert/strict'
import {fixed,flight,install,verify} from './journey.mjs'

// Executed in the loaded player. Heights are sampled from the real terrain,
// never from a constant plane under the grid.
export function grid({levels=1,reverse=false}){
  const records=[]
  for(let h=0;h<levels;h++)for(let i=0;i<64;i++)for(let j=0;j<64;j++){
    const x=280.32+3*(i-31.5),z=-101.35+3*(j-31.5)
    const id='grid/'+h+'/'+i+'/'+j
    records.push({id,key:id,world:'waterloo',level:0,position:{x,y:walk.plan.terrain.at(x,z)+4+h,z},
      kind:'point',candela:80,rangeM:6,kelvin:((i+j)%2===0)!==reverse?3000:6500,
      gate:'owner',halo:true,evidence:{position:'case 8'}})
  }
  return records
}

async function centres(page,view,levels){
  return page.evaluate(({view,levels})=>{
    const {chase,renderer,scene}=walk
    const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
    const camera=chase.camera.clone()
    camera.position.fromArray(view.at)
    camera.rotation.set(-view.angles[1],view.angles[0],0,'YXZ')
    Object.assign(camera,{fov:56,near:.052,far:1250,zoom:1})
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    const batches=scene.children.filter(o=>o.name==='Night light lenses')
    const saved=batches.map(o=>o.visible)
    const read=()=>{
      const data=new Uint8Array(4*w*h),draw=walk.render
      try{
        walk.render=()=>{draw();gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)}
        drawNight({view,tick:0,control:true})
      }finally{walk.render=draw}
      return data
    }
    const lit=read()
    let pool
    try{
      batches.forEach(b=>b.visible=false)
      pool=read()
    }finally{batches.forEach((b,i)=>b.visible=saved[i])}
    let outside=0,survivors=0,changed=0
    const rejected=[]
    for(let i=0;i<lit.length;i+=4)if(lit[i]>pool[i]||lit[i+1]>pool[i+1]||lit[i+2]>pool[i+2])changed++
    for(const record of gridNight({levels})){
      const p=camera.position.clone().copy(record.position).project(camera)
      if(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))>1){outside++;continue}
      const x=Math.floor((p.x+1)*w/2),y=Math.floor((p.y+1)*h/2)
      let visible=false
      for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++){
        const k=(j*w+i)*4
        if(lit[k]>pool[k]||lit[k+1]>pool[k+1]||lit[k+2]>pool[k+2])visible=true
      }
      if(visible)survivors++
      else rejected.push(record.id)
    }
    return {outside,survivors,changed,rejected}
  },{view,levels})
}

export async function density(env){
  const {snap,page,save,clear,compare,views,c}=env
  await page.evaluate('window.gridNight=('+grid+')')
  const rows=[],checks=[]
  await install(env)
  let travelling=false
  try{
    // Keep the same observer and four reference frames for the
    // ordinary population before adding any stress sources.
    if(!env.overlap)checks.push(...await fixed(env,'ordinary'))
    // A targeted flight replay starts with a fresh GL context and the
    // combined peak. The default check includes all three populations.
    const populations=env.overlap?[[4,false]]:[[1,false],[4,true],[4,false]]
    for(const [levels,isolate] of populations){
      const label=isolate?'isolated':levels===1?'grid':'peak'
      const data=await page.evaluate(({levels})=>JSON.stringify(gridNight({levels})),{levels})
      const records=JSON.parse(data)
      const n=4096*levels
      assert.equal(records.length,n)
      assert.equal(records.filter(q=>q.kelvin===3000).length,n/2)
      const anchor=records[31*64+31]
      const points=[{ids:[anchor.id],normal:{x:0,y:1,z:0},
        position:{...anchor.position,y:anchor.position.y-4}}]
      const shape={records,isolate,points,inventory:label==='peak'}
      const on=await snap(label,shape)
      assert(on.data.count>=(isolate?n:n+2931))
      if(isolate)assert.equal(on.data.count,n)
      assert(on.data.costs.points>=n)
      const lux=80*(1-(4/6)**4)/16
      env.near(on.data.samples[0].lux,lux)
      env.near(on.data.samples[0].shader[2],.392*lux/20,.001)
      const visible=await centres(page,views.at(-1),levels)
      assert.equal(visible.outside,0)
      assert(visible.changed>0&&visible.survivors>0)
      console.log(label,'light count',on.data.count,'centres',n,'visible neighbourhoods',visible.survivors,'pixels',visible.changed)
      save(label+'-centres',visible)
      checks.push(...await fixed(env,label))
      rows.push({label,count:on.data.count,costs:on.data.costs,pixels:visible.changed})
      if(label==='peak'){
        verify(checks)
        if(c.device==='desktop'){
          travelling=true
          await flight(env,true)
        }
        break
      }
      const inverse=records.map(s=>({...s,kelvin:s.kelvin===3000?6500:3000}))
      const swapped=await snap(label+'-reverse',{isolate,records:inverse,points})
      env.near(swapped.data.samples[0].shader[2],lux/20,.001)
      const empty=await snap(label+'-empty',{isolate,points})
      assert.equal(empty.data.samples[0].lux,0)
      const delta=await compare(on.paths.high,swapped.paths.high)
      assert(delta.pixels>0)
      assert.equal(empty.data.count,isolate?0:clear.data.count)
      if(!isolate)for(const {id} of views)assert.equal((await compare(clear.paths[id],empty.paths[id])).pixels,0)
      else assert.equal(empty.data.costs.points,0)
      assert((await compare(on.paths.high,empty.paths.high)).pixels>0)
      save(label+'-colour',delta)
    }
    return rows
  }finally{if(!travelling)await page.evaluate(()=>nightPairs.dispose())}
}

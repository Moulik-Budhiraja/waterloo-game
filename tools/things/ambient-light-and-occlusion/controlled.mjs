import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'

function near(a,b,e=.001){assert(Math.abs(a-b)<=e,a+' vs '+b)}
const id='ambient-light-and-occlusion'
export async function controls(page,n,out,c,draw){
  const observations=[]
  async function read(second,control){
    const row=await page.evaluate(async({control,second,id})=>{
      await capture.prepare({[id]:{control,second,view:control.gaps?'rack':'up'}},17)
      return capture.observe(0).observations[id].fixture
    },{control,second,id})
    observations.push({second,...row})
    return row
  }
  if(n===2){
    const all=hits=>Array(64).fill(hits),black=[0,0,0],white=[1,1,1]
    const wall={distance:4,colour:black},red={distance:28,colour:[1,0,0]}
    const expected=[
      [all([]),[.5,.5,.5]],[all([wall]),[.11,.11,.11]],
      [all([]).fill([{...wall,colour:white}],32),[.395,.395,.395]],
      [all([red]),[.395,.305,.305]],[all([red]),[.79,.61,.61]],
      [all([{...wall,transmission:.82}]),[.8596,.8596,.8596]],[all([wall]),[.22,.22,.22]],[all([]),white],
      [all([red,wall]),[.22,.22,.22]]
    ]
    for(const [i,[rays,values]] of expected.entries()){
      const row=await read(i+42,{rays,G:i<4?[.5,.5,.5]:white})
      row.L.forEach((v,j)=>near(v,values[j]))
    }
  }else if(n===3){
    for(const [i,[gaps,value]] of [[[0],.52],[[.002],.52],[[.121],.76],[[.24],1],[[.3],1],[[0,0],.52],[[],1]].entries()){
      near((await read(i+42,{gaps})).C,value)
    }
    const view=c.cameras[0]
    const replay=async()=>{
      await page.evaluate(()=>{
        const render=walk.render
        walk.render=()=>{
          try{render();window.lastFrame=walk.renderer.domElement.toDataURL().split(',')[1]}
          finally{walk.render=render}
        }
      })
      await page.evaluate(draw,{view,tick:0,control:true})
      return page.evaluate(()=>window.lastFrame)
    }
    for(const v of [c.cameras[3],view,c.cameras[1]])await page.evaluate(draw,{view:v,tick:0,control:true})
    const before=await replay()
    const events=await page.evaluate(async id=>{
      const {renderer,lens,chase,avatar,p}=walk
      const position=[p.x,p.y,p.z],flags=[avatar.footShade.material.colorWrite,walk.motors.shade.material.colorWrite]
      const initial=ambientQA.observe()
      await capture.prepare({[id]:{fault:'setup',second:49}},17)
      await capture.ready([id+'/failed'])
      const failed=ambientQA.observe()
      await capture.prepare({[id]:{retry:true,second:50}},17)
      await capture.ready([id+'/applied'])
      const recovered=ambientQA.observe()
      const stale=ambientQA.deliverOld()
      const target=renderer.getRenderTarget()
      await capture.prepare({[id]:{fault:'draw',second:51}},17)
      let threw=false
      try{ambientQA.inspect(chase.camera,lens,1)}catch{threw=true}
      const restored=target===renderer.getRenderTarget()&&!lens.localContacts&&flags[0]===avatar.footShade.material.colorWrite&&
        flags[1]===walk.motors.shade.material.colorWrite&&position.every((v,i)=>v===[p.x,p.y,p.z][i])
      await capture.prepare({[id]:{}},17)
      return {initial,failed,recovered,threw,restored,stale}
    },id)
    observations.push(events)
    const after=await replay()
    for(const [name,data] of Object.entries({before,after}))writeFileSync(join(out,name+'.png'),Buffer.from(data,'base64'))
    assert.equal(events.stale,false)
    assert(events.threw&&events.restored&&events.failed.bytes===0&&events.recovered.bytes>0)
    assert(before===after,'Chase image changed after recovery')
  }
  writeFileSync(join(out,'controls.json'),JSON.stringify(observations,null,2))
  console.log('Controlled',n,observations.map(s=>s.L??s.recovered?.generation??s.C))
}

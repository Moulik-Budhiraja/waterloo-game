import {moving} from './moving.mjs'
import assert from 'node:assert/strict'

export async function scenarios({number,snap,page,compare,near,verge,id,c,views,save,clear}){
  const normal={x:0,y:1,z:0}
  const assertProbe=(probe,lux,tint=[1,1,1])=>{
    near(probe.lux,lux)
    near(probe.light,Math.min(1,lux/20))
    for(let i=0;i<3;i++){
      near(probe.linearRGB[i],tint[i]*lux/20)
      near(probe.shader[i],tint[i]*lux/20,.001)
    }
  }
  const sameActors=row=>{
    assert.deepEqual(row.actors,clear.actors)
  }
  const diff=async(a,b,box)=>{
    const changes={}
    for(const view of views)changes[view.id]=await compare(a.paths[view.id],b.paths[view.id],box)
    return changes
  }
  // A distant roof pass can request another material on its first draw.
  // Drain that work without taking a simulation step before grading restores.
  await page.evaluate(async views=>{
    for(let i=0;i<2;i++){
      for(const view of views)drawNight({view,tick:0,control:true})
      await __take.drain()
      await walk.skyQA.settled()
    }
  },views)
  if(number>=3)return moving({number,snap,page,assertProbe,sameActors,near,diff,save,views,id})
  if(number===1){
    const nearest=await page.evaluate(()=>{
      const {fittings}=walk.gfx.air
      const distance=([x,,z])=>Math.hypot(x-280.32,z+101.35)
      return fittings.filter(a=>a[5]).sort((a,b)=>distance(a)-distance(b))[0]
    })
    const [x,y,z,r,s]=nearest
    near(x,277.75);near(y,7.76765);near(z,-114.83);near(r,11.2);near(s,.91)
    const key=[x,y,z].join(','),axis={position:{x,y:y-4.38,z},normal,ids:[key]}
    const input={inventory:true,points:[axis],pixels:[[Math.floor(c.viewport[0]*.73),Math.floor(c.viewport[1]*.54)]]}
    const on=await snap('on',input)
    const interrupted=await page.evaluate(async({id,key})=>{
      const before=capture.observe(0).observations[id].revision
      try{await capture.prepare({[id]:{failure:'prepare',switches:{[key]:false}}},17)}
      catch(error){
        return error.message==='Injected night light setup failure'&&
          capture.observe(0).observations[id].revision===before
      }
      return false
    },{id,key})
    assert(interrupted)
    const off=await snap('off',{...input,switches:{[key]:false}})
    const restore=await snap('restore',input)
    const lamp=on.data.sources.find(s=>s.id===key)
    const expected=await page.evaluate(()=>walk.gfx.air.fittings.map(row=>'air/'+row.slice(0,3).join(',')))
    const keys=new Set(expected),pages={}
    assert.equal(keys.size,expected.length)
    assert.deepEqual(on.data.keys.filter(k=>k.startsWith('air/')),expected.sort())
    for(const s of on.data.sources){
      if(s.owner!=='air')continue
      const {x,z}=s.position,tile=s.owner+'/'+Math.floor(x/256)+'_'+Math.floor(z/256)
      const group=pages[tile]??={count:0,halo:0,inferredGrade:0,unmatched:[]}
      group.count++
      group.halo+=Number(s.halo)
      group.inferredGrade+=Number(s.evidence.grade==='inferred 0.4R')
      if(!keys.delete(s.key))group.unmatched.push(s.key)
    }
    save('pages',{pages,missing:[...keys]})
    assert.equal(keys.size,0)
    assert(Object.values(pages).every(v=>v.unmatched.length===0))
    near(lamp.candela,20*.91*4.38**2/(1-(4.38/11.2)**4))
    assertProbe(on.data.samples[0],18.2,[1,.695,.392])
    assertProbe(off.data.samples[0],0)
    assert.deepEqual(on.data.sources,restore.data.sources)
    const rest=r=>r.data.sources.filter(s=>s.id!==key)
    assert.deepEqual(rest(on),rest(off))
    for(const row of [on,off,restore])sameActors(row)
    const changed=await diff(on,off),recovered=await diff(on,restore)
    const grass=await compare(on.paths.close,off.paths.close,verge)
    console.log({changed,recovered,grass})
    assert(grass.pixels>0&&grass.change>0)
    assert(Object.values(recovered).every(v=>v.max<=1))
    assert.equal(on.frames.close.points-off.frames.close.points,1)
    assert.equal(on.frames.close.points,restore.frames.close.points)
    return {key,lamp,changed,recovered,grass,interrupted}
  }

  const position={x:280.32,y:6.9486,z:-101.35}
  const point={id:'A',key:'A',kind:'point',world:'waterloo',level:0,rangeM:16,candela:320,
    position,kelvin:6500,evidence:{fixture:'case 2'}}
  const probe=d=>({position:{...position,y:position.y-d},normal})
  const input={isolate:true,points:[4,8,0,.5,16,32].map(probe),barriers:[]}
  const baseline=await snap('reference')
  const on=await snap('single',{...input,records:[point]})
  const half=await snap('half',{...input,records:[{...point,dimmer:.5}]})
  const pair=await snap('pair',{...input,records:[point,{...point,id:'B',key:'B'}]})
  const env=await page.evaluate(p=>walk.environmentQA.at(p).light,probe(4).position)
  near(env,1)
  const off=await snap('off',input)
  for(const [i,d] of [4,8,0,.5,16,32].entries()){
    const lux=320*Math.max(0,1-(d/16)**4)/Math.max(.25,d*d)
    for(const [frame,factor] of [[on,1],[half,.5],[pair,2],[off,0]])assertProbe(frame.data.samples[i],lux*factor)
  }
  for(const row of [on,half,pair,off]){
    sameActors(row)
    for(const view of views)assert.equal(row.frames[view.id].triangles,on.frames[view.id].triangles)
  }
  const changed=await diff(on,off)
  assert(changed.close.pixels&&changed.wide.pixels)
  const rejected=await page.evaluate(async({id,point})=>{
    const before=capture.observe(0).observations[id].revision
    let n=0
    for(const records of [[point,{...point,id:'B',key:'B',candela:-1}],[point,{...point,id:'B'}],
      [{...point,kind:'spot',axis:{x:0,y:0,z:0},inner:10,outer:30}]]){
      try{await capture.prepare({[id]:{isolate:true,records}},17)}
      catch(error){if(error instanceof RangeError)n++}
      if(capture.observe(0).observations[id].revision!==before)throw Error('Partial change')
    }
    return n
  },{id,point})
  assert.equal(rejected,3)
  const glass=await snap('glass',{...input,points:[probe(4)],records:[{...point,kelvin:3500}],
    barriers:[{id:'a',kind:'clear'},{id:'a',kind:'clear'},{id:'b',kind:'tinted'}]})
  assertProbe(glass.data.samples[0],19.921875*.4,[1,.7575,.506])
  const colours=[[0,1,.28,.05],[1800,1,.28,.05],[3000,1,.695,.392],[3500,1,.7575,.506],
    [4000,1,.82,.62],[6500,1,1,1],[10000,.62,.76,1],[12000,.62,.76,1]]
  const sweep=await page.evaluate(async({id,colours,point,points,seed,wait})=>{
    const random=__take.seed,results=[]
    try{
      for(const [kelvin] of colours){
        await capture.prepare({[id]:{isolate:true,records:[{...point,kelvin}],points,barriers:[]}},seed)
        await capture.ready(wait)
        await __take.drain()
        results.push(capture.observe(0).observations[id].samples)
      }
      return results
    }finally{__take.seed=random}
  },{id,colours,point,points:[probe(4),{...probe(0),layers:[{id:'d',kind:'door'}]}],seed:c.seed,wait:c.wait})
  for(const [i,[,r,g,b]] of colours.entries()){
    assertProbe(sweep[i][0],19.921875,[r,g,b])
    assertProbe(sweep[i][1],1280,[r,g,b])
  }
  save('temperature',{colours,sweep})
  const recovered=await snap('restore')
  const recovery=await diff(baseline,recovered)
  assert(Object.values(recovery).every(v=>v.max<=1))
  return {changed,rejected,env,recovery}
}

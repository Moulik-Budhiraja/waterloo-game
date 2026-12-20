import assert from 'node:assert/strict'
import {join} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'

export async function coverage(page,out,draw,c){
  const store=(name,value)=>writeFileSync(join(out,name+'.json'),JSON.stringify(value,null,2))
  // The streaming host narrows Terrain.all to the current district.
  // Use the source manifest for the all-map pass, including the other
  // regions, without asking the active host to load them.
  const keys=JSON.parse(readFileSync('public/assets/campus.json','utf8')).tiles.sort()
  const pair=async(label)=>{
    const result=[]
    for(const view of c.cameras.slice(0,2)){
      // Capture C synchronously before the compositor clears WebGL,
      // excluding the HUD and the browser's animation clock.
      const png=view.at?(await page.evaluate(draw,{view,tick:0})).png:await page.evaluate(()=>{
        __take.animations(0)
        walk.render()
        return walk.renderer.domElement.toDataURL().split(',')[1]
      })
      writeFileSync(join(out,label+'-'+view.id+'.png'),Buffer.from(png,'base64'))
      result.push(png)
    }
    return result
  }
  await pair('warm')
  const initial=await pair('initial')
  const survey=await page.evaluate(keys=>{
    const qa=ambientQA,{terrain}=walk,up={x:0,y:1,z:0}
    const start={seed:__take.seed,tiles:terrain.tiles.size,revision:qa.observe().revision}
    const queries=[...keys.map(key=>{
      const [i,j]=key.split('_').map(Number)
      return {x:i*256+128,y:0,z:j*256+128}
    }),{x:4207.84,y:0,z:2222.2}].map(p=>{
      const {L,C,status}=qa.at(p,up),q=qa.probe(p,up,0),open=qa.open(p,up)
      return {p,L,C,status,q,open}
    })
    const p={x:34.586905,y:3.343788,z:-52.74677}
    const local=qa.probe(p,up,0)
    let invalid=false
    try{qa.probe(p,{x:0,y:.2,z:0},0)}catch(e){invalid=e.name==='RangeError'}
    return {queries,start,local,invalid,inventory:qa.inventory(),
      after:{seed:__take.seed,tiles:terrain.tiles.size,revision:qa.observe().revision}}
  },keys)
  store('coverage',survey)
  assert.deepEqual(survey.start,survey.after)
  assert(survey.invalid&&survey.local.status==='ready')
  assert.deepEqual(survey.inventory.missing,[])
  for(const {L,C,status,q,open} of survey.queries){
    if(status==='unknown'){
      assert.equal(C,1);assert.deepEqual(L,open.K)
      assert.equal(q.part,null)
      assert(q.rgb.every((v,i)=>Math.abs(v-open.rgb[i])<.001))
    }
  }
  const queried=await pair('queried')
  const masks=await page.evaluate(async()=>{
    const seed=__take.seed,keys=[]
    const {t}=await walk.materialQA.survey()
    try{
      for(const key of [...t.all].sort()){
        await t.load(...key.split('_').map(Number))
        const {mesh,texture}=t.tiles.get(key)
        if(!texture.image.width||!ambientQA.verifyField(mesh.material,texture))throw Error('Inactive field '+key)
        keys.push(key)
        t.group.remove(mesh);mesh.material.dispose();mesh.geometry.dispose();texture.dispose()
        t.tiles.delete(key)
      }
      return keys
    }finally{__take.seed=seed}
  })
  store('masks',masks)
  assert.deepEqual(masks,keys)
  assert.equal(masks.length+1,survey.queries.length)
  const lifecycle=await page.evaluate(async()=>{
    const qa=ambientQA,p={x:34.586905,y:3.343788,z:-52.74677},d={x:0,y:1,z:0}
    const read=()=>qa.probe(p,d,0),start=read(),seed=__take.seed
    const now=Performance.prototype.now.bind(performance)
    const t=now()
    qa.prepare({fault:'stall'});await qa.ready('failed')
    const time=now()-t,failed=qa.observe(),fallback=read()
    qa.stop()
    const stopped=qa.stop()
    let aborted
    try{read()}catch(e){aborted=e.name}
    qa.restart();qa.prepare({retry:true});await qa.ready('applied')
    const rebound=read(),stale=qa.deliverOld()
    qa.prepare({fault:'link'});await qa.ready('failed')
    const link=qa.observe()
    qa.prepare({retry:true});walk.render()
    const staging=qa.observe()
    qa.invalidate('cancelled-stage',{min:p,max:p})
    const cancelled=qa.observe()
    await qa.ready('applied')
    const end=read(),final=qa.observe()
    __take.seed=seed
    return {start,time,failed,fallback,stopped,aborted,rebound,stale,link,staging,cancelled,end,final}
  })
  store('lifecycle',lifecycle)
  const {start,time,failed,fallback,stopped,aborted,rebound,stale,link,staging,cancelled,end,final}=lifecycle
  console.log('Coverage',survey.queries.length,survey.inventory,masks.length,time,final.bindings)
  assert(time>=1990&&failed.failure.includes('two seconds')&&fallback.status==='degraded')
  assert(!stopped.bytes&&!stopped.pending&&!stopped.bindings&&aborted==='AbortError')
  assert(!stale&&link.failure&&staging.pending&&!cancelled.pending&&!final.failure)
  assert.deepEqual(start.rgb,rebound.rgb);assert.deepEqual(start.rgb,end.rgb)
  const restored=await pair('restored')
  assert(initial.every((png,i)=>png===queried[i]),'Open queries changed C/W')
  assert(initial.every((png,i)=>png===restored[i]),'Restore changed C/W')
}

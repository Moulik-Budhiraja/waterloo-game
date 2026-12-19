import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {allocations} from './allocations.mjs'
import {start,pair,settle} from './scale.mjs'
export async function returns(browser,url,root,out){
  const {page,errors}=await start(browser,url,false,allocations)
  const reports=[]
  try{
    for(let i=0;i<10;i++){
      for(const name of ['A','P','W','A']){
        const {requests,ready,...state}=await settle(page,name)
        if(i===0&&!reports.length)await pair(page,out,name,'cycle')
        assert(!state.reserved)
      }
      const report=await page.evaluate(()=>{
        const w=walk,s=w.streaming.stats(),cpu=new Set(),gpu=new Set(),textures=new Set()
        function buffer(attr){
          if(!attr)return
          const a=attr.data??attr
          cpu.add(a.array.buffer);gpu.add(a)
        }
        w.scene.traverse(o=>{
          if(!o.geometry)return
          for(const a of Object.values(o.geometry.attributes))buffer(a)
          for(const a of [o.geometry.index,o.instanceMatrix,o.instanceColor])buffer(a)
          for(const m of [o.material].flat())for(const t of Object.values(m??{}))if(t?.isTexture)textures.add(t)
        })
        const sum=(list,fn)=>[...list].reduce((n,q)=>n+fn(q),0)
        const size=t=>{
          const img=t.image
          let x=img?.width??0,y=img?.height??0,n=x*y
          if(t.generateMipmaps&&n)while(x>1||y>1){
            x=Math.max(1,x>>1);y=Math.max(1,y>>1);n+=x*y
          }
          return n*4*(img?.depth??1)
        }
        const {geometries,textures:count}=w.info()
        return {...s,storage:storageQA(),geometries,count,layouts:w.plan.layouts.length,cpu:sum(cpu,b=>b.byteLength),
          gpu:sum(gpu,a=>a.array.byteLength),textureStorage:sum(textures,size),
          decoded:sum(new Set([...textures].map(t=>t.image)),i=>i?.width*i?.height*4||0),
          targets:sum([w.lens.screen,w.lens.occlusion],t=>t.width*t.height*(t.depthBuffer?8:1)*(1+t.samples))}
      })
      reports.push(report)
      writeFileSync(join(out,'cycles.json'),JSON.stringify(reports,null,2))
      console.log('return',i+1,report.geometries,report.count,report.gpu,report.cpu,report.handles)
      assert(report.fetchPeak<=6&&report.decodePeak<=2&&report.livePeak<=72&&report.viewPeak<=128)
    }
    for(const {reservePeak,geometries,count,storage,...row} of reports){
      const {reservePeak:initial,geometries:first,count:textures,storage:prior,...base}=reports[0]
      assert(geometries<=first&&count<=textures,'additional retained GPU resources')
      assert.deepEqual(storage.unknown,[])
      for(const k of ['buffers','textures','attachments','targets','allocations'])assert(storage[k]<=prior[k],k+' grew by '+(storage[k]-prior[k]))
      assert.deepEqual(row,base)
    }
    assert.deepEqual(errors,[])
  }finally{await page.close()}
}

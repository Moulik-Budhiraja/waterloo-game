import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {join} from 'node:path'
import {writeFileSync} from 'node:fs'
import {coverage} from './coverage.mjs'
import {chunks} from './chunks.mjs'
import {planar} from './codecs.mjs'
import {seams} from './master.mjs'
import {measure,passes} from './meter.mjs'

export async function soundAssetQA3(root,deliveries,out,save){
  const inventory=coverage(root,deliveries)
  save('10-coverage',inventory)
  console.log('Scope inventory',inventory.cities,inventory.empty,'empty covered cells')
  const {rows,files}=chunks(out,save)
  const bundle=await build({entryPoints:['tools/things/sound-asset-pipeline/browser.mjs'],bundle:true,
    write:false,format:'iife',globalName:'soundAssetQA',target:'es2022'})
  const setup=async page=>{
    await page.route('**/assets/things/sound-asset-pipeline/qa-*',route=>{
      const path=new URL(route.request().url()).pathname.slice(1)
      assert(files.has(path),path)
      return route.fulfill({body:files.get(path),contentType:path.endsWith('.ogg')?'audio/ogg':'audio/mpeg'})
    })
    await page.addScriptTag({content:bundle.outputFiles[0].text})
  }
  return async({run,poses,enable,views})=>{
    const probe=(page,key,input)=>page.evaluate(({key,input})=>soundAssetQA[key](input),{key,input})
    const errors=[]
    async function scene(place,check){
      try{
        await run(place,async({page,requests})=>{
          assert.deepEqual(requests,[])
          await enable(page)
          assert.equal(requests.length,5)
          await setup(page)
          await check(page,requests)
        })
      }catch(error){errors.push(error);console.error(error)}
    }
    for(const place of ['O','P'])await scene(place,async(page,requests)=>{
      const picture=await views(page,place,true)
      save('10-'+place,picture)
      console.log(place,'live',picture.benchmark)
      if(place==='O'){
        const result=await probe(page,'areas',{rows,poses})
        const paths=requests.slice(5).sort()
        assert.deepEqual(paths,rows.filter(d=>['qa-outside','qa-east','qa-room','qa-portable'].includes(d.assetId)).map(d=>d.path).sort())
        save('07-scopes',{...result,paths})
        console.log('Scope transitions',result.positions.map(p=>p.scopes))
      }else{
        // Let the restored camera paint before starting the real-time clock.
        // A late cancellation must fail without masking consumer coverage.
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
        try{
          const bells=await probe(page,'bellRepetitions')
          save('08-bells',bells)
          assert(bells.every(row=>row.elapsed<=.121),'Bell cancellation '+JSON.stringify(bells))
        }catch(error){errors.push(error);console.error(error)}
        const result=await probe(page,'contracts',{rows,examples:inventory.consumers})
        save('10-consumers',result)
        assert.equal(result.fixtures,33)
        console.log('Contracts',result.fixtures,'installed',result.installed)
      }
    })
    await scene('P',async page=>{
      for(const mode of ['survive','success','reject']){
        save('08-'+mode,await probe(page,'cancellation',{rows,mode}))
      }
      save('08-faults',await probe(page,'faults',rows))
    })
    for(const commit of [true,false])await scene('P',async page=>{
      save('08-'+(commit?'commit':'rollback'),await probe(page,'travel',{rows,commit,poses}))
    })
    await scene('P',async page=>{
      const blocks=[]
      await page.exposeFunction('qaChunkPCM',part=>blocks.push(Buffer.from(part,'base64')))
      for(const mode of ['complete','stall','recover']){
        const report=await probe(page,'render',{rows,mode})
        save('09-'+mode,report)
        console.log(mode,report.starts,report.ends)
      }
      const rendered=Buffer.concat(blocks),pcm=planar(rendered,1)
      const edges=seams(pcm,[192000,384000]),meter=measure(pcm)
      save('09-chrome',{edges,meter})
      assert(edges.every(ch=>ch.pass)&&passes('speech',meter))
      writeFileSync(join(out,'09-chrome-48k-mono.f32'),rendered)
      for(const pool of ['voice','local']){
        const result=await probe(page,'pressure',{rows,pool})
        save('09-'+pool,result)
        console.log('Peak',pool,result.twenty[pool],result.drained)
      }
    })
    if(errors.length)throw new AggregateError(errors,'M3 acceptance failed')
  }
}

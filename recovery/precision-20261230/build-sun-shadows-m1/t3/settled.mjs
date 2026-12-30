// Preserve exactly the successful warm frame before returning to Chrome's event loop.
import {registerHooks} from 'node:module'
process.env.SHADOW_VIEW_ROOT='../views-stock'
registerHooks({load(url,c,next){const r=next(url,c);if(!url.endsWith('/tools/things/sun-shadows/check.mjs'))return r
const s=r.source.toString().replace('    await page.evaluate(async t=>{',`    await page.exposeFunction('saveFrame',(name,pic,info)=>{
     writeFileSync(resolve(out,name+'.png'),Buffer.from(pic.split(',')[1],'base64'))
     writeFileSync(resolve(out,name+'.json'),JSON.stringify(info,null,2));console.log('saved',name,info.error,info.eye,info.pass.calls,info.pass.triangles)
    })
    const deadline=setTimeout(()=>{console.error('Close private browser at deadline');browser.close()},460000);deadline.unref()
    await page.evaluate(async t=>{`).replace('    },t)\n    const trace=[]',`      async function capture(name){
        const pic=walk.renderer.domElement.toDataURL(),error=gl.getError()
        await saveFrame(name,pic,{error,eye:walk.chase.camera.position.toArray(),...sunShadowQA.observe()})
        if(error||gl.isContextLost())throw Error('GL '+error+' at '+name)
      }
      await capture('d1C')
      sunShadowQA.cameraAt('W');walk.render();await sunShadowQA.ready('settled');await capture('d1W')
      const edges=[0,1,10,200].map(d=>sunShadowQA.edge(d)); console.log('edges',JSON.stringify(edges),'GL',gl.getError())
      sunShadowQA.dispose()
    },t)
    clearTimeout(deadline)
    if(errors.length)throw Error(errors.join('\\n'))
    continue
    const trace=[]`)
if(!s.includes("await capture('d1C')"))throw Error('Unknown capture script')
return {...r,source:s}}})
await import('./recovery.mjs')

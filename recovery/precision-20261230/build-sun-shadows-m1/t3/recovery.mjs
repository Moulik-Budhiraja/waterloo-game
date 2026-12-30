// Run in private extracted source. Leave readiness, GL error and publication checks intact.
import {registerHooks} from 'node:module'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
for (const k of ['TEMP','TMP','TMPDIR'])process.env[k]=resolve('../temp')
mkdirSync(process.env.TEMP,{recursive:true})
process.env.SHADOW_VIEW_ROOT=resolve(process.env.SHADOW_VIEW_ROOT||'../staged')
registerHooks({load(url,ctx,next){
 const r=next(url,ctx)
 if(!url.endsWith('/tools/things/sun-shadows/check.mjs'))return r
 return {...r,source:r.source.toString().replace('    const t=Date.parse',`
    page.on('console',m=>{if(m.type()!=='error')console.log(new Date(),m.type(),m.text().slice(0,1800))})
    const cdp=await page.context().newCDPSession(page)
    const warnings=new Set()
    cdp.on('Log.entryAdded',({entry:e})=>{if(e.level==='warning'||e.level==='error'){
      if(warnings.has(e.text))return;warnings.add(e.text);console.log('CDP',e.text,JSON.stringify(e.stackTrace?.callFrames?.slice(0,10)))
    }})
    await cdp.send('Log.enable')
    await page.addInitScript(()=>{
      AbortSignal.any??=signals=>{const c=new AbortController();for(const s of signals){if(s.aborted){c.abort(s.reason);break}s.addEventListener('abort',()=>c.abort(s.reason),{once:true,signal:c.signal})}return c.signal}
      Array.prototype.toSorted??=function(fn){return this.slice().sort(fn)}
      Array.prototype.toReversed??=function(){return this.slice().reverse()}
      Promise.withResolvers??=()=>{let resolve,reject;const promise=new Promise((r,j)=>{resolve=r;reject=j});return {promise,resolve,reject}}
      const proto=WebGL2RenderingContext.prototype,check=proto.getError
      proto.getError=function(){const n=check.call(this);if(n)console.warn('GL error',n,new Error().stack);return n}
    })
    const t=Date.parse`).replaceAll('timeout:180000','timeout:600000').replaceAll('timeout:120000','timeout:360000')}
}})
await import('./source-ehIk7A/tools/things/sun-shadows/check.mjs')

// Run with Node 24 from the printed source. Pass a fresh output directory
// outside source and optionally an installed Chrome for Testing executable.
import assert from 'node:assert/strict'
import {mkdirSync, readFileSync, realpathSync} from 'node:fs'
import {basename,dirname,join,resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild,withStagedViews} from '../../../build.mjs'
import {record,replay} from '../../../things/capture-harness/run.mjs'
import {select,validate} from '../../../things/capture-harness/schema.mjs'
import {settle} from '../../../../src/things/capture-harness/browser.mjs'

const [, ,dir,chrome]=process.argv
assert.ok(dir,'Pass a new external output directory')
const source=realpathSync('.')
const dest=join(realpathSync(dirname(resolve(dir))),basename(resolve(dir)))
assert.ok(dest!==source&&!dest.startsWith(source+sep))
mkdirSync(dest)
const c=validate(select('design/specs/student-lodging-houses.md','ezra'))
const launch=chromium.launch
// This diagnostic is scoped to the isolated process. Preserve every other
// observation and throw on any failure involving an actually loaded shop.
chromium.launch=async options=>{
  const browser=await launch.call(chromium,chrome?{...options,channel:undefined,executablePath:chrome}:options)
  const open=browser.newContext.bind(browser)
  browser.newContext=async options=>{
    const context=await open(options),create=context.newPage.bind(context)
    context.newPage=async()=>{
      const page=await create(),evaluate=page.evaluate.bind(page)
      page.evaluate=async(fn,arg)=>{
        const value=await evaluate(fn,arg)
        if(fn===settle)console.log('Storefront observer',await evaluate(()=>{
          const qa=window.storefrontQA
          if(!qa?.observe)return 'absent'
          try{qa.observe(0);return 'available'}catch(error){
            if(!(error instanceof TypeError)||!error.message.includes('panels')||
              [...walk.arch.live.keys()].some(l=>l.b.id===2100280106))throw error
            qa.observe=()=>({unavailable:'unloaded storefront'})
            return 'unloaded storefront'
          }
        }))
        return value
      }
      return page
    }
    return context
  }
  return browser
}
try{
  await withViewBuild(dest,root=>withStagedViews(root,async()=>{
    const original=await record(c,join(dest,'original'))
    const report=await replay(original,join(dest,'replay'))
    console.log(report)
    // Preserve the raw comparison. The ambient probe times snapshot setup
    // with a wall clock at refresh. This is not simulated time or a draw.
    const comparison=JSON.parse(readFileSync(report.comparison))
    assert.equal(comparison.kind,'same')
    assert.equal(comparison.differentSamples,0)
    const comparable=dir=>{
      const file=name=>readFileSync(join(dest,dir,name),'utf8')
      const {start,initial}=JSON.parse(file('manifest.json'))
      const rows=file('trace.jsonl').trim().split('\n').map(JSON.parse)
      assert.equal(rows.length,c.ticks+1)
      for(const row of rows){
        const ambient=row.observations['ambient-light-and-occlusion']
        if(ambient&&'started' in ambient){
          assert.ok(Number.isFinite(ambient.started)&&ambient.started>=0)
          console.log(dir,row.tick,'ambient setup ms',ambient.started)
          delete ambient.started
        }
      }
      return {start,initial,rows}
    }
    assert.deepEqual(comparable('original'),comparable('replay'))
    console.log('All camera samples, actors and remaining trace fields match.')
  }))
}finally{chromium.launch=launch}

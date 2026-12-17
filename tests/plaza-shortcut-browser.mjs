// Run explicitly with node --test tests/plaza-shortcut-browser.mjs.
// Real touch input against a controlled map lets us break one transition at a time.
import test from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {plazaShortcut} from './plaza-shortcut.mjs'

test('phone shortcut must close the map and reach the Plaza in one tap',async t=>{
  const browser=await chromium.launch({channel:'chrome',headless:true})
  t.after(()=>browser.close())
  for(const fault of ['miss','stall','wrong destination','success']){
    await t.test(fault,async()=>{
      const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
      try{
        await page.setContent(`<meta name="viewport" content="width=device-width">
          <body class="ready paused"><h1>Campus Map</h1>
          <div id="overlay"><nav><button data-place="1">Plaza</button></nav></div>`)
        await page.evaluate(fault=>{
          window.taps=0
          document.addEventListener('touchstart',()=>window.taps++,true)
          const button=document.querySelector('button')
          if(fault==='miss')button.addEventListener('touchend',e=>e.preventDefault(),{passive:false})
          button.onclick=()=>{
            document.querySelector('h1').textContent=fault==='wrong destination'?'Engineering 7':'University Shops Plaza'
            if(fault==='stall'){
              document.body.classList.add('flying')
              return
            }
            document.body.classList.remove('paused')
            document.querySelector('#overlay').hidden=true
          }
        },fault)
        const replay=plazaShortcut(page,{width:390,height:844},1500)
        if(fault==='success')await replay
        else await assert.rejects(replay,error=>{
          assert.equal(error.cause.name,'TimeoutError')
          assert.match(error.message,/ready paused \/ Campus Map/)
          if(fault==='miss'){
            assert.match(error.message,/touchstart 1.*touchend 1/)
            assert.doesNotMatch(error.message,/click 1/)
          }else{
            assert.match(error.message,/touchstart 1.*touchend 1.*click 1/)
            assert.match(error.message,fault==='stall'?/paused flying \/ University Shops Plaza/:/ready \/ Engineering 7/)
          }
          return true
        })
        assert.equal(await page.evaluate(()=>window.taps),1)
        assert.equal(await page.evaluate(()=>typeof window.stopPhoneTrace),'undefined')
      }finally{await page.close()}
    })
  }
})

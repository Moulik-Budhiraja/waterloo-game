// Run with node --import ./tools/world/findings/build-perception/rail-baseline.mjs --test --test-name-pattern 'all sixteen ION' tests/park-transit.test.mjs
// Compare the stock seat selection with the rail metadata removed, without changing the checkout.
import {registerHooks} from 'node:module'
registerHooks({load(url,context,next){
 const result=next(url,context)
 if(url.endsWith('/src/transit.ts')||url.endsWith('/src/physics.ts')){
  return {...result,source:result.source.toString().replace('.railCabin=true','').replace('railCabin?:boolean,','')}
 }
 if(url.endsWith('/src/life.ts')){
  const call='return selectChoice(offers,p,cam,aim)'
  const trace=`const selected=selectChoice(offers,p,cam,aim)
    console.log({candidates:offers.map(o=>o.label),selected:selected?.label,arm:cam.arm})
    return selected`
  return {...result,source:result.source.toString().replace(call,trace)}
 }
 return result
}})

import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {demand,pad} from '../src/things/locomotion-gaits/drive.ts'

// The DOM constructor needs the HUD; tick itself only needs input state.
const inputURL=new URL('../src/input.ts',import.meta.url).href
const hooks=registerHooks({resolve(specifier,context,next){
  if(context.parentURL===inputURL&&specifier==='./hud.ts')return {shortCircuit:true,url:'data:text/javascript,export function el(){}'}
  return next(specifier,context)
}})
const {Controls}=await import(inputURL).finally(()=>hooks.deregister())

function tick(source,radius,degree,sprint=false,allowed=true,keys=[]){
  const angle=degree*Math.PI/180,x=Math.cos(angle),y=Math.sin(angle),raw=.1+.9*radius
  const touch=source==='touch'
  const state={keys:new Set(keys),input:{},sprint,suspended:false,touching:touch,
    stickX:touch?radius*x:0,stickY:touch?radius*y:0,pad:()=>pad(raw*x,-raw*y),
    permits:intent=>intent!=='run'||allowed}
  return Controls.prototype.tick.call(state,1/60,{arrows(){}})
}

for(const source of ['touch','pad']){
  test(`${source} run agrees with analog sprint at and around the rim`,()=>{
    for(const radius of [.91-1e-10,.91+1e-10,.91]){
      let mismatches=0
      for(let degree=0;degree<360;degree++){
        const input=tick(source,radius,degree)
        const {sprint}=demand(input)
        assert.equal(sprint,radius>.91)
        if(input.run!==sprint)mismatches++
      }
      assert.equal(mismatches,0,`${mismatches} inconsistent directions at ${radius}`)
    }
  })
  test(`${source} run uses stick magnitude before adding keyboard movement`,()=>{
    assert.equal(tick(source,.5,0,false,true,['KeyD']).run,false)
    assert.equal(tick(source,.95,0,false,true,['KeyA']).run,true)
  })
  test(`${source} explicit sprint overrides the rim but not run denial`,()=>{
    assert.equal(tick(source,.5,45,true).run,true)
    assert.equal(tick(source,1,45,false,false).run,false)
    assert.equal(tick(source,1,45,true,false).run,false)
  })
}

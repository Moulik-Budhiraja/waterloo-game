import test from 'node:test'
import assert from 'node:assert/strict'
import {aerosol,density,earth,heightAt,limits,R,scaleM,scaleR,sunlight,top,transmit} from '../src/things/sky-and-atmosphere/optics.ts'
import {diffuseTable,size} from '../src/things/sky-and-atmosphere/diffuse.ts'
import {groundReturn,ray,transport} from '../src/things/sky-and-atmosphere/transport.ts'

// Integrate a single sun angle independently of every other column.
function cell(m,row,col){
  const h=top*(row/(size-1))**2,q=2*col/(size-1)-1,u=q*Math.abs(q)
  const light=[0,0,0],feedback=[0,0,0]
  for(let i=0;i<12;i++){
    const y=(2*i+1)/12-1,mu=y*u+Math.sqrt((1-y*y)*(1-u*u))*Math.cos(i*2.39996323)
    const {end,ground}=limits(h,y),t=[1,1,1]
    let a=0
    for(let j=1;j<=12;j++){
      const f=j/12,b=end*(ground?1-(1-f)**2:f*f),d=(a+b)*.5,z=heightAt(h,y,d)
      const beam=sunlight(z,((earth+h)*u+d*mu)/(earth+z),m)
      const r=density(z,scaleR),dust=m*density(z,scaleM)
      for(let c=0;c<3;c++){
        const ext=r*R[c]+dust,pass=transmit(ext*(b-a))
        const scatter=t[c]*(1-pass)*(r*R[c]+.9*dust)/ext
        light[c]+=scatter*beam[c]/(4*Math.PI)
        feedback[c]+=scatter
        t[c]*=pass
      }
      a=b
    }
    const cos=((earth+h)*u+end*mu)/earth
    if(ground&&cos>0){
      const beam=sunlight(0,cos,m)
      for(let c=0;c<3;c++)light[c]+=t[c]*.18*cos*beam[c]/Math.PI
    }
  }
  return light.map((v,c)=>Math.fround(v/Math.max(.001,12-feedback[c])))
}

test('shared sky paths retain every diffuse sample at dawn, noon and night',()=>{
  for(const visibility of [1,350,5000,25000,200000]){
    const m=aerosol(visibility),table=diffuseTable(m)
    for(const row of [0,1,10,23,30,31])for(const col of [0,1,13,15,16,18,30,31]){
      const k=(row*size+col)*4
      assert.deepEqual(Array.from(table.subarray(k,k+4)),[...cell(m,row,col),0])
    }
  }
})

function flux(model){
  const y=model.sun[1],sun=[Math.sqrt(Math.max(0,1-y*y)),y,0],sum=[0,0,0]
  for(let i=0;i<24;i++){
    const f=(i+.5)/24,r=Math.sqrt(f),a=i*2.39996323
    const path=ray(0,[r*Math.cos(a),Math.sqrt(1-f),r*Math.sin(a)])
    const {I}=transport({...model,sun},path,[],24)
    for(let c=0;c<3;c++)sum[c]+=I[c]
  }
  return sum.map(v=>.18*v/24)
}

test('ground flux matches full transport across visibility changes and live table edits',()=>{
  for(const visibility of [25000,1,350,200000,25000]){
    const m=aerosol(visibility),table=diffuseTable(m)
    for(const y of [-1,-.18,-.01,0,.01,.65,1]){
      const model={m,table,sun:[0,y,Math.sqrt(1-y*y)],cloud:.45}
      for(const flags of [{},{mie:false},{rayleigh:false},{mie:false,rayleigh:false,cloud:1}]){
        const input={...model,...flags}
        assert.deepEqual(groundReturn(input),flux(input))
      }
    }
    const input={m,table,sun:[0,1,0],cloud:1},before=groundReturn(input)
    table.fill(.25)
    assert.notDeepEqual(groundReturn(input),before)
    assert.deepEqual(groundReturn(input),flux(input))
    assert.equal(groundReturn({...input,ground:before}),before)
  }
})

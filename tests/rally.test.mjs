import test from 'node:test'
import assert from 'node:assert/strict'
import {contact,drive,service,Rally} from '../src/rally.ts'

test('every permitted rally clears the net and the return lands on the opponent’s half',()=>{
  for(let i=0;i<14;i++){
    const a=-.037+.382*i/13
    let leg=service(a)
    for(let hits=0;hits<17;hits++){
      const [sx]=leg.at(0)
      assert.equal(Math.sign(leg.end[0]),-Math.sign(sx))
      assert.ok(Math.abs(leg.end[0]+sx)<1e-6)
      assert.equal(leg.bounces.length,hits?1:2)
      for(const t of leg.bounces){
        const [x,y,z]=leg.at(t)
        assert.ok(Math.abs(y-.785)<1e-7)
        assert.ok(Math.abs(z)<.763&&Math.abs(x)<1.371)
        if(hits)assert.ok(sx*x<0)
        assert.ok(leg.at(t-.001)[1]>y&&leg.at(t+.001)[1]>y)
      }
      let net=false
      for(let s=0;s<=512;s++){
        const [x,y,z]=leg.at(leg.duration*s/512)
        assert.ok(Number.isFinite(x+z)&&y>.7849999)
        if(Math.abs(x)<.031){assert.ok(y>.943);net=true}
      }
      assert.ok(net)
      const next=drive(leg.end,i%2?.619:-.653,hits)
      assert.ok(next.at(0).every((v,j)=>Math.abs(v-leg.end[j])<1e-7))
      leg=next
    }
  }
})

test('a tap is good for one return only, and a long frame can cross multiple bounces',()=>{
  for(const step of [1/240,1/60,1/24,.126,.237]){
    const g=new Rally(),events=[]
    g.begin(.179)
    assert.equal(g.returnBall(0),false)
    const tick=()=>g.advance(step,v=>events.push(v))
    for(let turn=0;turn<12;turn++){
      for(let i=0;i<512&&!g.playable;i++)tick()
      assert.equal(g.hits,turn)
      assert.ok(g.returnBall(Math.sin(turn)))
      assert.ok(!g.returnBall(0))
    }
    for(let j=0;j<1350&&!g.done;j++)tick()
    assert.equal(g.last,12)
    assert.equal(g.best,12)
    assert.equal(events.filter(e=>e==='bat').length,13)
    assert.equal(events.filter(e=>e==='return').length,13)
    assert.equal(events.filter(e=>e==='bounce').length,27)
    assert.equal(events.filter(e=>e==='miss').length,1)
    assert.ok(g.done&&!g.playable)
    g.begin(.21)
    assert.equal(g.hits,0)
    assert.equal(g.best,12)
    g.advance(contact-.001)
    g.advance(4)
    assert.ok(g.done)
    assert.equal(g.best,12)
  }
})

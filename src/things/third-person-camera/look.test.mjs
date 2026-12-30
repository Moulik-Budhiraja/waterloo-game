import test from 'node:test'
import assert from 'node:assert/strict'
import {Look} from './look.ts'
import {target} from '../player-controller/drive.ts'

const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b)
test('a reversal retains the old expiry only on the uncancelled portion',()=>{
  for(const [step,residual] of [[-.02,.01],[-.03,0],[-.43,-.06]]){
    const l=new Look()
    l.change(.4,0);l.advance(.05,0,0);l.change(step,0)
    near(l.yaw.command-l.a,residual)
    l.advance(.05,0,0)
    near(l.yaw.command-l.a,step===-.43?-.03:0)
  }
})
test('arrow history agrees across render rates and expires at rest',()=>{
  const values=[]
  for(const hz of [30,60,120,144]){
    const l=new Look()
    for(let i=0;i<hz;i++)l.advance(1/hz,1,1)
    values.push(l.a)
    near(l.yaw.command,2.16);near(l.pitch.command,1.22)
    l.advance(.1,0,0);near(l.a,2.16);near(l.b,1.22)
  }
  for(const v of values)near(v,values[0])
})
test('caps flick lag and ignores invalid samples and overscroll',()=>{
  const l=new Look()
  l.change(Math.PI,10);l.change(NaN,1)
  near(l.a,Math.PI-.06);near(l.pitch.command,1.22)
  l.change(0,-.1);near(l.pitch.command,1.12)
  l.reset(.5,.25);l.reduced=true;l.change(-.4,.2)
  near(l.a,.1);near(l.b,.45)
})
test('facing is independent of travel and keeps the movement dead zone',()=>{
  for(const right of [0,.075,.076,1]){
    const p={heading:0,elapsed:1,vx:0,vz:0,pace:Infinity}
    const {want}=target(p,{right,forward:0,facing:-Math.PI},0,1/120)
    near(want.x,right*1.93);near(want.z,0)
    near(p.heading,right>.075?Math.PI*(1-Math.exp(-16/120)):0)
  }
})

test('releasing a key between solver samples spends the last fractional interval once',()=>{
  const l=new Look()
  l.advance(1/144,1,0);l.advance(.2,0,0)
  near(l.a,2.16/144)
})

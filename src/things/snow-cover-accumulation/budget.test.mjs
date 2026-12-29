import test from 'node:test'
import assert from 'node:assert/strict'
import {Budget,hour,depth,reduce} from './index.ts'
import {constant,weatherSource,naturalHistory} from './forcing.ts'
import {createClock} from '../game-clock/index.ts'
import {rows,multiplier} from '../weather-system/climate.ts'
import {createWeather} from '../weather-system/index.ts'
import {curve,derive} from '../temperature-and-comfort/index.ts'
import {field} from './field.ts'

const t=Date.parse('2026-01-15T13:00:00-05:00')
const clock=createClock(t)
const source=(rateMmH=4,celsius=-4,precipitation='snow')=>constant(clock,{
  rateMmH,celsius,precipitation,phase:'test',sun:[0,.6,.8],cloud:0
},1)
const snow=source(),open={B:1,V:1,z:0,road:false}
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,x+' != '+y)

test('1. one catchment and one settlement per interval',()=>{
  const b=new Budget(t)
  b.advance(t+hour,snow)
  const crown=.25+.75*(.5/(3*.4108998))**2
  for(const [B,D] of [[1,.03925],[.5,.01925],[0,0],[crown,.0141856788]]){
    const s=b.read({...open,B})
    close(s.depthM,D);close(s.L+s.P,4*B);close(s.weight,D/.05)
  }
  const gpu=field(),shader={uniforms:{},vertexShader:'',fragmentShader:''}
  gpu.compile(shader);gpu.publish(b,true,null)
  assert.equal(shader.uniforms.scCount.value,1)
  close(shader.uniforms.scRows.value[0],4)
  gpu.publish(b,false,null)
  assert.equal(shader.uniforms.scCount.value,-1)
})
test('2. aspect, darkness, shade, exhaustion and freeze',()=>{
  const faces=[{...open,V:0},{...open,z:-.6},open,{...open,z:.6},{...open,road:true}]
  for(const c of [4,0])for(const h of [1,4]){
    const b=new Budget(t,{L:0,P:4})
    b.advance(t+h*hour,source(0,c))
    faces.forEach((f,i)=>{
      const s=b.read(f),loss=c?Math.min(4,[.5,.85,1,1.15,1.25][i]*h):0
      close(s.melt,loss);close(s.depthM,(4-loss)*.0025)
      if(loss===4)assert.equal(s.P,0)
    })
  }
})
test('3. hourly, partial and single jumps agree, dates are strictly over 10',()=>{
  const b=new Budget(t)
  for(let i=1;i<=5;i++){
    b.advance(t+(i-.3)*hour,snow);b.advance(t+i*hour,snow)
    const once=new Budget(t)
    once.advance(t+i*hour,snow)
    assert.deepEqual(b.rows,once.rows)
    close(b.read(open).depthM,.03925*i);close(b.read(open).P,.1*i)
  }
  for(const extra of [0,.001]){
    const d=new Budget(t)
    d.advance(t+hour,source(10));d.advance(t+2*hour,source(extra));d.advance(t+11*hour,source(0))
    assert.deepEqual(d.daily(),[{date:'2026-01-15',cm:10+extra,qualifies:!!extra,phases:['test']}])
  }
  const intervals=[0,.45,.8,.95,1]
  const expected=rows.reduce((n,r)=>n+intervals.slice(0,-1).reduce((m,start,i)=>
    m+(r.snowDays&&multiplier(start)*r.snowCm/r.snowDays>10?r.snowDays*(intervals[i+1]-start):0),0),0)
  close(expected,2.744)
})
test('4. overflow, measured zero, duplicate, invalid local depth, rewind',()=>{
  for(const L of [0,1999]){
    const b=new Budget(t,{L,P:0})
    b.advance(t+hour,source(1000))
    const s=b.read(open)
    close(s.overflow,L?999:0);close(s.depthM,L?19.99925:9.99925)
    assert.throws(()=>b.measure('invalid',t+hour,21,true))
    assert.equal(b.measure('report',t+hour,0),true)
    assert.equal(b.measure('report',t+hour,0),false)
    close(b.read(open).adjustment,-L-s.added);close(b.read(open).depthM,0)
    b.advance(t,source(0))
    close(b.read(open).L,L);assert.equal(b.reports.size,0)
  }
})
test('late report replays remainder, drizzle stays out, pellets enter once',()=>{
  const b=new Budget(t)
  b.advance(t+hour,snow);b.measure('late',t+hour/2,.01)
  close(b.read(open).depthM,.029625)
  b.advance(t+2*hour,source(4,-4,'drizzle'))
  b.advance(t+3*hour,source(4,-4,'icePellets'))
  close(b.read(open).added,8)
  const row=source(0,4)(t,t+hour)
  close(depth(reduce({L:.25,P:1},row,open)),.000625)
})
test('Toronto DST days, natural reconstruction and planner integrals',()=>{
  for(const [date,end,h] of [['2026-03-08','2026-03-09',23],['2026-11-01','2026-11-02',25]]){
    const b=new Budget(clock.boundary(date,0))
    b.advance(clock.boundary(end,0),source(1))
    close(b.daily()[0].cm,h)
  }
  const weather=createWeather(clock,{subscribe:()=>()=>{}},17)
  const b=naturalHistory(clock,weather,{curve,derive})
  close(b.read(open).added,weather.totals(b.start,t).newSnowCm)
  const s=weatherSource(weather,{curve,derive},{simulated:true,pins:{precipitation:'snow',rateMmH:4,celsius:-4},provider:{},revision:2})
  close(s(t,t+1000).fall,4/3600)
  weather.stop()
})
test('cancelled preview leaves the ledger untouched and history clips a partial hour',()=>{
  const b=new Budget(t),before=JSON.stringify(b)
  const preview=b.prepare(t+2*hour,snow)
  assert.equal(preview.rows.length,2)
  assert.equal(JSON.stringify(b),before)
  b.commit(b.prepare(t+5*hour,snow),snow)
  assert.throws(()=>b.commit(preview,snow))
  const history=b.read(open,undefined,t+hour,t+hour/2)
  close(history.events[0].freshM,.02)
  close(history.depthM,.03925)
})

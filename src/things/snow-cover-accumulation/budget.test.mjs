import test from 'node:test'
import assert from 'node:assert/strict'
import {Budget,hour,depth,gain,reduce} from './index.ts'
import {constant,weatherSource,naturalHistory,naturalSource} from './forcing.ts'
import {Cover,across,along,faces,sunlight} from './cover.ts'
import {createClock} from '../game-clock/index.ts'
import {rows,multiplier} from '../weather-system/climate.ts'
import {createWeather} from '../weather-system/index.ts'
import {curve,derive} from '../temperature-and-comfort/index.ts'
import {field,sunshine} from './field.ts'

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
  // The drawn coat and every contact read the same numbers from one table.
  const cover=new Cover(),gpu=field(),shader={uniforms:{},vertexShader:'',fragmentShader:''}
  cover.update(b)
  for(const B of [1,.5,.37339197,.2,0])close(depth(cover.sample(B,1.3)),b.read({...open,B}).depthM)
  gpu.compile(shader);gpu.publish(cover.depths,true,null,true,false)
  const {scDepths,scState}=shader.uniforms
  close(scDepths.value[across-1],Math.fround(.03925))
  assert.deepEqual([...scState.value],[1,-1,1,0])
  gpu.publish(cover.depths,false,0,false,false)
  assert.deepEqual([...scState.value],[0,0,0,0])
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
  const b=new Budget(t),asked=[],heard=(from,to)=>{asked.push(from);return snow(from,to)}
  for(let i=1;i<=5;i++){
    asked.length=0
    b.advance(t+(i-.3)*hour,heard);b.advance(t+i*hour,heard)
    // The open hour is read again as it grows, a closed one never.
    assert.deepEqual(asked,[t+(i-1)*hour,t+(i-1)*hour])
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
  close(depth(reduce({L:.25,P:1},row,1,gain(open))),.000625)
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
const climate={curve,derive}
function season(date,seed){
  const now=Date.parse(date+'T13:20:00-05:00'),clock=createClock(now)
  const weather=createWeather(clock,{subscribe:()=>()=>{}},seed)
  return {now,clock,weather}
}
test('the quick natural history matches every single hour',()=>{
  for(const [date,seed] of [['2026-01-15',17],['2026-04-02',99],['2026-07-15',4]]){
    const {now,clock,weather}=season(date,seed)
    const b=naturalHistory(clock,weather,climate),s=naturalSource(clock,weather,climate)
    const each=new Budget(b.start)
    each.advance(now,(from,limit)=>s(from,limit))
    assert.ok(b.rows.length<.7*each.rows.length)
    for(const f of [open,{...open,B:.4,V:.3,z:-.7},{...open,road:true}]){
      const x=b.read(f),y=each.read(f)
      assert.deepEqual([x.L,x.P],[y.L,y.P])
    }
    assert.deepEqual(b.daily().filter(d=>d.cm),each.daily().filter(d=>d.cm))
    weather.stop()
  }
})
test('one table follows the exact account for any slope, shade and paving',()=>{
  assert.equal(faces.length,across*along)
  for(const [date,seed] of [['2026-01-15',17],['2026-02-20',99],['2026-03-20',4]]){
    const {clock,weather}=season(date,seed),b=naturalHistory(clock,weather,climate),cover=new Cover()
    cover.update(b)
    let sum=0,n=0
    for(let i=0;i<=10;i++)for(let j=0;j<=10;j++)for(const road of [false,true]){
      const f={B:i/10,V:j/10,z:(i+j)%3/2-.5,road},e=Math.abs(depth(cover.sample(f.B,gain(f)))-b.read(f).depthM)
      assert.ok(e<.006,date+' '+e);sum+=e;n++
    }
    assert.ok(sum/n<.0005)
    weather.stop()
  }
})
test('the table keeps its checkpoint while an hour grows and forgets it after a rewind',()=>{
  const b=new Budget(t),cover=new Cover()
  const same=()=>{
    const fresh=new Cover()
    fresh.update(b);cover.update(b)
    assert.deepEqual(cover.depths,fresh.depths)
  }
  for(const h of [.1,.7,1,1.4,3]){b.advance(t+h*hour,h<1.5?snow:source(0,4));same()}
  b.measure('late',t+hour/2,.03);same()
  b.advance(t+.6*hour,snow);same()
  b.advance(t+9*hour,source(0,9));same()
  assert.equal(depth(b.maximum),0)
  b.advance(t+10*hour,snow);same()
})
test('a late report replays only what followed it, to the same result',()=>{
  let reads=0
  const counted=(from,limit)=>{reads++;return snow(from,limit)}
  const b=new Budget(t)
  b.advance(t+40*hour,counted)
  reads=0
  b.measure('a',t+38.5*hour,.02)
  assert.ok(reads<=4,String(reads))
  b.measure('b',t+38.5*hour,.01);b.measure('c',t+2*hour,.3)
  const again=new Budget(t)
  again.advance(t+40*hour,snow)
  for(const [id,at,d] of [['c',2,.3],['a',38.5,.02],['b',38.5,.01]])again.measure(id,t+at*hour,d)
  assert.deepEqual(b.rows,again.rows)
  // 1 mm measured, then 2 and 4 mm of fall with .05 and .1 mm settled.
  close(b.read(open).depthM,.01*(1+2+4-.15)+.0025*.15)
})
test('a roof carries its own snow between an open street and a garage',()=>{
  const b=new Budget(t)
  b.advance(t+1.5*hour,snow)
  const out=b.read(open)
  b.advance(t+3*hour,snow)
  // Under cover nothing lands. What came in settles at the same rate.
  const inside=b.follow(out,t+1.5*hour,0,0)
  close(inside.L+inside.P,6);close(inside.P,.3)
  const outside=b.follow(out,t+1.5*hour,1,1)
  close(depth(outside),b.read(open).depthM)
  b.advance(t+20*hour,source(0,4))
  assert.deepEqual(b.follow(out,t+1.5*hour,0,0),{L:0,P:0})
})
test('recorded sunshine keeps its directions, heat shares and a fixed size',()=>{
  const {clock,weather}=season('2026-03-20',17),b=naturalHistory(clock,weather,climate)
  const rays=sunlight(b.rows,b.first)
  assert.ok(rays.length>20&&rays.length<=48&&rays.length%4===0)
  let share=0
  for(let i=0;i<rays.length;i+=4){
    close(Math.hypot(rays[i],rays[i+1],rays[i+2]),1);assert.ok(rays[i+1]>0)
    share+=rays[i+3]
  }
  close(share,1)
  assert.deepEqual(sunlight([snow(t,t+hour),source(0,4)(t+hour,t+2*hour)],0),[0,.6,.8,1])
  assert.deepEqual(sunlight([snow(t,t+hour)],0),[])
  weather.stop()
})
test('a contact reads the shade map between its texels and fades out at the edge',()=>{
  const width=448,data=new Uint8Array(4*width*width),map={x:10,z:-20,width,data}
  // Shade everything south of the centre. North is at the top of the map.
  for(let j=0;j<width;j++)for(let i=0;i<width;i++)data[4*(i+j*width)+2]=j<width/2?0:255
  assert.equal(sunshine(map,10,-10),0);assert.equal(sunshine(map,10,-30),1)
  close(sunshine(map,10,-20),.5)
  close(sunshine(map,10,24),.5)
  assert.equal(sunshine(map,10,28),1);assert.equal(sunshine(map,80,-20),1);assert.equal(sunshine(null,0,0),1)
})

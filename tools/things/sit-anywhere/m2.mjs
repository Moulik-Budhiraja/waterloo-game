import assert from 'node:assert/strict'
import {cycles} from '../../../src/things/sit-anywhere/rest.ts'
const near=(a,b)=>assert(Math.abs(a-b)<.001,a+' != '+b)
const all=['backless','blocked','backed','stool','desk','flip','low','ground','step','pair','reverse','taken','moving','lost','coffee','slice','coffee-stop','slice-stop','coffee-invalid','slice-invalid','phone','laptop','revoked']
export default async function run(replay){
 const errors=[]
 for(const name of process.argv.length>3?process.argv.slice(3):all){
  if(['bench','touch','leaf','yellow','silver'].includes(name)){
    try{await replay.reset(name,{view:name==='touch'?'bench':name})}catch(err){console.error('FAILED',name,err);errors.push(name)}
    continue
  }
  try{await replay.reset(name,{view:name==='ground'?'grass':name==='step'?'steps':'bench',run:async({page,keyboard,at,after})=>{
    const item=name.split('-')[0],food=['coffee','slice'].includes(item)
    const fixture=['pair','reverse','taken','moving','lost','backed','stool','desk','flip','low','ground','step'].includes(name)
    await page.evaluate(async({name,item,food,fixture})=>{
      const {life,p,city,phys}=walk
      if(food){
        await foodLab.wait()
        const {pack,...base}=foodLab.fixture()
        const q={...base,key:item+'-1',batch:'fixture',to:{actor:'player',slot:'right'},verb:'issue'}
        const result=foodLab.contact(foodLab.preview(q),{clear:true})
        if(!result?.ok)throw Error(JSON.stringify(result))
        window.unit=q.id
      }
      if(name==='laptop'){
        const a=city.devices.a
        if(!city.state.property.device('fold',1,1,'player',50,()=>{
          a.offers.fold={buyer:'player',version:1,amount:50,seller:{id:1}}
          return true
        },true))throw Error('Laptop issue')
      }
      if(name==='revoked')city.devices.a.revoked=true
      if(fixture){
        if(name==='ground')window.A=walk.site.seat(p.x,p.y,p.z,Math.PI)
        if(name==='step')window.A=walk.site.seat(-12.2,4.3,105,-Math.PI/2)
        const yaw=A.seat,c=Math.cos(yaw),s=Math.sin(yaw),floor=p.y
        const right={...A,x:A.x-.6*c,z:A.z+.6*s,left:A}
        A.right=right
        const profile=['pair','reverse','taken','moving','lost'].includes(name)?'flip':name==='step'?'low':name
        window.dx=0;window.removed=false
        for(const q of [A,right]){
          const point=(f,y)=>({x:q.x+s*f,y:floor+y,z:q.z+c*f})
          const ground=name==='ground',step=name==='step'
          const hip=ground?point(0,0):step?{x:-12.2,y:4.3+.975/9,z:105}:point(.075,profile==='stool'?.75:.45)
          life.bench.bindSupport(q,{profile,hip,
            stance:ground?point(0,0):profile==='desk'?{x:q.x+.84*c,z:q.z-.84*s,y:floor}:point(.675,0),footHeight:profile==='stool'?floor+.3:floor,
            valid:()=>!window.removed,clear:()=>true,offset:()=>({x:window.dx,y:0,z:0})})
        }
        if(name==='taken')life.occupancy={free:q=>q!==right&&saved.free(q),take:q=>q===right?false:saved.take(q)}
      }
      walk.update(0,true)
    },{name,item,food,fixture})
    const down=await at(100,()=>keyboard.down('KeyE'),'down')
    assert(down.state)
    await at(150,()=>keyboard.up('KeyE'),'up')
    const T=550+500*down.state.length+(['ground','step'].includes(name)?250:0)
    const sat=await at(T,null,'sat')
    assert.equal(sat.state?.phase,'seated')
    const t=(ms,input,label)=>after('finish',ms,input,label)
    if(name in cycles||name==='blocked'||name==='step'){
      if(name==='blocked')await page.evaluate(()=>{
        const {p,phys}=walk,c=Math.cos(p.heading),s=Math.sin(p.heading)
        phys.outdoor.circle(p.x-.115*c-.35*s,p.z+.115*s-.35*c,.05,p.y+.57,.1)
      })
      for(const [i,expected] of (cycles[name]??(name==='step'?cycles.low:cycles.backless)).entries()){
        const r=await t(500+i*12000,null,'pose'+i)
        assert.equal(r.state.pose,name==='blocked'&&i===2?'neutral':expected)
        near(r.patch[1],r.state.hip.y)
      }
    }else if(fixture){
      if(name==='moving'||name==='lost')await page.evaluate(()=>{
        const {p,life}=walk,start=p.elapsed,step=life.step.bind(life)
        life.step=(dt,...args)=>{window.dx=Math.min(2,p.elapsed+dt-start);step(dt,...args)}
      })
      if(name==='lost'){
        await t(1000,null,'moved')
        await page.evaluate(()=>{window.removed=true})
        const r=await t(1010,null,'lost')
        assert.equal(r.events.filter(e=>e.event==='detached').length,1)
        near(await page.evaluate(()=>walk.p.vx),1);return
      }
      await t(100,()=>keyboard.down('KeyD'),'right')
      await t(200,()=>keyboard.up('KeyD'),'release')
      if(name==='reverse'){
        const cancel=await t(264,()=>keyboard.press('KeyE'),'reverse')
        assert.equal(cancel.state.phase,'unshifting')
        const original=await t(428,null,'restored')
        near(original.x,sat.x);near(original.y,sat.y);near(original.z,sat.z)
        assert.equal(original.state.phase,'rising')
        const end=await t(1800,null,'back')
        assert(!end.seat&&!end.state);assert(!end.events.some(e=>e.event==='shifted'))
        return
      }
      const mid=await t(264,null,'mid'),end=await t(428,null,'end')
      const dist=(r,ms)=>Math.hypot(r.x-sat.x-(name==='moving'?ms/1000:0),r.z-sat.z)
      near(mid.y-sat.y,name==='taken'?0:.149);near(dist(mid,264),name==='taken'?0:.3)
      near(dist(end,428),name==='taken'?0:.6);near(end.y,sat.y)
      assert.equal(end.events.filter(e=>e.event==='shifted').length,name==='taken'?0:1)
      const moved=await t(2000,null,'moved')
      near(moved.x-end.x,name==='moving'?1.572:0)
      await t(2100,()=>keyboard.press('KeyE'),'rise')
      const back=await t(3700,null,'back')
      near(back.x,37.20973231+(name==='moving'?2:0));assert(!back.seat)
    }else if(food){
      await page.mouse.move(480,270)
      const r=await t(100,()=>page.mouse.down(),'primary')
      assert.equal(r.motion,'eat');assert.equal(r.portions,3)
      await t(150,()=>page.mouse.up(),'release')
      const apex=await t(item==='coffee'?380:300,null,'lift')
      assert.equal(apex.motion,'eat');assert.equal(apex.portions,3)
      if(name.endsWith('stop')){
        const r=await t(500,()=>keyboard.press('KeyE'),'cancel')
        assert.equal(r.state.phase,'rising');assert(!r.motion);assert.equal(r.portions,3)
        assert.equal(r.inputs.filter(e=>e[0]==='cancel').length,1)
        assert(!(await t(2000,null,'back')).seat)
      }else if(name.endsWith('invalid')){
        await t(500,()=>page.evaluate(()=>{walk.life.portionReceipt=undefined}),'invalidate')
        const r=await t(600,null,'refused')
        assert(!r.motion);assert.equal(r.portions,3)
        assert.equal((await t(700,()=>keyboard.press('KeyE'),'stand')).state.phase,'rising')
      }else{
        if(item==='coffee')await t(980,null,'level')
        assert.equal((await t(1580,null,'before')).portions,3)
        assert.equal((await t(1581,()=>page.evaluate(()=>{
          const {life,p,controls,chase,phys}=walk
          life.step(0,p,controls.tick(0,chase),chase,phys)
        }),'after')).portions,2)
        await t(1681,()=>keyboard.press('KeyE'),'stand')
        assert(!(await t(2800,null,'back')).seat)
        if(item==='coffee'){
          const left=await page.evaluate(async()=>{
            for(const args of [[-705,-694,0,1.03],[37.20973231,42.02292283,.88496976,.78]]){
              if(!await walk.go(...args))throw Error('Area reload failed')
              walk.update(0,true)
              if(walk.life.seat||walk.life.bench.read())throw Error('Stale seat')
            }
            return foodLab.receipt().units.find(u=>u.id===window.unit)?.left
          })
          assert.equal(left,2)
        }
      }
    }else{
      await t(100,()=>keyboard.press('KeyP'),'phone')
      if(name==='laptop')await t(200,()=>page.locator('#phonePanel button').filter({hasText:/open laptop/i}).first().click({timeout:5000}),'laptop')
      const r=await t(2100,null,'ready')
      assert.equal(r.state.device,name==='revoked'?'':name==='phone'?'Phone':'Laptop')
      await t(2200,()=>keyboard.press('Escape'),'close')
      assert.equal((await t(3300,null,'rest')).state.device,'')
    }
  }})}catch(err){console.error('FAILED',name,err);errors.push(name)}
 }
 assert.deepEqual(errors,[])
}

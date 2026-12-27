// The spec's frozen ordering, using the production tool and shelf rules.
// Each success has its own inventory and durable wear journal.
import assert from 'node:assert/strict'
import {createCrafting} from '../../../src/things/crafting-system/index.ts'
import {products,materials} from '../../../src/things/crafting-system/catalogue.ts'
import {createInventory,itemId,bin,key} from '../../../src/things/inventory-and-ownership/index.ts'
import {equipmentTools,shelfReason} from '../../../src/things/electronics-bench/city.ts'

const family='electronics-bench',point={x:0,y:1.05,z:0},actor='player',id='control'
const rows=products.flatMap(p=>p.routes.filter(r=>r.families.includes(family)).map(r=>({p,r})))
const fits=m=>m.def.size.toSorted((a,b)=>b-a).every((v,i)=>v<=[500,450,140][i])
export function trials(){
  const runs=[],oversize=[],short=[],extra=[]
  for(const {p,r} of rows){
    const bill=r.slots.map(s=>materials.find(m=>m.id===s.require.form)),route=key(p.id,r.id)
    const mismatch=shelfReason(p),exception=bill.length>4||bill.some(m=>!fits(m))
    const truck=p.id==='remote-toy-truck'&&r.id==='program'
    for(const mode of mismatch?['output']:exception?['short',...truck?['mat']:[]]:['loss','make']){
      const inv=createInventory(undefined,()=>true),unit=itemId(id,id),place={anchor:id,city:'Waterloo',room:'E5',level:1}
      inv.register(id,1,{units:[{key:id,owner:'team',place:{anchor:id,offsite:true},def:{kind:'store',fixed:true,
        mass:48000,size:[1200,1350,750],bins:{input:bin([500,450,140],5000,4),output:{...bin([400,300,150],2000,1),separate:true}}}}]})
      const runtime=createCrafting({inventory:inv,minute:()=>720,clear:()=>true,seed:37}),c=runtime.service
      c.registerActor(actor,{read:()=>({...place,feet:{x:0,y:0,z:.8},ready:true})})
      c.registerStation({id,place,family,point,slots:1,base:{...point,y:0},equipment:unit,
        tools:equipmentTools(id,Math.max(...r.needs.map(n=>n.level))),
        process:()=>mismatch?{reason:mismatch}:undefined,input:{unit,slot:'input'},output:{unit,slot:'output'}})
      let tray=0,grams=0
      const stock=[]
      for(const [i,m] of bill.entries()){
        const inTray=tray<4&&fits(m)&&grams+m.def.mass<=5000
        if(inTray){tray++;grams+=m.def.mass}
        if(!inTray&&mode==='short')continue
        const location=inTray?{parent:unit,slot:'input'}:{...place,support:'mat',xyz:[.25,.912,-.4],q:[0,0,0,1]}
        const issued=c.supply(actor,r.slots[i].id,m.id,actor,location,'fixture')
        assert.equal(issued.status,'committed',route+' '+issued.reason)
        stock.push(issued.id)
      }
      const preview=c.preview(actor,id,route)
      if(mode==='output'||mode==='short'){
        assert.ok(!preview.plan&&stock.every(k=>inv.get(k)),route)
        if(mode==='output'){
          assert.equal(preview.reason,mismatch,route)
          oversize.push({route,mismatch})
        }else{
          assert.ok(preview.shortages.length,route)
          short.push({route,shortages:preview.shortages})
        }
        runtime.dispose();continue
      }
      assert.ok(preview.plan,route+' '+preview.reason)
      const events=[],draw=preview.failure-Number(mode==='loss')
      runtime.test.force(draw);c.subscribe({},e=>events.push(e))
      assert.equal(c.start(preview.plan,c.nextStart(actor)).status,'started')
      for(let i=0;i<Math.round(preview.seconds*100);i++)runtime.advance(.01)
      const results=events.filter(e=>e.type==='result')
      assert.equal(results.length,1,route)
      const {item,lost,outcome,waste}=results[0].result
      const row={route,draw,outcome,waste}
      if(mode==='loss'){
        assert.equal(outcome,'failed')
        assert.equal(lost,stock[r.slots.findIndex(s=>s.id===r.loss)])
        assert.deepEqual(stock.filter(k=>!inv.get(k)),[lost])
        assert.equal(c.waiting(actor,id),undefined)
      }else{
        assert.equal(outcome,'made')
        assert.equal(c.collect(actor,id,item).status,'committed')
        assert.equal(c.collect(actor,id,item).status,'refused')
        const effects=[]
        c.registerVessel({id:'target',use:p.use,on:p.effect.on,read:()=>({open:true,point}),mix:e=>effects.push(e.effect)})
        assert.equal(c.use(actor,item).status,'used')
        assert.deepEqual(effects,[p.effect])
        const restored=createCrafting({inventory:createInventory(structuredClone(inv.save()),()=>true),
          minute:()=>720,clear:()=>true,saved:runtime.save()})
        row.uses=restored.service.product(item).uses
        assert.equal(row.uses,preview.quality-1)
        restored.dispose()
      }
      ;(mode==='mat'?extra:runs).push(row)
      runtime.dispose()
    }
  }
  assert.deepEqual([runs.length,short.length,oversize.length,extra.length],[112,6,15,1])
  return {runs,short,oversize,extra}
}

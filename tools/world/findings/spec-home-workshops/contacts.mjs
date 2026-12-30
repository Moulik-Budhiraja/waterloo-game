// Detached controls for the current Crafting guard. No household or renderer is installed.
import assert from 'node:assert/strict'
import {createInventory, itemId, key, bin} from '../../../../src/things/inventory-and-ownership/index.ts'
import {createCrafting} from '../../../../src/things/crafting-system/index.ts'

for (const trial of ['complete', 'deny', 'miss', 'revoke', 'after', 'unforced']) {
  const inventory = createInventory()
  const place = {city:'Waterloo', room:'garage', level:0, anchor:'B'}
  const unit = itemId('fixture', 'B', 0)
  const output = {...bin([400,300,150],2000,1), separate:true}
  inventory.register('fixture', 1, {units:[{
    key:'B', owner:'H', place:{...place, xyz:[0,0,4], q:[0,0,0,1]},
    def:{kind:'bench', size:[1800,1200,800], mass:95000, fixed:true,
      bins:{input:bin([500,450,140],5000,4), output}}
  }]})
  const runtime = createCrafting({inventory, minute:()=>29860860, clear:()=>true, seed:12345})
  const s = runtime.service
  let permitted = trial !== 'deny'
  const events = []
  s.subscribe({}, e => events.push(e.type+'@'+Math.round(e.elapsed*1000)))
  s.registerActor('player', {read:()=>({...place, feet:{x:0,y:0,z:2.8}, ready:true})})
  s.registerStation({id:'B', family:'wood-bench', equipment:unit, place, slots:1,
    base:{x:0,y:0,z:3.6}, point:{x:0,y:1.05,z:3.6},
    input:{unit,slot:'input'}, output:{unit,slot:'output'},
    tools:[{id:'edge',capability:'carving',level:1,exclusive:true}],
    sample:()=>({open:true,power:true,permitted,tip:trial === 'miss' ? .021 : .020}),
    guard:()=>({contact:()=>{events.push('guard');return permitted},release:()=>events.push('release')})})
  const blank = s.supply('player','trial','hardwood-blank','player',{parent:unit,slot:'input'},'fixture')
  assert.equal(blank.status, 'committed')
  if (trial !== 'unforced') runtime.test.force(10)
  s.select('player','B',key('wooden-spoon','blank'))
  const offer = s.offer('player','B')
  if (offer) {
    assert.equal(s.start(offer.plan,s.nextStart('player')).status,'started')
    const cut = trial==='revoke' ? .501 : trial==='after' ? 2.301 : 2.4
    runtime.advance(cut)
    permitted = false
    runtime.advance(2.5-cut)
  } else assert.equal(trial,'deny')
  const goods = inventory.contents(unit).map(v=>v.def.kind)
  const made = trial === 'complete' || trial === 'after'
  assert.deepEqual(goods, made ? ['wooden-spoon'] : trial === 'unforced' ? [] : ['hardwood-blank'])
  const points = s.practice('player','wood').points
  assert.equal(points, made ? 2 : trial === 'unforced' ? 1 : 0)
  if (made) assert.deepEqual(events.slice(-5), ['commit@2300','result@2300','practice@2300','recover@2300','finish@2400'])
  if (trial === 'revoke') assert.deepEqual(events.slice(-4), ['guard','release','stroke@500','cancel@501'])
  if (trial === 'deny') assert.deepEqual(events, [])
  if (trial === 'miss') assert.deepEqual(events.slice(-2), ['miss@500','finish@600'])
  console.log(trial, JSON.stringify(events), goods, points)
  runtime.dispose()
}

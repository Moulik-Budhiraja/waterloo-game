// Node 24 from source. These are isolated Inventory trials, never player inputs.
import assert from 'node:assert/strict'
import {globSync,readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {createInventory,itemId,profiles} from '../../../../src/things/inventory-and-ownership/index.ts'

const files=globSync(['src/**/*.{ts,mjs,css}','tests/**/*.mjs','tools/**/*.{mjs,js,py}','index.html'])
  .filter(f=>!f.includes('/spec-held-item-use/')).sort()
const read=f=>readFileSync(f,'utf8')
const targets={
  dispatch:/\binventoryPrimary\b|bindUse\(|\.dispatch\(|\bprimary\(city:|\.selection\(['"]player/,
  primary:/\bMouse0\b|#primary\b|\bprimaryText\b|['"]primary['"]|\.arbitration\??\.edge\(/,
  switching:/\bKeyQ\b|\.zoom\(|['"]wheel['"]|\.mouse\.wheel\(/,
  transfer:/\bfinishPortion\b|\.equip\(|\.throwItem\(|\.product\b|\bproperty\??\.food|\.resolveStrike\(|\.punch\(/
}
const callers=Object.fromEntries(Object.keys(targets).map(k=>[k,[]]))
for(const file of files){
  const code=read(file)
  for(const [key,re] of Object.entries(targets))if(re.test(code))callers[key].push(file)
}
const consumers=load().filter(x=>x.deps.includes('held-item-use')).map(x=>x.id)
const products=read('src/city-state.ts').match(/export const prices:Record<Product,number>=\{([^}]+)\}/)[1]
  .split(',').map(s=>s.split(':')[0])
const guides=read('src/field-guides.ts')
const titles=guides.match(/title:'/g).length,spreads=guides.match(/^    \['/gm).length
const assets=globSync('public/assets/**/*.glb').filter(s=>/umbrella|sandwich|hockey|spray|device|book|reader|satchel|sport/i.test(s)).sort()
const actor='player',producer='fixture',unit=k=>itemId(producer,k)
const pocket={actor,slot:'pocket2'},packed={parent:unit('pack'),slot:'main'}
const phone=unit('phone'),cup=unit('coffee'),stick=unit('stick')
const inv=createInventory()
inv.register(producer,1,{units:[
  {key:'pack',owner:actor,place:{actor,slot:'back'},def:profiles.pack},
  {key:'phone',owner:actor,place:pocket,def:{...profiles.phone,use:'torch'}},
  {key:'coffee',owner:actor,place:packed,def:{kind:'coffee',mass:350,size:[90,90,140],portions:3,use:'life'}},
  {key:'stick',owner:actor,place:{anchor:'rack',offsite:true},def:{kind:'stick',mass:400,size:[1100,180,30],hands:2}}
]})
const trials=[]
function move(changes,expected){
  const q={actor,producer,serial:inv.serial(producer),minute:720,changes,expected:{}}
  const plan=inv.preview(q)
  assert.equal(plan.reason??plan.status,expected)
  if(plan.status==='valid'){
    q.expected=plan.expected
    assert.equal(inv.commit(q).status,'committed')
    assert.equal(inv.commit(q).status,'duplicate')
  }
  const reloaded=createInventory(inv.save())
  const selection=inv.selection(actor)
  assert.equal(reloaded.selection(actor),selection)
  trials.push({expected,selection,grips:inv.held(actor).filter(u=>u.grip).map(u=>[u.def.kind,u.grip])})
}
const seen=[]
const dispatch=()=>inv.dispatch(actor,()=>seen.push('fists'))
move([{id:cup,kind:'hold'}],'valid')
dispatch()
const remove=inv.bindUse('life',id=>seen.push(id))
dispatch()
remove()
move([{id:cup,kind:'stow',place:packed},{id:phone,kind:'hold'}],'valid')
move([{id:phone,kind:'stow',place:pocket},{id:stick,kind:'hold'}],'valid')
move([{id:stick,kind:'stow',place:packed},{id:cup,kind:'hold'}],'size')
assert.equal(inv.selection(actor),stick)
assert.deepEqual(seen,['fists',cup])
console.log(JSON.stringify({consumers,products,titles,spreads,assets,trials,seen,callers},null,2))

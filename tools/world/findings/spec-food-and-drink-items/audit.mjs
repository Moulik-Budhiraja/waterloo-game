// Run from the printed source root with Node 24. Writes JSON only to stdout.
import {globSync,readFileSync} from 'node:fs'
import {Box3,Group,Vector3} from 'three'
import {data,interior,site,venues} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {storeys} from '../../../../src/levels.ts'
import {prices} from '../../../../src/city-state.ts'
import {portions} from '../../../../src/life.ts'
import {Gestures} from '../../../../src/gestures.ts'
import {catalogue} from '../../../../src/things/economy/prices.ts'
import {load} from '../../wishlist.mjs'

const products=Object.keys(prices),points=[]
let levels=0
for(const l of venues)for(const level of storeys(l)){
  const r=interior(l,level)
  levels++
  for(const q of actions(r))if(q.product)points.push({
    id:l.b.id,level,product:q.product,label:q.label,xyz:[q.x,q.y,q.z],radius:q.radius})
}
const outdoors=[...new Set([...site.points.cells.values()].flat())].filter(q=>q.product)
const models=products.map(product=>{
  const obj=new Gestures().grab({group:new Group(),model:{visible:true}},product)
  // Root mesh only. Exclude detachable utensils, fillings and moving sauce.
  const mm=new Box3().setFromBufferAttribute(obj.geometry.attributes.position).getSize(new Vector3())
  return {product,cents:prices[product]*100,portions:portions[product],
    indoor:points.filter(q=>q.product===product).length,exterior:outdoors.filter(q=>q.product===product).length,
    rootMm:mm.toArray().map(x=>Math.round(1000*x)),rootTriangles:obj.geometry.index.count/3}
})
const patterns={
  orders:/\b(?:unopenedOrder|exchangeContact|TakeoutBox|chickenBox|sauceLimit|finishPortion|renisonLunch|hotLines|canShare|throwItem)\b|\.(?:purchase|handoff|equip|refill|share|buy|launch)\(|\.portions\b|\b(?:d|data|life|city|state|property)\??\.(?:product|item|meals|projectile|food|charge|refill)\b/,
  model:/\b(?:lazeez-food|gestures|takeout|picnic-view|renison-exchange|city-state|inventory-and-ownership\/city)\b|\.hands\.(?:held|models|pose)|\bGestures\b/,
  services:/\b(?:counterLabel|atTill|serveShop|food-counter|lunchReceived|riceOrder|beverage|shopgoods|pastryCase)\b|\.counter\(|\b(?:product|refill|hotSauce):/,
  probes:/waterloo\.city\.1|#(?:act|phonePanel)\b|\.life\.(?:offer|act|execute|candidates)|\b(?:Take a sip|Take a bite|Grab a cold drink|Get a canned tea)\b/
}
const callers=Object.fromEntries(Object.keys(patterns).map(key=>[key,[]]))
for(const path of globSync(['src/**/*.ts','src/**/*.mjs','tests/**/*.mjs','tools/**/*.mjs','tools/**/*.py']).sort()){
  if(path.includes('/spec-food-and-drink-items/'))continue
  const text=readFileSync(path,'utf8')
  for(const [key,re] of Object.entries(patterns))if(re.test(text))callers[key].push(path)
}
const offers=catalogue.filter(r=>['pickup','catering'].includes(r.channel))
const profiles=readFileSync('design/specs/shop-stock-and-assortment.md','utf8').split('\n')
  .filter(s=>/^\d+\. .* carries /.test(s)||/^\d+\. .* carry /.test(s))
const edible=profiles.flatMap(s=>{
  const id=parseInt(s,10)
  // Ordinals in the numbered profiles. Separate retail food from pet and non-food lines.
  const selected={2:[1,2,4],8:[3],45:[1,2,3],50:[1,2,4],52:[1]}
  const all=[1,4,5,7].includes(id)||id>=13&&id<=32
  return (all?[1,2,3,4]:selected[id]??[]).map(i=>[id,i])
})
const consumers=load().filter(i=>i.deps.includes('food-and-drink-items')).map(i=>i.id).sort()
const assets=globSync('public/**/*.glb').filter(s=>/(food|coffee|bubble|pizza|takeout|drink|shawarma|poutine)/i.test(s))
console.log(JSON.stringify({date:data.date,venues:venues.length,levels,indoor:points.length,
  buildings:new Set(points.map(p=>p.id)).size,outdoor:outdoors.length,labels:new Set(points.map(p=>p.label)).size,
  products:models.length,models,assets,consumers,economy:offers.length,profiles:profiles.length,edible:edible.length,
  witnesses:points.filter(p=>[39606058,555850424].includes(p.id)),callers,
  outside:outdoors.map(q=>[q.product,q.label,q.x,q.y,q.z]),points},null,2))

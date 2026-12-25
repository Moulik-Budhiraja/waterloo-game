import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Context} from '../feature-modules/index.ts'
import {space} from '../held-props-and-grips/impact.ts'
import type {Grips} from '../held-props-and-grips/index.ts'

// Start with issuers, including dormant ones. A service point isn't a unit.
// Only count a supported loose placement once, never the contents of a bag.
export function coverage(ctx:Context){
  const graph=ctx.get<Inventory>('inventory-and-ownership'),grips=ctx.get<Grips>('held-props-and-grips')
  const sources=new Set(['city-property','satchels','response','lester','oak','resident-model','food-and-drink-items'])
  for(const row of graph.save().entries){
    if('source' in row)sources.add(row.source)
    if('request' in row)for(const c of row.request.changes)sources.add(JSON.parse(c.id)[0])
  }
  const here=space(ctx),seen=new Set<string>(),groups=new Map<string,string[]>()
  const dormant=new Set(sources)
  for(const source of sources)for(const unit of graph.byProvider(source)){
    dormant.delete(source)
    const {id,def,place,grip}=unit
    if(seen.has(id))throw Error('Duplicate unit '+id)
    seen.add(id)
    const local='xyz' in place,city=local?place.city:unit.holder==='player'?here.city:'unlocated'
    const support=local?place.support??'ground':'parent' in place?'container':'actor' in place?place.slot:'offsite'
    const status=grip?'held':!local?support:unit.sealedBy?'sealed':def.fixed?'fixed':grips.flight(id)?'flight':
      place.city!==here.city||place.room!==here.room||place.level!==here.level?'other layer':
      source==='satchels'?'satchel':source==='lester'?'Lester household handoff':place.anchor===JSON.stringify(['loose',id])&&
        (def.kind==='phone'||def.kind==='pack'||ctx.city.state.data.property?.looseFood?.[id])?'loose-prop':'issuer only'
    const key=JSON.stringify([city,source,def.kind,support,def.hands??1,status])
    if(!groups.has(key))groups.set(key,[])
    groups.get(key)!.push(id)
  }
  return {here,registered:seen.size,dormant:[...dormant],cities:['Waterloo','Kitchener','unlocated'].map(city=>({
    city,groups:[...groups].filter(([key])=>JSON.parse(key)[0]===city).map(([key,ids])=>({key:JSON.parse(key),ids}))}))}
}

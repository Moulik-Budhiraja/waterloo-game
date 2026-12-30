// Read only the live world. Court issuers have a different graph and must
// never add a carrier to this report. Record dormant assignments separately.
import type {Context} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {profileKey} from './registry.ts'
import type {Grips} from './index.ts'
import {space} from './impact.ts'

export function coverage(ctx:Context,grips:Grips){
  const s=ctx.get<Inventory>('inventory-and-ownership'),people=ctx.get<Residents>('resident-model')
  const {city,avatar}=ctx,here=space(ctx)
  const sources=new Set(['satchels','response','oak','lester','city-property'])
  for(const e of s.save().entries){
    if('source' in e)sources.add(e.source)
    if('request' in e)for(const change of e.request.changes)sources.add(JSON.parse(change.id)[0])
  }
  const visible=new Map<string,string>(),bags=new Set<string>()
  if(avatar.group.visible)visible.set('player',city.drive.car?'vehicle':city.life.seat?'seat':'walk')
  for(const r of ctx.people.selected){
    const id=people.resolve('city',r.id)
    if(id&&r.actor?.person.group.visible)visible.set(id,r.action)
    if(id&&city.satchels.last.has(r.id))bags.add(id)
  }
  type Row={city:string,source:string,stance:string,profile:string,eligible:string[],attached:string[],
    released:string[],inferred:string[],missing:string[],refused:string[],pending:string[],dormant:string[]}
  const rows=new Map<string,Row>(),registered=grips.catalogue()
  for(const source of [...sources].sort())for(const u of s.byProvider(source)){
    const {id,def,place}=u
    const world='xyz' in place
    if(!world&&!('actor' in place&&['right','left','back','shoulder'].includes(place.slot)))continue
    const carried='actor' in place&&(place.actor==='player'||source!=='satchels'||bags.has(place.actor))?
      visible.get(place.actor):undefined
    const stance=world?'ground':carried??'offscreen',town=world?place.city:here.city
    const profile=profileKey(def.kind,def.use==='life'?'life':def.kind==='pack'?'student':'default')
    const key=JSON.stringify([town,source,stance,profile])
    if(!rows.has(key))rows.set(key,{city:town,source,stance,profile,eligible:[],attached:[],
      released:[],inferred:[],missing:[],refused:[],pending:[],dormant:[]})
    const row=rows.get(key)!,read=grips.read(id),binding=registered.find(p=>p.key===profile)
    if(world){row.released.push(id);continue}
    if(!carried&&!read){row.dormant.push(id);continue}
    row.eligible.push(id)
    if(binding?.inferred)row.inferred.push(id)
    if(!binding)row.missing.push(id)
    else if(read?.available)row.attached.push(id)
    else if(read)row.pending.push(id)
    else row.refused.push(id)
  }
  return {here,registered,sources:[...sources].sort(),cities:['Waterloo','Kitchener'].map(city=>({
    city,groups:[...rows.values()].filter(row=>row.city===city)}))}
}

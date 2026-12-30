import {rail,road,bus,bicycle,route,vehicleId,couplings} from './carrier.ts'
import {parked} from '../../terminal-plan.ts'
import {byId} from './parking.ts'
import type {RoadService} from './index.ts'
import type {providers} from './providers.ts'

export function census(service:RoadService,fleet:ReturnType<typeof providers>){
  const counts:Record<string,number>={},unbound:string[]=[],leases:Record<string,string[]>={}
  for(const [id,p] of byId){
    const pages=service.leases(id)
    if(pages.length)leases[id]=pages.sort()
    if(!fleet.layout(p.model)||!service.definition(p.model))unbound.push(id)
  }
  const current=fleet.inventory()
  let seats=0,doors=0,chairs=0
  for(const [id,r] of current){
    counts[r.provider]=(counts[r.provider]??0)+1
    const model=fleet.layout(r.model)
    if(!model||byId.has(id)){unbound.push(id);continue}
    if(r.provider==='terminal'){seats+=model.places.length;doors+=model.passages.length}
    if(r.provider==='ion')chairs+=model.places.length
    if(r.provider==='traffic'&&r.controller==='remote')counts.away=(counts.away??0)+1
  }
  return {counts,unbound,leases,seats,doors,chairs,total:byId.size+current.size}
}
export function exercise(){
  const models=[road(0),road(1,true),bus(parked[0]),bicycle,rail(true)]
  const ids=models.map(r=>vehicleId('fixture',r.model))
  const train=route(ids[4],models[4],255.994428,'agency')
  const car=route(vehicleId('fixture','route'),road(1),194.612,'resident')
  const links=couplings()
  return {models,ids,
    board(){
      return Array.from({length:201},(_,i)=>{
        const place=models[4].places[i]
        return train.board('rider-'+String(i+1).padStart(3,'0'),place?.key??'overflow',()=>place?.passage.endsWith('/1'))
      })
    },
    train:train.read,translate:()=>train.advance(1,.3,10/3),
    car:car.read,
    event(t:number){
      switch(t){
        case 0:return car.board('R','driver',()=>true)&&car.board('S','passenger',()=>true)&&
          car.secure('parcel',1,[1,2])&&(car.fail('lamp-low-left'),car.advance(1,0,2))
        case .5:return car.advance(1,t,2)&&car.handoff(1,true)
        case 2.5:return car.advance(2,t,2)&&car.handoff(2,false)
        case 2.6:return car.advance(1,t,100)
        case 2.7:return links.link(car.read().id,car.read().id)
        case 2.8:return car.advance(3,t,0)&&car.replace('R','T',true)
        case 2.9:return route(vehicleId('fixture','other'),models[0],0,'other').read()
      }
    }}
}

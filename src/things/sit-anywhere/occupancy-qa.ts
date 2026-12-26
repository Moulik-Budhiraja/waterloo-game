import {Mesh,SkinnedMesh} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {pointKey} from '../interaction-arbitration/live.ts'
import {cityOwner,descriptions} from '../smart-object-actions/city.ts'
import {keyOf,type SmartActions} from '../smart-object-actions/index.ts'
import {smartCourts} from '../smart-object-actions/thing.ts'
import type {Bench} from './thing.ts'

// Only the local capture adapter imports this fixture. Use the same registered
// room slots as Life and sit-anywhere. Never change the interaction resolver
// or insert these test bodies into the live resident population.
export function reserveChairs(ctx:Context,target:number[]){
  const {city:{life,cam},people,player,rooms}=ctx
  const room=rooms.active,bridge=life.occupancy
  const actions=ctx.get<SmartActions>('smart-object-actions')
  const court=smartCourts.get(ctx.city)
  if(!court||!room||!bridge||!life.bench||life.bench!==ctx.get<Bench>('sit-anywhere'))
    throw Error('Missing room occupancy owner')
  court.syncRooms()
  const seats=descriptions(room.activity,room)
  const offers=life.candidates(player,cam,rooms,room.activity,people)
  const rows=offers.flatMap(({point:q,scope})=>{
    if(q?.seat===undefined)return []
    const seat=seats.get(q)
    if(!seat||!bridge.free(q))throw Error('Missing reachable chair registration')
    return [{q,id:pointKey(q,scope),key:keyOf(cityOwner,seat),slot:[seat.slots[0].id]}]
  }).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
  const chosen=rows.filter(({q})=>Math.hypot(q.x-target[0],q.y-target[1],q.z-target[2])<=.001)
  if(rows.length<2||new Set(rows.map(r=>r.id)).size!==rows.length||chosen.length!==1)
    throw Error('Missing chair or competing seats')

  const clear:(()=>void)[]=[]
  function dispose(){for(const remove of clear.splice(0).reverse())remove()}
  try{
    const cast=rows.map(({id,key,slot,q},index)=>{
      const person=people.createBody(people.models[0],people.appearance(0,index).palette)
      let release:(()=>void)|undefined
      function remove(){
        release?.()
        release=undefined
        person.group.removeFromParent()
        person.releaseRig()
        person.group.traverse(o=>{
          if(o instanceof Mesh)o.geometry.dispose()
          if(o instanceof SkinnedMesh)o.skeleton.dispose()
        })
        person.material.dispose()
      }
      clear.push(remove)
      person.identify('chair-fixture',id)
      if(!person.body)throw Error('Missing occupant rig '+id)
      release=actions.occupy(key,slot,person.body.id,'sit-anywhere')
      if(!release)throw Error('Cannot reserve '+id)
      const {x,y,z}=q
      person.ambient.value=1
      person.pose({x,y,z,heading:q.seat!+Math.PI,elapsed:player.elapsed,phase:0,
        moving:0,running:0,vy:0,land:0,grounded:true},()=>y,true,'seated')
      ctx.scene.add(person.group)
      const read=()=>{
        if(life.occupancy!==bridge||rooms.active!==room||!actions.inspect(key)?.ready)
          throw Error('Lost chair registration '+id)
        const {body,group,model,bones}=person
        return {id,point:[q.x,q.y,q.z],locked:!actions.free(key,slot,true),free:bridge.free(q),
          actor:body&&group.parent===ctx.scene&&group.visible&&model.visible?
            {id:body.id,feet:group.position.toArray(),hip:bones.Hips.position.y}:null}
      }
      const initial=read()
      if(!initial.locked||initial.free||!initial.actor)throw Error('Unconfirmed reservation '+id)
      return {id,read,remove}
    })
    const selected=cast.find(a=>a.id===chosen[0].id)!
    return {read:()=>cast.map(a=>a.read()),release(){
      const i=clear.indexOf(selected.remove)
      if(i!==-1)clear.splice(i,1)[0]()
    },dispose}
  }catch(error){dispose();throw error}
}

import {Vector3,type Object3D} from 'three'
import {humans,type Person} from '../../people.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Resident} from '../../crowd.ts'
import {skin} from './skin.ts'

// Read the winners after resident-model resolves role changes. Never hold a
// pooled actor or its old key between samples.
export function owners(ctx:Context){
  const residents=ctx.get<Residents>('resident-model')
  function present(){
    const rows=new Map<Person,string|undefined>()
    for(const ref of humans){
      const person=ref.deref()
      if(!person||person===ctx.avatar||person.role?.[0]==='player')continue
      let node:Object3D|null=person.group
      while(node&&node!==ctx.scene&&node.visible)node=node.parent
      if(node===ctx.scene)rows.set(person,residents.forBody(person))
    }
    return rows
  }
  function nearby(crowd:Resident[]){
    const rows=present()
    for(const r of crowd)if(r.actor)rows.delete(r.actor.person)
    const extra=[]
    for(const [person,id] of rows){
      const at=person.group.getWorldPosition(new Vector3())
      if(Math.hypot(at.x-ctx.player.x,at.z-ctx.player.z)>1.85||Math.abs(at.y-ctx.player.y)>2)continue
      extra.push({person,id,at})
    }
    return extra.sort((a,b)=>(a.id??'').localeCompare(b.id??''))
  }
  function audit(){
    const model=ctx.people.encounters.model
    const seen=new Set<string>(),duplicates:string[]=[],missing:string[]=[],people=[]
    for(const [person,id] of present()){
      const role=person.role??person.residentSource?.slice(0,2)
      if(!id||!skin(person))missing.push(JSON.stringify(role??person.body?.id??'anonymous'))
      if(id&&seen.has(id))duplicates.push(id)
      if(id)seen.add(id)
      people.push({id,role})
    }
    const parts=model.manifest(),profiles:Record<string,number>={}
    for(const {owner,profile,key} of parts){
      if(seen.has(key))duplicates.push(key)
      seen.add(key)
      const name=owner+'/'+profile
      profiles[name]=(profiles[name]??0)+1
    }
    const physics:Record<string,number>={}
    for(const {owner} of ctx.physics.bodies?.states()??[])physics[owner]=(physics[owner]??0)+1
    return {people,registered:residents.size(),physics,parts:parts.length,profiles,duplicates,missing}
  }
  return {nearby,audit}
}

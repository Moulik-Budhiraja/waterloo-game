import {Quaternion,Vector3} from 'three'
import {describeBody,type Body} from '../character-animation/rig.ts'
import {base,both,validate,type Profile,type Point} from '../held-props-and-grips/profiles.ts'
import type {assembly} from './assembly.ts'
import {service} from './index.ts'

// Inspection supplies authored candidates only. Custody and live grip registration come later.
export function patches(model:Awaited<ReturnType<typeof assembly>>,body:Body){
  const {key,bounds,contacts,sockets}=model.details
  const grip=sockets.find(s=>s.id==='grip')
  if(!grip)return
  const paired=bounds[2]>.5
  const holder=key.endsWith('-case')
  const gun=service.describe(key)
  const profile:Profile={...base,kind:key,variant:'base',minimum:paired?2:1,
    centre:paired?[0,-.31,.32]:holder?[.34,-.50,.08]:gun?[.22,-.32,.29]:[.2,-.28,.32],
    mode:paired?'shovel':holder?'bag':gun?'cup':'book',
    parts:contacts.map(c=>{
      if(c.type!=='box')throw Error('Expected rigid patch')
      return {part:c.part+'-'+c.id,centre:c.center,size:c.size}
    }),
    patches:both(sign=>{
      const s=paired&&sign<0?sockets.find(s=>s.id==='support')!:grip
      const nearest=profilePart(s.part,s.center)
      const point:Point=[...s.center]
      if(!holder&&(!paired||sign>0))point[0]=sign*nearest.size[0]/2
      const side=sign<0?'L':'R'
      const [,x,y,z]=describeBody(body).sockets['palm'+side]
      return {part:nearest.part+'-'+nearest.id,point,normal:[sign,0,0],tangent:[0,1,0],
        shape:holder?'hook':gun?'bar':'pinch',inferred:true,pad:[x,y,z],
        rotation:new Quaternion().setFromAxisAngle(new Vector3(0,1,0),sign*Math.PI/2).toArray()}
    })}
  validate(profile)
  return profile
  function profilePart(id:string,p:Point){
    const distance=(c:typeof contacts[number])=>new Vector3(...c.center).distanceToSquared(new Vector3(...p))
    const near=contacts.filter(c=>c.part===id).sort((a,b)=>distance(a)-distance(b))[0]
    if(near?.type!=='box')throw Error('Missing contact solid')
    return near
  }
}

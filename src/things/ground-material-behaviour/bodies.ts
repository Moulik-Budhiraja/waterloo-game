import type {Face} from '../physics-and-ragdoll/ground.ts'
import type {Material} from '../physics-and-ragdoll/impulses.ts'
import type {Kind} from './kinds.ts'
import type {Contact,Feel} from './resolve.ts'

// What the ground does to things that hit it or slide over it, as
// [friction, restitution]. The physics service combines each with the
// material of the other body.
const hard=[.7,.2],stones=[.7,.08],earth=[.7,.1],soft=[.8,.1]
const bodies:Readonly<Record<Kind,readonly number[]>>={
  asphalt:hard,concrete:hard,pavers:hard,gravel:stones,bed:stones,stoneDust:earth,dirt:earth,mud:[.8,.02],
  grass:soft,turf:soft,litter:soft,sand:[.8,.02],wood:[.5,.3],steel:[.4,.35],tile:[.5,.25],carpet:soft,
  snow:[.35,.03],ice:[.08,.25]
}
// Snow and ice move the numbers in tenths, so a name always means one pair.
export function groundMaterial({kind,cover,ice}:Pick<Feel,'kind'|'cover'|'ice'>):Material&{name:string}{
  const c=Math.round(cover*10),i=Math.round(ice*10)
  const [friction,restitution]=bodies[kind].map((v,n)=>{
    const snowy=(v*(10-c)+bodies.snow[n]*c)/10
    return (snowy*(10-i)+bodies.ice[n]*i)/10
  })
  const name=i===10?'ice':c===10&&!i?'snow':c||i?[kind,'snow',c,'ice',i].join('-'):kind
  return {name:'ground-'+name,friction,restitution}
}

// Contacts keep their material until something may have changed it. The
// weather says so often, so it is asked for at most twice a second.
const wait=.5
export function createBodies(at:(contact:Contact)=>Feel){
  let version=1,stale=false,time=0
  return {
    get version(){return version},
    material:({x,y,z,part,code,room}:Face)=>groundMaterial(at(room?{x,y,z,room}:{x,y,z,part,code})),
    changed(){version++},
    weather(){stale=true},
    update(now:number){
      if(!stale||now>=time&&now-time<wait)return
      stale=false;time=now;version++
    }
  }
}

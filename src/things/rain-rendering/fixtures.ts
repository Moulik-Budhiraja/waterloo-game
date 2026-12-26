import {Vector3} from 'three'
import {Queue,type Contact,type Reader} from './contacts.ts'

export function pool(x:number,z:number,y:number,radius:number,state:'liquid'|'solid',revision:number):Reader{
  if(![x,y,z,radius].every(Number.isFinite)||radius<0||!Number.isSafeInteger(revision)||!['liquid','solid'].includes(state))
    throw RangeError('Invalid pool')
  return (a,b)=>{
    if(a.y<=y||b.y>y)return null
    const point=new Vector3().lerpVectors(a,b,(a.y-y)/(a.y-b.y))
    if(Math.hypot(point.x-x,point.z-z)>radius)return null
    return {point,normal:{x:0,y:1,z:0},id:'fixture',frame:'world',revision,state,boundary:{circle:[x,z,radius]}}
  }
}

export function fill(count:number,liquid:number){
  if(!Number.isInteger(count)||count<0||count>18600||!Number.isInteger(liquid)||liquid<0||liquid>count)
    throw RangeError('Invalid fill')
  const q=new Queue()
  const hits:Contact[]=Array.from({length:count},(_,slot)=>({
    id:'fixture/'+slot,slot,receiver:'fixture',point:new Vector3(163,6.002,-372),normal:new Vector3(0,1,0),
    w:.5,strength:1,birth:1,kind:slot<liquid?'liquid':'hard'
  }))
  q.advance(1,hits.reverse())
  const rings=q.active.filter(c=>c.kind==='liquid').length,beads=3*(q.active.length-rings)
  const result={rings,beads,triangles:(rings+beads)*2,overflow:q.overflow,retained:q.active.length,last:q.active.at(-1)?.slot}
  q.advance(1.2,[])
  const at120=q.active.length
  q.advance(1.3,[])
  return {...result,at120,at130:q.active.length}
}

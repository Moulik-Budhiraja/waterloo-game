import {Vector3} from 'three'
import {check} from '../measure.mjs'

function fingerprint(obj,seatLift=0){
  const all=[]
  obj.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry
    const p=g.attributes.position
    all.push([g.index.count,[...new Set(Array.from({length:p.count},(_,i)=>{
      const v=new Vector3().fromBufferAttribute(p,i)
      if(v.y<.46)v.y=Math.fround(v.y+seatLift)
      return v.toArray().join(',')
    }))].sort()])
  })
  return JSON.stringify(all)
}
export function compare(original,p,obj,key,level){
    const ref=original.getObjectByName('Backed'+p.id[0].toUpperCase()+p.id.slice(1)+(level?'Far':''))
    check(fingerprint(obj)===fingerprint(ref,p.id==='timber'&&level===0 ? .00035 : 0),'geometry',key,ref.name)
}
export function contacts(points,level){
  const contacts=[]
  for(const side of [-1,1]){
    const leg=points.frame.filter(v=>Math.abs(v.x-side*.81)<.1)
    const foot=Math.min(...leg.map(v=>v.y))
    check(Math.abs(foot)<=.001,'foot',foot,0)
    const plate=leg.filter(v=>Math.abs(Math.abs(v.x-side*.81)-.075)<.00001&&Math.abs(v.y-.42037)<.01)
    const top=Math.max(...plate.map(v=>v.y))
    check(Math.abs(top-.42037)<=.001,'plate contact',top,.42037)
    const count=level?1:5
    for(let i=0;i<count;i++){
      const z=-.1802+i*.0983
      const bottom=Math.min(...points.timber.filter(v=>v.z>=z-.00001&&v.z<=z+(level ? .485 : .0918)+.00001).map(v=>v.y))
      contacts.push({side,board:i,gap:bottom-top})
      check(Math.abs(bottom-top)<=.001,'board gap',bottom-top,.001)
    }
  }
  return contacts
}

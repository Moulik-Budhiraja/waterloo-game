import {BufferAttribute,BufferGeometry,Mesh,Vector3} from 'three'

// Keep the shelf draw and damage key. Small moving attachments write into
// reserved space at its tail, rather than creating separate scene draws.
export function shelfBatch(shelf:Mesh,attachments:Mesh[]){
  const original=shelf.geometry
  const geometry=new BufferGeometry(),count=original.index!.count
  const capacity=count+3*4000
  const attribute=(size:number)=>new BufferAttribute(new Float32Array(capacity*size),size)
  const p=attribute(3),n=attribute(3),c=attribute(3),uv=attribute(2)
  geometry.setAttribute('position',p);geometry.setAttribute('normal',n)
  geometry.setAttribute('color',c);geometry.setAttribute('uv',uv)
  const v=new Vector3()
  let end=0
  function append(m:Mesh,base=false){
    const g=m.geometry,attrs=g.attributes
    const length=Math.min(g.drawRange.count,g.index?.count??attrs.position.count)
    if(end+length>capacity)throw Error('Printer attachment budget')
    if(!base)m.updateMatrix()
    for(let j=0;j<length;j++){
      const i=g.index?.getX(j)??j
      v.fromBufferAttribute(attrs.position,i)
      if(!base)v.applyMatrix4(m.matrix)
      p.setXYZ(end,v.x,v.y,v.z)
      v.fromBufferAttribute(attrs.normal,i)
      if(!base)v.applyQuaternion(m.quaternion)
      n.setXYZ(end,v.x,v.y,v.z)
      if(attrs.color)v.fromBufferAttribute(attrs.color,i)
      else v.set(.37,.42,.46)
      c.setXYZ(end,v.x,v.y,v.z)
      uv.setXY(end,attrs.uv?.getX(i)??.25,attrs.uv?.getY(i)??.25)
      end++
    }
  }
  append(shelf,true)
  shelf.geometry=geometry
  geometry.computeBoundingSphere()
  geometry.boundingSphere!.radius+=2
  let empty=false
  return {
    draw(){
      if(empty&&attachments.every(m=>!m.visible))return
      end=count
      for(const m of attachments)if(m.visible)append(m)
      empty=end===count
      for(const a of [p,n,c,uv]){
        a.clearUpdateRanges()
        if(end>count){a.addUpdateRange(count*a.itemSize,(end-count)*a.itemSize);a.needsUpdate=true}
      }
      geometry.setDrawRange(0,end)
    },
    dispose(){shelf.geometry=original;geometry.dispose()}
  }
}

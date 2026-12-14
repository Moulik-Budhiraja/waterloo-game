// Close rows of mapped tables do not have room for full-size A-frames.
// Recover the row axis from the other centres. Keep chairs on the open
// sides and face the benches into the nearest pavement.
export function streetFurniture(props){
  const seats=props.filter(q=>q[2]==='bench'||q[2]==='table')
  // At Westmount Place the mapped centre falls under the corner canopy.
  // Keep the full length west of the oblique PPX glass and clear of the pier.
  for(const p of seats)if(p[2]==='bench'&&Math.hypot(p[0]-373.32,p[1]-893.04)<.24){
    p[0]=371.906;p[1]=892.627
  }
  const remove=new Set()
  for(const [i,p] of seats.entries()){
    const [x,z,kind,yaw]=p
    if(remove.has(p))continue
    let length=kind==='table'?1.866:1.683
    let nearest
    for(const [j,q] of seats.entries()){
      if(i===j||remove.has(q)||!q[2].startsWith(kind))continue
      const d=Math.hypot(q[0]-x,q[1]-z)
      if(d<.19){remove.add(q);continue}
      if(d<length){nearest=q;length=d}
    }
    if(!nearest)continue
    const normal=Math.atan2(nearest[0]-x,nearest[1]-z)
    if(kind==='table'){
      p[2]='table-cafe'
      p[3]=normal
    }else{
      const a=normal+Math.PI*.5
      if(Math.abs(Math.cos(normal-yaw))<.69){
        p[2]='bench-compact'
        p[3]=a+(Math.cos(yaw-a)<0?Math.PI:0)
      }else p[3]=normal+Math.PI
    }
  }
  for(let j=props.length-1;j>=0;j--)if(remove.has(props[j]))props.splice(j,1)
}

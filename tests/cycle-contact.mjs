import assert from 'node:assert/strict'
export async function contact(page){
 const results=await page.evaluate(()=>{
 const c=walk.cycles, rows=[]
 for(const [i,x,z,dx,dz] of [[1,345,-292.74,81.98,-44.58],[0,382,-544.72,9.03,-7.89],[0,345,-292.74,81.98,-44.58],[1,347,-293.83,81.98,-44.58]]){
 const v=c.vehicles[i],saved={...v},k=i?'moto':'bike',model=c.root.getObjectByName(k)
 for(const sign of [1,-1]){
 v.at=v.at.clone().set(x,z);v.yaw=Math.atan2(-dx*sign,-dz*sign);v.roll=sign*1.73
 c.draw();model.updateMatrixWorld(true)
 const gaps=['Front','Rear'].map(end=>{
 // Rims and spokes can have more vertices than the rubber after batching.
 const wheel=model.getObjectByName(k+end),tire=wheel.getObjectByName(k+end+'Tire')
 if(!tire?.isMesh||tire.parent!==wheel)throw Error('Missing tire on '+k+end)
 const pos=tire.geometry.attributes.position,p=tire.position.clone()
 let gap=Infinity
 for(let j=0;j<pos.count;j++){
 p.fromBufferAttribute(pos,j).applyMatrix4(tire.matrixWorld)
 gap=Math.min(gap,p.y-walk.terrain.ground.at(p.x,p.z))
 }
 return Math.round(gap*10000)/10
 })
 let shadows=true
 model.traverse(m=>{if(m.isMesh&&(!m.castShadow||!m.receiveShadow))shadows=false})
 rows.push({k,x,z,sign,gaps,shadows})
 }
 Object.assign(v,saved)
 }
 c.draw();return rows
 })
 console.log(JSON.stringify(results))
 for(const row of results){assert.ok(row.gaps.every(g=>Math.abs(g)<4));assert.ok(row.shadows)}
}

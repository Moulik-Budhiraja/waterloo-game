import {PlaneGeometry,InstancedMesh,Matrix4,MeshStandardMaterial,type Scene} from 'three'
import {depth,type Water} from './water.ts'

// The room owner supplies supported 250 mm squares and clear edges. Never infer
// flow across a threshold from proximity alone. Keep the first seed while wet.
export type Square={row:number,column:number,edges:number[]}
export function spread(grid:Square[],seed:number){
  const seen=new Set<number>(),order:number[]=[]
  let frontier=[seed]
  while(frontier.length){
    const next=new Set<number>()
    for(const i of frontier.sort((a,b)=>grid[a].row-grid[b].row||grid[a].column-grid[b].column)){
      if(seen.has(i))continue
      seen.add(i);order.push(i)
      for(const j of grid[i].edges)if(!seen.has(j)&&grid[j]?.edges.includes(i)&&
        Math.abs(grid[i].row-grid[j].row)+Math.abs(grid[i].column-grid[j].column)===1)next.add(j)
    }
    frontier=[...next]
  }
  return order
}
export function pool(scene:Scene,squares:[number,number,number][]){
  const geometry=new PlaneGeometry(.25,.25).rotateX(-Math.PI/2)
  const material=new MeshStandardMaterial({color:0x375763,roughness:.12,transparent:true,opacity:.58,depthWrite:false})
  const mesh=new InstancedMesh(geometry,material,squares.length),matrix=new Matrix4()
  mesh.count=0;scene.add(mesh)
  function paint(w:Water){
    mesh.count=0
    for(const [i,[x,y,z]] of squares.entries()){
      const d=Math.min(10,depth(w,i))
      if(!d)break
      mesh.setMatrixAt(mesh.count++,matrix.makeTranslation(x,y+Math.max(.0003,d/1000),z))
    }
    mesh.instanceMatrix.needsUpdate=true
    mesh.computeBoundingSphere()
  }
  return {paint,release(){mesh.removeFromParent();mesh.dispose();geometry.dispose();material.dispose()}}
}

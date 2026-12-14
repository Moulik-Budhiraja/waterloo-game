// Project the actual geometry at either level of detail onto the survey grid.
// Include canopies, elevated walkways and plant rooms. A footprint with an
// inferred height does not establish which parts of it reached that height.
import {size,stride,code,roofFile} from './roof-observations.mjs'
import {MeshLambertMaterial,Vector3} from 'three'
import {Architecture} from '../../src/buildings.ts'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

export class RoofMap {
  grid=new Map()
  tiles=[]
  names=[null]
  addTriangle(id,a,b,c){
    const x=a.x,z=a.z,dx=b.x-x,dz=b.z-z,ex=c.x-x,ez=c.z-z,det=dx*ez-dz*ex
    if(Math.abs(det)<1e-8)return
    const minX=Math.ceil(Math.min(x,b.x,c.x)*2-.500001),maxX=Math.floor(Math.max(x,b.x,c.x)*2-.499999)
    const minZ=Math.ceil(Math.min(z,b.z,c.z)*2-.500001),maxZ=Math.floor(Math.max(z,b.z,c.z)*2-.499999)
    if(minX>maxX||minZ>maxZ)return
    const dy=b.y-a.y,ey=c.y-a.y
    let prev=NaN,data
    for(let j=minZ;j<=maxZ;j++){
      const u=j*.5+.25-z,v=j>>9,offset=(j&511)*size
      for(let i=minX;i<=maxX;i++){
        const q=i*.5+.25-x
        const s=(q*ez-u*ex)/det,t=(u*dx-q*dz)/det
        if(s<-.0000001||t<-.0000001||s+t>1.0000001)continue
        const m=i>>9,k=32*m+v
        if(k!==prev){
          prev=k
          data=this.grid.get(k)
          if(!data){
            data=new Uint16Array(stride*2)
            this.tiles.push([m,v,data])
            this.grid.set(k,data)
          }
        }
        const index=offset+(i&511),y=code(a.y+s*dy+t*ey)
        if(data[index]<y){
          data[index]=y
          data[index+stride]=id
        }
      }
    }
  }
  draw(id,group){
    group.updateMatrixWorld(true)
    const a=new Vector3(),b=new Vector3(),c=new Vector3()
    group.traverseVisible(mesh=>{
      if(!mesh.isMesh||mesh.isInstancedMesh)return
      const g=mesh.geometry,t=g.index?.array,p=g.attributes.position
      if(!p)return
      const read=(v,i)=>v.fromBufferAttribute(p,t?t[i]:i).applyMatrix4(mesh.matrixWorld)
      const start=g.drawRange.start,end=Math.min(t?t.length:p.count,start+g.drawRange.count)
      for(let i=start;i<end;i+=3)this.addTriangle(id,read(a,i),read(b,i+1),read(c,i+2))
    })
  }
  write(dir){
    mkdirSync(dir,{recursive:true})
    for(const [i,j,t] of this.tiles)writeFileSync(roofFile(dir,i,j),gzipSync(t))
    writeFileSync(join(dir,'structures.json'),JSON.stringify(this.names))
  }
}

export function roofAt(dir,i,j){
  const buf=gunzipSync(readFileSync(roofFile(dir,i,j)))
  if(buf.byteLength!==stride*4)throw Error('Unexpected raster size')
  const a=new Uint16Array(buf.buffer,buf.byteOffset,buf.byteLength/2)
  return {top:a.subarray(0,stride),ids:a.subarray(stride)}
}

export function drawWorld(plan,near=true){
  const atlas=new RoofMap(),walls=new MeshLambertMaterial(),arch=new Architecture(plan,{walls,poster:{sign(){}}})
  for(const l of plan.layouts){
    const {b}=l,id=atlas.names.length
    const {group}=arch.make(l,near)
    atlas.names.push({id:b.id,ref:b.ref,name:b.shop||b.name,vis:!!b.visit,kind:b.city?.type,base:b.base})
    atlas.draw(id,group)
    group.traverse(p=>p.geometry?.dispose())
  }
  walls.dispose()
  return atlas
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {plan}=await import('../../tests/world.mjs')
  const atlas=drawWorld(plan,process.argv[3]!=='far')
  atlas.write(process.argv[2])
  console.log(atlas.names.length-1,'structures',atlas.tiles.length,'tiles')
}

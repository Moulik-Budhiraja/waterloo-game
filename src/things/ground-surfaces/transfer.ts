import {BufferAttribute,BufferGeometry} from 'three'
import type {Grid} from '../world-streaming/ground.ts'
import type {Part} from './ring.ts'
import type {Splits} from './borders.ts'
import type {Campus} from '../../data.ts'
import {Faces,type PackedFaces} from './faces.ts'
import {groundEdges,keepGroundEdges} from './vertices.ts'

// What every tile shares. A worker receives it once, before any request.
export type Setup={queries:ArrayBuffer,streets:Campus['streets'],curbs:NonNullable<Campus['streetPlan']>['curbs'],props:Campus['props']}
// A survey page replaces every polygon the corridor would otherwise index,
// so only the curbs, the ring road beside them and the racks need to travel.
export function setupOf({streets,streetPlan,props}:Campus,queries:ArrayBuffer):Setup{
 return {queries,curbs:streetPlan?.curbs??[],props:props.filter(p=>p[2]==='rack'),
  streets:streets.filter(l=>l.name==='Ring Road'&&l.type==='road')}
}
export type TileRequest={key:string,plan:ArrayBuffer,splits?:Splits,height:Grid['height']}

type Column=[name:string,array:BufferAttribute['array'],size:number,normalized:boolean]
export type PackedTile={index:BufferAttribute['array'],columns:Column[],user:BufferGeometry['userData'],
 rim:NonNullable<ReturnType<typeof groundEdges>>,faces:PackedFaces}
export function packTile(g:BufferGeometry,contacts:Faces,page:readonly Part[]){
 const rim=groundEdges(g),index=g.index!.array,faces=contacts.pack(page)
 if(!rim)throw Error('Ground tile has no seam rows')
 const columns=Object.entries(g.attributes).map(([name,a]):Column=>[name,a.array,a.itemSize,a.normalized])
 // The receiver draws and stands on these without reading them again.
 const position=g.attributes.position
 if(!position.array.every(Number.isFinite)||!index.every(i=>i<position.count))throw Error('Invalid ground tile')
 const {offset,ids,order}=faces.cells
 const transfer=[...new Set([index,rim.rows,offset,ids,order,faces.owners,...columns.map(c=>c[1])].map(a=>a.buffer as ArrayBuffer))]
 const tile:PackedTile={index,columns,user:g.userData,rim,faces}
 return {tile,transfer}
}
export function unpackTile({index,columns,user,rim,faces}:PackedTile,page:readonly Part[]){
 const geometry=new BufferGeometry()
 geometry.setIndex(new BufferAttribute(index,1))
 for(const [name,array,size,normalized] of columns)geometry.setAttribute(name,new BufferAttribute(array,size,normalized))
 geometry.userData=user
 keepGroundEdges(geometry,rim)
 return {geometry,faces:Faces.unpack(geometry,faces,page)}
}

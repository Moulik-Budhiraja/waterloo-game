import {BufferAttribute,Color} from 'three'
import {Batch,type V} from '../../mesh.ts'
import type {Ground} from '../../height.ts'
import {hydrant,drain,bonnet} from '../../streets.ts'
import {hydrantShape,type Shape} from './shape.ts'

// A flat mark on a part, measured in metres in the part's own rest frame.
export type Mark={center:V,normal:V,up:V,width:number,height:number,color:number}
export type Family={
  id:string,owner:string,version:number,
  // Colours a placement can choose by index for the tinted part.
  palette:readonly number[],
  // The widest lean about the mount, in radians. Zero allows none.
  tilt:number,
  sockets?:Readonly<Record<string,Readonly<Record<string,V>>>>,
  marks?:Readonly<Record<string,readonly Mark[]>>,
  shape?:Shape,
  // Draw once around the mount, with the given colour on the tinted part.
  build(m:Batch,tinted:Color):void,
  // Draw at a position in the world, if each copy follows the ground.
  fit?(m:Batch,g:Pick<Ground,'at'>,x:number,z:number,yaw:number):void,
  commit?(snapshot:unknown):void
}
export const part='body'
export const codes=['Blue','Green','Red'] as const
const grate=(id:string,doubled:boolean):Family=>({
  id,owner:'street-plan',version:1,palette:[0xffffff],tilt:0,
  build:m=>drain(m,{at:()=>0},0,0,0,doubled),
  fit:(m,g,x,z,yaw)=>drain(m,g,x,z,yaw,doubled)
})
export const families:readonly Family[]=[{
  id:'hydrant',owner:'street-plan',version:1,palette:codes.map(bonnet),tilt:0,
  sockets:{[part]:{top:[0,.781,0],left:[-.214,.432,0],right:[.214,.432,0],pumper:[0,.396,.227]}},
  shape:hydrantShape,build:hydrant
},grate('drain',false),grate('drain-double',true)]

// Record each vertex's shade and whether it carries the tinted colour.
class Tape extends Batch{
  readonly roles:number[]=[]
  private readonly tinted:Color
  constructor(tinted:Color){super();this.tinted=tinted}
  override add(...args:Parameters<Batch['add']>){
    const [,,color,,,,shade=1]=args
    this.roles.push(color===this.tinted?1:0,shade)
    super.add(...args)
  }
}
export function model(family:Family){
  const white=new Color(1,1,1),m=new Tape(white)
  family.build(m,white)
  if(family.fit)for(let i=0;i<m.roles.length;i+=2)m.roles[i]=2
  const geometry=m.geometry()
  geometry.setAttribute('propPart',new BufferAttribute(new Float32Array(m.roles),2))
  geometry.computeBoundingBox()
  return geometry
}

// Pack a placement that follows the ground. A face takes five texels: its
// corners, then its normal. The spare components hold its size in metres.
export function packFaces({positions,normals,uvs,indices}:Batch){
  const faces=positions.length/12,data=new Float32Array(faces*20)
  if(indices.length!==faces*6)throw Error('Expected separate faces')
  for(let f=0;f<faces;f++){
    for(let c=0;c<4;c++)for(let k=0;k<3;k++)data[20*f+4*c+k]=positions[12*f+3*c+k]
    data[20*f+3]=uvs[8*f+4];data[20*f+7]=uvs[8*f+5]
    for(let k=0;k<3;k++)data[20*f+16+k]=normals[12*f+k]
  }
  return data
}

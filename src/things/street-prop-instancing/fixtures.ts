import {Color,Group} from 'three'
import {Batch,type V} from '../../mesh.ts'
import type {Graphics} from '../../graphics.ts'
import type {Ground} from '../../height.ts'
import type {Post} from '../../streets-data.ts'
import {bonnet,drain,hydrant} from '../../streets.ts'
import {families,type Family,type Mark} from './families.ts'
import type {Placement} from './index.ts'

// Poses in the running game: where to stand, then a fixed camera and target.
export const poses={
  U:{go:[1391,588,2.42,.23],eye:[1387,20.25,601],target:[1357.2,-4.75,633.1]},
  H:{go:[1390.8,588,Math.PI,.23],eye:[1386.8,-3.5,590.1],target:[1390.8,-5.6,591.6]},
  X:{go:[1349.6,640.77,-2.14,.2],eye:[1387,19.1003,601],target:[1357.2,-5.8997,633.1]},
  S:{go:[-180.8,-19.2,.334,.06],eye:[-176,8.682,-11],target:[-182,.682,-24]}
} as const

// A hydrant that may lean, with a cream mark on the side facing a point.
export const subject='posts:955'
const plain=families[0]
export function variation([dx,,dz]:readonly number[],yaw:number):Family{
  const a=Math.atan2(dx,dz)-yaw,normal:V=[Math.sin(a),0,Math.cos(a)]
  const mark=(height:number):Mark[]=>[{center:[.099*normal[0],height,.099*normal[2]],normal,up:[0,1,0],
    width:.032,height:.018,color:0xe4dcc2}]
  return {...plain,id:'hydrant-variation',owner:'qa',tilt:.04,marks:{A:mark(.3),B:mark(.34)}}
}
export const isolated=(p:Placement):Placement=>p.id===subject?{...p,owner:'qa',family:'hydrant-variation'}:p
export const steps=[
  {seed:19,wear:'clean',palette:0,tilt:[0,0],marks:''},
  {seed:20,wear:'used',palette:1,tilt:[.04,0],marks:'A'},
  {seed:85,wear:'worn',palette:2,tilt:[-.04,0],marks:'B'}
] as const

// The same fixtures as the game drew them before, from the original
// callbacks and every accepted source row, merged into 56 m cells.
export type SourceRow={id:string,post:Post,p:V,blocked?:string}
export function original(rows:readonly SourceRow[],ground:Pick<Ground,'at'>,gfx:Graphics){
  const cells=new Map<string,Batch>(),group=new Group()
  for(const {post:[,,a,kind,label],p:[x,y,z],blocked} of rows)if(!blocked){
    const k=Math.floor(x/56)+'_'+Math.floor(z/56),m=cells.get(k)??new Batch()
    cells.set(k,m)
    if(kind==='drain')drain(m,ground,x,z,a,label==='double')
    else m.frame(x,y,z,a-Math.PI/2,()=>hydrant(m,new Color(bonnet(label))))
  }
  for(const m of cells.values())group.add(m.mesh(gfx.walls))
  group.name='street-prop-reference'
  return group
}

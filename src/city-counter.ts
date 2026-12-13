import * as T from 'three'
import {Batch,STEEL} from './mesh.ts'
import {silver} from './furniture.ts'
import {board,black} from './shoproom.ts'
import {teaCup} from './tea.ts'
import {menuBoards} from './shops-menu.ts'
import {local} from './geo.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'

const pale=0xf5efe4,iron=0x232426,steel=0xa1a3a7

export function assembly(r:Room,m:Batch,x:number,y:number,z:number,name:string){
  const material=new T.MeshLambertMaterial({vertexColors:true})
  const mesh=m.mesh(material,true)
  mesh.name=name
  mesh.position.set(x,y,z)
  r.group.add(mesh)
  r.cleanup.push(()=>material.dispose())
  return mesh
}
export function teaMachines(m:Batch,x:number,z:number,w:number){
  const n=Math.max(2,Math.floor(w/.61))
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5)
    if(j%3===0){
      m.post(u,.979,z,.546,.241,steel,14,.246,STEEL)
      m.post(u,1.512,z,.091,.249,iron,14)
      m.box(u,1.321,z+.249,.094,.161,.129,black)
      m.box(u,1.358,z+.31,.078,.054,.073,0x487683)
    }else{
      m.box(u,1.033,z,.437,.121,.476,iron)
      m.box(u,1.293,z-.149,.414,.521,.187,silver,STEEL)
      m.box(u,1.552,z,.498,.266,.511,j%2===0?black:steel,STEEL)
      m.box(u,1.531,z+.268,.274,.143,.043,0x252828)
      for(let k=-1;k<=1;k++)m.box(u+.067*k,1.54,z+.298,.038,.045,.022,k?0x6892a9:0x73a055)
      m.post(u,1.318,z+.131,.127,.079,iron,10)
      teaCup(m,u,1.091,z+.112,pale)
    }
  }
}
export function printed(r:Room,t:Pick<Tenant,'sign'>,x:number,z:number,a:number,width:number,y:number){
  const n=menuBoards(t.sign,3)
  for(const [j,title] of n.entries()){
    const [u,v]=local(x,z,a,(j-1)*width,0)
    board(r,title,u,y,v,width-.061,width*.589,a)
  }
}
export function order(r:Room,x:number,z:number){
  r.prop('register',x,z,0,.983,.847)
  r.patron('counter',x-.106,z-.881,.092)
}

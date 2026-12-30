import {Scene,Mesh,MeshStandardMaterial,HemisphereLight,DirectionalLight,Color} from 'three'
import {prepare,type Piece} from './index.ts'
import type {Room} from '../../room.ts'

// A recording stage only. No interaction handlers, occupants or service rights.
export async function stage(r:Room,name:string,open=false){
  const rows:Piece[]=[]
  const add=(name:string,u=3.461,v=.103,y=0)=>rows.push({name,u,v,y,wear:3})
  if(name.startsWith('tower')){
    add('bay');add(name,3.461,.103,1.055)
    const n=Number(name.slice(-1))
    for(let j=0;j<n;j++)add('lever',4.041,.103+(j-(n-1)/2)*.16,1.36)
  }else if(name==='well'){
    add('cutout');add('well',3.9562)
  }else if(name==='mix'){
    add('bay');add('mat',3.901,-.197,1.055);add('mat',3.601,.403,1.055)
  }else if(name==='corner'||name==='rail')add(name)
  else throw Error('Unknown case')
  const kit=await prepare(rows,new AbortController().signal,open?.25:0)
  const scene=new Scene(),frame=r.group.clone(false)
  scene.background=new Color(0x635855)
  scene.add(frame,new HemisphereLight(0xffeee0,0x999999,1.75))
  const key=new DirectionalLight(0xffefda,2.4)
  key.position.set(-2,5,4);scene.add(key)
  const material=new MeshStandardMaterial({vertexColors:true,roughness:.59})
  frame.add(new Mesh(kit.geometry,material))
  const def=kit.definitions.find(x=>x.asset.model===name)
  const header=def?.asset.parts.find(p=>p.id==='header')?.shapes[0]
  const pos=kit.geometry.getAttribute('position')
  let lip=0
  if(name==='well'){
    for(let i=0;i<pos.count;i++)if(Math.abs(pos.getY(i)-.9275)<.0001)lip=Math.max(lip,pos.getX(i))
  }
  return {scene,lip,length:header?.type==='box'?header.size[0]:0,release(){material.dispose();kit.geometry.dispose()}}
}
